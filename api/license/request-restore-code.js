import { randomInt } from 'node:crypto';
import { kv } from '../_kv.js';
import { normalizeEmail, isValidEmail, isEmailPremium } from '../_license.js';
import { sendRestoreCodeEmail, hasMailCredentials } from '../_mail.js';

const CODE_TTL_SECONDS = 600; // 10 minutos
const RATE_LIMIT_SECONDS = 60; // no reenviar más de 1 vez por minuto

// POST /api/license/request-restore-code  { email }
// Genera un código de 6 dígitos y lo manda por correo. Evita que "Restaurar
// compra" funcione con solo saber el correo ajeno.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const email = normalizeEmail(req.body?.email);
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'invalid_email' });
  }

  try {
    const rateLimitKey = `bazi:restore-rl:${email}`;
    const alreadySent = await kv.get(rateLimitKey);
    if (alreadySent) {
      return res.status(429).json({ error: 'rate_limited' });
    }

    // Se marca siempre: si solo se limitara a compradores, el 429 los delataría.
    await kv.set(rateLimitKey, '1', { ex: RATE_LIMIT_SECONDS });
    const premium = await isEmailPremium(email);
    // Respuesta genérica siempre (no revelar si el correo tiene o no compra),
    // pero solo mandamos el correo real si SÍ es premium.
    if (premium) {
      if (!hasMailCredentials()) {
        console.error('[request-restore-code] EMAIL_USER/EMAIL_PASSWORD no configurados');
        return res.status(500).json({ error: 'mail_not_configured' });
      }
      const code = String(randomInt(100000, 1000000));
      await kv.set(`bazi:restore-code:${email}`, code, { ex: CODE_TTL_SECONDS });
      await sendRestoreCodeEmail(email, code);
    }
    return res.status(200).json({ sent: true });
  } catch (error) {
    console.error('[license/request-restore-code]', error);
    return res.status(500).json({ error: 'request_failed' });
  }
}
