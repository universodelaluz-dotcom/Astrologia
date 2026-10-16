import { kv } from '../_kv.js';
import { normalizeEmail, isValidEmail, licenseKey } from '../_license.js';

// GET /api/license/verify?email=...
// Usado para refrescar el estado al abrir la app y para "restaurar compra".
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const email = normalizeEmail(req.query?.email);
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'invalid_email' });
  }

  try {
    const license = await kv.get(licenseKey(email));
    if (license?.premium) {
      return res.status(200).json({ premium: true, purchasedAt: license.purchasedAt });
    }
    return res.status(200).json({ premium: false });
  } catch (error) {
    console.error('[license/verify]', error);
    return res.status(500).json({ error: error.message || 'verify_failed' });
  }
}
