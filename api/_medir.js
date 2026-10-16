// Medición para el panel de embudos (la PWA de tuespiritu.com/panel.html).
//
// Copiado de Astralmatic (que a su vez lo copió del Reto de 33 Días): mismo
// Redis, todo bajo el prefijo "bazi:". El panel lee ?v=bazi y pinta:
//   bazi:stat:{día}:{paso|pais:XX|disp:…|ref:…|perm…|scroll:…|rebote|bot}
//   bazi:vivo:ahora   "dentro ahora" (latido cada 45 s)
//   bazi:ciudades:{día}
//   bazi:orden:{id}   las ventas, con la forma que entiende el panel
//
// Regla de siempre: medir NUNCA puede romper una compra. Todo va con catch.
import { kv } from './_kv.js';

export const PREFIJO = 'bazi';

// vio → calculo (tocó "Revelar mi destino") → resultado (vio sus 4 pilares)
// → boton (se le abrió la ventana de pago) → checkout (creó la orden en
// PayPal) → pago (PayPal lo confirmó). Los dos últimos los cuenta el servidor.
export const PASOS = ['vio', 'calculo', 'resultado', 'boton', 'checkout', 'pago'];

export function hoy(d = new Date()) {
  // Día de México, no UTC, igual que los demás embudos del panel.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(d);
}

const suma = (dia, que, n = 1) => kv.incrby(`${PREFIJO}:stat:${dia}:${que}`, n);
export function sumar(que, n = 1) {
  return Promise.resolve().then(() => suma(hoy(), que, n)).catch(() => {});
}

export const paisDe = (req) => String(req?.headers?.['x-vercel-ip-country'] || '').toUpperCase().slice(0, 2);

export function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

// ── Gente: de dónde vienen, con qué entran y cuánto se quedan ─────────
export function dispositivoDe(ua) {
  const u = String(ua || '');
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(u)) return 'tablet';
  if (/Mobi|Android|iPhone|iPod|Windows Phone/i.test(u)) return 'movil';
  return 'escritorio';
}

const APP_POR_UA = [
  [/FBAN|FBAV|FB_IAB|FB4A/i, 'facebook'],
  [/Instagram/i, 'instagram'],
  [/BytedanceWebview|musical_ly|TikTok/i, 'tiktok'],
  [/WhatsApp/i, 'whatsapp'],
];
export function origenDe(fuente, ua) {
  const limpio = String(fuente || '').toLowerCase()
    .replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '')
    .replace(/[^a-z0-9._-]/g, '').slice(0, 24);
  if (limpio && !/opusvoltlabs\.com$|vercel\.app$/.test(limpio)) return limpio;
  for (const [re, nombre] of APP_POR_UA) if (re.test(String(ua || ''))) return nombre;
  return 'directo';
}

// Una vez por sesión (el navegador ya lo filtra con sessionStorage).
export async function contarEntrada(req, ref) {
  const h = req.headers || {};
  const dia = hoy();
  const pais = paisDe(req);
  let ciudad = '';
  try { ciudad = decodeURIComponent(String(h['x-vercel-ip-city'] || '')).slice(0, 40); } catch (_) {}
  const ua = h['user-agent'] || '';
  await Promise.all([
    pais ? suma(dia, 'pais:' + pais) : null,
    suma(dia, 'disp:' + dispositivoDe(ua)),
    suma(dia, 'ref:' + origenDe(ref, ua)),
    ciudad ? kv.zincrby(`${PREFIJO}:ciudades:${dia}`, 1, (pais || '??') + '|' + ciudad) : null,
  ].filter(Boolean)).catch(() => {});
  if (ciudad) kv.expire(`${PREFIJO}:ciudades:${dia}`, 45 * 86400).catch(() => {});
}

// Llega varias veces por sesión (cada vez que se oculta la pestaña) con el
// acumulado: se guarda el último por sesión y solo se suma la diferencia.
const CAJONES = [[5, '0-5'], [15, '5-15'], [30, '15-30'], [60, '30-60'], [180, '60-180'], [600, '180-600'], [Infinity, '600+']];
const cajonDe = (seg) => CAJONES.find(([tope]) => seg < tope)[1];

