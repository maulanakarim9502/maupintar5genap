import {
  createTeacherSession,
  isAuthorizedIdentifier,
  MASTER_TEACHER_PROFILE,
} from '../_shared.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, source: 'dbk-auth', error: 'Method Not Allowed' });
  }

  let body: Record<string, unknown> = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    body = {};
  }

  const credential = typeof body.credential === 'string' ? body.credential.trim() : '';
  if (!credential) {
    return res.status(400).json({ ok: false, source: 'dbk-auth', error: 'Token Google tidak valid.' });
  }

  try {
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
    );
    if (!verifyRes.ok) {
      return res.status(401).json({ ok: false, source: 'dbk-auth', error: 'Token Google gagal diverifikasi.' });
    }
    const info = (await verifyRes.json()) as {
      email?: string;
      email_verified?: string | boolean;
      name?: string;
    };

    const email = (info.email || '').trim().toLowerCase();
    const emailVerified = info.email_verified === true || info.email_verified === 'true';

    if (!email || !emailVerified || !isAuthorizedIdentifier(email)) {
      return res.status(403).json({
        ok: false,
        source: 'dbk-auth',
        error: 'Akun Google ini tidak terdaftar sebagai guru pengelola MauPintar.',
      });
    }

    const token = createTeacherSession('account');
    return res.status(200).json({
      ok: true,
      source: 'dbk-auth',
      token,
      user: {
        email,
        name: info.name || MASTER_TEACHER_PROFILE.name,
        role: MASTER_TEACHER_PROFILE.role,
        institution: MASTER_TEACHER_PROFILE.institution,
      },
    });
  } catch {
    return res.status(502).json({
      ok: false,
      source: 'dbk-auth',
      error: 'Gagal memverifikasi token Google ke server.',
    });
  }
}
