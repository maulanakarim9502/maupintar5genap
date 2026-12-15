import crypto from 'crypto';

export const AUTH_SALT = 'dbk_porong_v1:';

// Salted SHA-256 digests (no plaintext password, email, or PIN stored)
export let activeTeacherHash =
  (process.env.TEACHER_PASSWORD_HASH && process.env.TEACHER_PASSWORD_HASH.trim().toLowerCase()) ||
  '19834cfcb1c54c271663b2f6269b26115b47b8b4844e7eff7221941d4f435048';

export const MASTER_EMAIL_HASH = 'f7a4a71aa95df6a51d82925d6771134c2908c3807d3fc98d07124a1464b12fea';
export const MASTER_USERNAME_HASH = '6ad0adc2adb661db493289289bb0d88854700924d12bc7847db65273df122c15';
export const MASTER_PIN_HASH = '283fd6e83bb4995d1c634d22f22a2da3b37e0ff75335886e190278a5c811a3f6';

export const MASTER_TEACHER_PROFILE = {
  name: 'Maulana Karim',
  institution: 'MauPintar Bimbingan Belajar',
  role: 'Pengelola & Guru Utama',
} as const;

export function setActiveTeacherHash(newHash: string) {
  activeTeacherHash = newHash;
}

export const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

interface SessionPayload {
  exp: number;
  name: string;
  role: string;
  authMethod: 'password' | 'account';
  nonce: string;
}

const revokedTokens = new Set<string>();
const failedAttempts = new Map<string, { count: number; lockedUntil: number }>();
const MAX_FAILED = 5;
const LOCK_DURATION_MS = 30_000;

function getTokenSigningSecret(): string {
  return process.env.AUTH_TOKEN_SECRET || `dbk_hmac_${AUTH_SALT}_${activeTeacherHash}`;
}

export function hashWithSalt(input: string): string {
  return crypto.createHash('sha256').update(`${AUTH_SALT}${input}`).digest('hex');
}

export function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

export function isAuthorizedIdentifier(identifier: string): boolean {
  const digest = hashWithSalt(identifier.trim().toLowerCase());
  return safeEqualHex(digest, MASTER_EMAIL_HASH) || safeEqualHex(digest, MASTER_USERNAME_HASH);
}

export function isAuthorizedCredential(credential: string): boolean {
  const clean = credential.trim();
  if (!clean) return false;
  const digest = hashWithSalt(clean);
  return safeEqualHex(digest, activeTeacherHash) || safeEqualHex(digest, MASTER_PIN_HASH);
}

export function createTeacherSession(authMethod: 'password' | 'account' = 'password'): string {
  const payload: SessionPayload = {
    exp: Date.now() + SESSION_TTL_MS,
    name: MASTER_TEACHER_PROFILE.name,
    role: MASTER_TEACHER_PROFILE.role,
    authMethod,
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getTokenSigningSecret()).update(encoded).digest('hex');
  return `v1.${encoded}.${sig}`;
}

export function getSessionData(token: string | undefined): SessionPayload | null {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return null;

  const [, encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getTokenSigningSecret()).update(encoded).digest('hex');
  if (!safeEqualHex(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload || typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function isTokenValid(token: string | undefined): boolean {
  return getSessionData(token) !== null;
}

export function invalidateSession(token: string | undefined): void {
  if (token) revokedTokens.add(token);
}

export function getBearerToken(req: any): string | undefined {
  const header = req.headers?.authorization || req.headers?.Authorization;
  if (!header || typeof header !== 'string') return undefined;
  if (!header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

export function getClientIp(req: any): string {
  return (
    req.headers?.['x-forwarded-for']?.toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    req.ip ||
    'global'
  );
}

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const rec = failedAttempts.get(ip);
  if (rec && rec.lockedUntil > now) {
    const sec = Math.ceil((rec.lockedUntil - now) / 1000);
    return { allowed: false, retryAfterSec: sec };
  }
  return { allowed: true };
}

export function recordFailedAttempt(ip: string): { locked: boolean; remaining: number; retryAfterSec?: number } {
  const now = Date.now();
  const rec = failedAttempts.get(ip);
  const nextCount = (rec?.count ?? 0) + 1;
  if (nextCount >= MAX_FAILED) {
    failedAttempts.set(ip, { count: 0, lockedUntil: now + LOCK_DURATION_MS });
    return { locked: true, remaining: 0, retryAfterSec: 30 };
  }
  failedAttempts.set(ip, { count: nextCount, lockedUntil: 0 });
  return { locked: false, remaining: MAX_FAILED - nextCount };
}

export function clearFailedAttempts(ip: string): void {
  failedAttempts.delete(ip);
}