export async function contarSalida({ sid, ms, scroll }) {
  const id = String(sid || '').replace(/[^a-zA-Z0-9]/g, '').slice(-16);
  const total = Math.max(0, Math.min(Number(ms) || 0, 6 * 3600 * 1000));
  if (!id || !total) return;
  const dia = hoy();
  const clave = `${PREFIJO}:perm:${id}`;
  const antes = (await kv.get(clave)) || null;
  const previo = antes ? Number(antes.ms) || 0 : 0;
  const hondo = Math.max(antes ? Number(antes.scroll) || 0 : 0, Number(scroll) || 0);
  if (total <= previo && hondo <= (antes ? antes.scroll : 0)) return;
  const eraRebote = antes ? Boolean(antes.rebote) : false;
  const esRebote = (antes ? eraRebote : true) && Math.max(total, previo) < 5000 && hondo < 25;
  await kv.set(clave, { ms: Math.max(total, previo), scroll: hondo, dia: antes ? antes.dia : dia, rebote: esRebote }, { ex: 6 * 3600 });
  const d = antes ? antes.dia : dia;
  const tareas = [];
  if (total > previo) {
    tareas.push(suma(d, 'permms', total - previo));
    if (previo > 0) tareas.push(suma(d, 'perm:' + cajonDe(previo / 1000), -1));
    else tareas.push(suma(d, 'permn'));
    tareas.push(suma(d, 'perm:' + cajonDe(total / 1000)));
  }
  if (!antes && esRebote) tareas.push(suma(d, 'rebote'));
  if (eraRebote && !esRebote) tareas.push(suma(d, 'rebote', -1));
  const viejo = antes ? Number(antes.scroll) || 0 : 0;
  for (const corte of [25, 50, 75, 100]) if (hondo >= corte && viejo < corte) tareas.push(suma(d, 'scroll:' + corte));
  await Promise.all(tareas).catch(() => {});
}

// ── Dentro ahora ──────────────────────────────────────────────────────
const VIVO = `${PREFIJO}:vivo:ahora`;
export async function marcarDentro(sid) {
  const id = String(sid || '').replace(/[^a-zA-Z0-9]/g, '').slice(-16);
  if (!id) return;
  const ahora = Date.now();
  await kv.zadd(VIVO, { score: ahora, member: id }).catch(() => {});
  kv.zremrangebyscore(VIVO, 0, ahora - 5 * 60 * 1000).catch(() => {});
}
export async function sacarDentro(sid) {
  const id = String(sid || '').replace(/[^a-zA-Z0-9]/g, '').slice(-16);
  if (id) await kv.zrem(VIVO, id).catch(() => {});
}

// ── Aviso al teléfono ─────────────────────────────────────────────────
// El proyecto del panel tiene las llaves de las notificaciones: aquí solo se
// le pide que suene, con el mismo secreto que el Reto, Magnética y Astral.
// 2,5 s de tope y sin lanzar error: nunca frena una compra.
export async function avisarPanel(datos) {
  const url = process.env.PANEL_AVISO_URL, secreto = process.env.RETO_AVISO_SECRETO;
  if (!url || !secreto) return;
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-reto-secreto': secreto, 'user-agent': 'bazi-app' },
      body: JSON.stringify({ tipo: 'aviso-reto', funel: 'bazi', ...datos }),
      signal: AbortSignal.timeout(2500),
    });
  } catch (_) {}
}

// En sandbox (o con ?yo=1 en el navegador) funciona igual pero no cuenta.
export const esPrueba = (req) => process.env.PAYPAL_MODE !== 'live' || req?.headers?.['x-no-medir'] === '1';

// ── La venta, con la forma que lee el panel ───────────────────────────
// Idempotente: si PayPal reintenta o el navegador repite la captura, la
// marca "pagada" con NX hace que solo la primera cuente.
export async function registrarVenta({ captureId, producto, precio, moneda, nombre, pais, prueba }) {
  if (!captureId) return;
  try {
    const TTL = 400 * 24 * 3600;
    const primera = await kv.set(`${PREFIJO}:pagada:${captureId}`, 1, { nx: true, ex: TTL });
    if (!primera) return;
    const ahora = new Date().toISOString();
    await kv.set(`${PREFIJO}:orden:${captureId}`, {
      id: captureId, producto, nombre: String(nombre || '').slice(0, 40), pais,
      precio, moneda, pagada: true, pagadaEn: ahora,
      // Se entrega en el acto (desbloqueo o PDF en el dispositivo).
      sentAt: ahora, prueba: !!prueba,
    }, { ex: TTL });
    if (prueba) return;
    // El contador de dinero del panel es solo en pesos: los dólares los suma
    // el panel desde la lista de ventas, así que 'ingreso' no se toca aquí.
    await sumar('pago');
    await avisarPanel({ paso: 'pago', pais, importe: precio, moneda });
  } catch (e) {
    console.warn('[medir] no se pudo registrar la venta:', e.message);
  }
}
