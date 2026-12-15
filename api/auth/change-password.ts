import {
  activeTeacherHash,
  getBearerToken,
  hashWithSalt,
  isTokenValid,
  safeEqualHex,
  setActiveTeacherHash,
} from '../_shared.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, source: 'dbk-auth', error: 'Method Not Allowed' });
  }

  const token = getBearerToken(req);
  if (!isTokenValid(token)) {
    return res.status(401).json({
      ok: false,
      source: 'dbk-auth',
      error: 'Sesi guru tidak valid atau telah berakhir.',
    });
  }

  let body: Record<string, unknown> = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    body = {};
  }

  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword.trim() : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword.trim() : '';

  if (!safeEqualHex(hashWithSalt(currentPassword), activeTeacherHash)) {
    return res.status(403).json({ ok: false, source: 'dbk-auth', error: 'Sandi lama tidak cocok.' });
  }

  if (newPassword.length < 6 || newPassword.length > 64) {
    return res.status(400).json({
      ok: false,
      source: 'dbk-auth',
      error: 'Sandi baru minimal 6 karakter dan maksimal 64 karakter.',
    });
  }

  setActiveTeacherHash(hashWithSalt(newPassword));
  return res.status(200).json({
    ok: true,
    source: 'dbk-auth',
    message: 'Sandi guru berhasil diperbarui.',
  });
}
