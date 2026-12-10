import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createChatBondhuApp } from './app.ts';
import { createInitialStore } from './store.ts';

async function withServer(
  fn: (baseUrl: string, dbPath: string) => Promise<void>,
  options: {
    ownerEmail?: string;
    ownerInitialPassword?: string | null;
  } = {},
): Promise<void> {
  const prevPass = process.env.CHAT_BONDHU_ADMIN_PASSCODE;
  const prevEmail = process.env.CHAT_BONDHU_ADMIN_EMAIL;
  const prevOwnerEmail = process.env.CHAT_BONDHU_OWNER_EMAIL;
  const prevOwnerPass = process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD;

  delete process.env.CHAT_BONDHU_ADMIN_PASSCODE;
  delete process.env.CHAT_BONDHU_ADMIN_EMAIL;
  process.env.CHAT_BONDHU_OWNER_EMAIL = options.ownerEmail ?? 'rmr290141@gmail.com';
  if (options.ownerInitialPassword === null) {
    delete process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD;
  } else {
    process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD =
      options.ownerInitialPassword ?? 'InitialOwnerSecret#2026';
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-sec-'));
  const dbPath = path.join(tmpDir, 'test.sqlite');

  const { app } = createChatBondhuApp(createInitialStore(dbPath));
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

  try {
    await fn(baseUrl, dbPath);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
    fs.rmSync(tmpDir, { recursive: true, force: true });
    if (prevPass !== undefined) process.env.CHAT_BONDHU_ADMIN_PASSCODE = prevPass;
    else delete process.env.CHAT_BONDHU_ADMIN_PASSCODE;
    if (prevEmail !== undefined) process.env.CHAT_BONDHU_ADMIN_EMAIL = prevEmail;
    else delete process.env.CHAT_BONDHU_ADMIN_EMAIL;
    if (prevOwnerEmail !== undefined) process.env.CHAT_BONDHU_OWNER_EMAIL = prevOwnerEmail;
    else delete process.env.CHAT_BONDHU_OWNER_EMAIL;
    if (prevOwnerPass !== undefined) {
      process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD = prevOwnerPass;
    } else {
      delete process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD;
    }
  }
}

async function loginRotatedOwner(baseUrl: string): Promise<string> {
  const initLogin = await jsonFetch(`${baseUrl}/auth/owner/login`, {
    method: 'POST',
    body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'InitialOwnerSecret#2026' },
  });
  assert.equal(initLogin.status, 200);
  const rotateRes = await jsonFetch(`${baseUrl}/auth/change-password`, {
    method: 'POST',
    token: initLogin.data.accessToken as string,
    body: {
      currentPassword: 'InitialOwnerSecret#2026',
      newPassword: 'RotatedOwnerPass#2026',
    },
  });
  assert.equal(rotateRes.status, 200);
  return rotateRes.data.accessToken as string;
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

test('Stage 3 + Owner-Controlled Admin Approval Suite: Direct Admin Reg Blocked, Super Admin Guardrails, Approval/Rejection/Removal & Moderators', async () => {
  await withServer(async (baseUrl) => {
    // 1. Public Admin bootstrap is permanently disabled; only Permanent Owner Rakib creates/approves Admins
    const statusRes = await jsonFetch(`${baseUrl}/auth/admin/status`);
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.data.adminSetupRequired, false);

    const bootstrapBlocked = await jsonFetch(`${baseUrl}/auth/admin/bootstrap`, {
      method: 'POST',
      body: {
        name: 'Rogue Super Admin',
        email: 'rogueadmin@example.com',
        password: 'SuperStrongPassword#99',
      },
    });
    assert.equal(bootstrapBlocked.status, 403);
    assert.equal(bootstrapBlocked.data.error, 'OWNER_APPROVAL_REQUIRED');

    // Authenticate Permanent Owner Rakib & rotate initial env password
    const ownerToken = await loginRotatedOwner(baseUrl);

    // Owner Rakib creates an authorized Super Admin via Owner Panel
    const createSuperRes = await jsonFetch(`${baseUrl}/owner/staff/create`, {
      method: 'POST',
      token: ownerToken,
      body: {
        mode: 'new',
        name: 'Lead Super Admin',
        phoneOrEmail: 'root@chatbondhu.local',
        password: 'SuperStrongPassword#99',
        role: 'super_admin',
        note: 'Appointed by Permanent Owner Rakib',
      },
    });
    assert.equal(createSuperRes.status, 201);
    assert.equal(createSuperRes.data.user.platformRole, 'super_admin');
    assert.equal(createSuperRes.data.user.approvedByOwner, true);

    const superLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: {
        phoneOrEmail: 'root@chatbondhu.local',
        password: 'SuperStrongPassword#99',
      },
    });
    assert.equal(superLogin.status, 200);
    const superAdminToken = superLogin.data.accessToken as string;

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

    // Reserved Permanent Owner email cannot be registered publicly
    const reservedOwnerReg = await jsonFetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Fake Rakib',
        phoneOrEmail: 'rmr290141@gmail.com',
        password: 'HijackPassword123',
        city: 'Dhaka',
      },
    });
    assert.equal(reservedOwnerReg.status, 403);
    assert.equal(reservedOwnerReg.data.error, 'PERMANENT_OWNER_EMAIL_RESERVED');

    // Public Owner claim/register endpoints are permanently locked
    const claimOwner = await jsonFetch(`${baseUrl}/auth/owner/claim`, {
      method: 'POST',
      body: { phoneOrEmail: 'attacker@example.com', password: 'HijackPassword123' },
    });
    assert.equal(claimOwner.status, 403);
    assert.equal(claimOwner.data.error, 'OWNER_LOCKED_PERMANENT');

    const registerOwner = await jsonFetch(`${baseUrl}/auth/owner/register`, {
      method: 'POST',
      body: { phoneOrEmail: 'attacker@example.com', password: 'HijackPassword123' },
    });
    assert.equal(registerOwner.status, 403);
    assert.equal(registerOwner.data.error, 'OWNER_LOCKED_PERMANENT');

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

    // 3. Standard user cannot access Admin, Owner, or Moderator endpoints (even after requesting permission)
    const userPermReq = await jsonFetch(`${baseUrl}/auth/permission-request`, {
      method: 'POST',
      token: regularToken,
      body: { requestedRole: 'admin', reason: 'Want to help moderate' },
    });
    assert.equal(userPermReq.status, 201);
    assert.equal(userPermReq.data.permissionRequest.status, 'pending');
    assert.equal(userPermReq.data.user.platformRole, 'user');
    const arifPendingRequestId = userPermReq.data.permissionRequest.id as string;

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

    // Brute force Permanent Owner login 5 times -> 6th attempt returns 429 RATE_LIMITED
    for (let i = 0; i < 5; i++) {
      const badOwner = await jsonFetch(`${baseUrl}/auth/owner/login`, {
        method: 'POST',
        body: { phoneOrEmail: 'rmr290141@gmail.com', password: `WrongOwnerGuess${i}` },
      });
      assert.equal(badOwner.status, 401);
    }
    const ownerRateLimited = await jsonFetch(`${baseUrl}/auth/owner/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'InitialOwnerSecret#2026' },
    });
    assert.equal(ownerRateLimited.status, 429);
    assert.equal(ownerRateLimited.data.error, 'RATE_LIMITED');

    // 5. Super Admin CANNOT promote users directly to Admin or Moderator without Owner Rakib's approval
    const blockedSuperMakeAdmin = await jsonFetch(`${baseUrl}/admin/users/u-102/role`, {
      method: 'PATCH',
      token: superAdminToken,
      body: { role: 'admin' },
    });
    assert.equal(blockedSuperMakeAdmin.status, 403);
    assert.equal(blockedSuperMakeAdmin.data.error, 'OWNER_APPROVAL_REQUIRED');

    const blockedSuperMakeMod = await jsonFetch(`${baseUrl}/admin/users/u-102/role`, {
      method: 'PATCH',
      token: superAdminToken,
      body: { role: 'moderator' },
    });
    assert.equal(blockedSuperMakeMod.status, 403);
    assert.equal(blockedSuperMakeMod.data.error, 'OWNER_APPROVAL_REQUIRED');

    // Register sub-admin candidate -> Super Admin nominates -> still blocked before Owner approves
    const adminCandidate = await jsonFetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Sub Admin Candidate',
        phoneOrEmail: 'subadmin@example.com',
        password: 'SubAdminPassword#9',
        city: 'Sylhet',
      },
    });
    const subAdminId = adminCandidate.data.user.id as string;

    const superNominateRes = await jsonFetch(`${baseUrl}/admin/permission-requests`, {
      method: 'POST',
      token: superAdminToken,
      body: {
        userId: subAdminId,
        requestedRole: 'admin',
        reason: 'Support evening room monitoring',
      },
    });
    assert.equal(superNominateRes.status, 201);
    assert.equal(superNominateRes.data.permissionRequest.status, 'pending');
    const subAdminReqId = superNominateRes.data.permissionRequest.id as string;

    // Candidate CANNOT log in to Admin Portal before Owner Rakib approves
    const preApprovalAdminLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'subadmin@example.com', password: 'SubAdminPassword#9' },
    });
    assert.equal(preApprovalAdminLogin.status, 401);

    // Owner rejects Arif's self-request -> Arif remains standard 'user'
    const rejectArif = await jsonFetch(
      `${baseUrl}/owner/permission-requests/${arifPendingRequestId}/review`,
      {
        method: 'POST',
        token: ownerToken,
        body: { decision: 'rejected', note: 'Insufficient experience' },
      },
    );
    assert.equal(rejectArif.status, 200);
    assert.equal(rejectArif.data.permissionRequest.status, 'rejected');
    assert.equal(rejectArif.data.user.platformRole, 'user');
    assert.equal(rejectArif.data.user.adminApprovalStatus, 'rejected');

    // Owner approves Sub Admin Candidate -> now can sign in via Admin Portal & open Admin Overview
    const approveSubAdmin = await jsonFetch(
      `${baseUrl}/owner/permission-requests/${subAdminReqId}/review`,
      {
        method: 'POST',
        token: ownerToken,
        body: { decision: 'approved', note: 'Approved by Owner Rakib' },
      },
    );
    assert.equal(approveSubAdmin.status, 200);
    assert.equal(approveSubAdmin.data.user.platformRole, 'admin');
    assert.equal(approveSubAdmin.data.user.approvedByOwner, true);

    const subAdminLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'subadmin@example.com', password: 'SubAdminPassword#9' },
    });
    assert.equal(subAdminLogin.status, 200);
    const subAdminToken = subAdminLogin.data.accessToken as string;

    const subAdminOverview = await jsonFetch(`${baseUrl}/admin/overview`, {
      token: subAdminToken,
    });
    assert.equal(subAdminOverview.status, 200);

    // Normal Admin cannot use standard user portal for admin login
    const adminViaUserPortal = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'subadmin@example.com', password: 'SubAdminPassword#9' },
    });
    assert.equal(adminViaUserPortal.status, 403);
    assert.equal(adminViaUserPortal.data.error, 'USE_PRIVILEGED_PORTAL');

    // Super Admin CANNOT suspend/ban/alter another Admin without Owner approval
    const superSuspendSubAdmin = await jsonFetch(
      `${baseUrl}/admin/users/${subAdminId}/moderation`,
      {
        method: 'PATCH',
        token: superAdminToken,
        body: { action: 'suspend' },
      },
    );
    assert.equal(superSuspendSubAdmin.status, 403);
    assert.equal(superSuspendSubAdmin.data.error, 'OWNER_APPROVAL_REQUIRED');

    // Owner Rakib removes Sub Admin -> active Admin token IMMEDIATELY fails with 401
    const removeSubAdmin = await jsonFetch(`${baseUrl}/owner/staff/${subAdminId}`, {
      method: 'DELETE',
      token: ownerToken,
    });
    assert.equal(removeSubAdmin.status, 200);
    assert.equal(removeSubAdmin.data.user.platformRole, 'user');
    assert.equal(removeSubAdmin.data.user.approvedByOwner, false);
    assert.equal(removeSubAdmin.data.user.adminApprovalStatus, 'revoked');

    const revokedAdminOverview = await jsonFetch(`${baseUrl}/admin/overview`, {
      token: subAdminToken,
    });
    assert.equal(revokedAdminOverview.status, 401);

    const postRemoveAdminLogin = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'subadmin@example.com', password: 'SubAdminPassword#9' },
    });
    assert.equal(postRemoveAdminLogin.status, 401);

    // 6. Permanent Owner Lock: Even Super Admin cannot appoint/remove Owner
    const superAppointNewOwner = await jsonFetch(
      `${baseUrl}/admin/users/${regularUserId}/owner`,
      {
        method: 'POST',
        token: superAdminToken,
        body: { ownerPassword: 'HijackOwnerSecret#2026' },
      },
    );
    assert.equal(superAppointNewOwner.status, 403);
    assert.equal(superAppointNewOwner.data.error, 'OWNER_LOCKED_PERMANENT');

    const superPromoteToOwner = await jsonFetch(
      `${baseUrl}/admin/users/${regularUserId}/role`,
      {
        method: 'PATCH',
        token: superAdminToken,
        body: { role: 'owner' },
      },
    );
    assert.equal(superPromoteToOwner.status, 403);
    assert.equal(superPromoteToOwner.data.error, 'OWNER_LOCKED_PERMANENT');

    const superRemoveOwner = await jsonFetch(
      `${baseUrl}/admin/users/u-owner-rakib/owner`,
      {
        method: 'DELETE',
        token: superAdminToken,
      },
    );
    assert.equal(superRemoveOwner.status, 403);
    assert.equal(superRemoveOwner.data.error, 'OWNER_LOCKED_PERMANENT');

    const superSuspendOwner = await jsonFetch(
      `${baseUrl}/admin/users/u-owner-rakib/moderation`,
      {
        method: 'PATCH',
        token: superAdminToken,
        body: { action: 'suspend' },
      },
    );
    assert.equal(superSuspendOwner.status, 403);
    assert.equal(superSuspendOwner.data.error, 'CANNOT_MODIFY_PERMANENT_OWNER');

    // Permanent Owner (Rakib) cannot log in via standard user portal either
    const ownerViaUserPortal = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'RotatedOwnerPass#2026' },
    });
    assert.equal(ownerViaUserPortal.status, 403);
    assert.equal(ownerViaUserPortal.data.error, 'USE_PRIVILEGED_PORTAL');

    // 7. Owner creates & manages Moderator (assigned room scope + immediate removal)
    const modCreateRes = await jsonFetch(`${baseUrl}/owner/staff/create`, {
      method: 'POST',
      token: ownerToken,
      body: {
        mode: 'new',
        name: 'Room Moderator',
        phoneOrEmail: 'mod@example.com',
        password: 'ModPassword#123',
        role: 'moderator',
        assignedRoomIds: ['room-1'],
        note: 'Assigned to Evening Adda Room',
      },
    });
    assert.equal(modCreateRes.status, 201);
    const modId = modCreateRes.data.user.id as string;

    const modLogin = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'mod@example.com', password: 'ModPassword#123' },
    });
    assert.equal(modLogin.status, 200);
    const activeModToken = modLogin.data.accessToken as string;

    // Allowed on assigned room-1
    const assignedModAction = await jsonFetch(
      `${baseUrl}/moderator/rooms/room-1/moderate`,
      {
        method: 'POST',
        token: activeModToken,
        body: { action: 'mute', targetName: 'Speaker' },
      },
    );
    assert.equal(assignedModAction.status, 200);

    // Blocked on unassigned room-3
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

    // Moderator CANNOT create or modify Admin/Moderator roles
    const modPromoteBlocked = await jsonFetch(
      `${baseUrl}/admin/users/${regularUserId}/role`,
      {
        method: 'PATCH',
        token: activeModToken,
        body: { role: 'admin' },
      },
    );
    assert.equal(modPromoteBlocked.status, 403);

    // Owner removes Moderator -> active Moderator token IMMEDIATELY fails with 401
    const removeModRes = await jsonFetch(`${baseUrl}/owner/staff/${modId}`, {
      method: 'DELETE',
      token: ownerToken,
    });
    assert.equal(removeModRes.status, 200);
    assert.equal(removeModRes.data.user.platformRole, 'user');

    const postRemoveModAction = await jsonFetch(
      `${baseUrl}/moderator/rooms/room-1/moderate`,
      {
        method: 'POST',
        token: activeModToken,
        body: { action: 'mute', targetName: 'Speaker' },
      },
    );
    assert.equal(postRemoveModAction.status, 401);

    // 8. Owner Dashboard exposes permission requests & complete history (including blocked attempts)
    const ownerDash = await jsonFetch(`${baseUrl}/owner/dashboard`, { token: ownerToken });
    assert.equal(ownerDash.status, 200);
    assert.ok(ownerDash.data.adminPermissionRequests.length >= 2);
    assert.ok(
      ownerDash.data.adminPermissionHistory.some(
        (h: { action: string }) => h.action === 'blocked_attempt',
      ),
    );
    assert.ok(
      ownerDash.data.adminPermissionHistory.some(
        (h: { action: string }) => h.action === 'removed_admin',
      ),
    );
    assert.ok(
      ownerDash.data.adminPermissionHistory.some(
        (h: { action: string }) => h.action === 'removed_moderator',
      ),
    );

    // 9. Logout revokes Super Admin token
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

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-env-'));
  const dbPath = path.join(tmpDir, 'env.sqlite');

  const { app } = createChatBondhuApp(createInitialStore(dbPath));
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

  try {
    const statusRes = await jsonFetch(`${baseUrl}/auth/admin/status`);
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.data.adminSetupRequired, false);

    // Bootstrap is always locked behind Owner approval
    const bootstrapRes = await jsonFetch(`${baseUrl}/auth/admin/bootstrap`, {
      method: 'POST',
      body: {
        name: 'Rogue Admin',
        email: 'rogue@example.com',
        password: 'RoguePassword123',
      },
    });
    assert.equal(bootstrapRes.status, 403);
    assert.equal(bootstrapRes.data.error, 'OWNER_APPROVAL_REQUIRED');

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
    fs.rmSync(tmpDir, { recursive: true, force: true });
    if (prevPass !== undefined) process.env.CHAT_BONDHU_ADMIN_PASSCODE = prevPass;
    else delete process.env.CHAT_BONDHU_ADMIN_PASSCODE;
    if (prevEmail !== undefined) process.env.CHAT_BONDHU_ADMIN_EMAIL = prevEmail;
    else delete process.env.CHAT_BONDHU_ADMIN_EMAIL;
  }
});

test('Phone Normalization (+880 / 017 / spaces / Bengali digits), Owner Governance, Payment Flow & Server Gift Debit', async () => {
  await withServer(async (baseUrl) => {
    // 1. Default public payment settings
    const defaultCfg = await jsonFetch(`${baseUrl}/payments/config`);
    assert.equal(defaultCfg.status, 200);
    assert.equal(defaultCfg.data.paymentSettings.bkashNumber, '01627230429');
    assert.equal(defaultCfg.data.paymentSettings.nagadNumber, '01627230429');
    assert.equal(defaultCfg.data.paymentSettings.whatsappNumber, '01605980679');
    assert.ok(defaultCfg.data.packages.length >= 3);

    // 1b. Seeded sample users must have real non-empty scrypt passwordHashes & never leak passwordHash
    const tanvirLogin = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'tanvir@chatbondhu.example', password: process.env.CHAT_BONDHU_SAMPLE_USER_PASSWORD || 'Bondhu@1234' },
    });
    assert.equal(tanvirLogin.status, 200);
    assert.equal((tanvirLogin.data.user as Record<string, unknown>).passwordHash, undefined);
    const tanvirToken = tanvirLogin.data.accessToken as string;
    const tanvirLogout = await jsonFetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      token: tanvirToken,
    });
    assert.equal(tanvirLogout.status, 200);
    const tanvirAfterLogout = await jsonFetch(`${baseUrl}/auth/me`, { token: tanvirToken });
    assert.equal(tanvirAfterLogout.status, 401);

    // 2. Register with spaced 017 number, logout, & log back in with +880, 880, and Bengali digits
    const regPhone = await jsonFetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Rafiq Islam',
        phoneOrEmail: '017 1234-5678',
        password: 'PassWord#789',
        city: 'Dhaka',
      },
    });
    assert.equal(regPhone.status, 201);
    assert.equal(regPhone.data.user.phoneOrEmail, '+8801712345678');
    const rafiqId = regPhone.data.user.id as string;
    const regToken = regPhone.data.accessToken as string;

    const logoutReg = await jsonFetch(`${baseUrl}/auth/logout`, { method: 'POST', token: regToken });
    assert.equal(logoutReg.status, 200);

    const login880NoPlus = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: '8801712345678', password: 'PassWord#789' },
    });
    assert.equal(login880NoPlus.status, 200);

    const loginPlus880 = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: '+880 1712 345678', password: 'PassWord#789' },
    });
    assert.equal(loginPlus880.status, 200);

    const loginBanglaDigits = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: '০১৭১২৩৪৫৬৭৮', password: 'PassWord#789' },
    });
    assert.equal(loginBanglaDigits.status, 200);
    const rafiqToken = loginBanglaDigits.data.accessToken as string;

    // Wrong password returns 401 INVALID_CREDENTIALS
    const badPw = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: '01712345678', password: 'WrongPassword1' },
    });
    assert.equal(badPw.status, 401);
    assert.equal(badPw.data.error, 'INVALID_CREDENTIALS');

    // 3. Permanent Owner initial login requires mandatory password rotation before accessing Owner Console
    const ownerInitialLogin = await jsonFetch(`${baseUrl}/auth/owner/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'InitialOwnerSecret#2026' },
    });
    assert.equal(ownerInitialLogin.status, 200);
    assert.equal(ownerInitialLogin.data.user.id, 'u-owner-rakib');
    assert.equal(ownerInitialLogin.data.user.name, 'Rakib');
    assert.equal(ownerInitialLogin.data.user.platformRole, 'owner');
    assert.equal(ownerInitialLogin.data.user.mustChangePassword, true);
    assert.equal(ownerInitialLogin.data.user.ownerLocked, true);
    assert.equal((ownerInitialLogin.data.user as Record<string, unknown>).passwordHash, undefined);
    const preRotationOwnerToken = ownerInitialLogin.data.accessToken as string;

    // Accessing Owner endpoints before rotating initial password is blocked
    const blockedPreChangeDash = await jsonFetch(`${baseUrl}/owner/dashboard`, {
      token: preRotationOwnerToken,
    });
    assert.equal(blockedPreChangeDash.status, 403);
    assert.equal(blockedPreChangeDash.data.error, 'PASSWORD_CHANGE_REQUIRED');

    const blockedPreChangePay = await jsonFetch(`${baseUrl}/owner/payment-settings`, {
      method: 'PATCH',
      token: preRotationOwnerToken,
      body: { bkashNumber: '01700001111', nagadNumber: '01800002222', whatsappNumber: '01900003333' },
    });
    assert.equal(blockedPreChangePay.status, 403);
    assert.equal(blockedPreChangePay.data.error, 'PASSWORD_CHANGE_REQUIRED');

    // Reusing initial password must fail
    const samePwAttempt = await jsonFetch(`${baseUrl}/auth/change-password`, {
      method: 'POST',
      token: preRotationOwnerToken,
      body: {
        currentPassword: 'InitialOwnerSecret#2026',
        newPassword: 'InitialOwnerSecret#2026',
      },
    });
    assert.equal(samePwAttempt.status, 400);
    assert.equal(samePwAttempt.data.error, 'NEW_PASSWORD_MUST_DIFFER');

    // Mandatory password rotation succeeds, returns rotated session token & clears mustChangePassword
    const ownerRotate = await jsonFetch(`${baseUrl}/auth/change-password`, {
      method: 'POST',
      token: preRotationOwnerToken,
      body: {
        currentPassword: 'InitialOwnerSecret#2026',
        newPassword: 'RotatedOwnerPass#2026',
      },
    });
    assert.equal(ownerRotate.status, 200);
    assert.equal(ownerRotate.data.user.mustChangePassword, false);
    const ownerToken = ownerRotate.data.accessToken as string;

    // Pre-rotation token & initial env password are now permanently rejected
    const staleOwnerMe = await jsonFetch(`${baseUrl}/auth/me`, { token: preRotationOwnerToken });
    assert.equal(staleOwnerMe.status, 401);

    const oldOwnerLogin = await jsonFetch(`${baseUrl}/auth/owner/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'InitialOwnerSecret#2026' },
    });
    assert.equal(oldOwnerLogin.status, 401);

    const rotatedOwnerLogin = await jsonFetch(`${baseUrl}/auth/owner/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'RotatedOwnerPass#2026' },
    });
    assert.equal(rotatedOwnerLogin.status, 200);
    assert.equal(rotatedOwnerLogin.data.user.mustChangePassword, false);
    const activeOwnerToken = rotatedOwnerLogin.data.accessToken as string;
    assert.ok(ownerToken);

    // Owner creates Chief Super Admin via Owner Panel
    const chiefCreateRes = await jsonFetch(`${baseUrl}/owner/staff/create`, {
      method: 'POST',
      token: activeOwnerToken,
      body: {
        mode: 'new',
        name: 'Chief Admin',
        phoneOrEmail: 'chief@chatbondhu.local',
        password: 'ChiefPassword#2026',
        role: 'super_admin',
      },
    });
    assert.equal(chiefCreateRes.status, 201);
    const chiefLoginRes = await jsonFetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'chief@chatbondhu.local', password: 'ChiefPassword#2026' },
    });
    assert.equal(chiefLoginRes.status, 200);
    const superToken = chiefLoginRes.data.accessToken as string;

    // Owner cannot access Admin dashboard directly (role separation)
    const ownerCallingAdmin = await jsonFetch(`${baseUrl}/admin/overview`, { token: activeOwnerToken });
    assert.equal(ownerCallingAdmin.status, 403);

    // 4. Owner can suspend/ban/unban users (and Permanent Owner is immutable)
    const suspendRafiq = await jsonFetch(
      `${baseUrl}/owner/users/${rafiqId}/moderation`,
      {
        method: 'PATCH',
        token: activeOwnerToken,
        body: { action: 'suspend' },
      },
    );
    assert.equal(suspendRafiq.status, 200);
    assert.equal(suspendRafiq.data.user.suspended, true);

    const blockedSuspended = await jsonFetch(`${baseUrl}/auth/me`, { token: rafiqToken });
    assert.equal(blockedSuspended.status, 403);
    assert.equal(blockedSuspended.data.error, 'ACCOUNT_SUSPENDED');

    const restoreRafiq = await jsonFetch(
      `${baseUrl}/owner/users/${rafiqId}/moderation`,
      {
        method: 'PATCH',
        token: activeOwnerToken,
        body: { action: 'restore' },
      },
    );
    assert.equal(restoreRafiq.status, 200);
    assert.equal(restoreRafiq.data.user.suspended, false);

    // Pre-suspension token remains revoked; restored user logs back in cleanly
    const staleTokenCheck = await jsonFetch(`${baseUrl}/auth/me`, { token: rafiqToken });
    assert.equal(staleTokenCheck.status, 401);

    const rafiqRelogin = await jsonFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: { phoneOrEmail: '+8801712345678', password: 'PassWord#789' },
    });
    assert.equal(rafiqRelogin.status, 200);
    const activeRafiqToken = rafiqRelogin.data.accessToken as string;

    // 5. Nobody other than Owner (not user, not even super_admin) can change Payment Settings, Packages or Diamonds
    const superTryPay = await jsonFetch(`${baseUrl}/owner/payment-settings`, {
      method: 'PATCH',
      token: superToken,
      body: { bkashNumber: '01799999999', nagadNumber: '01799999999', whatsappNumber: '01799999999' },
    });
    assert.equal(superTryPay.status, 403);
    assert.equal(superTryPay.data.error, 'FORBIDDEN_INSUFFICIENT_ROLE');

    const userTryPkg = await jsonFetch(`${baseUrl}/owner/packages`, {
      method: 'POST',
      token: activeRafiqToken,
      body: { name: 'Hack', diamonds: 9999, priceBdt: 1 },
    });
    assert.equal(userTryPkg.status, 403);

    const superTryDiamond = await jsonFetch(`${baseUrl}/owner/diamonds/adjust`, {
      method: 'POST',
      token: superToken,
      body: { userId: rafiqId, action: 'add', amount: 100 },
    });
    assert.equal(superTryDiamond.status, 403);

    // Owner updates bKash, Nagad & WhatsApp numbers -> reflected on public config
    const updatePay = await jsonFetch(`${baseUrl}/owner/payment-settings`, {
      method: 'PATCH',
      token: activeOwnerToken,
      body: {
        bkashNumber: '01700001111',
        nagadNumber: '01800002222',
        whatsappNumber: '01900003333',
      },
    });
    assert.equal(updatePay.status, 200);

    const updatedCfg = await jsonFetch(`${baseUrl}/payments/config`);
    assert.equal(updatedCfg.data.paymentSettings.bkashNumber, '01700001111');
    assert.equal(updatedCfg.data.paymentSettings.whatsappNumber, '01900003333');

    // 6. Owner creates & adjusts diamonds
    const createPkg = await jsonFetch(`${baseUrl}/owner/packages`, {
      method: 'POST',
      token: activeOwnerToken,
      body: {
        name: 'Festival Bundle',
        nameBn: 'উৎসব প্যাক',
        diamonds: 300,
        bonusDiamonds: 50,
        priceBdt: 320,
      },
    });
    assert.equal(createPkg.status, 201);
    const customPkgId = createPkg.data.package.id as string;

    const grantFree = await jsonFetch(`${baseUrl}/owner/diamonds/adjust`, {
      method: 'POST',
      token: activeOwnerToken,
      body: {
        userId: rafiqId,
        action: 'free_grant',
        amount: 200,
        reason: 'Event Winner',
      },
    });
    assert.equal(grantFree.status, 200);
    assert.equal(grantFree.data.user.diamonds, 700); // 500 welcome + 200 grant

    const overDeduct = await jsonFetch(`${baseUrl}/owner/diamonds/adjust`, {
      method: 'POST',
      token: activeOwnerToken,
      body: {
        userId: rafiqId,
        action: 'deduct',
        amount: 9999,
      },
    });
    assert.equal(overDeduct.status, 400);
    assert.equal(overDeduct.data.error, 'INSUFFICIENT_USER_BALANCE');

    // 7. Manual Payment Request stays pending (does NOT credit until Owner approves)
    const payReq = await jsonFetch(`${baseUrl}/wallet/payment-requests`, {
      method: 'POST',
      token: activeRafiqToken,
      body: {
        packageId: customPkgId,
        method: 'bkash',
        senderNumber: '01712345678',
        trxId: 'TRX998877',
      },
    });
    assert.equal(payReq.status, 201);
    assert.equal(payReq.data.paymentRequest.status, 'pending');
    const payReqId = payReq.data.paymentRequest.id as string;

    // Duplicate TrxID blocked
    const dupReq = await jsonFetch(`${baseUrl}/wallet/payment-requests`, {
      method: 'POST',
      token: activeRafiqToken,
      body: {
        packageId: customPkgId,
        method: 'bkash',
        senderNumber: '01712345678',
        trxId: 'TRX998877',
      },
    });
    assert.equal(dupReq.status, 409);

    // Balance must still be 700 before approval
    const walletBefore = await jsonFetch(`${baseUrl}/wallet/overview`, { token: activeRafiqToken });
    assert.equal(walletBefore.data.diamonds, 700);

    // Owner approves payment request -> balance becomes 700 + 350 = 1050
    const approvePay = await jsonFetch(
      `${baseUrl}/owner/payment-requests/${payReqId}`,
      {
        method: 'PATCH',
        token: activeOwnerToken,
        body: { decision: 'approved' },
      },
    );
    assert.equal(approvePay.status, 200);
    assert.equal(approvePay.data.user.diamonds, 1050);

    // 8. Server-verified gift send debits balance accurately
    const giftRes = await jsonFetch(`${baseUrl}/wallet/gifts/send`, {
      method: 'POST',
      token: activeRafiqToken,
      body: {
        cost: 250,
        recipientName: 'Nusrat Jahan',
        giftName: 'Amethyst Gem',
        giftNameBn: 'নীলমণি রত্ন',
      },
    });
    assert.equal(giftRes.status, 200);
    assert.equal(giftRes.data.newBalance, 800);

    const tooExpensive = await jsonFetch(`${baseUrl}/wallet/gifts/send`, {
      method: 'POST',
      token: activeRafiqToken,
      body: {
        cost: 5000,
        recipientName: 'Nusrat Jahan',
        giftName: 'Mega Gift',
        giftNameBn: 'মেগা গিফট',
      },
    });
    assert.equal(tooExpensive.status, 400);
    assert.equal(tooExpensive.data.error, 'INSUFFICIENT_DIAMONDS');
  });
});

