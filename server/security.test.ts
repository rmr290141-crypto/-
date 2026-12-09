import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createChatBondhuApp } from './app.ts';
import { createInitialStore } from './store.ts';

async function withServer(
  fn: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const prevPass = process.env.CHAT_BONDHU_ADMIN_PASSCODE;
  const prevEmail = process.env.CHAT_BONDHU_ADMIN_EMAIL;
  delete process.env.CHAT_BONDHU_ADMIN_PASSCODE;
  delete process.env.CHAT_BONDHU_ADMIN_EMAIL;

  const { app } = createChatBondhuApp(createInitialStore());
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
    if (prevPass !== undefined) process.env.CHAT_BONDHU_ADMIN_PASSCODE = prevPass;
    if (prevEmail !== undefined) process.env.CHAT_BONDHU_ADMIN_EMAIL = prevEmail;
  }
}

async function jsonFetch(
  url: string,
  options: { method?: string; token?: string; body?: unknown } = {},
) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('Stage 3 Security Suite: Bootstrap, Privilege Escalation, Rate Limiting, Owner & Admin RBAC', async () => {
  await withServer(async (baseUrl) => {
    // 1. Check first-run status requires Super Admin bootstrap (no hardcoded password)
    const statusRes = await jsonFetch(`${baseUrl}/auth/admin/status`);
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.data.adminSetupRequired, true);

    // Claim Super Admin once
    const bootstrapRes = await jsonFetch(`${baseUrl}/auth/admin/bootstrap`, {
      method: 'POST',
      body: {
        name: 'Lead Super Admin',
        email: 'root@chatbondhu.local',
        password: 'SuperStrongPassword#99',
      },
    });
    assert.equal(bootstrapRes.status, 201);
    assert.equal(bootstrapRes.data.user.platformRole, 'super_admin');
    const superAdminToken = bootstrapRes.data.accessToken as string;

    // Second bootstrap attempt must fail permanently
    const secondBootstrap = await jsonFetch(`${baseUrl}/auth/admin/bootstrap`, {
      method: 'POST',
      body: {
        name: 'Attacker',
        email: 'attacker@example.com',
        password: 'AttackerPassword#1',
      },
    });
    assert.equal(secondBootstrap.status, 403);
    assert.equal(secondBootstrap.data.error, 'ADMIN_ALREADY_INITIALIZED');

    // 2. Public registration must block any attempt to inject privileged roles or flags
    for (const payload of [
      { role: 'super_admin' },
      { platformRole: 'admin' },
      { platformRole: 'owner' },
      { isAdmin: true },
      { isOwner: true },
      { isSuperAdmin: true },
    ]) {
      const escalationRes = await jsonFetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        body: {
          name: 'Rogue User',
          phoneOrEmail: 'rogue@example.com',
          password: 'password123',
          city: 'Dhaka',
          ...payload,
        },
      });
      assert.equal(escalationRes.status, 403);
      assert.equal(escalationRes.data.error, 'PRIVILEGED_REGISTRATION_FORBIDDEN');
    }

    // Valid public registration creates strictly a standard 'user'
    const regRes = await jsonFetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Arif Hasan',
        phoneOrEmail: 'arif@example.com',
        password: 'UserPass123!',
        city: 'Dhaka',
      },
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.data.user.platformRole, 'user');
    const regularToken = regRes.data.accessToken as string;
    const regularUserId = regRes.data.user.id as string;

    // 3. Standard user cannot access Admin, Owner, or Moderator endpoints
    const unauthAdmin = await jsonFetch(`${baseUrl}/admin/overview`);
    assert.equal(unauthAdmin.status, 401);

    const forgedTokenAdmin = await jsonFetch(`${baseUrl}/admin/overview`, {
      token: 'forged.invalid.token',
    });
    assert.equal(forgedTokenAdmin.status, 401);

    const userCallingAdmin = await jsonFetch(`${baseUrl}/admin/overview`, {
      token: regularToken,
    });
    assert.equal(userCallingAdmin.status, 403);

    const userCallingOwner = await jsonFetch(`${baseUrl}/owner/dashboard`, {
      token: regularToken,
    });
    assert.equal(userCallingOwner.status, 403);

    const userSelfAppoint = await jsonFetch(
      `${baseUrl}/admin/users/${regularUserId}/owner`,
      {
        method: 'POST',
        token: regularToken,
        body: { ownerPassword: 'HijackPassword123' },
      },
    );
    assert.equal(userSelfAppoint.status, 403);

    // 4. Unauthorized Admin & Owner login attempts + rate limiting
    const regularUserAdminLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'arif@example.com', password: 'UserPass123!' },
    });
    assert.equal(regularUserAdminLogin.status, 401);
    assert.equal(regularUserAdminLogin.data.error, 'UNAUTHORIZED_ADMIN_LOGIN');

    const regularUserOwnerLogin = await jsonFetch(`${baseUrl}/auth/owner/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'arif@example.com', password: 'UserPass123!' },
    });
    assert.equal(regularUserOwnerLogin.status, 401);
    assert.equal(regularUserOwnerLogin.data.error, 'UNAUTHORIZED_OWNER_LOGIN');

    // Brute force admin login 5 times -> 6th attempt returns 429 RATE_LIMITED
    for (let i = 0; i < 5; i++) {
      const badAdmin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
        method: 'POST',
        body: { phoneOrEmail: 'root@chatbondhu.local', password: `WrongGuess${i}` },
      });
      assert.equal(badAdmin.status, 401);
    }
    const rateLimited = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'root@chatbondhu.local', password: 'SuperStrongPassword#99' },
    });
    assert.equal(rateLimited.status, 429);
    assert.equal(rateLimited.data.error, 'RATE_LIMITED');

    // 5. Super Admin elevates an Admin, and checks Admin vs Super Admin boundaries
    const makeAdminRes = await jsonFetch(
      `${baseUrl}/admin/users/u-102/role`,
      {
        method: 'PATCH',
        token: superAdminToken,
        body: { role: 'admin' },
      },
    );
    assert.equal(makeAdminRes.status, 200);
    assert.equal(makeAdminRes.data.user.platformRole, 'admin');

    // Set a password via Super Admin? Let's test Admin boundaries using u-104 promoted via register + elevate
    const adminCandidate = await jsonFetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Mod Admin Candidate',
        phoneOrEmail: 'subadmin@example.com',
        password: 'SubAdminPassword#9',
        city: 'Sylhet',
      },
    });
    const subAdminId = adminCandidate.data.user.id as string;
    await jsonFetch(`${baseUrl}/admin/users/${subAdminId}/role`, {
      method: 'PATCH',
      token: superAdminToken,
      body: { role: 'admin' },
    });

    const subAdminLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'subadmin@example.com', password: 'SubAdminPassword#9' },
    });
    assert.equal(subAdminLogin.status, 200);
    const subAdminToken = subAdminLogin.data.accessToken as string;

    // Normal Admin cannot use standard user portal for admin login
    const adminViaUserPortal = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'subadmin@example.com', password: 'SubAdminPassword#9' },
    });
    assert.equal(adminViaUserPortal.status, 403);
    assert.equal(adminViaUserPortal.data.error, 'USE_PRIVILEGED_PORTAL');

    // Normal Admin CANNOT appoint Owner or change System Settings
    const subAdminAppointOwner = await jsonFetch(
      `${baseUrl}/admin/users/${regularUserId}/owner`,
      {
        method: 'POST',
        token: subAdminToken,
        body: { ownerPassword: 'OwnerPassword#88' },
      },
    );
    assert.equal(subAdminAppointOwner.status, 403);

    const subAdminSettings = await jsonFetch(`${baseUrl}/admin/settings`, {
      method: 'PATCH',
      token: subAdminToken,
      body: { publicRegistrationEnabled: false },
    });
    assert.equal(subAdminSettings.status, 403);

    // 6. Super Admin appoints Owner, verifies Owner login & isolated Owner Console, then revokes Owner
    const appointRes = await jsonFetch(
      `${baseUrl}/admin/users/${regularUserId}/owner`,
      {
        method: 'POST',
        token: superAdminToken,
        body: { ownerPassword: 'OwnerSecret#2026' },
      },
    );
    assert.equal(appointRes.status, 200);
    assert.equal(appointRes.data.user.platformRole, 'owner');

    // Previous standard user token is invalidated due to tokenVersion increment
    const oldTokenCheck = await jsonFetch(`${baseUrl}/auth/me`, { token: regularToken });
    assert.equal(oldTokenCheck.status, 401);

    // Owner logs into Owner portal
    const ownerLogin = await jsonFetch(`${baseUrl}/auth/owner/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'arif@example.com', password: 'OwnerSecret#2026' },
    });
    assert.equal(ownerLogin.status, 200);
    const ownerToken = ownerLogin.data.accessToken as string;

    const ownerDash = await jsonFetch(`${baseUrl}/owner/dashboard`, { token: ownerToken });
    assert.equal(ownerDash.status, 200);

    // Owner cannot access Admin dashboard
    const ownerCallingAdmin = await jsonFetch(`${baseUrl}/admin/overview`, { token: ownerToken });
    assert.equal(ownerCallingAdmin.status, 403);

    // Super Admin removes Owner
    const removeOwnerRes = await jsonFetch(
      `${baseUrl}/admin/users/${regularUserId}/owner`,
      {
        method: 'DELETE',
        token: superAdminToken,
      },
    );
    assert.equal(removeOwnerRes.status, 200);
    assert.equal(removeOwnerRes.data.user.platformRole, 'user');

    // Revoked Owner token is immediately rejected
    const revokedOwnerDash = await jsonFetch(`${baseUrl}/owner/dashboard`, { token: ownerToken });
    assert.equal(revokedOwnerDash.status, 401);

    // 7. Moderator assigned room scope check
    const modCandidate = await jsonFetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Room Moderator',
        phoneOrEmail: 'mod@example.com',
        password: 'ModPassword123',
        city: 'Dhaka',
      },
    });
    const modId = modCandidate.data.user.id as string;
    const modToken = modCandidate.data.accessToken as string;
    await jsonFetch(`${baseUrl}/admin/users/${modId}/role`, {
      method: 'PATCH',
      token: superAdminToken,
      body: { role: 'moderator' },
    });

    // Re-login after role change
    const modRelogin = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'mod@example.com', password: 'ModPassword123' },
    });
    assert.equal(modRelogin.status, 200);
    const activeModToken = modRelogin.data.accessToken as string;

    // Moderator has no assigned rooms yet -> blocked
    const unassignedModAction = await jsonFetch(
      `${baseUrl}/moderator/rooms/room-3/moderate`,
      {
        method: 'POST',
        token: activeModToken,
        body: { action: 'mute', targetName: 'Speaker' },
      },
    );
    assert.equal(unassignedModAction.status, 403);
    assert.equal(unassignedModAction.data.error, 'ROOM_MODERATION_NOT_ASSIGNED');
    assert.ok(modToken);

    // 8. Account suspension/ban, password change & logout revocation
    const pwChange = await jsonFetch(`${baseUrl}/auth/change-password`, {
      method: 'POST',
      token: activeModToken,
      body: { currentPassword: 'ModPassword123', newPassword: 'NewModPassword#456' },
    });
    assert.equal(pwChange.status, 200);
    const nextModToken = pwChange.data.accessToken as string;

    // Old token must fail
    const staleTokenMe = await jsonFetch(`${baseUrl}/auth/me`, { token: activeModToken });
    assert.equal(staleTokenMe.status, 401);

    // Ban moderator via Super Admin
    const banRes = await jsonFetch(
      `${baseUrl}/admin/users/${modId}/moderation`,
      {
        method: 'PATCH',
        token: superAdminToken,
        body: { action: 'ban' },
      },
    );
    assert.equal(banRes.status, 200);
    assert.equal(banRes.data.user.banned, true);

    const bannedAccess = await jsonFetch(`${baseUrl}/auth/me`, { token: nextModToken });
    assert.equal(bannedAccess.status, 403);
    assert.equal(bannedAccess.data.error, 'ACCOUNT_BANNED');

    // Audit log recorded all denied & allowed events
    const overviewRes = await jsonFetch(`${baseUrl}/admin/overview`, { token: superAdminToken });
    assert.equal(overviewRes.status, 200);
    assert.ok(
      overviewRes.data.auditLogs.some((log: { outcome: string }) => log.outcome === 'denied'),
    );

    // Logout revokes token
    const logoutRes = await jsonFetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      token: superAdminToken,
    });
    assert.equal(logoutRes.status, 200);

    const postLogoutAdmin = await jsonFetch(`${baseUrl}/admin/overview`, {
      token: superAdminToken,
    });
    assert.equal(postLogoutAdmin.status, 401);
  });
});

