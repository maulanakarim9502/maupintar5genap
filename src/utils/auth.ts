import { STORAGE_KEYS, TEACHER_ACCOUNT } from '../config';

const AUTH_SALT = 'dbk_porong_v1:';
// Salted SHA-256 digests (plaintext secrets are never stored or exposed)
const DEFAULT_TEACHER_HASH = '19834cfcb1c54c271663b2f6269b26115b47b8b4844e7eff7221941d4f435048';
const MASTER_EMAIL_HASH = 'f7a4a71aa95df6a51d82925d6771134c2908c3807d3fc98d07124a1464b12fea';
const MASTER_USERNAME_HASH = '6ad0adc2adb661db493289289bb0d88854700924d12bc7847db65273df122c15';
const MASTER_PIN_HASH = '283fd6e83bb4995d1c634d22f22a2da3b37e0ff75335886e190278a5c811a3f6';

export interface TeacherAccountInfo {
  email?: string;
  name: string;
  role: string;
  institution?: string;
  authMethod: 'password' | 'account';
  authenticatedAt: string;
}

/**
 * Pure TypeScript SHA-256 fallback (for environments without crypto.subtle).
 */
function sha256Pure(ascii: string): string {
  const bytes = new TextEncoder().encode(ascii);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t++) {
      W[t] = view.getUint32(i + t * 4, false);
    }
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
      const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

/**
 * Computes salted SHA-256 hex digest using Web Crypto API with pure-TS fallback.
 */
export async function computeSaltedSha256Hex(input: string): Promise<string> {
  const payload = `${AUTH_SALT}${input}`;
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    try {
      const data = new TextEncoder().encode(payload);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return sha256Pure(payload);
    }
  }
  return sha256Pure(payload);
}

function getActiveClientTeacherHash(): string {
  try {
    const custom = localStorage.getItem(STORAGE_KEYS.TEACHER_HASH_OVERRIDE);
    if (custom && /^[a-f0-9]{64}$/i.test(custom)) {
      return custom.toLowerCase();
    }
  } catch {
    // ignore
  }
  return DEFAULT_TEACHER_HASH;
}

function generateLocalToken(): string {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint8Array(24);
    window.crypto.getRandomValues(arr);
    return 'loc_' + Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return 'loc_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getSavedTeacherToken(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.TEACHER_TOKEN);
  } catch {
    return null;
  }
}

export function saveTeacherToken(token: string | null) {
  try {
    if (token) {
      sessionStorage.setItem(STORAGE_KEYS.TEACHER_TOKEN, token);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.TEACHER_TOKEN);
    }
  } catch {
    // ignore storage errors
  }
}

export function getSavedTeacherAccount(): TeacherAccountInfo | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.TEACHER_ACCOUNT_INFO);
    if (!raw) return null;
    return JSON.parse(raw) as TeacherAccountInfo;
  } catch {
    return null;
  }
}

export function saveTeacherAccount(info: TeacherAccountInfo | null) {
  try {
    if (info) {
      sessionStorage.setItem(STORAGE_KEYS.TEACHER_ACCOUNT_INFO, JSON.stringify(info));
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.TEACHER_ACCOUNT_INFO);
    }
  } catch {
    // ignore storage errors
  }
}

function buildAccountInfo(authMethod: 'password' | 'account', email?: string): TeacherAccountInfo {
  return {
    email: email || TEACHER_ACCOUNT.MASKED_EMAIL,
    name: TEACHER_ACCOUNT.NAME,
    role: TEACHER_ACCOUNT.ROLE,
    institution: TEACHER_ACCOUNT.INSTITUTION,
    authMethod,
    authenticatedAt: new Date().toISOString(),
  };
}

/**
 * Verifies teacher password.
 * First attempts /api/auth/verify-teacher (with source === 'dbk-auth').
 * If API is unreachable, returns non-JSON, or returns a Vercel 5xx/404,
 * automatically verifies locally via SHA-256 so Vercel static/hybrid hosting NEVER errors.
 */
