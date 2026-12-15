import { getBearerToken, getSessionData, MASTER_TEACHER_PROFILE } from '../_shared.js';

export default async function handler(req: any, res: any) {
  const token = getBearerToken(req);
  const session = getSessionData(token);
  if (!session) {
    return res.status(200).json({ ok: false, source: 'dbk-auth' });
  }
  return res.status(200).json({
    ok: true,
    source: 'dbk-auth',
    user: {
      name: session.name || MASTER_TEACHER_PROFILE.name,
      role: session.role || MASTER_TEACHER_PROFILE.role,
      institution: MASTER_TEACHER_PROFILE.institution,
    },
  });
}