test('Environment-seeded Super Admin authenticates via hash and rotates cleanly on password change', async () => {
  const prevPass = process.env.CHAT_BONDHU_ADMIN_PASSCODE;
  const prevEmail = process.env.CHAT_BONDHU_ADMIN_EMAIL;
  process.env.CHAT_BONDHU_ADMIN_EMAIL = 'envadmin@chatbondhu.local';
  process.env.CHAT_BONDHU_ADMIN_PASSCODE = 'InitialEnvSecret#2026';

  const { app } = createChatBondhuApp(createInitialStore());
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

  try {
    const statusRes = await jsonFetch(`${baseUrl}/auth/admin/status`);
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.data.adminSetupRequired, false);

    // Bootstrap must be locked when env passcode is configured
    const bootstrapRes = await jsonFetch(`${baseUrl}/auth/admin/bootstrap`, {
      method: 'POST',
      body: {
        name: 'Rogue Admin',
        email: 'rogue@example.com',
        password: 'RoguePassword123',
      },
    });
    assert.equal(bootstrapRes.status, 403);

    // Log in with env credentials
    const adminLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: {
        phoneOrEmail: 'envadmin@chatbondhu.local',
        password: 'InitialEnvSecret#2026',
      },
    });
    assert.equal(adminLogin.status, 200);
    const token = adminLogin.data.accessToken as string;

    // Rotate password
    const changeRes = await jsonFetch(`${baseUrl}/auth/change-password`, {
      method: 'POST',
      token,
      body: {
        currentPassword: 'InitialEnvSecret#2026',
        newPassword: 'RotatedAdminPassword#99',
      },
    });
    assert.equal(changeRes.status, 200);

    // Old env passcode must now be rejected
    const oldEnvLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: {
        phoneOrEmail: 'envadmin@chatbondhu.local',
        password: 'InitialEnvSecret#2026',
      },
    });
    assert.equal(oldEnvLogin.status, 401);

    // New rotated password succeeds
    const newLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: {
        phoneOrEmail: 'envadmin@chatbondhu.local',
        password: 'RotatedAdminPassword#99',
      },
    });
    assert.equal(newLogin.status, 200);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
    if (prevPass !== undefined) process.env.CHAT_BONDHU_ADMIN_PASSCODE = prevPass;
    else delete process.env.CHAT_BONDHU_ADMIN_PASSCODE;
    if (prevEmail !== undefined) process.env.CHAT_BONDHU_ADMIN_EMAIL = prevEmail;
    else delete process.env.CHAT_BONDHU_ADMIN_EMAIL;
  }
});
