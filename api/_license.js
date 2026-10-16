import { kv } from './_kv.js';

// Claves namespaced con "bazi:" para poder reusar el MISMO Redis de los 72 Ángeles
// sin que una compra en una app desbloquee la otra.
const LICENSE_PREFIX = 'bazi:license:';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  return EMAIL_RE.test(email);
}

export function licenseKey(email) {
  return `${LICENSE_PREFIX}${normalizeEmail(email)}`;
}

// Verifica en Redis si un email tiene el desbloqueo total (app completa) activo.
export async function isEmailPremium(email) {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) return false;
  const license = await kv.get(licenseKey(normalized));
  return !!license?.premium;
}