test('Owner login rejects unconfigured secret with 503 (never falls back to hardcoded password)', async () => {
  await withServer(
    async (baseUrl) => {
      const res = await jsonFetch(`${baseUrl}/auth/owner/login`, {
        method: 'POST',
        body: {
          phoneOrEmail: 'rmr290141@gmail.com',
          password: 'AnyPasswordAttempt#1',
        },
      });
      assert.equal(res.status, 503);
      assert.equal(res.data.error, 'OWNER_SECRET_NOT_CONFIGURED');
    },
    { ownerInitialPassword: null },
  );
});

test('Persistent SQLite Database preserves Permanent Owner identity, approved Admins, Moderators & Permission History across restarts', async () => {
  const prevOwnerEmail = process.env.CHAT_BONDHU_OWNER_EMAIL;
  const prevOwnerPass = process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD;
  process.env.CHAT_BONDHU_OWNER_EMAIL = 'rmr290141@gmail.com';
  process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD = 'RestartInitOwner#2026';

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-persist-'));
  const dbPath = path.join(tmpDir, 'persist.sqlite');

  try {
    // Boot #1: Permanent Owner logs in with initial env secret, rotates password, updates payment settings, creates Admin & Moderator
    const instance1 = createChatBondhuApp(createInitialStore(dbPath));
    for (const seeded of instance1.store.users) {
      assert.ok(
        seeded.passwordHash && seeded.passwordHash.includes(':'),
        `Empty passwordHash on ${seeded.id}`,
      );
    }

    const server1 = http.createServer(instance1.app);
    await new Promise<void>((resolve) => server1.listen(0, '127.0.0.1', resolve));
    const addr1 = server1.address();
    assert.ok(addr1 && typeof addr1 === 'object');
    const url1 = `http://127.0.0.1:${addr1.port}/api/v1`;

    const ownerLogin1 = await jsonFetch(`${url1}/auth/owner/login`, {
      method: 'POST',
      body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'RestartInitOwner#2026' },
    });
    assert.equal(ownerLogin1.status, 200);
    assert.equal(ownerLogin1.data.user.mustChangePassword, true);
    const preChangeToken1 = ownerLogin1.data.accessToken as string;

    const ownerRotate1 = await jsonFetch(`${url1}/auth/change-password`, {
      method: 'POST',
      token: preChangeToken1,
      body: {
        currentPassword: 'RestartInitOwner#2026',
        newPassword: 'RestartNewOwner#2026',
      },
    });
    assert.equal(ownerRotate1.status, 200);
    const ownerToken1 = ownerRotate1.data.accessToken as string;

    const reg1 = await jsonFetch(`${url1}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Persisted Member',
        phoneOrEmail: '01811223344',
        password: 'PersistPassword#1',
        city: 'Sylhet',
      },
    });
    assert.equal(reg1.status, 201);
    const memberId = reg1.data.user.id as string;

    const payUpdate1 = await jsonFetch(`${url1}/owner/payment-settings`, {
      method: 'PATCH',
      token: ownerToken1,
      body: {
        bkashNumber: '01611112222',
        nagadNumber: '01633334444',
        whatsappNumber: '01655556666',
      },
    });
    assert.equal(payUpdate1.status, 200);

    const diamUpdate1 = await jsonFetch(`${url1}/owner/diamonds/adjust`, {
      method: 'POST',
      token: ownerToken1,
      body: { userId: memberId, action: 'add', amount: 300 },
    });
    assert.equal(diamUpdate1.status, 200);

    // Owner creates an approved Admin & records permission history
    const adminCreate1 = await jsonFetch(`${url1}/owner/staff/create`, {
      method: 'POST',
      token: ownerToken1,
      body: {
        mode: 'new',
        name: 'Persisted Admin',
        phoneOrEmail: 'persistedadmin@chatbondhu.local',
        password: 'PersistAdmin#2026',
        role: 'admin',
        note: 'Persisted across SQLite restart',
      },
    });
    assert.equal(adminCreate1.status, 201);

    await new Promise<void>((resolve, reject) =>
      server1.close((err) => (err ? reject(err) : resolve())),
    );

    // Confirm real SQLite database header on disk
    const sqliteHeader = fs.readFileSync(dbPath).subarray(0, 15).toString('utf8');
    assert.equal(sqliteHeader, 'SQLite format 3');

    // Boot #2: Delete initial password secret before restart to prove Owner identity, rotated password, Admins & History persist in SQLite
    delete process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD;
    const instance2 = createChatBondhuApp(createInitialStore(dbPath));
    const server2 = http.createServer(instance2.app);
    await new Promise<void>((resolve) => server2.listen(0, '127.0.0.1', resolve));
    const addr2 = server2.address();
    assert.ok(addr2 && typeof addr2 === 'object');
    const url2 = `http://127.0.0.1:${addr2.port}/api/v1`;

    try {
      const login2 = await jsonFetch(`${url2}/auth/login`, {
        method: 'POST',
        body: { phoneOrEmail: '+880 1811-223344', password: 'PersistPassword#1' },
      });
      assert.equal(login2.status, 200);
      assert.equal(login2.data.user.diamonds, 800);

      // Old initial password remains rejected after restart
      const oldOwnerLogin2 = await jsonFetch(`${url2}/auth/owner/login`, {
        method: 'POST',
        body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'RestartInitOwner#2026' },
      });
      assert.equal(oldOwnerLogin2.status, 401);

      // Permanent Owner logs in with rotated password seamlessly from SQLite
      const ownerLogin2 = await jsonFetch(`${url2}/auth/owner/login`, {
        method: 'POST',
        body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'RestartNewOwner#2026' },
      });
      assert.equal(ownerLogin2.status, 200);
      assert.equal(ownerLogin2.data.user.name, 'Rakib');
      assert.equal(ownerLogin2.data.user.mustChangePassword, false);
      assert.equal(ownerLogin2.data.user.ownerLocked, true);
      const ownerToken2 = ownerLogin2.data.accessToken as string;

      // Persisted Owner-approved Admin logs in & accesses Admin Overview after restart
      const persistedAdminLogin = await jsonFetch(`${url2}/auth/admin/login`, {
        method: 'POST',
        body: { phoneOrEmail: 'persistedadmin@chatbondhu.local', password: 'PersistAdmin#2026' },
      });
      assert.equal(persistedAdminLogin.status, 200);

      const ownerDash2 = await jsonFetch(`${url2}/owner/dashboard`, { token: ownerToken2 });
      assert.equal(ownerDash2.status, 200);
      assert.ok(
        ownerDash2.data.adminPermissionHistory.some(
          (h: { targetName: string; action: string }) =>
            h.targetName === 'Persisted Admin' && h.action === 'created_admin',
        ),
      );

      const cfg2 = await jsonFetch(`${url2}/payments/config`);
      assert.equal(cfg2.status, 200);
      assert.equal(cfg2.data.paymentSettings.bkashNumber, '01611112222');
      assert.equal(cfg2.data.paymentSettings.whatsappNumber, '01655556666');
    } finally {
      await new Promise<void>((resolve, reject) =>
        server2.close((err) => (err ? reject(err) : resolve())),
      );
    }

    // Boot #3: Even if CHAT_BONDHU_OWNER_INITIAL_PASSWORD is still present in env on future restart, rotated password is NOT overwritten
    process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD = 'RestartInitOwner#2026';
    const instance3 = createChatBondhuApp(createInitialStore(dbPath));
    const server3 = http.createServer(instance3.app);
    await new Promise<void>((resolve) => server3.listen(0, '127.0.0.1', resolve));
    const addr3 = server3.address();
    assert.ok(addr3 && typeof addr3 === 'object');
    const url3 = `http://127.0.0.1:${addr3.port}/api/v1`;

    try {
      const oldOwnerLogin3 = await jsonFetch(`${url3}/auth/owner/login`, {
        method: 'POST',
        body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'RestartInitOwner#2026' },
      });
      assert.equal(oldOwnerLogin3.status, 401);

      const ownerLogin3 = await jsonFetch(`${url3}/auth/owner/login`, {
        method: 'POST',
        body: { phoneOrEmail: 'rmr290141@gmail.com', password: 'RestartNewOwner#2026' },
      });
      assert.equal(ownerLogin3.status, 200);
    } finally {
      await new Promise<void>((resolve, reject) =>
        server3.close((err) => (err ? reject(err) : resolve())),
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    if (prevOwnerEmail !== undefined) process.env.CHAT_BONDHU_OWNER_EMAIL = prevOwnerEmail;
    else delete process.env.CHAT_BONDHU_OWNER_EMAIL;
    if (prevOwnerPass !== undefined) {
      process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD = prevOwnerPass;
    } else {
      delete process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD;
    }
  }
});

