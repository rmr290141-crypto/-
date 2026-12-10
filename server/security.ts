import crypto from 'node:crypto';

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

export function hasPersistentJwtSecret(): boolean {
  const envSecret = process.env.CHAT_BONDHU_JWT_SECRET?.trim();
  return Boolean(envSecret && envSecret.length >= 16);
}

function getSigningSecret(): string {
  const envSecret = process.env.CHAT_BONDHU_JWT_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : EPHEMERAL_FALLBACK_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function needsPasswordRehash(storedHash: string): boolean {
  const parts = storedHash.split(':');
  return !(parts.length === 2 && /^[0-9a-f]{32}$/i.test(parts[0]) && /^[0-9a-f]{128}$/i.test(parts[1]));
}

function safeTimingEqualHex(aHex: string, bBuf: Buffer): boolean {
  if (!/^[0-9a-f]+$/i.test(aHex) || aHex.length % 2 !== 0) return false;
  const aBuf = Buffer.from(aHex, 'hex');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split(':');

  // Primary format: <salt>:<scryptHex>
  if (parts.length === 2 && parts[0] !== 'sha256') {
    const [salt, keyHex] = parts;
    if (!salt || !keyHex || !/^[0-9a-f]+$/i.test(keyHex) || keyHex.length % 2 !== 0) {
      return false;
    }
    const keyLen = keyHex.length / 2;
    if (keyLen < 16 || keyLen > 128) return false;
    const actualBuf = crypto.scryptSync(password, salt, keyLen);
    return safeTimingEqualHex(keyHex, actualBuf);
  }

  // Legacy scrypt:<salt>:<hex>
  if (parts.length === 3 && parts[0] === 'scrypt') {
    const [, salt, keyHex] = parts;
    if (!salt || !keyHex || !/^[0-9a-f]+$/i.test(keyHex) || keyHex.length % 2 !== 0) {
      return false;
    }
    const keyLen = keyHex.length / 2;
    if (keyLen < 16 || keyLen > 128) return false;
    const actualBuf = crypto.scryptSync(password, salt, keyLen);
    return safeTimingEqualHex(keyHex, actualBuf);
  }

  // Legacy sha256:<hex> or sha256:<salt>:<hex>
  if (parts[0] === 'sha256' && (parts.length === 2 || parts.length === 3)) {
    const salt = parts.length === 3 ? parts[1] : '';
    const expectedHex = parts.length === 3 ? parts[2] : parts[1];
    const actualBuf = crypto
      .createHash('sha256')
      .update(salt ? `${salt}:${password}` : password)
      .digest();
    return safeTimingEqualHex(expectedHex, actualBuf);
  }

  // Legacy pbkdf2:<iterations>:<salt>:<hex>
  if (parts.length === 4 && parts[0] === 'pbkdf2') {
    const iterations = Number(parts[1]);
    const salt = parts[2];
    const keyHex = parts[3];
    if (
      !Number.isFinite(iterations) ||
      iterations < 1000 ||
      iterations > 1_000_000 ||
      !salt ||
      !keyHex ||
      !/^[0-9a-f]+$/i.test(keyHex) ||
      keyHex.length % 2 !== 0
    ) {
      return false;
    }
    const actualBuf = crypto.pbkdf2Sync(password, salt, iterations, keyHex.length / 2, 'sha256');
    return safeTimingEqualHex(keyHex, actualBuf);
  }

  return false;
}

export interface SessionTokenPayload {
  sub: string;
  jti: string;
  ver: number;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signSessionToken(
  userId: string,
  tokenVersion: number,
  ttlSec = 60 * 60 * 8,
): { token: string; jti: string; expiresInSec: number } {
  const now = Math.floor(Date.now() / 1000);
  const jti = crypto.randomUUID();
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload: SessionTokenPayload = {
    sub: userId,
    jti,
    ver: tokenVersion,
    iat: now,
    exp: now + ttlSec,
  };
  const body = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${header}.${body}`;
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(signingInput)
    .digest('base64url');

  return {
    token: `${signingInput}.${sig}`,
    jti,
    expiresInSec: ttlSec,
  };
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  if (!header || !body || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${header}.${body}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(body)) as SessionTokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!parsed.sub || !parsed.jti || typeof parsed.ver !== 'number' || parsed.exp <= now) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface RateBucket {
  failures: number[];
}

export class LoginRateLimiter {
  private buckets = new Map<string, RateBucket>();
  private readonly maxAttempts: number;
  private readonly windowMs: number;

  constructor(maxAttempts = 5, windowMs = 15 * 60 * 1000) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
  }

  check(key: string): { allowed: boolean; remaining: number; retryAfterSec: number } {
    const now = Date.now();
    const bucket = this.buckets.get(key);
    if (!bucket) {
      return { allowed: true, remaining: this.maxAttempts, retryAfterSec: 0 };
    }
    bucket.failures = bucket.failures.filter((ts) => now - ts < this.windowMs);
    if (bucket.failures.length >= this.maxAttempts) {
      const oldest = bucket.failures[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((this.windowMs - (now - oldest)) / 1000));
      return { allowed: false, remaining: 0, retryAfterSec };
    }
    return {
      allowed: true,
      remaining: this.maxAttempts - bucket.failures.length,
      retryAfterSec: 0,
    };
  }

  recordFailure(key: string): void {
    const now = Date.now();
    const existing = this.buckets.get(key) ?? { failures: [] };
    existing.failures = existing.failures.filter((ts) => now - ts < this.windowMs);
    existing.failures.push(now);
    this.buckets.set(key, existing);
  }

  reset(key: string): void {
    this.buckets.delete(key);
  }

  clearAll(): void {
    this.buckets.clear();
  }
}
