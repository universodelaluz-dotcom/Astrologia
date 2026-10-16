import { sumar, readJson, contarEntrada, contarSalida, marcarDentro, sacarDentro } from './_medir.js';

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse/i;
// Solo los pasos del navegador. 'checkout' y 'pago' los cuenta el servidor.
const DEL_NAVEGADOR = new Set(['vio', 'calculo', 'resultado', 'boton']);

// POST /api/paso { paso, ref? }                     por dónde va
// POST /api/paso { tipo: 'latido', sid }            "dentro ahora" del panel
// POST /api/paso { tipo: 'salida', sid, ms, scroll } permanencia y scroll
//
// Todo queda en Redis bajo bazi:stat:… y bazi:vivo:ahora, que es lo que lee
// el panel de embudos de tuespiritu.com (?v=bazi).
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (req.headers['x-no-medir'] === '1') return res.status(204).end();
  const cuerpo = readJson(req);
  const ua = req.headers['user-agent'] || '';
  if (BOT.test(ua) || !ua) { await sumar('bot'); return res.status(204).end(); }
  if (cuerpo.tipo === 'latido') { await marcarDentro(cuerpo.sid); return res.status(204).end(); }
  if (cuerpo.tipo === 'salida') { await Promise.all([contarSalida(cuerpo), sacarDentro(cuerpo.sid)]); return res.status(204).end(); }
  if (DEL_NAVEGADOR.has(cuerpo.paso)) await sumar(cuerpo.paso);
  if (cuerpo.paso === 'vio') await contarEntrada(req, cuerpo.ref);
  return res.status(204).end();
}