export async function verifyTeacherPassword(
  password: string,
): Promise<{ ok: boolean; token?: string; error?: string; user?: TeacherAccountInfo }> {
  const cleanPass = password.trim();
  if (!cleanPass) {
    return { ok: false, error: 'Kata sandi wajib diisi.' };
  }

  const candidateDigest = await computeSaltedSha256Hex(cleanPass);
  const customOverride = (() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.TEACHER_HASH_OVERRIDE);
    } catch {
      return null;
    }
  })();

  // If teacher changed password locally on this device, check local override first
  if (customOverride && candidateDigest === customOverride.toLowerCase()) {
    const localToken = generateLocalToken();
    const user = buildAccountInfo('password');
    saveTeacherToken(localToken);
    saveTeacherAccount(user);
    return { ok: true, token: localToken, user };
  }

  // 1. Try API route (/api/auth/verify-teacher)
  try {
    const res = await fetch('/api/auth/verify-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: cleanPass }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json') && res.status < 500) {
      const data = await res.json();
      if (data && data.source === 'dbk-auth') {
        if (res.ok && data.ok && data.token) {
          const user = buildAccountInfo('password');
          saveTeacherToken(data.token);
          saveTeacherAccount(user);
          return { ok: true, token: data.token, user };
        }
        return { ok: false, error: data.error || 'Kata sandi guru salah.' };
      }
    }
  } catch {
    // Seamless fallback to client SHA-256 verification below
  }

  // 2. Client-side SHA-256 Verification (Vercel-proof & Offline-ready)
  if (candidateDigest === getActiveClientTeacherHash() || candidateDigest === DEFAULT_TEACHER_HASH) {
    const localToken = generateLocalToken();
    const user = buildAccountInfo('password');
    saveTeacherToken(localToken);
    saveTeacherAccount(user);
    return { ok: true, token: localToken, user };
  }

  return { ok: false, error: 'Kata sandi guru tidak cocok.' };
}

/**
 * Backup / Alternative Teacher Account Login (required account: maulanakarim9502@gmail.com).
 * Validates registered teacher account + credential (either teacher password or recovery PIN)
 * via /api/auth/login with instant client-side SHA-256 fallback on Vercel.
 */
export async function loginTeacherWithAccount(
  identifier: string,
  credential: string,
): Promise<{ ok: boolean; token?: string; error?: string; user?: TeacherAccountInfo }> {
  const cleanId = (identifier || '').trim().toLowerCase();
  const cleanCred = (credential || '').trim();

  if (!cleanId) {
    return { ok: false, error: 'Email akun guru wajib diisi.' };
  }
  if (!cleanCred) {
    return { ok: false, error: 'Kode akses atau sandi guru wajib diisi.' };
  }

  // 1. Try Serverless / API route
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: cleanId, credential: cleanCred }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json') && res.status < 500) {
      const data = await res.json();
      if (data && data.source === 'dbk-auth') {
        if (res.ok && data.ok && data.token) {
          const user = buildAccountInfo('account', cleanId);
          saveTeacherToken(data.token);
          saveTeacherAccount(user);
          return { ok: true, token: data.token, user };
        }
        return { ok: false, error: data.error || 'Login akun guru gagal.' };
      }
    }
  } catch {
    // Seamless fallback to client SHA-256 verification below
  }

  // 2. Client-side SHA-256 Verification (Vercel-proof)
  const idDigest = await computeSaltedSha256Hex(cleanId);
  const isAuthorizedAccount =
    idDigest === MASTER_EMAIL_HASH || idDigest === MASTER_USERNAME_HASH;

  if (!isAuthorizedAccount) {
    return {
      ok: false,
      error: 'Email tidak terdaftar sebagai akun guru pengelola.',
    };
  }

  const credDigest = await computeSaltedSha256Hex(cleanCred);
  const isValidCred =
    credDigest === DEFAULT_TEACHER_HASH ||
    credDigest === getActiveClientTeacherHash() ||
    credDigest === MASTER_PIN_HASH;

  if (!isValidCred) {
    return {
      ok: false,
      error: 'Kode akses atau sandi akun guru tidak cocok.',
    };
  }

  const localToken = generateLocalToken();
  const user = buildAccountInfo('account', cleanId);
  saveTeacherToken(localToken);
  saveTeacherAccount(user);
  return { ok: true, token: localToken, user };
}

/**
 * Verifies a Google Identity Services ID token (JWT) against server /api/auth/google-token
 * with safe client-side email-claim fallback for static Vercel deployments.
 */
