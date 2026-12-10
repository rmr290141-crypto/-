import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { ServerStore } from './store.ts';

export function getDatabaseFilePath(): string {
  const configured = process.env.CHAT_BONDHU_DB_PATH?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  return path.resolve(process.cwd(), 'data', 'chatbondhu.sqlite');
}

export interface PersistedDatabaseSnapshot {
  adminClaimed: ServerStore['adminClaimed'];
  permanentOwnerLocked?: ServerStore['permanentOwnerLocked'];
  users: ServerStore['users'];
  rooms: ServerStore['rooms'];
  reports: ServerStore['reports'];
  settings: ServerStore['settings'];
  paymentSettings: ServerStore['paymentSettings'];
  diamondPackages: ServerStore['diamondPackages'];
  paymentRequests: ServerStore['paymentRequests'];
  transactions: ServerStore['transactions'];
  auditLogs: ServerStore['auditLogs'];
  adminPermissionRequests?: ServerStore['adminPermissionRequests'];
  adminPermissionHistory?: ServerStore['adminPermissionHistory'];
  revokedTokens: string[];
}

function ensureSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      bondhu_id TEXT NOT NULL,
      phone_or_email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      platform_role TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS diamond_packages (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      active INTEGER NOT NULL,
      price_bdt INTEGER NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_requests (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      trx_id TEXT NOT NULL,
      status TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS diamond_transactions (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_permission_requests (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      target_user_id TEXT NOT NULL,
      status TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_permission_history (
      id TEXT PRIMARY KEY,
      seq INTEGER NOT NULL,
      target_user_id TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS revoked_tokens (
      jti TEXT PRIMARY KEY
    );
  `);
}

function loadLegacyJsonFallback(dbPath: string): PersistedDatabaseSnapshot | null {
  try {
    if (process.env.CHAT_BONDHU_DB_PATH?.trim()) {
      return null;
    }
    const legacyJsonPath = path.resolve(path.dirname(dbPath), 'chatbondhu.db.json');
    if (!fs.existsSync(legacyJsonPath)) {
      return null;
    }
    const raw = fs.readFileSync(legacyJsonPath, 'utf8');
    if (!raw.trim()) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedDatabaseSnapshot>;
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.rooms)) {
      return null;
    }
    return parsed as PersistedDatabaseSnapshot;
  } catch {
    return null;
  }
}

export function loadPersistedSnapshot(
  dbPath = getDatabaseFilePath(),
): PersistedDatabaseSnapshot | null {
  if (!fs.existsSync(dbPath)) {
    return loadLegacyJsonFallback(dbPath);
  }

  let db: DatabaseSync | null = null;
  try {
    db = new DatabaseSync(dbPath);
    ensureSchema(db);

    const userRows = db
      .prepare('SELECT payload_json FROM users ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    if (userRows.length === 0) {
      return null;
    }

    const metaRows = db
      .prepare('SELECT key, value FROM app_meta')
      .all() as Array<{ key: string; value: string }>;
    const meta = new Map<string, string>();
    for (const row of metaRows) {
      meta.set(row.key, row.value);
    }

    const roomRows = db
      .prepare('SELECT payload_json FROM rooms ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    const reportRows = db
      .prepare('SELECT payload_json FROM reports ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    const pkgRows = db
      .prepare('SELECT payload_json FROM diamond_packages ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    const payReqRows = db
      .prepare('SELECT payload_json FROM payment_requests ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    const txRows = db
      .prepare('SELECT payload_json FROM diamond_transactions ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    const auditRows = db
      .prepare('SELECT payload_json FROM audit_logs ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    const permReqRows = db
      .prepare('SELECT payload_json FROM admin_permission_requests ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    const permHistRows = db
      .prepare('SELECT payload_json FROM admin_permission_history ORDER BY seq ASC')
      .all() as Array<{ payload_json: string }>;
    const revokedRows = db
      .prepare('SELECT jti FROM revoked_tokens')
      .all() as Array<{ jti: string }>;

    const adminClaimedRaw = meta.get('adminClaimed');
    const permanentOwnerLockedRaw = meta.get('permanentOwnerLocked');
    const settingsRaw = meta.get('settings');
    const paymentSettingsRaw = meta.get('paymentSettings');

    return {
      adminClaimed: adminClaimedRaw ? Boolean(JSON.parse(adminClaimedRaw)) : false,
      permanentOwnerLocked: permanentOwnerLockedRaw
        ? Boolean(JSON.parse(permanentOwnerLockedRaw))
        : false,
      users: userRows.map((r) => JSON.parse(r.payload_json)),
      rooms: roomRows.map((r) => JSON.parse(r.payload_json)),
      reports: reportRows.map((r) => JSON.parse(r.payload_json)),
      settings: settingsRaw ? JSON.parse(settingsRaw) : undefined,
      paymentSettings: paymentSettingsRaw ? JSON.parse(paymentSettingsRaw) : undefined,
      diamondPackages: pkgRows.map((r) => JSON.parse(r.payload_json)),
      paymentRequests: payReqRows.map((r) => JSON.parse(r.payload_json)),
      transactions: txRows.map((r) => JSON.parse(r.payload_json)),
      auditLogs: auditRows.map((r) => JSON.parse(r.payload_json)),
      adminPermissionRequests: permReqRows.map((r) => JSON.parse(r.payload_json)),
      adminPermissionHistory: permHistRows.map((r) => JSON.parse(r.payload_json)),
      revokedTokens: revokedRows.map((r) => r.jti),
    };
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

export function persistStoreToDisk(store: ServerStore, dbPath = store.dbPath): void {
  const dir = path.dirname(dbPath);
  fs.mkdirSync(dir, { recursive: true });

  const db = new DatabaseSync(dbPath);
  try {
    ensureSchema(db);
    db.exec('BEGIN IMMEDIATE');

    try {
      const clearStmt = db.prepare.bind(db);
      clearStmt('DELETE FROM app_meta').run();
      clearStmt('DELETE FROM users').run();
      clearStmt('DELETE FROM rooms').run();
      clearStmt('DELETE FROM reports').run();
      clearStmt('DELETE FROM diamond_packages').run();
      clearStmt('DELETE FROM payment_requests').run();
      clearStmt('DELETE FROM diamond_transactions').run();
      clearStmt('DELETE FROM audit_logs').run();
      clearStmt('DELETE FROM admin_permission_requests').run();
      clearStmt('DELETE FROM admin_permission_history').run();
      clearStmt('DELETE FROM revoked_tokens').run();

      const insertMeta = db.prepare('INSERT INTO app_meta (key, value) VALUES (?, ?)');
      insertMeta.run('adminClaimed', JSON.stringify(store.adminClaimed));
      insertMeta.run('permanentOwnerLocked', JSON.stringify(store.permanentOwnerLocked));
      insertMeta.run('settings', JSON.stringify(store.settings));
      insertMeta.run('paymentSettings', JSON.stringify(store.paymentSettings));

      const insertUser = db.prepare(
        'INSERT INTO users (id, seq, bondhu_id, phone_or_email, password_hash, platform_role, payload_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
      );
      store.users.forEach((user, idx) => {
        insertUser.run(
          user.id,
          idx,
          user.bondhuId,
          user.phoneOrEmail,
          user.passwordHash,
          user.platformRole,
          JSON.stringify(user),
        );
      });

      const insertRoom = db.prepare(
        'INSERT INTO rooms (id, seq, payload_json) VALUES (?, ?, ?)',
      );
      store.rooms.forEach((room, idx) => {
        insertRoom.run(room.id, idx, JSON.stringify(room));
      });

      const insertReport = db.prepare(
        'INSERT INTO reports (id, seq, payload_json) VALUES (?, ?, ?)',
      );
      store.reports.forEach((report, idx) => {
        insertReport.run(report.id, idx, JSON.stringify(report));
      });

      const insertPkg = db.prepare(
        'INSERT INTO diamond_packages (id, seq, active, price_bdt, payload_json) VALUES (?, ?, ?, ?, ?)',
      );
      store.diamondPackages.forEach((pkg, idx) => {
        insertPkg.run(pkg.id, idx, pkg.active ? 1 : 0, pkg.priceBdt, JSON.stringify(pkg));
      });

      const insertPayReq = db.prepare(
        'INSERT INTO payment_requests (id, seq, user_id, trx_id, status, payload_json) VALUES (?, ?, ?, ?, ?, ?)',
      );
      store.paymentRequests.forEach((req, idx) => {
        insertPayReq.run(
          req.id,
          idx,
          req.userId,
          req.trxId,
          req.status,
          JSON.stringify(req),
        );
      });

      const insertTx = db.prepare(
        'INSERT INTO diamond_transactions (id, seq, user_id, payload_json) VALUES (?, ?, ?, ?)',
      );
      store.transactions.forEach((tx, idx) => {
        insertTx.run(tx.id, idx, tx.userId, JSON.stringify(tx));
      });

      const insertAudit = db.prepare(
        'INSERT INTO audit_logs (id, seq, payload_json) VALUES (?, ?, ?)',
      );
      store.auditLogs.forEach((entry, idx) => {
        insertAudit.run(entry.id, idx, JSON.stringify(entry));
      });

      const insertPermReq = db.prepare(
        'INSERT INTO admin_permission_requests (id, seq, target_user_id, status, payload_json) VALUES (?, ?, ?, ?, ?)',
      );
      store.adminPermissionRequests.forEach((req, idx) => {
        insertPermReq.run(
          req.id,
          idx,
          req.targetUserId,
          req.status,
          JSON.stringify(req),
        );
      });

      const insertPermHist = db.prepare(
        'INSERT INTO admin_permission_history (id, seq, target_user_id, payload_json) VALUES (?, ?, ?, ?)',
      );
      store.adminPermissionHistory.forEach((entry, idx) => {
        insertPermHist.run(
          entry.id,
          idx,
          entry.targetUserId,
          JSON.stringify(entry),
        );
      });

      const insertRevoked = db.prepare('INSERT INTO revoked_tokens (jti) VALUES (?)');
      for (const jti of Array.from(store.revokedTokens).slice(-1000)) {
        insertRevoked.run(jti);
      }

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  } finally {
    db.close();
  }
}
