import express, { type NextFunction, type Request, type Response } from 'express';
import {
  hashPassword,
  LoginRateLimiter,
  needsPasswordRehash,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './security.ts';
import {
  createInitialStore,
  getPermanentOwnerEmail,
  isValidEmailOrPhone,
  isValidPaymentPhone,
  normalizeIdentifier,
  normalizePhoneNumber,
  PERMANENT_OWNER_ID,
  sanitizeUserForAdmin,
  sanitizeUserForSelf,
  saveStore,
  toAsciiDigits,
  type AdminPermissionHistoryRecord,
  type AdminPermissionRequestRecord,
  type DiamondPackageRecord,
  type PaymentRequestRecord,
  type ServerDiamondTransaction,
  type ServerPlatformRole,
  type ServerStore,
  type ServerUserRecord,
} from './store.ts';

interface AuthenticatedRequest extends Request {
  authUser?: ServerUserRecord;
  authJti?: string;
}

function isSafeAvatarUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) return true;
  if (trimmed.startsWith('data:image/') && trimmed.length < 2_500_000) return true;
  return false;
}

function cleanDisplayPhone(input: string): string {
  return toAsciiDigits(input).trim().replace(/[\s()-]/g, '');
}

function findUserByIdentifier(
  store: ServerStore,
  rawInput: string,
): ServerUserRecord | undefined {
  const normalized = normalizeIdentifier(rawInput);
  return store.users.find(
    (u) => normalizeIdentifier(u.phoneOrEmail) === normalized,
  );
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
    if (store.auditLogs.length > 150) {
      store.auditLogs.length = 150;
    }
  };

  const logPermissionHistory = (
    params: Omit<AdminPermissionHistoryRecord, 'id' | 'timestamp'>,
  ) => {
    store.adminPermissionHistory.unshift({
      id: `permh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...params,
    });
    if (store.adminPermissionHistory.length > 300) {
      store.adminPermissionHistory.length = 300;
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
        saveStore(store);
        res.status(403).json({ ok: false, error: 'FORBIDDEN_INSUFFICIENT_ROLE' });
        return;
      }
      next();
    };

  const requirePasswordChanged = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    if (req.authUser?.mustChangePassword) {
      res.status(403).json({ ok: false, error: 'PASSWORD_CHANGE_REQUIRED' });
      return;
    }
    next();
  };

  const requireOwnerApprovedStaff = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    const user = req.authUser;
    if (!user) {
      res.status(401).json({ ok: false, error: 'AUTH_REQUIRED' });
      return;
    }
    if (user.platformRole === 'owner') {
      next();
      return;
    }
    if (
      (user.platformRole === 'super_admin' ||
        user.platformRole === 'admin' ||
        user.platformRole === 'moderator') &&
      (!user.approvedByOwner || user.adminApprovalStatus !== 'approved')
    ) {
      logAudit({
        actor: user,
        action: `Blocked unapproved ${user.platformRole} access on ${req.method} ${req.path}`,
        actionBn: `ওনারের অনুমোদন ছাড়া ${user.platformRole} অ্যাক্সেস প্রতিরোধ করা হয়েছে`,
        target: user.bondhuId,
        outcome: 'denied',
      });
      saveStore(store);
      res.status(403).json({ ok: false, error: 'OWNER_APPROVAL_REQUIRED' });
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
    // Public Admin self-registration/bootstrap is permanently disabled; only Owner Rakib creates/approves Admins.
    res.json({
      ok: true,
      adminSetupRequired: false,
      publicRegistrationEnabled: store.settings.publicRegistrationEnabled,
      maintenanceBanner: store.settings.maintenanceBanner,
      maintenanceBannerBn: store.settings.maintenanceBannerBn,
    });
  });

  app.get('/api/v1/payments/config', (_req, res) => {
    res.json({
      ok: true,
      paymentSettings: store.paymentSettings,
      packages: store.diamondPackages.filter((p) => p.active),
    });
  });

  // 2. Public Super Admin Registration/Bootstrap is Permanently Disabled (Owner Approval Required)
  app.post('/api/v1/auth/admin/bootstrap', (_req, res) => {
    logAudit({
      actor: null,
      action: 'Blocked unauthorized public Super Admin bootstrap attempt',
      actionBn: 'ওনারের অনুমতি ছাড়া পাবলিক সুপার অ্যাডমিন তৈরি করার চেষ্টা প্রতিহত হয়েছে',
      target: 'Admin Bootstrap',
      outcome: 'denied',
    });
    saveStore(store);
    res.status(403).json({ ok: false, error: 'OWNER_APPROVAL_REQUIRED' });
  });

  // 3. Public User Registration (strictly rejects privileged role fields)
  app.post('/api/v1/auth/register', (req, res) => {
    if (!store.settings.publicRegistrationEnabled) {
      res.status(403).json({ ok: false, error: 'REGISTRATION_DISABLED' });
      return;
    }

    const body = req.body ?? {};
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
      saveStore(store);
      res.status(403).json({ ok: false, error: 'PRIVILEGED_REGISTRATION_FORBIDDEN' });
      return;
    }

    const { name, phoneOrEmail, password, city, avatar } = body;
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ ok: false, error: 'INVALID_NAME' });
      return;
    }
    if (typeof phoneOrEmail !== 'string' || !isValidEmailOrPhone(phoneOrEmail)) {
      res.status(400).json({ ok: false, error: 'INVALID_IDENTIFIER' });
      return;
    }
    if (typeof password !== 'string' || password.trim().length < 6) {
      res.status(400).json({ ok: false, error: 'WEAK_PASSWORD' });
      return;
    }

    const normalizedId = normalizeIdentifier(phoneOrEmail);
    if (normalizedId === getPermanentOwnerEmail()) {
      logAudit({
        actor: null,
        action: `Blocked registration attempt using Permanent Owner email (${normalizedId})`,
        actionBn: 'স্থায়ী ওনারের ইমেইল দিয়ে নিবন্ধন প্রচেষ্টা প্রতিহত হয়েছে',
        target: normalizedId,
        outcome: 'denied',
      });
      saveStore(store);
      res.status(403).json({ ok: false, error: 'PERMANENT_OWNER_EMAIL_RESERVED' });
      return;
    }
    if (store.users.some((u) => normalizeIdentifier(u.phoneOrEmail) === normalizedId)) {
      res.status(409).json({ ok: false, error: 'ACCOUNT_ALREADY_EXISTS' });
      return;
    }

    const safeAvatar = isSafeAvatarUrl(avatar)
      ? avatar
      : '/src/assets/images/avatar_user_2_1796810499485.jpg';
    const cleanCity =
      typeof city === 'string' && city.trim() ? city.trim().slice(0, 60) : 'Dhaka';

    const newUser: ServerUserRecord = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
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

    const welcomeTx: ServerDiamondTransaction = {
      id: `tx-reg-${Date.now()}`,
      userId: newUser.id,
      userName: newUser.name,
      userBondhuId: newUser.bondhuId,
      type: 'bonus',
      title: 'Welcome Member Grant',
      titleBn: 'নতুন সদস্য স্বাগতম বোনাস',
      amount: 500,
      balanceAfter: 500,
      timestamp: new Date().toISOString(),
    };

    store.users.push(newUser);
    store.transactions.unshift(welcomeTx);
    saveStore(store);

    const session = signSessionToken(newUser.id, newUser.tokenVersion);
    res.status(201).json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(newUser),
    });
  });

  // 4. Standard User Login (supports email, +880, 017, spaces, Bengali digits)
  app.post('/api/v1/auth/login', (req, res) => {
    const { phoneOrEmail, password } = req.body ?? {};
    if (
      typeof phoneOrEmail !== 'string' ||
      !isValidEmailOrPhone(phoneOrEmail) ||
      typeof password !== 'string' ||
      password.trim().length < 6
    ) {
      res.status(400).json({ ok: false, error: 'INVALID_CREDENTIALS_FORMAT' });
      return;
    }

    const identifier = normalizeIdentifier(phoneOrEmail);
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

    const user = findUserByIdentifier(store, phoneOrEmail);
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

    if (needsPasswordRehash(user.passwordHash)) {
      user.passwordHash = hashPassword(password);
      saveStore(store);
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

    const identifier = normalizeIdentifier(phoneOrEmail);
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
      saveStore(store);
      res.status(429).json({
        ok: false,
        error: 'RATE_LIMITED',
        retryAfterSec: rateCheck.retryAfterSec,
      });
      return;
    }

    const user = findUserByIdentifier(store, phoneOrEmail);
    const isAdminRole =
      user && (user.platformRole === 'super_admin' || user.platformRole === 'admin');
    const passwordValid =
      Boolean(user?.passwordHash) && verifyPassword(password, user!.passwordHash);

    if (!isAdminRole || !passwordValid) {
      rateLimiter.recordFailure(rateKey);
      logAudit({
        actor: user ?? null,
        action: `Failed protected admin login attempt for ${identifier}`,
        actionBn: `${identifier} এর ব্যর্থ অ্যাডমিন লগইন প্রচেষ্টা`,
        target: 'Admin Portal',
        outcome: 'denied',
      });
      saveStore(store);
      res.status(401).json({ ok: false, error: 'UNAUTHORIZED_ADMIN_LOGIN' });
      return;
    }

    if (!user.approvedByOwner || user.adminApprovalStatus !== 'approved') {
      logAudit({
        actor: user,
        action: `Blocked unapproved admin login attempt (${identifier})`,
        actionBn: `ওনার অনুমোদন ছাড়া অ্যাডমিন লগইন প্রচেষ্টা প্রতিহত হয়েছে (${identifier})`,
        target: 'Admin Portal',
        outcome: 'denied',
      });
      saveStore(store);
      res.status(403).json({ ok: false, error: 'OWNER_APPROVAL_REQUIRED' });
      return;
    }

    if (user.suspended || user.banned) {
      res.status(403).json({
        ok: false,
        error: user.banned ? 'ACCOUNT_BANNED' : 'ACCOUNT_SUSPENDED',
      });
      return;
    }

    if (needsPasswordRehash(user.passwordHash)) {
      user.passwordHash = hashPassword(password);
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
    saveStore(store);

    res.json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(user),
    });
  });

  // 7. Protected Permanent Owner Login (Verified strictly against server-side env email & hashed password)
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

    const identifier = normalizeIdentifier(phoneOrEmail);
    const rateKey = `owner:${getClientIp(req)}:${identifier}`;
    const rateCheck = rateLimiter.check(rateKey);
    if (!rateCheck.allowed) {
      logAudit({
        actor: null,
        action: `Owner login rate-limited for ${identifier}`,
        actionBn: `${identifier} এর জন্য ওনার লগইন সাময়িকভাবে সীমাবদ্ধ করা হয়েছে`,
        target: 'Owner Portal',
        outcome: 'denied',
      });
      saveStore(store);
      res.status(429).json({
        ok: false,
        error: 'RATE_LIMITED',
        retryAfterSec: rateCheck.retryAfterSec,
      });
      return;
    }

    const permanentOwnerEmail = getPermanentOwnerEmail();
    if (identifier !== permanentOwnerEmail) {
      rateLimiter.recordFailure(rateKey);
      logAudit({
        actor: null,
        action: `Rejected non-permanent owner login email (${identifier})`,
        actionBn: `অননুমোদিত ইমেইল দিয়ে ওনার লগইন প্রচেষ্টা বাতিল (${identifier})`,
        target: 'Owner Portal',
        outcome: 'denied',
      });
      saveStore(store);
      res.status(401).json({ ok: false, error: 'UNAUTHORIZED_OWNER_LOGIN' });
      return;
    }

    const user = store.users.find(
      (u) =>
        (u.id === PERMANENT_OWNER_ID || u.platformRole === 'owner') &&
        normalizeIdentifier(u.phoneOrEmail) === permanentOwnerEmail,
    );

    if (!user || !user.passwordHash) {
      res.status(503).json({ ok: false, error: 'OWNER_SECRET_NOT_CONFIGURED' });
      return;
    }

    if (user.platformRole !== 'owner' || !verifyPassword(password, user.passwordHash)) {
      rateLimiter.recordFailure(rateKey);
      logAudit({
        actor: user,
        action: `Rejected invalid password on permanent Owner login (${identifier})`,
        actionBn: `স্থায়ী ওনার লগইনে ভুল পাসওয়ার্ড প্রচেষ্টা বাতিল (${identifier})`,
        target: 'Owner Portal',
        outcome: 'denied',
      });
      saveStore(store);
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

    if (needsPasswordRehash(user.passwordHash)) {
      user.passwordHash = hashPassword(password);
    }

    rateLimiter.reset(rateKey);
    const session = signSessionToken(user.id, user.tokenVersion);
    logAudit({
      actor: user,
      action: 'Permanent Owner login succeeded',
      actionBn: 'স্থায়ী ওনার লগইন সফল হয়েছে',
      target: user.phoneOrEmail,
      outcome: 'allowed',
    });
    saveStore(store);

    res.json({
      ok: true,
      accessToken: session.token,
      expiresInSec: session.expiresInSec,
      user: sanitizeUserForSelf(user),
    });
  });

  // Block any attempt to claim or register an Owner account publicly
  app.post('/api/v1/auth/owner/claim', (_req, res) => {
    res.status(403).json({ ok: false, error: 'OWNER_LOCKED_PERMANENT' });
  });
  app.post('/api/v1/auth/owner/register', (_req, res) => {
    res.status(403).json({ ok: false, error: 'OWNER_LOCKED_PERMANENT' });
  });

  // 8. Authenticated Session, Permission Request, Password Change & Secure Logout
  app.get('/api/v1/auth/me', authenticate, (req: AuthenticatedRequest, res) => {
    res.json({ ok: true, user: sanitizeUserForSelf(req.authUser!) });
  });

  // Standard user submits a pending request for Admin/Moderator review (NEVER activates role until Owner Rakib approves)
  app.post(
    '/api/v1/auth/permission-request',
    authenticate,
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      if (actor.platformRole === 'owner' || actor.platformRole === 'super_admin') {
        res.status(400).json({ ok: false, error: 'ALREADY_PRIVILEGED' });
        return;
      }

      const { requestedRole, reason } = req.body ?? {};
      if (requestedRole !== 'admin' && requestedRole !== 'moderator') {
        res.status(400).json({ ok: false, error: 'INVALID_TARGET_ROLE' });
        return;
      }
      if (actor.platformRole === requestedRole && actor.approvedByOwner) {
        res.status(400).json({ ok: false, error: 'ALREADY_IN_ROLE' });
        return;
      }
      const alreadyPending = store.adminPermissionRequests.some(
        (r) => r.targetUserId === actor.id && r.status === 'pending',
      );
      if (alreadyPending) {
        res.status(409).json({ ok: false, error: 'REQUEST_ALREADY_PENDING' });
        return;
      }

      const cleanReason =
        typeof reason === 'string' && reason.trim() ? reason.trim().slice(0, 180) : undefined;
      const permRequest: AdminPermissionRequestRecord = {
        id: `preq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        targetUserId: actor.id,
        targetName: actor.name,
        targetNameBn: actor.nameBn,
        targetBondhuId: actor.bondhuId,
        targetPhoneOrEmail: actor.phoneOrEmail,
        currentRole: actor.platformRole,
        requestedRole,
        requestedById: actor.id,
        requestedByName: actor.name,
        requestedByRole: actor.platformRole,
        reason: cleanReason,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      actor.adminApprovalStatus = 'pending';
      store.adminPermissionRequests.unshift(permRequest);
      logPermissionHistory({
        targetUserId: actor.id,
        targetName: actor.name,
        targetBondhuId: actor.bondhuId,
        targetPhoneOrEmail: actor.phoneOrEmail,
        previousRole: actor.platformRole,
        newRole: actor.platformRole,
        action: 'requested',
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.platformRole,
        note: `Requested ${requestedRole} approval${cleanReason ? `: ${cleanReason}` : ''}`,
      });
      logAudit({
        actor,
        action: `Submitted pending ${requestedRole} approval request to Owner`,
        actionBn: `ওনারের অনুমোদনের জন্য ${requestedRole} অনুরোধ জমা দিয়েছেন`,
        target: actor.bondhuId,
        outcome: 'allowed',
      });
      saveStore(store);

      res.status(201).json({
        ok: true,
        permissionRequest: permRequest,
        user: sanitizeUserForSelf(actor),
      });
    },
  );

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
    saveStore(store);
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
        if (verifyPassword(newPassword, user.passwordHash)) {
          res.status(400).json({ ok: false, error: 'NEW_PASSWORD_MUST_DIFFER' });
          return;
        }
      }

      user.passwordHash = hashPassword(newPassword);
      user.mustChangePassword = false;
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
      saveStore(store);

      res.json({
        ok: true,
        accessToken: nextSession.token,
        expiresInSec: nextSession.expiresInSec,
        user: sanitizeUserForSelf(user),
      });
    },
  );

  // 9. Protected Self Profile Update
  app.patch(
    '/api/v1/users/me',
    authenticate,
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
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
    saveStore(store);
    res.json({ ok: true, user: sanitizeUserForSelf(user) });
  });

  // 10. User Wallet, Diamond Gifts & Manual Payment Request Endpoints
  app.get('/api/v1/wallet/overview', authenticate, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    res.json({
      ok: true,
      diamonds: user.diamonds,
      paymentSettings: store.paymentSettings,
      packages: store.diamondPackages.filter((p) => p.active),
      paymentRequests: store.paymentRequests.filter((r) => r.userId === user.id),
      transactions: store.transactions.filter((tx) => tx.userId === user.id),
    });
  });

  app.post(
    '/api/v1/wallet/payment-requests',
    authenticate,
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const user = req.authUser!;
      const { packageId, method, senderNumber, trxId } = req.body ?? {};
      if (method !== 'bkash' && method !== 'nagad') {
        res.status(400).json({ ok: false, error: 'INVALID_PAYMENT_METHOD' });
        return;
      }

      const pkg = store.diamondPackages.find((p) => p.id === packageId && p.active);
      if (!pkg) {
        res.status(400).json({ ok: false, error: 'INVALID_OR_INACTIVE_PACKAGE' });
        return;
      }

      if (typeof senderNumber !== 'string' || !isValidPaymentPhone(senderNumber)) {
        res.status(400).json({ ok: false, error: 'INVALID_PAYMENT_PHONE' });
        return;
      }

      const cleanTrxId = typeof trxId === 'string' ? trxId.trim().toUpperCase() : '';
      if (!/^[A-Z0-9]{6,32}$/.test(cleanTrxId)) {
        res.status(400).json({ ok: false, error: 'INVALID_TRX_ID' });
        return;
      }

      const duplicateTrx = store.paymentRequests.some(
        (r) => r.trxId === cleanTrxId && r.status !== 'rejected',
      );
      if (duplicateTrx) {
        res.status(409).json({ ok: false, error: 'DUPLICATE_TRX_ID' });
        return;
      }

      const targetNumber =
        method === 'bkash'
          ? store.paymentSettings.bkashNumber
          : store.paymentSettings.nagadNumber;

      const requestRecord: PaymentRequestRecord = {
        id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: user.id,
        userName: user.name,
        userBondhuId: user.bondhuId,
        userPhoneOrEmail: user.phoneOrEmail,
        packageId: pkg.id,
        packageName: pkg.name,
        packageNameBn: pkg.nameBn,
        diamonds: pkg.diamonds,
        bonusDiamonds: pkg.bonusDiamonds,
        amountBdt: pkg.priceBdt,
        method,
        senderNumber: normalizePhoneNumber(senderNumber),
        trxId: cleanTrxId,
        targetAccountNumber: targetNumber,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      store.paymentRequests.unshift(requestRecord);
      logAudit({
        actor: user,
        action: `Submitted pending ${method} payment request (${cleanTrxId})`,
        actionBn: `${method} পেমেন্ট অনুরোধ জমা দিয়েছেন (TrxID: ${cleanTrxId})`,
        target: pkg.name,
        outcome: 'allowed',
      });
      saveStore(store);

      res.status(201).json({ ok: true, paymentRequest: requestRecord });
    },
  );

  app.post(
    '/api/v1/wallet/gifts/send',
    authenticate,
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const user = req.authUser!;
      const { cost, recipientName, giftName, giftNameBn } = req.body ?? {};
      if (
        typeof cost !== 'number' ||
        !Number.isInteger(cost) ||
        cost <= 0 ||
        cost > 100_000
      ) {
        res.status(400).json({ ok: false, error: 'INVALID_GIFT_AMOUNT' });
        return;
      }
      if (user.diamonds < cost) {
        res.status(400).json({ ok: false, error: 'INSUFFICIENT_DIAMONDS' });
        return;
      }

      const cleanRecipient =
        typeof recipientName === 'string' && recipientName.trim()
          ? recipientName.trim().slice(0, 80)
          : 'Friend';
      const cleanGiftName =
        typeof giftName === 'string' && giftName.trim()
          ? giftName.trim().slice(0, 60)
          : 'Virtual Gift';
      const cleanGiftNameBn =
        typeof giftNameBn === 'string' && giftNameBn.trim()
          ? giftNameBn.trim().slice(0, 60)
          : cleanGiftName;

      user.diamonds -= cost;

      const tx: ServerDiamondTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: user.id,
        userName: user.name,
        userBondhuId: user.bondhuId,
        type: 'gift_sent',
        title: `Sent ${cleanGiftName} to ${cleanRecipient}`,
        titleBn: `${cleanRecipient}-কে ${cleanGiftNameBn} পাঠানো হয়েছে`,
        amount: -cost,
        balanceAfter: user.diamonds,
        timestamp: new Date().toISOString(),
        counterparty: cleanRecipient,
      };

      store.transactions.unshift(tx);
      saveStore(store);

      res.json({
        ok: true,
        newBalance: user.diamonds,
        transaction: tx,
      });
    },
  );

  // 11. Super Admin & Admin Protected Endpoints (Owner approval strictly verified)
  app.get(
    '/api/v1/admin/overview',
    authenticate,
    requireRoles('super_admin', 'admin'),
    requireOwnerApprovedStaff,
    (_req, res) => {
      res.json({
        ok: true,
        users: store.users.map(sanitizeUserForAdmin),
        rooms: store.rooms,
        reports: store.reports,
        settings: store.settings,
        auditLogs: store.auditLogs,
        adminPermissionRequests: store.adminPermissionRequests,
        paymentSettings: store.paymentSettings,
        diamondPackages: store.diamondPackages,
        paymentRequests: store.paymentRequests,
        transactions: store.transactions,
      });
    },
  );

  app.get(
    '/api/v1/admin/audit-logs',
    authenticate,
    requireRoles('super_admin', 'admin'),
    requireOwnerApprovedStaff,
    (_req, res) => {
      res.json({ ok: true, auditLogs: store.auditLogs });
    },
  );

  // Super Admin can nominate an existing user for Owner Rakib's approval (never activates until Owner approves)
  app.post(
    '/api/v1/admin/permission-requests',
    authenticate,
    requireRoles('super_admin'),
    requireOwnerApprovedStaff,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const { userId, requestedRole, reason, assignedRoomIds } = req.body ?? {};
      if (
        requestedRole !== 'admin' &&
        requestedRole !== 'super_admin' &&
        requestedRole !== 'moderator'
      ) {
        res.status(400).json({ ok: false, error: 'INVALID_TARGET_ROLE' });
        return;
      }

      const target = store.users.find((u) => u.id === userId);
      if (!target) {
        res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
        return;
      }
      if (target.platformRole === 'owner' || target.id === PERMANENT_OWNER_ID) {
        res.status(403).json({ ok: false, error: 'OWNER_LOCKED_PERMANENT' });
        return;
      }
      const alreadyPending = store.adminPermissionRequests.some(
        (r) => r.targetUserId === target.id && r.status === 'pending',
      );
      if (alreadyPending) {
        res.status(409).json({ ok: false, error: 'REQUEST_ALREADY_PENDING' });
        return;
      }

      const cleanReason =
        typeof reason === 'string' && reason.trim() ? reason.trim().slice(0, 180) : undefined;
      const rooms = Array.isArray(assignedRoomIds)
        ? assignedRoomIds.filter((x): x is string => typeof x === 'string').slice(0, 10)
        : undefined;

      const permRequest: AdminPermissionRequestRecord = {
        id: `preq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        targetUserId: target.id,
        targetName: target.name,
        targetNameBn: target.nameBn,
        targetBondhuId: target.bondhuId,
        targetPhoneOrEmail: target.phoneOrEmail,
        currentRole: target.platformRole,
        requestedRole,
        requestedById: actor.id,
        requestedByName: actor.name,
        requestedByRole: actor.platformRole,
        reason: cleanReason,
        assignedRoomIds: rooms,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      if (target.platformRole === 'user') {
        target.adminApprovalStatus = 'pending';
      }
      store.adminPermissionRequests.unshift(permRequest);

      logPermissionHistory({
        targetUserId: target.id,
        targetName: target.name,
        targetBondhuId: target.bondhuId,
        targetPhoneOrEmail: target.phoneOrEmail,
        previousRole: target.platformRole,
        newRole: target.platformRole,
        action: 'requested',
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.platformRole,
        note: `Super Admin nominated ${target.name} for ${requestedRole} (awaiting Owner Rakib approval)`,
      });
      logAudit({
        actor,
        action: `Submitted ${requestedRole} approval request for ${target.name} to Permanent Owner`,
        actionBn: `${target.nameBn}-এর জন্য ${requestedRole} অনুমোদনের অনুরোধ ওনারের কাছে পাঠানো হয়েছে`,
        target: target.bondhuId,
        outcome: 'allowed',
      });
      saveStore(store);

      res.status(201).json({ ok: true, permissionRequest: permRequest });
    },
  );

  app.patch(
    '/api/v1/admin/users/:userId/moderation',
    authenticate,
    requireRoles('super_admin', 'admin'),
    requireOwnerApprovedStaff,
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
      if (target.platformRole === 'owner' || target.id === PERMANENT_OWNER_ID) {
        logAudit({
          actor,
          action: `${actor.platformRole} blocked from modifying Permanent Owner`,
          actionBn: 'স্থায়ী ওনারের অনুমতি ছাড়া ওনার অ্যাকাউন্ট পরিবর্তন প্রতিহত হয়েছে',
          target: target.bondhuId,
          outcome: 'denied',
        });
        saveStore(store);
        res.status(403).json({ ok: false, error: 'CANNOT_MODIFY_PERMANENT_OWNER' });
        return;
      }
      if (
        target.platformRole === 'super_admin' ||
        target.platformRole === 'admin' ||
        target.platformRole === 'moderator'
      ) {
        logPermissionHistory({
          targetUserId: target.id,
          targetName: target.name,
          targetBondhuId: target.bondhuId,
          targetPhoneOrEmail: target.phoneOrEmail,
          previousRole: target.platformRole,
          newRole: target.platformRole,
          action: 'blocked_attempt',
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.platformRole,
          note: `Blocked ${actor.platformRole} from altering ${target.platformRole} authority without Owner approval`,
        });
        logAudit({
          actor,
          action: `Blocked ${actor.platformRole} from modifying ${target.platformRole} without Owner approval`,
          actionBn: `ওনারের অনুমতি ছাড়া ${target.platformRole}-এর ক্ষমতা পরিবর্তন প্রতিহত হয়েছে`,
          target: target.bondhuId,
          outcome: 'denied',
        });
        saveStore(store);
        res.status(403).json({ ok: false, error: 'OWNER_APPROVAL_REQUIRED' });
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
      saveStore(store);

      res.json({ ok: true, user: sanitizeUserForAdmin(target) });
    },
  );

  // Blocked for Super Admin: ONLY Permanent Owner Rakib can assign or change Admin / Super Admin / Moderator roles
  app.patch(
    '/api/v1/admin/users/:userId/role',
    authenticate,
    requireRoles('super_admin', 'admin', 'moderator'),
    requireOwnerApprovedStaff,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const target = store.users.find((u) => u.id === req.params.userId);
      const requestedRole = String(req.body?.role ?? 'unknown');

      if (target) {
        logPermissionHistory({
          targetUserId: target.id,
          targetName: target.name,
          targetBondhuId: target.bondhuId,
          targetPhoneOrEmail: target.phoneOrEmail,
          previousRole: target.platformRole,
          newRole: target.platformRole,
          action: 'blocked_attempt',
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.platformRole,
          note: `Blocked ${actor.platformRole} attempt to change role to ${requestedRole} without Owner approval`,
        });
      }

      logAudit({
        actor,
        action: `Blocked ${actor.platformRole} role assignment (${requestedRole}) without Owner approval`,
        actionBn: `ওনারের অনুমতি ছাড়া ${requestedRole} নিয়োগ/পরিবর্তন প্রচেষ্টা প্রতিহত হয়েছে`,
        target: target?.bondhuId ?? req.params.userId,
        outcome: 'denied',
      });
      saveStore(store);

      if (
        target &&
        (target.platformRole === 'owner' ||
          target.id === PERMANENT_OWNER_ID ||
          requestedRole === 'owner')
      ) {
        res.status(403).json({ ok: false, error: 'OWNER_LOCKED_PERMANENT' });
        return;
      }

      res.status(403).json({ ok: false, error: 'OWNER_APPROVAL_REQUIRED' });
    },
  );

  // Permanent Owner Lock: Even Super Admin cannot appoint or remove Owner
  app.post(
    '/api/v1/admin/users/:userId/owner',
    authenticate,
    requireRoles('super_admin'),
    requireOwnerApprovedStaff,
    (req: AuthenticatedRequest, res) => {
      logAudit({
        actor: req.authUser!,
        action: 'Blocked attempt to appoint another Owner (Owner permanently locked)',
        actionBn: 'স্থায়ী ওনার লক থাকায় নতুন ওনার নিয়োগের চেষ্টা প্রতিহত হয়েছে',
        target: req.params.userId,
        outcome: 'denied',
      });
      saveStore(store);
      res.status(403).json({ ok: false, error: 'OWNER_LOCKED_PERMANENT' });
    },
  );

  app.delete(
    '/api/v1/admin/users/:userId/owner',
    authenticate,
    requireRoles('super_admin'),
    requireOwnerApprovedStaff,
    (req: AuthenticatedRequest, res) => {
      logAudit({
        actor: req.authUser!,
        action: 'Blocked attempt to remove Permanent Owner without Owner consent',
        actionBn: 'ওনারের অনুমতি ছাড়া স্থায়ী ওনার অপসারণের চেষ্টা প্রতিহত হয়েছে',
        target: req.params.userId,
        outcome: 'denied',
      });
      saveStore(store);
      res.status(403).json({ ok: false, error: 'OWNER_LOCKED_PERMANENT' });
    },
  );

  app.post(
    '/api/v1/admin/rooms/:roomId/close',
    authenticate,
    requireRoles('super_admin', 'admin'),
    requireOwnerApprovedStaff,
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
      saveStore(store);
      res.json({ ok: true, room });
    },
  );

  app.patch(
    '/api/v1/admin/reports/:reportId',
    authenticate,
    requireRoles('super_admin', 'admin'),
    requireOwnerApprovedStaff,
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
      saveStore(store);
      res.json({ ok: true, report });
    },
  );

  // Super Admin Only: System Settings
  app.patch(
    '/api/v1/admin/settings',
    authenticate,
    requireRoles('super_admin'),
    requireOwnerApprovedStaff,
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
      saveStore(store);

      res.json({ ok: true, settings: store.settings });
    },
  );

  // 12. Protected Owner Console Endpoints (Users, Admin/Moderator Governance, Payments, Diamonds)
  app.get(
    '/api/v1/owner/dashboard',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const managedRooms = store.rooms.filter(
        (r) => r.hostId === actor.id || actor.assignedRoomIds.includes(r.id),
      );
      res.json({
        ok: true,
        owner: sanitizeUserForSelf(actor),
        managedRooms,
        users: store.users.map(sanitizeUserForAdmin),
        paymentSettings: store.paymentSettings,
        diamondPackages: store.diamondPackages,
        paymentRequests: store.paymentRequests,
        transactions: store.transactions,
        adminPermissionRequests: store.adminPermissionRequests,
        adminPermissionHistory: store.adminPermissionHistory,
        auditLogs: store.auditLogs,
      });
    },
  );

  app.get(
    '/api/v1/owner/users',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req, res) => {
      const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      const filtered = q
        ? store.users.filter(
            (u) =>
              u.name.toLowerCase().includes(q) ||
              u.nameBn.toLowerCase().includes(q) ||
              u.bondhuId.toLowerCase().includes(q) ||
              u.phoneOrEmail.toLowerCase().includes(q),
          )
        : store.users;
      res.json({ ok: true, users: filtered.map(sanitizeUserForAdmin) });
    },
  );

  app.patch(
    '/api/v1/owner/users/:userId/moderation',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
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
      if (target.platformRole === 'owner' || target.id === PERMANENT_OWNER_ID) {
        logAudit({
          actor,
          action: 'Blocked moderation attempt on Permanent Owner',
          actionBn: 'স্থায়ী ওনার অ্যাকাউন্ট পরিবর্তন প্রতিহত হয়েছে',
          target: target.bondhuId,
          outcome: 'denied',
        });
        saveStore(store);
        res.status(403).json({ ok: false, error: 'CANNOT_MODIFY_PERMANENT_OWNER' });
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
        action: `Owner moderation (${action}) applied to ${target.name}`,
        actionBn: `ওনার কর্তৃক ${target.nameBn}-এর উপর (${action}) কার্যকর হয়েছে`,
        target: target.bondhuId,
        outcome: 'allowed',
      });
      saveStore(store);
      res.json({ ok: true, user: sanitizeUserForAdmin(target) });
    },
  );

  // Owner Only: Create New Admin / Super Admin / Moderator OR Directly Appoint Existing User
  app.post(
    '/api/v1/owner/staff/create',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const { mode, userId, name, phoneOrEmail, password, role, assignedRoomIds, note } =
        req.body ?? {};

      if (role !== 'admin' && role !== 'super_admin' && role !== 'moderator') {
        res.status(400).json({ ok: false, error: 'INVALID_TARGET_ROLE' });
        return;
      }

      const cleanRooms = Array.isArray(assignedRoomIds)
        ? assignedRoomIds.filter((x): x is string => typeof x === 'string').slice(0, 10)
        : role === 'moderator'
        ? ['room-1', 'room-2']
        : ['room-1', 'room-2', 'room-3', 'room-4'];
      const cleanNote =
        typeof note === 'string' && note.trim() ? note.trim().slice(0, 160) : undefined;
      const nowIso = new Date().toISOString();

      if (mode === 'existing' || (typeof userId === 'string' && userId.trim().length > 0)) {
        const target = store.users.find((u) => u.id === userId);
        if (!target) {
          res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
          return;
        }
        if (target.platformRole === 'owner' || target.id === PERMANENT_OWNER_ID) {
          res.status(403).json({ ok: false, error: 'CANNOT_MODIFY_PERMANENT_OWNER' });
          return;
        }

        const prevRole = target.platformRole;
        target.platformRole = role;
        target.adminApprovalStatus = 'approved';
        target.approvedByOwner = true;
        target.approvedBy = actor.name;
        target.approvedAt = nowIso;
        target.verified = true;
        target.tokenVersion += 1;
        target.assignedRoomIds = cleanRooms;

        // Auto-resolve any pending permission requests for this target
        for (const reqItem of store.adminPermissionRequests) {
          if (reqItem.targetUserId === target.id && reqItem.status === 'pending') {
            reqItem.status = 'approved';
            reqItem.reviewedBy = actor.name;
            reqItem.reviewNote = cleanNote ?? 'Approved directly by Permanent Owner Rakib';
            reqItem.reviewedAt = nowIso;
          }
        }

        const histAction =
          role === 'super_admin'
            ? 'created_super_admin'
            : role === 'admin'
            ? 'created_admin'
            : 'created_moderator';

        logPermissionHistory({
          targetUserId: target.id,
          targetName: target.name,
          targetBondhuId: target.bondhuId,
          targetPhoneOrEmail: target.phoneOrEmail,
          previousRole: prevRole,
          newRole: role,
          action: histAction,
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.platformRole,
          note: cleanNote ?? `Approved ${role} by Permanent Owner`,
        });
        logAudit({
          actor,
          action: `Owner appointed ${target.name} as ${role}`,
          actionBn: `ওনার ${target.nameBn}-কে ${role} হিসেবে অনুমোদন ও নিয়োগ দিয়েছেন`,
          target: target.bondhuId,
          outcome: 'allowed',
        });
        saveStore(store);
        res.status(200).json({ ok: true, user: sanitizeUserForAdmin(target) });
        return;
      }

      // Create brand new privileged staff account
      if (typeof name !== 'string' || name.trim().length < 2) {
        res.status(400).json({ ok: false, error: 'INVALID_NAME' });
        return;
      }
      if (typeof phoneOrEmail !== 'string' || !isValidEmailOrPhone(phoneOrEmail)) {
        res.status(400).json({ ok: false, error: 'INVALID_IDENTIFIER' });
        return;
      }
      if (typeof password !== 'string' || password.trim().length < 8) {
        res.status(400).json({ ok: false, error: 'WEAK_ADMIN_PASSWORD' });
        return;
      }

      const normalizedId = normalizeIdentifier(phoneOrEmail);
      if (normalizedId === getPermanentOwnerEmail()) {
        res.status(403).json({ ok: false, error: 'PERMANENT_OWNER_EMAIL_RESERVED' });
        return;
      }
      if (store.users.some((u) => normalizeIdentifier(u.phoneOrEmail) === normalizedId)) {
        res.status(409).json({ ok: false, error: 'ACCOUNT_ALREADY_EXISTS' });
        return;
      }

      const cleanName = name.trim().slice(0, 80);
      const staffUser: ServerUserRecord = {
        id: `u-staff-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        bondhuId: `CB-${Math.floor(10000 + Math.random() * 89999)}`,
        name: cleanName,
        nameBn: cleanName,
        phoneOrEmail: normalizedId,
        passwordHash: hashPassword(password),
        avatar: '/src/assets/images/avatar_user_3_1796810499713.jpg',
        bio: `Owner-approved ${role} on Chat Bondhu.`,
        bioBn: `স্থায়ী ওনার কর্তৃক অনুমোদিত ${role}।`,
        city: 'Dhaka',
        cityBn: 'ঢাকা',
        platformRole: role,
        vipTier: role === 'moderator' ? 'gold' : 'royal',
        diamonds: role === 'moderator' ? 1000 : 2500,
        friendsCount: 10,
        followersCount: 120,
        giftsReceivedCount: 0,
        joinedAt: nowIso.slice(0, 10),
        status: 'online',
        verified: true,
        suspended: false,
        banned: false,
        tokenVersion: 1,
        adminApprovalStatus: 'approved',
        approvedByOwner: true,
        approvedBy: actor.name,
        approvedAt: nowIso,
        assignedRoomIds: cleanRooms,
      };

      store.users.push(staffUser);
      const histAction =
        role === 'super_admin'
          ? 'created_super_admin'
          : role === 'admin'
          ? 'created_admin'
          : 'created_moderator';

      logPermissionHistory({
        targetUserId: staffUser.id,
        targetName: staffUser.name,
        targetBondhuId: staffUser.bondhuId,
        targetPhoneOrEmail: staffUser.phoneOrEmail,
        previousRole: 'user',
        newRole: role,
        action: histAction,
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.platformRole,
        note: cleanNote ?? `Created ${role} account by Permanent Owner`,
      });
      logAudit({
        actor,
        action: `Owner created new ${role} account for ${staffUser.name}`,
        actionBn: `ওনার নতুন ${role} অ্যাকাউন্ট (${staffUser.nameBn}) তৈরি করেছেন`,
        target: staffUser.bondhuId,
        outcome: 'allowed',
      });
      saveStore(store);

      res.status(201).json({ ok: true, user: sanitizeUserForAdmin(staffUser) });
    },
  );

  // Owner Only: Approve or Reject Pending Admin / Super Admin / Moderator Permission Request
  app.post(
    '/api/v1/owner/permission-requests/:requestId/review',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const permReq = store.adminPermissionRequests.find(
        (r) => r.id === req.params.requestId,
      );
      if (!permReq) {
        res.status(404).json({ ok: false, error: 'PERMISSION_REQUEST_NOT_FOUND' });
        return;
      }
      if (permReq.status !== 'pending') {
        res.status(400).json({ ok: false, error: 'PERMISSION_REQUEST_ALREADY_REVIEWED' });
        return;
      }

      const { decision, note, assignedRoomIds } = req.body ?? {};
      if (decision !== 'approved' && decision !== 'rejected') {
        res.status(400).json({ ok: false, error: 'INVALID_DECISION' });
        return;
      }

      const target = store.users.find((u) => u.id === permReq.targetUserId);
      if (!target) {
        res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
        return;
      }
      if (target.platformRole === 'owner' || target.id === PERMANENT_OWNER_ID) {
        res.status(403).json({ ok: false, error: 'CANNOT_MODIFY_PERMANENT_OWNER' });
        return;
      }

      const nowIso = new Date().toISOString();
      const cleanNote =
        typeof note === 'string' && note.trim() ? note.trim().slice(0, 160) : undefined;
      const prevRole = target.platformRole;

      permReq.status = decision;
      permReq.reviewedBy = actor.name;
      permReq.reviewNote = cleanNote;
      permReq.reviewedAt = nowIso;

      if (decision === 'approved') {
        target.platformRole = permReq.requestedRole;
        target.adminApprovalStatus = 'approved';
        target.approvedByOwner = true;
        target.approvedBy = actor.name;
        target.approvedAt = nowIso;
        target.verified = true;
        target.tokenVersion += 1;
        if (permReq.requestedRole === 'moderator') {
          const rooms = Array.isArray(assignedRoomIds)
            ? assignedRoomIds.filter((x): x is string => typeof x === 'string')
            : permReq.assignedRoomIds ?? ['room-1', 'room-2'];
          target.assignedRoomIds = rooms;
        } else {
          target.assignedRoomIds = ['room-1', 'room-2', 'room-3', 'room-4'];
        }
      } else {
        if (target.platformRole === 'user') {
          target.adminApprovalStatus = 'rejected';
          target.approvedByOwner = false;
        }
      }

      logPermissionHistory({
        targetUserId: target.id,
        targetName: target.name,
        targetBondhuId: target.bondhuId,
        targetPhoneOrEmail: target.phoneOrEmail,
        previousRole: prevRole,
        newRole: target.platformRole,
        action: decision === 'approved' ? 'approved' : 'rejected',
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.platformRole,
        note: cleanNote ?? `${decision} ${permReq.requestedRole} request`,
      });
      logAudit({
        actor,
        action: `Owner ${decision} ${permReq.requestedRole} request for ${target.name}`,
        actionBn: `ওনার ${target.nameBn}-এর ${permReq.requestedRole} অনুরোধ ${decision === 'approved' ? 'অনুমোদন' : 'প্রত্যাখ্যান'} করেছেন`,
        target: target.bondhuId,
        outcome: 'allowed',
      });
      saveStore(store);

      res.json({
        ok: true,
        permissionRequest: permReq,
        user: sanitizeUserForAdmin(target),
      });
    },
  );

  // Owner Only: Remove Admin / Super Admin / Moderator Authority Immediately
  app.delete(
    '/api/v1/owner/staff/:userId',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const target = store.users.find((u) => u.id === req.params.userId);
      if (!target) {
        res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
        return;
      }
      if (target.platformRole === 'owner' || target.id === PERMANENT_OWNER_ID) {
        res.status(403).json({ ok: false, error: 'CANNOT_MODIFY_PERMANENT_OWNER' });
        return;
      }
      if (
        target.platformRole !== 'admin' &&
        target.platformRole !== 'super_admin' &&
        target.platformRole !== 'moderator'
      ) {
        res.status(400).json({ ok: false, error: 'NOT_PRIVILEGED_STAFF' });
        return;
      }

      const prevRole = target.platformRole;
      target.platformRole = 'user';
      target.adminApprovalStatus = 'revoked';
      target.approvedByOwner = false;
      target.approvedBy = undefined;
      target.approvedAt = undefined;
      target.assignedRoomIds = [];
      target.tokenVersion += 1;

      logPermissionHistory({
        targetUserId: target.id,
        targetName: target.name,
        targetBondhuId: target.bondhuId,
        targetPhoneOrEmail: target.phoneOrEmail,
        previousRole: prevRole,
        newRole: 'user',
        action: prevRole === 'moderator' ? 'removed_moderator' : 'removed_admin',
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.platformRole,
        note: `Revoked ${prevRole} permissions by Permanent Owner`,
      });
      logAudit({
        actor,
        action: `Owner removed ${prevRole} privileges from ${target.name}`,
        actionBn: `ওনার ${target.nameBn}-এর ${prevRole} ক্ষমতা বাতিল করেছেন`,
        target: target.bondhuId,
        outcome: 'allowed',
      });
      saveStore(store);

      res.json({ ok: true, user: sanitizeUserForAdmin(target) });
    },
  );

  app.patch(
    '/api/v1/owner/payment-settings',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const { bkashNumber, nagadNumber, whatsappNumber } = req.body ?? {};
      if (
        typeof bkashNumber !== 'string' ||
        !isValidPaymentPhone(bkashNumber) ||
        typeof nagadNumber !== 'string' ||
        !isValidPaymentPhone(nagadNumber) ||
        typeof whatsappNumber !== 'string' ||
        !isValidPaymentPhone(whatsappNumber)
      ) {
        res.status(400).json({ ok: false, error: 'INVALID_PAYMENT_PHONE' });
        return;
      }

      store.paymentSettings = {
        bkashNumber: cleanDisplayPhone(bkashNumber),
        nagadNumber: cleanDisplayPhone(nagadNumber),
        whatsappNumber: cleanDisplayPhone(whatsappNumber),
        updatedAt: new Date().toISOString(),
        updatedBy: actor.name,
      };

      logAudit({
        actor,
        action: 'Updated bKash, Nagad & WhatsApp payment settings',
        actionBn: 'বিকাশ, নগদ ও হোয়াটসঅ্যাপ পেমেন্ট নম্বর হালনাগাদ করা হয়েছে',
        target: `bKash:${store.paymentSettings.bkashNumber} / WA:${store.paymentSettings.whatsappNumber}`,
        outcome: 'allowed',
      });
      saveStore(store);

      res.json({ ok: true, paymentSettings: store.paymentSettings });
    },
  );

  app.post(
    '/api/v1/owner/packages',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const { name, nameBn, diamonds, bonusDiamonds, priceBdt, active } = req.body ?? {};
      const cleanName = typeof name === 'string' ? name.trim() : '';
      const cleanNameBn = typeof nameBn === 'string' && nameBn.trim() ? nameBn.trim() : cleanName;

      if (
        !cleanName ||
        typeof diamonds !== 'number' ||
        !Number.isInteger(diamonds) ||
        diamonds <= 0 ||
        typeof priceBdt !== 'number' ||
        priceBdt <= 0
      ) {
        res.status(400).json({ ok: false, error: 'INVALID_PACKAGE_DATA' });
        return;
      }

      const bonus =
        typeof bonusDiamonds === 'number' && Number.isInteger(bonusDiamonds) && bonusDiamonds >= 0
          ? bonusDiamonds
          : 0;

      const pkg: DiamondPackageRecord = {
        id: `pkg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: cleanName.slice(0, 80),
        nameBn: cleanNameBn.slice(0, 80),
        diamonds,
        bonusDiamonds: bonus,
        priceBdt: Math.round(priceBdt),
        active: typeof active === 'boolean' ? active : true,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      store.diamondPackages.push(pkg);
      logAudit({
        actor,
        action: `Created diamond package "${pkg.name}" (${pkg.diamonds}D / ৳${pkg.priceBdt})`,
        actionBn: `নতুন ডায়মন্ড প্যাকেজ "${pkg.nameBn}" তৈরি করা হয়েছে`,
        target: pkg.id,
        outcome: 'allowed',
      });
      saveStore(store);

      res.status(201).json({ ok: true, package: pkg });
    },
  );

  app.patch(
    '/api/v1/owner/packages/:packageId',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const pkg = store.diamondPackages.find((p) => p.id === req.params.packageId);
      if (!pkg) {
        res.status(404).json({ ok: false, error: 'PACKAGE_NOT_FOUND' });
        return;
      }

      const { name, nameBn, diamonds, bonusDiamonds, priceBdt, active } = req.body ?? {};
      if (typeof name === 'string' && name.trim()) pkg.name = name.trim().slice(0, 80);
      if (typeof nameBn === 'string' && nameBn.trim()) pkg.nameBn = nameBn.trim().slice(0, 80);
      if (typeof diamonds === 'number') {
        if (!Number.isInteger(diamonds) || diamonds <= 0) {
          res.status(400).json({ ok: false, error: 'INVALID_PACKAGE_DATA' });
          return;
        }
        pkg.diamonds = diamonds;
      }
      if (typeof bonusDiamonds === 'number') {
        if (!Number.isInteger(bonusDiamonds) || bonusDiamonds < 0) {
          res.status(400).json({ ok: false, error: 'INVALID_PACKAGE_DATA' });
          return;
        }
        pkg.bonusDiamonds = bonusDiamonds;
      }
      if (typeof priceBdt === 'number') {
        if (priceBdt <= 0) {
          res.status(400).json({ ok: false, error: 'INVALID_PACKAGE_DATA' });
          return;
        }
        pkg.priceBdt = Math.round(priceBdt);
      }
      if (typeof active === 'boolean') {
        pkg.active = active;
      }

      logAudit({
        actor,
        action: `Updated diamond package "${pkg.name}" (active=${pkg.active})`,
        actionBn: `ডায়মন্ড প্যাকেজ "${pkg.nameBn}" হালনাগাদ হয়েছে`,
        target: pkg.id,
        outcome: 'allowed',
      });
      saveStore(store);

      res.json({ ok: true, package: pkg });
    },
  );

  app.post(
    '/api/v1/owner/diamonds/adjust',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const { userId, action, amount, reason } = req.body ?? {};
      if (action !== 'free_grant' && action !== 'add' && action !== 'deduct') {
        res.status(400).json({ ok: false, error: 'INVALID_DIAMOND_ACTION' });
        return;
      }
      if (
        typeof amount !== 'number' ||
        !Number.isInteger(amount) ||
        amount <= 0 ||
        amount > 1_000_000
      ) {
        res.status(400).json({ ok: false, error: 'INVALID_DIAMOND_AMOUNT' });
        return;
      }

      const target = store.users.find((u) => u.id === userId);
      if (!target) {
        res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
        return;
      }
      if (action === 'deduct' && target.diamonds < amount) {
        res.status(400).json({ ok: false, error: 'INSUFFICIENT_USER_BALANCE' });
        return;
      }

      const delta = action === 'deduct' ? -amount : amount;
      target.diamonds += delta;

      const cleanReason =
        typeof reason === 'string' && reason.trim() ? reason.trim().slice(0, 120) : '';
      const txTitle =
        action === 'free_grant'
          ? `Free Diamond Grant${cleanReason ? `: ${cleanReason}` : ''}`
          : action === 'add'
          ? `Owner Added Diamonds${cleanReason ? `: ${cleanReason}` : ''}`
          : `Owner Deducted Diamonds${cleanReason ? `: ${cleanReason}` : ''}`;
      const txTitleBn =
        action === 'free_grant'
          ? `ফ্রি ডায়মন্ড উপহার${cleanReason ? `: ${cleanReason}` : ''}`
          : action === 'add'
          ? `ওনার কর্তৃক ডায়মন্ড যোগ${cleanReason ? `: ${cleanReason}` : ''}`
          : `ওনার কর্তৃক ডায়মন্ড কর্তন${cleanReason ? `: ${cleanReason}` : ''}`;

      const tx: ServerDiamondTransaction = {
        id: `tx-adj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: target.id,
        userName: target.name,
        userBondhuId: target.bondhuId,
        type: action === 'deduct' ? 'owner_deduct' : 'owner_grant',
        title: txTitle,
        titleBn: txTitleBn,
        amount: delta,
        balanceAfter: target.diamonds,
        timestamp: new Date().toISOString(),
        actorName: actor.name,
      };

      store.transactions.unshift(tx);
      logAudit({
        actor,
        action: `${action} (${delta}D) applied to ${target.name}`,
        actionBn: `${target.nameBn}-এর ডায়মন্ড ব্যালেন্স (${delta}) সমন্বয় করা হয়েছে`,
        target: target.bondhuId,
        outcome: 'allowed',
      });
      saveStore(store);

      res.json({ ok: true, user: sanitizeUserForAdmin(target), transaction: tx });
    },
  );

  app.patch(
    '/api/v1/owner/payment-requests/:requestId',
    authenticate,
    requireRoles('owner'),
    requirePasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const actor = req.authUser!;
      const paymentReq = store.paymentRequests.find(
        (r) => r.id === req.params.requestId,
      );
      if (!paymentReq) {
        res.status(404).json({ ok: false, error: 'PAYMENT_REQUEST_NOT_FOUND' });
        return;
      }
      if (paymentReq.status !== 'pending') {
        res.status(400).json({ ok: false, error: 'PAYMENT_REQUEST_ALREADY_REVIEWED' });
        return;
      }

      const { decision, note } = req.body ?? {};
      if (decision !== 'approved' && decision !== 'rejected') {
        res.status(400).json({ ok: false, error: 'INVALID_DECISION' });
        return;
      }

      const targetUser = store.users.find((u) => u.id === paymentReq.userId);
      if (decision === 'approved') {
        if (!targetUser) {
          res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });
          return;
        }
        const totalCredit = paymentReq.diamonds + paymentReq.bonusDiamonds;
        targetUser.diamonds += totalCredit;

        const tx: ServerDiamondTransaction = {
          id: `tx-pay-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          userId: targetUser.id,
          userName: targetUser.name,
          userBondhuId: targetUser.bondhuId,
          type: 'payment_approved',
          title: `Approved ${paymentReq.method.toUpperCase()} Top-up (${paymentReq.trxId})`,
          titleBn: `${paymentReq.method === 'bkash' ? 'বিকাশ' : 'নগদ'} টপ-আপ অনুমোদিত (${paymentReq.trxId})`,
          amount: totalCredit,
          balanceAfter: targetUser.diamonds,
          timestamp: new Date().toISOString(),
          actorName: actor.name,
        };
        store.transactions.unshift(tx);
      }

      paymentReq.status = decision;
      paymentReq.note = typeof note === 'string' ? note.trim().slice(0, 140) : undefined;
      paymentReq.reviewedBy = actor.name;
      paymentReq.reviewedAt = new Date().toISOString();

      logAudit({
        actor,
        action: `${decision} payment request ${paymentReq.trxId} (${paymentReq.userBondhuId})`,
        actionBn: `পেমেন্ট অনুরোধ ${paymentReq.trxId} (${decision === 'approved' ? 'অনুমোদিত' : 'বাতিল'}) করা হয়েছে`,
        target: paymentReq.userBondhuId,
        outcome: 'allowed',
      });
      saveStore(store);

      res.json({
        ok: true,
        paymentRequest: paymentReq,
        user: targetUser ? sanitizeUserForAdmin(targetUser) : undefined,
      });
    },
  );

  // 13. Assigned Moderator Scope Endpoint
  app.post(
    '/api/v1/moderator/rooms/:roomId/moderate',
    authenticate,
    requireRoles('moderator', 'owner', 'admin', 'super_admin'),
    requireOwnerApprovedStaff,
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
        saveStore(store);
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
      saveStore(store);

      res.json({ ok: true, roomId, action });
    },
  );

  // Explicit JSON 404 for unknown API routes so production SPA fallback never serves HTML to API calls
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API_ROUTE_NOT_FOUND' });
  });

  // Consistent JSON error handling for malformed JSON payloads and unexpected API failures
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (
      err &&
      typeof err === 'object' &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.parse.failed'
    ) {
      res.status(400).json({ ok: false, error: 'INVALID_JSON_BODY' });
      return;
    }
    if (req.path.startsWith('/api')) {
      res.status(500).json({ ok: false, error: 'INTERNAL_SERVER_ERROR' });
      return;
    }
    next(err);
  });

  return { app, store, rateLimiter };
}