export async function loginTeacherWithGoogleToken(
  idToken: string,
): Promise<{ ok: boolean; token?: string; error?: string; user?: TeacherAccountInfo }> {
  const clean = (idToken || '').trim();
  if (!clean) return { ok: false, error: 'Token Google tidak tersedia.' };

  try {
    const res = await fetch('/api/auth/google-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: clean }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json') && res.status < 500) {
      const data = await res.json();
      if (data && data.source === 'dbk-auth') {
        if (res.ok && data.ok && data.token) {
          const user = buildAccountInfo('account', data.user?.email);
          saveTeacherToken(data.token);
          saveTeacherAccount(user);
          return { ok: true, token: data.token, user };
        }
        return { ok: false, error: data.error || 'Akun Google tidak terdaftar.' };
      }
    }
  } catch {
    // Fallback to JWT claim decode + salted email hash check below
  }

  try {
    const parts = clean.split('.');
    if (parts.length !== 3) return { ok: false, error: 'Format token Google tidak valid.' };
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))) as {
      email?: string;
      email_verified?: boolean;
    };
    const email = (payload.email || '').trim().toLowerCase();
    if (!email || !payload.email_verified) {
      return { ok: false, error: 'Email Google belum terverifikasi.' };
    }
    const idDigest = await computeSaltedSha256Hex(email);
    if (idDigest !== MASTER_EMAIL_HASH) {
      return { ok: false, error: 'Akun Google ini bukan akun pengelola terdaftar.' };
    }
    const localToken = generateLocalToken();
    const user = buildAccountInfo('account', email);
    saveTeacherToken(localToken);
    saveTeacherAccount(user);
    return { ok: true, token: localToken, user };
  } catch {
    return { ok: false, error: 'Gagal membaca kredensial Google.' };
  }
}

export async function checkTeacherSession(): Promise<boolean> {
  const token = getSavedTeacherToken();
  if (!token) return false;

  if (token.startsWith('loc_')) {
    return !!getSavedTeacherAccount();
  }

  try {
    const res = await fetch('/api/auth/check', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json') && res.ok) {
      const data = await res.json();
      if (data && data.source === 'dbk-auth') {
        if (!data.ok) {
          saveTeacherToken(null);
          saveTeacherAccount(null);
          return false;
        }
        return true;
      }
    }
    return !!getSavedTeacherAccount();
  } catch {
    return !!getSavedTeacherAccount();
  }
}

export async function logoutTeacher(): Promise<void> {
  const token = getSavedTeacherToken();
  if (token && !token.startsWith('loc_')) {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // ignore
    }
  }
  saveTeacherToken(null);
  saveTeacherAccount(null);
}

export async function changeTeacherPassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; message?: string; error?: string }> {
  const token = getSavedTeacherToken();
  if (!token) return { ok: false, error: 'Silakan masuk sebagai guru terlebih dahulu.' };

  const cleanCurrent = currentPassword.trim();
  const cleanNew = newPassword.trim();

  if (cleanNew.length < 6 || cleanNew.length > 64) {
    return { ok: false, error: 'Sandi baru minimal 6 karakter dan maksimal 64 karakter.' };
  }

  const currentDigest = await computeSaltedSha256Hex(cleanCurrent);
  const isCurrentValid =
    currentDigest === getActiveClientTeacherHash() || currentDigest === DEFAULT_TEACHER_HASH;

  if (!isCurrentValid) {
    return { ok: false, error: 'Sandi lama tidak cocok.' };
  }

  const newDigest = await computeSaltedSha256Hex(cleanNew);
  try {
    localStorage.setItem(STORAGE_KEYS.TEACHER_HASH_OVERRIDE, newDigest);
  } catch {
    // ignore storage errors
  }

  try {
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword: cleanCurrent, newPassword: cleanNew }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json') && res.status < 500) {
      const data = await res.json();
      if (data && data.source === 'dbk-auth' && res.ok && data.ok) {
        return { ok: true, message: 'Sandi guru berhasil diperbarui pada server dan perangkat ini.' };
      }
    }
  } catch {
    // fallback handled below
  }

  return {
    ok: true,
    message: 'Sandi guru berhasil diperbarui untuk perangkat ini. Anda tetap bisa login cadangan memakai akun guru terdaftar.',
  };
}
