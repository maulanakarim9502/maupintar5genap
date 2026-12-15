import {
  activeTeacherHash,
  checkRateLimit,
  clearFailedAttempts,
  createTeacherSession,
  getClientIp,
  hashWithSalt,
  MASTER_TEACHER_PROFILE,
  recordFailedAttempt,
  safeEqualHex,
} from '../_shared.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, source: 'dbk-auth', error: 'Method Not Allowed' });
  }

  const ip = getClientIp(req);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return res.status(429).json({
      ok: false,
      source: 'dbk-auth',
      error: `Terlalu banyak percobaan salah. Tunggu ${rate.retryAfterSec} detik sebelum mencoba lagi.`,
      retryAfterSec: rate.retryAfterSec,
    });
  }

  let body: Record<string, unknown> = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    body = {};
  }
  const password = typeof body.password === 'string' ? body.password.trim() : '';

  if (!password) {
    return res.status(400).json({ ok: false, source: 'dbk-auth', error: 'Kata sandi wajib diisi.' });
  }

  const candidateHash = hashWithSalt(password);
  if (!safeEqualHex(candidateHash, activeTeacherHash)) {
    const attempt = recordFailedAttempt(ip);
    if (attempt.locked) {
      return res.status(429).json({
        ok: false,
        source: 'dbk-auth',
        error: 'Sandi salah 5 kali. Akses dikunci sementara selama 30 detik.',
        retryAfterSec: 30,
      });
    }
    return res.status(401).json({
      ok: false,
      source: 'dbk-auth',
      error: `Kata sandi guru tidak cocok. Sisa percobaan: ${attempt.remaining}.`,
    });
  }

  clearFailedAttempts(ip);
  const token = createTeacherSession('password');
  return res.status(200).json({
    ok: true,
    source: 'dbk-auth',
    token,
    user: {
      name: MASTER_TEACHER_PROFILE.name,
      role: MASTER_TEACHER_PROFILE.role,
      institution: MASTER_TEACHER_PROFILE.institution,
    },
  });
}