test('Legacy password hash compatibility, automatic scrypt rehash, JSON 404/400 API handling & duplicate BD phone blocking', async () => {
  const crypto = await import('node:crypto');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-legacy-'));
  const dbPath = path.join(tmpDir, 'legacy.sqlite');

  try {
    const store = createInitialStore(dbPath);
    const { needsPasswordRehash, verifyPassword } = await import('./security.ts');
    const { saveStore } = await import('./store.ts');

    const legacyShaPass = 'LegacySha#2026';
    const legacyPbkdf2Pass = 'LegacyPbkdf2#2026';
    const pbkdf2Salt = 'legacysalt16bytes';
    const pbkdf2Hash = crypto
      .pbkdf2Sync(legacyPbkdf2Pass, pbkdf2Salt, 10000, 32, 'sha256')
      .toString('hex');

    store.users.push(
      {
        id: 'u-legacy-sha',
        bondhuId: 'CB-41001',
        name: 'Legacy SHA User',
        nameBn: 'পুরোনো ইউজার',
        phoneOrEmail: '01755667788',
        passwordHash: `sha256:s1:${crypto.createHash('sha256').update(`s1:${legacyShaPass}`).digest('hex')}`,
        avatar: '/src/assets/images/avatar_user_1_1796810499191.jpg',
        bio: '',
        bioBn: '',
        city: 'Dhaka',
        cityBn: 'ঢাকা',
        platformRole: 'user',
        vipTier: 'none',
        diamonds: 100,
        friendsCount: 1,
        followersCount: 1,
        giftsReceivedCount: 0,
        joinedAt: '2025-01-01',
        status: 'online',
        verified: false,
        suspended: false,
        banned: false,
        tokenVersion: 1,
        assignedRoomIds: [],
      },
      {
        id: 'u-legacy-pbkdf2',
        bondhuId: 'CB-41002',
        name: 'Legacy PBKDF2 User',
        nameBn: 'পুরোনো ইউজার ২',
        phoneOrEmail: 'legacy.pbkdf2@example.com',
        passwordHash: `pbkdf2:10000:${pbkdf2Salt}:${pbkdf2Hash}`,
        avatar: '/src/assets/images/avatar_user_2_1796810499485.jpg',
        bio: '',
        bioBn: '',
        city: 'Sylhet',
        cityBn: 'সিলেট',
        platformRole: 'user',
        vipTier: 'none',
        diamonds: 100,
        friendsCount: 1,
        followersCount: 1,
        giftsReceivedCount: 0,
        joinedAt: '2025-01-01',
        status: 'online',
        verified: false,
        suspended: false,
        banned: false,
        tokenVersion: 1,
        assignedRoomIds: [],
      },
    );
    saveStore(store);

    const instance = createChatBondhuApp(createInitialStore(dbPath));
    const server = http.createServer(instance.app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;

    try {
      // 1. Legacy SHA-256 account logs in using +880 format with spaces & upgrades to scrypt
      const shaLogin = await jsonFetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        body: { phoneOrEmail: '+880 1755-667788', password: legacyShaPass },
      });
      assert.equal(shaLogin.status, 200);
      const upgradedShaUser = instance.store.users.find((u) => u.id === 'u-legacy-sha');
      assert.ok(upgradedShaUser);
      assert.equal(needsPasswordRehash(upgradedShaUser.passwordHash), false);
      assert.equal(verifyPassword(legacyShaPass, upgradedShaUser.passwordHash), true);

      // 2. Duplicate registration using Bengali digits for same BD phone is blocked (409)
      const dupBdReg = await jsonFetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        body: {
          name: 'Duplicate Test',
          phoneOrEmail: '০১৭৫৫-৬৬৭৭৮৮',
          password: 'NewUserPass#2026',
          city: 'Dhaka',
        },
      });
      assert.equal(dupBdReg.status, 409);
      assert.equal(dupBdReg.data.error, 'ACCOUNT_ALREADY_EXISTS');

      // 3. Legacy PBKDF2 account logs in with uppercase email & upgrades to scrypt
      const pbkdf2Login = await jsonFetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        body: { phoneOrEmail: 'LEGACY.PBKDF2@EXAMPLE.COM', password: legacyPbkdf2Pass },
      });
      assert.equal(pbkdf2Login.status, 200);
      const upgradedPbkdf2User = instance.store.users.find((u) => u.id === 'u-legacy-pbkdf2');
      assert.ok(upgradedPbkdf2User);
      assert.equal(needsPasswordRehash(upgradedPbkdf2User.passwordHash), false);

      // 4. Unknown API route returns JSON 404 (not HTML)
      const missingApi = await jsonFetch(`${baseUrl}/nonexistent-route`);
      assert.equal(missingApi.status, 404);
      assert.equal(missingApi.data.error, 'API_ROUTE_NOT_FOUND');

      // 5. Malformed JSON returns JSON 400
      const badJsonRes = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"phoneOrEmail":',
      });
      assert.equal(badJsonRes.status, 400);
      const badJsonData = await badJsonRes.json();
      assert.equal(badJsonData.error, 'INVALID_JSON_BODY');
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve())),
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
