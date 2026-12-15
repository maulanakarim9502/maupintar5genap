import { getBearerToken, invalidateSession } from '../_shared.js';

export default async function handler(req: any, res: any) {
  const token = getBearerToken(req);
  if (token) {
    invalidateSession(token);
  }
  return res.status(200).json({ ok: true, source: 'dbk-auth' });
}
