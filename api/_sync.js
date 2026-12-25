import crypto from 'node:crypto';
import { kv } from './_kv.js';
import { normalizeEmail } from './_license.js';

// Token de sincronización. Se emite solo después de una prueba real de
// propiedad del correo (código de 6 dígitos por mail, o una compra de PayPal
// donde el correo lo pone PayPal y no el cliente). Sin este token no se puede
// leer ni escribir la copia de perfiles de nadie, aunque se conozca su correo.

const TOKEN_PREFIX = 'bazi:sync-token:';
const PROFILES_PREFIX = 'bazi:profiles:';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 365 * 2; // 2 años

// Límite de tamaño: evita que alguien use el respaldo como almacenamiento libre.
export const MAX_PROFILES = 100;
export const MAX_PAYLOAD_BYTES = 256 * 1024;

export function profilesKey(email) {
  return `${PROFILES_PREFIX}${normalizeEmail(email)}`;
}

function tokenKey(token) {
  return `${TOKEN_PREFIX}${token}`;
}

export async function issueSyncToken(email) {
  const normalized = normalizeEmail(email);
  const token = crypto.randomBytes(32).toString('hex');
  await kv.set(tokenKey(token), { email: normalized, issuedAt: new Date().toISOString() }, { ex: TOKEN_TTL_SECONDS });
  return token;
}

// Devuelve el correo dueño del token, o null si no vale.
export async function emailForToken(token) {
  const clean = String(token || '').trim();
  if (!/^[a-f0-9]{64}$/.test(clean)) return null;
  const stored = await kv.get(tokenKey(clean));
  return stored?.email || null;
}

// Verifica que el token pertenezca al correo que dice el cliente. Compara
// contra lo guardado en Redis, no contra lo que manda el cliente.
export async function authorize(email, token) {
  const owner = await emailForToken(token);
  if (!owner) return null;
  if (normalizeEmail(email) && owner !== normalizeEmail(email)) return null;
  return owner;
}

// Solo se guardan los campos que la app necesita para reconstruir una carta.
// Cualquier cosa extra que mande el cliente se descarta.
export function sanitizeProfiles(input) {
  if (!Array.isArray(input)) return null;
  if (input.length > MAX_PROFILES) return null;
  const str = (v, max) => (v == null ? null : String(v).slice(0, max));
  const num = (v) => (v == null || v === '' || isNaN(Number(v)) ? null : Number(v));
  return input.map((p) => ({
    id: str(p?.id, 64),
    name: str(p?.name, 60),
    relation: str(p?.relation, 40),
    city: str(p?.city, 80),
    country: str(p?.country, 80),
    lat: num(p?.lat),
    lon: num(p?.lon),
    utcOffset: num(p?.utcOffset),
    tz: str(p?.tz, 64),
    clockHr: num(p?.clockHr),
    clockMn: num(p?.clockMn),
    solarCorrMin: num(p?.solarCorrMin),
    d: num(p?.d),
    m: num(p?.m),
    y: num(p?.y),
    hr: num(p?.hr),
    mn: num(p?.mn),
    hourSpecified: !!p?.hourSpecified,
    minuteSpecified: !!p?.minuteSpecified,
    yearOnly: !!p?.yearOnly,
    gender: p?.gender === 'f' ? 'f' : 'm',
  })).filter((p) => p.id && p.y);
}
