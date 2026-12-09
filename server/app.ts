import express, { NextFunction, Request, Response } from 'express';
import {
  hashPassword,
  LoginRateLimiter,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './security.ts';
import {
  createInitialStore,
  sanitizeUserForAdmin,
  sanitizeUserForSelf,
  ServerPlatformRole,
  ServerStore,
  ServerUserRecord,
} from './store.ts';

interface AuthenticatedRequest extends Request {
  authUser?: ServerUserRecord;
  authJti?: string;
}

function isValidIdentifier(input: string): boolean {
  const val = input.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[+]?[\d\s-]{7,18}$/;
  return emailRegex.test(val) || phoneRegex.test(val);
}

function isSafeAvatarUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) return true;
  if (trimmed.startsWith('data:image/') && trimmed.length < 2_500_000) return true;
  return false;
}

export function createChatBondhuApp(customStore?: ServerStore) {
  const app = express();
  const store = customStore ?? createInitialStore();
  const rateLimiter = new LoginRateLimiter(
    store.settings.rateLimitMaxAttempts,
    15 * 60 * 1000,
  );

  app.use(express.json({ limit: '3mb' }));

  const logAudit = (params: {
    actor?: ServerUserRecord | null;
    action: string;
    actionBn: string;
    target: string;
    outcome: 'allowed' | 'denied';
  }) => {
    store.auditLogs.unshift({
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorId: params.actor?.id ?? 'anonymous',
      actorName: params.actor?.name ?? 'Anonymous',
      actorRole: params.actor?.platformRole ?? 'anonymous',
      action: params.action,
      actionBn: params.actionBn,
      target: params.target,
      outcome: params.outcome,
      timestamp: new Date().toISOString(),
    });
    if (store.auditLogs.length > 100) {
      store.auditLogs.length = 100;
    }
  };

  const authenticate = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ ok: false, error: 'AUTH_REQUIRED' });
      return;
    }
    const token = header.slice('Bearer '.length).trim();
    const payload = verifySessionToken(token);
    if (!payload || store.revokedTokens.has(payload.jti)) {
      res.status(401).json({ ok: false, error: 'INVALID_OR_REVOKED_TOKEN' });
      return;
    }
    const user = store.users.find((u) => u.id === payload.sub);
    if (!user) {
      res.status(401).json({ ok: false, error: 'SESSION_EXPIRED' });
      return;
    }
    if (user.suspended || user.banned) {
      res.status(403).json({
        ok: false,
        error: user.banned ? 'ACCOUNT_BANNED' : 'ACCOUNT_SUSPENDED',
      });
      return;
    }
    if (user.tokenVersion !== payload.ver) {
      res.status(401).json({ ok: false, error: 'SESSION_EXPIRED' });
      return;
    }
    req.authUser = user;
    req.authJti = payload.jti;
    next();
  };

  const requireRoles =
    (...allowedRoles: ServerPlatformRole[]) =>
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      const user = req.authUser;
      if (!user) {
        res.status(401).json({ ok: false, error: 'AUTH_REQUIRED' });
        return;
      }
      if (!allowedRoles.includes(user.platformRole)) {
        logAudit({
          actor: user,
          action: `Unauthorized access blocked on ${req.method} ${req.path}`,
          actionBn: `${req.method} ${req.path} এ অননুমোদিত প্রবেশ প্রতিরোধ করা হয়েছে`,
          target: req.path,
          outcome: 'denied',
        });
        res.status(403).json({ ok: false, error: 'FORBIDDEN_INSUFFICIENT_ROLE' });
        return;
      }
      next();
    };

  const getClientIp = (req: Request): string => {
    const fwd = req.headers['x-forwarded-for'];
    if (typeof fwd === 'string' && fwd.length > 0) {
      return fwd.split(',')[0].trim();
    }
    return req.ip || '127.0.0.1';
  };

  // 1. Health & Public Config Status
  app.get('/api/v1/health', (_req, res) => {
    res.json({ ok: true, service: 'chat-bondhu-security-api' });
  });

  app.get('/api/v1/auth/admin/status', (_req, res) => {
    const envPassSet = Boolean(process.env.CHAT_BONDHU_ADMIN_PASSCODE?.trim());
    const hasSuperAdmin = store.users.some((u) => u.platformRole === 'super_admin');
    res.json({
      ok: true,
      adminSetupRequired: !envPassSet && !store.adminClaimed && !hasSuperAdmin,
      publicRegistrationEnabled: store.settings.publicRegistrationEnabled,
      maintenanceBanner: store.settings.maintenanceBanner,
      maintenanceBannerBn: store.settings.maintenanceBannerBn,
    });
  });

  // 2. First-Run Super Admin Claim / Bootstrap (locks itself permanently once claimed)
  app.post('/api/v1/auth/admin/bootstrap', (req, res) => {
    const envPassSet = Boolean(process.env.CHAT_BONDHU_ADMIN_PASSCODE?.trim());
    const hasSuperAdmin = store.users.some((u) => u.platformRole === 'super_admin');
    if (envPassSet || store.adminClaimed || hasSuperAdmin) {
      res.status(403).json({ ok: false, error: 'ADMIN_ALREADY_INITIALIZED' });
      return;
    }

    const { email, password, name } = req.body ?? {};
    if (typeof email !== 'string' || !isValidIdentifier(email)) {
      res.status(400).json({ ok: false, error: 'INVALID_ADMIN_EMAIL' });
      return;
    }
    if (typeof password !== 'string' || password.trim().length < 8) {
      res.status(400).json({ ok: false, error: 'WEAK_ADMIN_PASSWORD' });
      return;
    }

    const displayName =
      typeof name === 'string' && name.trim().length >= 2
        ? name.trim()
        : 'Super Administrator';

    const superAdmin: ServerUserRecord = {
      id: 'u-001',
      bondhuId: 'CB-00001',
      name: displayName,
      nameBn: displayName,
      phoneOrEmail: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
      avatar: '/src/assets/images/avatar_user_4_1796810499571.jpg',
      bio: 'Platform Safety Lead & Super Administrator.',
      bioBn: 'প্ল্যাটফর্ম নিরাপত্তা ও সুপার অ্যাডমিন।',
      city: 'Dhaka',
      cityBn: 'ঢাকা',
      platformRole: 'super_admin',
      vipTier: 'royal',
      diamonds: 5000,
      friendsCount: 48,
      followersCount: 890,
      giftsReceivedCount: 112,
      joinedAt: '2026-12-09',
      status: 'online',
      verified: true,
      suspended: false,
      banned: false,
      tokenVersion: 1,
      assignedRoomIds: ['room-1', 'room-2', 'room-3', 'room-4'],
    };

    store.adminClaimed = true;
    store.users.unshift(superAdmin);
    const session = signSessionToken(superAdmin.id, superAdmin.tokenVersion);

    logAudit({
      actor: superAdmin,
      action: 'Initial Super Admin account claimed and locked',
      actionBn: 'প্রাথমিক সুপার অ্যাডমিন অ্যাকাউন্ট সেটআপ ও লক সম্পন্ন হয়েছে',
      target: superAdmin.phoneOrEmail,
      outcome: 'allowed',
    });

    res.status(201).json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(superAdmin),
    });
  });

  // 3. Public User Registration (strictly rejects privileged role fields)
  app.post('/api/v1/auth/register', (req, res) => {
    if (!store.settings.publicRegistrationEnabled) {
      res.status(403).json({ ok: false, error: 'REGISTRATION_DISABLED' });
      return;
    }

    const body = req.body ?? {};
    // Reject any attempt to supply privileged roles via public registration
    const suppliedRole = body.platformRole ?? body.role;
    if (
      suppliedRole !== undefined ||
      body.isAdmin !== undefined ||
      body.isOwner !== undefined ||
      body.isSuperAdmin !== undefined
    ) {
      logAudit({
        actor: null,
        action: `Blocked privileged registration attempt (${String(suppliedRole ?? 'flag')})`,
        actionBn: 'সাধারণ নিবন্ধনের মাধ্যমে অ্যাডমিন/ওনার হওয়ার চেষ্টা প্রতিহত হয়েছে',
        target: String(body.phoneOrEmail ?? 'unknown'),
        outcome: 'denied',
      });
      res.status(403).json({ ok: false, error: 'PRIVILEGED_REGISTRATION_FORBIDDEN' });
      return;
    }

    const { name, phoneOrEmail, password, city, avatar } = body;
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ ok: false, error: 'INVALID_NAME' });
      return;
    }
    if (typeof phoneOrEmail !== 'string' || !isValidIdentifier(phoneOrEmail)) {
      res.status(400).json({ ok: false, error: 'INVALID_IDENTIFIER' });
      return;
    }
    if (typeof password !== 'string' || password.trim().length < 6) {
      res.status(400).json({ ok: false, error: 'WEAK_PASSWORD' });
      return;
    }

    const normalizedId = phoneOrEmail.trim().toLowerCase();
    if (store.users.some((u) => u.phoneOrEmail.toLowerCase() === normalizedId)) {
      res.status(409).json({ ok: false, error: 'ACCOUNT_ALREADY_EXISTS' });
      return;
    }

    const safeAvatar = isSafeAvatarUrl(avatar)
      ? avatar
      : '/src/assets/images/avatar_user_2_1796810499485.jpg';
    const cleanCity =
      typeof city === 'string' && city.trim() ? city.trim().slice(0, 60) : 'Dhaka';

    const newUser: ServerUserRecord = {
      id: `u-${Date.now()}`,
      bondhuId: `CB-${Math.floor(10000 + Math.random() * 89999)}`,
      name: name.trim().slice(0, 80),
      nameBn: name.trim().slice(0, 80),
      phoneOrEmail: normalizedId,
      passwordHash: hashPassword(password),
      avatar: safeAvatar,
      bio: 'New member on Chat Bondhu.',
      bioBn: 'চ্যাট বন্ধুতে নতুন যুক্ত হয়েছি।',
      city: cleanCity,
      cityBn: cleanCity,
      platformRole: 'user',
      vipTier: 'none',
      diamonds: 500,
      friendsCount: 5,
      followersCount: 12,
      giftsReceivedCount: 0,
      joinedAt: new Date().toISOString().slice(0, 10),
      status: 'online',
      verified: false,
      suspended: false,
      banned: false,
      tokenVersion: 1,
      assignedRoomIds: [],
    };

    store.users.push(newUser);
    const session = signSessionToken(newUser.id, newUser.tokenVersion);

    res.status(201).json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(newUser),
    });
  });

  // 4. Standard User Login (with rate limiting; rejects privileged Admin/Owner accounts)
  app.post('/api/v1/auth/login', (req, res) => {
    const { phoneOrEmail, password } = req.body ?? {};
    if (
      typeof phoneOrEmail !== 'string' ||
      !isValidIdentifier(phoneOrEmail) ||
      typeof password !== 'string' ||
      password.length < 6
    ) {
      res.status(400).json({ ok: false, error: 'INVALID_CREDENTIALS_FORMAT' });
      return;
    }

    const identifier = phoneOrEmail.trim().toLowerCase();
    const rateKey = `user:${getClientIp(req)}:${identifier}`;
    const rateCheck = rateLimiter.check(rateKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        ok: false,
        error: 'RATE_LIMITED',
        retryAfterSec: rateCheck.retryAfterSec,
      });
      return;
    }

    const user = store.users.find(
      (u) => u.phoneOrEmail.toLowerCase() === identifier,
    );
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      rateLimiter.recordFailure(rateKey);
      res.status(401).json({ ok: false, error: 'INVALID_CREDENTIALS' });
      return;
    }

    if (
      user.platformRole === 'super_admin' ||
      user.platformRole === 'admin' ||
      user.platformRole === 'owner'
    ) {
      res.status(403).json({ ok: false, error: 'USE_PRIVILEGED_PORTAL' });
      return;
    }

    if (user.suspended || user.banned) {
      res.status(403).json({
        ok: false,
        error: user.banned ? 'ACCOUNT_BANNED' : 'ACCOUNT_SUSPENDED',
      });
      return;
    }

    rateLimiter.reset(rateKey);
    const session = signSessionToken(user.id, user.tokenVersion);
    res.json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(user),
    });
  });

  // 5. Prototype Standard User Quick Login (Strictly user-only, never admin/owner)
  app.post('/api/v1/auth/demo-user', (_req, res) => {
    const demoUser = store.users.find(
      (u) => u.id === 'u-101' && u.platformRole === 'user',
    );
    if (!demoUser || demoUser.suspended || demoUser.banned) {
      res.status(403).json({ ok: false, error: 'DEMO_USER_UNAVAILABLE' });
      return;
    }
    const session = signSessionToken(demoUser.id, demoUser.tokenVersion);
    res.json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(demoUser),
    });
  });

  // 6. Protected Admin / Super Admin Login (Server-verified hash + rate limit + audit)
  app.post('/api/v1/auth/admin/login', (req, res) => {
    const { phoneOrEmail, password } = req.body ?? {};
    if (
      typeof phoneOrEmail !== 'string' ||
      !phoneOrEmail.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      res.status(400).json({ ok: false, error: 'INVALID_CREDENTIALS_FORMAT' });
      return;
    }

    const identifier = phoneOrEmail.trim().toLowerCase();
    const rateKey = `admin:${getClientIp(req)}:${identifier}`;
    const rateCheck = rateLimiter.check(rateKey);
    if (!rateCheck.allowed) {
      logAudit({
        actor: null,
        action: `Admin login rate-limited for ${identifier}`,
        actionBn: `${identifier} এর জন্য অ্যাডমিন লগইন সাময়িকভাবে সীমাবদ্ধ করা হয়েছে`,
        target: identifier,
        outcome: 'denied',
      });
      res.status(429).json({
        ok: false,
        error: 'RATE_LIMITED',
        retryAfterSec: rateCheck.retryAfterSec,
      });
      return;
    }

    const user = store.users.find(
      (u) => u.phoneOrEmail.toLowerCase() === identifier,
    );

    const isPrivilegedAdmin =
      user && (user.platformRole === 'super_admin' || user.platformRole === 'admin');

    const passwordValid =
      Boolean(user?.passwordHash) && verifyPassword(password, user!.passwordHash);

    if (!isPrivilegedAdmin || !passwordValid) {
      rateLimiter.recordFailure(rateKey);
      logAudit({
        actor: user ?? null,
        action: `Failed protected admin login attempt for ${identifier}`,
        actionBn: `${identifier} এর ব্যর্থ অ্যাডমিন লগইন প্রচেষ্টা`,
        target: 'Admin Portal',
        outcome: 'denied',
      });
      res.status(401).json({ ok: false, error: 'UNAUTHORIZED_ADMIN_LOGIN' });
      return;
    }

    if (user.suspended || user.banned) {
      res.status(403).json({
        ok: false,
        error: user.banned ? 'ACCOUNT_BANNED' : 'ACCOUNT_SUSPENDED',
      });
      return;
    }

    rateLimiter.reset(rateKey);
    const session = signSessionToken(user.id, user.tokenVersion);
    logAudit({
      actor: user,
      action: 'Protected Admin login succeeded',
      actionBn: 'সুরক্ষিত অ্যাডমিন লগইন সফল হয়েছে',
      target: user.phoneOrEmail,
      outcome: 'allowed',
    });

    res.json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(user),
    });
  });

  // 7. Protected Owner Login (Only users appointed as 'owner' by Super Admin)
  app.post('/api/v1/auth/owner/login', (req, res) => {
    const { phoneOrEmail, password } = req.body ?? {};
    if (
      typeof phoneOrEmail !== 'string' ||
      !phoneOrEmail.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      res.status(400).json({ ok: false, error: 'INVALID_CREDENTIALS_FORMAT' });
      return;
    }

    const identifier = phoneOrEmail.trim().toLowerCase();
    const rateKey = `owner:${getClientIp(req)}:${identifier}`;
    const rateCheck = rateLimiter.check(rateKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        ok: false,
        error: 'RATE_LIMITED',
        retryAfterSec: rateCheck.retryAfterSec,
      });
      return;
    }

    const user = store.users.find(
      (u) => u.phoneOrEmail.toLowerCase() === identifier,
    );

    if (
      !user ||
      user.platformRole !== 'owner' ||
      !user.passwordHash ||
      !verifyPassword(password, user.passwordHash)
    ) {
      rateLimiter.recordFailure(rateKey);
      logAudit({
        actor: user ?? null,
        action: `Rejected unauthorized owner login attempt (${identifier})`,
        actionBn: `অননুমোদিত ওনার লগইন প্রচেষ্টা বাতিল (${identifier})`,
        target: 'Owner Portal',
        outcome: 'denied',
      });
      res.status(401).json({ ok: false, error: 'UNAUTHORIZED_OWNER_LOGIN' });
      return;
    }

    if (user.suspended || user.banned) {
      res.status(403).json({
        ok: false,
        error: user.banned ? 'ACCOUNT_BANNED' : 'ACCOUNT_SUSPENDED',
      });
      return;
    }

    rateLimiter.reset(rateKey);
    const session = signSessionToken(user.id, user.tokenVersion);
    logAudit({
      actor: user,
      action: 'Protected Owner login succeeded',
      actionBn: 'সুরক্ষিত ওনার লগইন সফল হয়েছে',
      target: user.phoneOrEmail,
      outcome: 'allowed',
    });

    res.json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(user),
    });
  });

  // 8. Authenticated Session, Password Change & Secure Logout
  app.get('/api/v1/auth/me', authenticate, (req: AuthenticatedRequest, res) => {
    res.json({ ok: true, user: sanitizeUserForSelf(req.authUser!) });
  });

  app.post('/api/v1/auth/logout', authenticate, (req: AuthenticatedRequest, res) => {
    if (req.authJti) {
      store.revokedTokens.add(req.authJti);
    }
    if (req.authUser && req.authUser.platformRole !== 'user') {
      logAudit({
        actor: req.authUser,
        action: 'Secure logout revoked session token',
        actionBn: 'নিরাপদ লগআউটের মাধ্যমে সেশন টোকেন বাতিল করা হয়েছে',
        target: req.authUser.phoneOrEmail,
        outcome: 'allowed',
      });
    }
    res.json({ ok: true });
  });

  app.post(
    '/api/v1/auth/change-password',
    authenticate,
    (req: AuthenticatedRequest, res) => {
      const user = req.authUser!;
      const { currentPassword, newPassword } = req.body ?? {};
      const minLen =
        user.platformRole === 'super_admin' ||
        user.platformRole === 'admin' ||
        user.platformRole === 'owner'
          ? 8
          : 6;

      if (typeof newPassword !== 'string' || newPassword.trim().length < minLen) {
        res.status(400).json({ ok: false, error: 'WEAK_NEW_PASSWORD' });
        return;
      }

      if (user.passwordHash) {
        if (
          typeof currentPassword !== 'string' ||
          !verifyPassword(currentPassword, user.passwordHash)
        ) {
          res.status(401).json({ ok: false, error: 'CURRENT_PASSWORD_INCORRECT' });
          return;
        }
      }

      user.passwordHash = hashPassword(newPassword);
      user.tokenVersion += 1;
      if (req.authJti) store.revokedTokens.add(req.authJti);
      const nextSession = signSessionToken(user.id, user.tokenVersion);

      logAudit({
        actor: user,
        action: 'Account password updated and previous sessions invalidated',
        actionBn: 'পাসওয়ার্ড পরিবর্তন ও পূর্ববর্তী সেশন বাতিল করা হয়েছে',
        target: user.phoneOrEmail,
        outcome: 'allowed',
      });

      res.json({
        ok: true,
        accessToken: nextSession.token,
        expiresInSec: nextSession.expiresInSec,
      });
    },
  );

  // 9. Protected Self Profile Update (ignores any privilege fields)
  app.patch('/api/v1/users/me', authenticate, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const { name, city, bio, avatar } = req.body ?? {};
    if (typeof name === 'string' && name.trim().length >= 2) {
      user.name = name.trim().slice(0, 80);
      user.nameBn = name.trim().slice(0, 80);
    }
    if (typeof city === 'string' && city.trim()) {
      user.city = city.trim().slice(0, 60);
      user.cityBn = city.trim().slice(0, 60);
    }
    if (typeof bio === 'string') {
      user.bio = bio.trim().slice(0, 240);
      user.bioBn = bio.trim().slice(0, 240);
    }
    if (isSafeAvatarUrl(avatar)) {
      user.avatar = avatar;
    }
    res.json({ ok: true, user: sanitizeUserForSelf(user) });
  });

  // 10. Super Admin & Admin Protected Endpoints
  app.get(
    '/api/v1/admin/overview',
    authenticate,
    requireRoles('super_admin', 'admin'),
    (_req, res) => {
      res.json({
        ok: true,
        users: store.users.map(sanitizeUserForAdmin),
        rooms: store.rooms,
        reports: store.reports,
        settings: store.settings,
        auditLogs: store.auditLogs,
      });
    },
  );

  app.get(
    '/api/v1/admin/audit-logs',
    authenticate,
    requireRoles('super_admin', 'admin'),
    (_req, res) => {
      res.json({ ok: true, auditLogs: store.auditLogs });
    },
  );

  app.patch(
    '/api/v1/admin/users/:userId/moderation',
    authenticate,
    requireRoles('super_admin', 'admin'),
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const target = store.users.find((u) => u.id === req.params.userId);
      if (!target) {
        res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
        return;
      }
      if (target.id === actor.id) {
        res.status(400).json({ ok: false, error: 'CANNOT_MODERATE_SELF' });
        return;
      }
      if (
        actor.platformRole !== 'super_admin' &&
        (target.platformRole === 'super_admin' || target.platformRole === 'owner')
      ) {
        logAudit({
          actor,
          action: `Admin blocked from moderating ${target.platformRole}`,
          actionBn: `অ্যাডমিন ${target.platformRole} অ্যাকাউন্টে হস্তক্ষেপ করতে পারবেন না`,
          target: target.bondhuId,
          outcome: 'denied',
        });
        res.status(403).json({ ok: false, error: 'ONLY_SUPER_ADMIN_CAN_MODIFY_OWNER' });
        return;
      }

      const { action } = req.body ?? {};
      if (action === 'suspend') {
        target.suspended = true;
        target.tokenVersion += 1;
      } else if (action === 'ban') {
        target.banned = true;
        target.suspended = true;
        target.tokenVersion += 1;
      } else if (action === 'restore') {
        target.suspended = false;
        target.banned = false;
      } else if (action === 'verify') {
        target.verified = !target.verified;
      } else {
        res.status(400).json({ ok: false, error: 'INVALID_MODERATION_ACTION' });
        return;
      }

      logAudit({
        actor,
        action: `Account moderation (${action}) applied to ${target.name}`,
        actionBn: `${target.nameBn} এর অ্যাকাউন্টে (${action}) পদক্ষেপ নেওয়া হয়েছে`,
        target: target.bondhuId,
        outcome: 'allowed',
      });

      res.json({ ok: true, user: sanitizeUserForAdmin(target) });
    },
  );

  // Super Admin Only: Assign Platform Role (admin / moderator / user)
  app.patch(
    '/api/v1/admin/users/:userId/role',
    authenticate,
    requireRoles('super_admin'),
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const target = store.users.find((u) => u.id === req.params.userId);
      if (!target) {
        res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
        return;
      }
      if (target.id === actor.id) {
        res.status(400).json({ ok: false, error: 'CANNOT_DEMOTE_SELF' });
        return;
      }
      const { role } = req.body ?? {};
      if (role !== 'admin' && role !== 'moderator' && role !== 'user') {
        res.status(400).json({ ok: false, error: 'INVALID_TARGET_ROLE' });
        return;
      }

      target.platformRole = role;
      target.tokenVersion += 1;

      logAudit({
        actor,
        action: `Assigned role ${role} to ${target.name}`,
        actionBn: `${target.nameBn}-কে ${role} রোল দেওয়া হয়েছে`,
        target: target.bondhuId,
        outcome: 'allowed',
      });

      res.json({ ok: true, user: sanitizeUserForAdmin(target) });
    },
  );

  // Super Admin Only: Appoint Owner with dedicated hashed password
  app.post(
    '/api/v1/admin/users/:userId/owner',
    authenticate,
    requireRoles('super_admin'),
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const target = store.users.find((u) => u.id === req.params.userId);
      if (!target) {
        res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
        return;
      }
      if (target.platformRole === 'super_admin') {
        res.status(400).json({ ok: false, error: 'CANNOT_REASSIGN_SUPER_ADMIN' });
        return;
      }

      const { ownerPassword } = req.body ?? {};
      if (typeof ownerPassword !== 'string' || ownerPassword.trim().length < 8) {
        res.status(400).json({ ok: false, error: 'OWNER_PASSWORD_MIN_8' });
        return;
      }

      target.platformRole = 'owner';
      target.passwordHash = hashPassword(ownerPassword);
      target.tokenVersion += 1;

      logAudit({
        actor,
        action: `Appointed ${target.name} as protected Owner`,
        actionBn: `${target.nameBn}-কে সুরক্ষিত ওনার হিসেবে নিয়োগ দেওয়া হয়েছে`,
        target: target.bondhuId,
        outcome: 'allowed',
      });

      res.json({ ok: true, user: sanitizeUserForAdmin(target) });
    },
  );

  // Super Admin Only: Remove Owner privilege & revoke Owner tokens
  app.delete(
    '/api/v1/admin/users/:userId/owner',
    authenticate,
    requireRoles('super_admin'),
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const target = store.users.find((u) => u.id === req.params.userId);
      if (!target) {
        res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
        return;
      }
      if (target.platformRole !== 'owner') {
        res.status(400).json({ ok: false, error: 'TARGET_IS_NOT_OWNER' });
        return;
      }

      target.platformRole = 'user';
      target.tokenVersion += 1;

      logAudit({
        actor,
        action: `Removed Owner role from ${target.name}`,
        actionBn: `${target.nameBn} থেকে ওনার ক্ষমতা প্রত্যাহার করা হয়েছে`,
        target: target.bondhuId,
        outcome: 'allowed',
      });

      res.json({ ok: true, user: sanitizeUserForAdmin(target) });
    },
  );

  app.post(
    '/api/v1/admin/rooms/:roomId/close',
    authenticate,
    requireRoles('super_admin', 'admin'),
    (req: AuthenticatedRequest, res) => {
      const room = store.rooms.find((r) => r.id === req.params.roomId);
      if (!room) {
        res.status(404).json({ ok: false, error: 'ROOM_NOT_FOUND' });
        return;
      }
      room.status = 'closed';
      logAudit({
        actor: req.authUser!,
        action: `Closed voice room "${room.title}"`,
        actionBn: `"${room.titleBn}" ভয়েস রুম বন্ধ করা হয়েছে`,
        target: room.id,
        outcome: 'allowed',
      });
      res.json({ ok: true, room });
    },
  );

  app.patch(
    '/api/v1/admin/reports/:reportId',
    authenticate,
    requireRoles('super_admin', 'admin'),
    (req: AuthenticatedRequest, res) => {
      const report = store.reports.find((r) => r.id === req.params.reportId);
      if (!report) {
        res.status(404).json({ ok: false, error: 'REPORT_NOT_FOUND' });
        return;
      }
      const { status } = req.body ?? {};
      if (status !== 'resolved' && status !== 'dismissed') {
        res.status(400).json({ ok: false, error: 'INVALID_STATUS' });
        return;
      }
      report.status = status;
      logAudit({
        actor: req.authUser!,
        action: `Marked report ${report.id} as ${status}`,
        actionBn: `রিপোর্ট ${report.id} (${status}) হিসেবে চিহ্নিত করা হয়েছে`,
        target: report.targetName,
        outcome: 'allowed',
      });
      res.json({ ok: true, report });
    },
  );

  // Super Admin Only: System Settings
  app.patch(
    '/api/v1/admin/settings',
    authenticate,
    requireRoles('super_admin'),
    (req: AuthenticatedRequest, res) => {
      const {
        publicRegistrationEnabled,
        maintenanceBanner,
        maintenanceBannerBn,
        maxDefaultSeats,
        strictOwnerVerification,
      } = req.body ?? {};

      if (typeof publicRegistrationEnabled === 'boolean') {
        store.settings.publicRegistrationEnabled = publicRegistrationEnabled;
      }
      if (typeof maintenanceBanner === 'string') {
        store.settings.maintenanceBanner = maintenanceBanner.slice(0, 160);
      }
      if (typeof maintenanceBannerBn === 'string') {
        store.settings.maintenanceBannerBn = maintenanceBannerBn.slice(0, 160);
      }
      if (maxDefaultSeats === 6 || maxDefaultSeats === 8) {
        store.settings.maxDefaultSeats = maxDefaultSeats;
      }
      if (typeof strictOwnerVerification === 'boolean') {
        store.settings.strictOwnerVerification = strictOwnerVerification;
      }

      logAudit({
        actor: req.authUser!,
        action: 'Updated platform system settings',
        actionBn: 'প্ল্যাটফর্ম সিস্টেম সেটিংস হালনাগাদ করা হয়েছে',
        target: 'System Settings',
        outcome: 'allowed',
      });

      res.json({ ok: true, settings: store.settings });
    },
  );

  // 11. Protected Owner Console Endpoints
  app.get(
    '/api/v1/owner/dashboard',
    authenticate,
    requireRoles('owner', 'super_admin'),
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const managedRooms =
        actor.platformRole === 'super_admin'
          ? store.rooms
          : store.rooms.filter(
              (r) => r.hostId === actor.id || actor.assignedRoomIds.includes(r.id),
            );
      res.json({
        ok: true,
        owner: sanitizeUserForSelf(actor),
        managedRooms,
      });
    },
  );

  // 12. Assigned Moderator Scope Endpoint
  app.post(
    '/api/v1/moderator/rooms/:roomId/moderate',
    authenticate,
    requireRoles('moderator', 'owner', 'admin', 'super_admin'),
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const roomId = req.params.roomId;
      if (
        actor.platformRole === 'moderator' &&
        !actor.assignedRoomIds.includes(roomId)
      ) {
        logAudit({
          actor,
          action: `Moderator denied access to unassigned room ${roomId}`,
          actionBn: `অননুমোদিত রুম ${roomId} মডারেশনে মডারেটরকে বাধা দেওয়া হয়েছে`,
          target: roomId,
          outcome: 'denied',
        });
        res.status(403).json({ ok: false, error: 'ROOM_MODERATION_NOT_ASSIGNED' });
        return;
      }

      const { action, targetName } = req.body ?? {};
      logAudit({
        actor,
        action: `Room moderation (${String(action ?? 'action')}) in ${roomId}`,
        actionBn: `${roomId} রুমে (${String(action ?? 'action')}) মডারেশন সম্পন্ন`,
        target: String(targetName ?? roomId),
        outcome: 'allowed',
      });

      res.json({ ok: true, roomId, action });
    },
  );

  return { app, store, rateLimiter };
}
