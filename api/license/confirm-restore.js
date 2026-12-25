import { kv } from '../_kv.js';
import { normalizeEmail, isValidEmail, isEmailPremium } from '../_license.js';
import { issueSyncToken } from '../_sync.js';

// POST /api/license/confirm-restore  { email, code }
// Verifica el código de un solo uso mandado por correo antes de restaurar Premium.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const email = normalizeEmail(req.body?.email);
  const code = String(req.body?.code || '').trim();
  if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: 'invalid_params' });
  }

  try {
    const key = `bazi:restore-code:${email}`;
    // Un código de 6 dígitos sin límite de intentos se puede adivinar.
    const triesKey = `bazi:restore-tries:${email}`;
    const tries = await kv.incr(triesKey);
    if (tries === 1) await kv.expire(triesKey, 600);
    if (tries > 5) {
      await kv.del(key);
      return res.status(429).json({ error: 'too_many_attempts' });
    }
    const stored = await kv.get(key);
    if (!stored || String(stored) !== code) {
      return res.status(400).json({ error: 'invalid_code' });
    }
    await kv.del(key); // un solo uso

    const premium = await isEmailPremium(email);
    // El correo quedó probado con el código: se emite el token que permite
    // bajar y subir la copia de las personas guardadas.
    const syncToken = premium ? await issueSyncToken(email) : null;
    return res.status(200).json({ premium: !!premium, syncToken });
  } catch (error) {
    console.error('[license/confirm-restore]', error);
    return res.status(500).json({ error: 'confirm_failed' });
  }
}
