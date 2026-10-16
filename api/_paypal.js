// Helper compartido para hablar con la API REST de PayPal.
// No es un endpoint (Vercel ignora los archivos con prefijo "_" dentro de /api).
// Reusa las MISMAS credenciales de PayPal del proyecto de los 72 Ángeles.

const PAYPAL_MODE = process.env.PAYPAL_MODE === 'live' ? 'live' : 'sandbox';
const PAYPAL_BASE = PAYPAL_MODE === 'live'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';

// Dos productos, ambos en USD:
//  - full: desbloqueo total de la app ("Libre"), de por vida.
//  - pdf : una carta en PDF de una sola configuración.
export const PRODUCTS = {
  full: { price: '149.00', currency: 'USD', description: 'Tu Carta BaZi · App completa (Libre) de por vida' },
  pdf:  { price: '10.00',  currency: 'USD', description: 'Tu Carta BaZi · Carta completa en PDF (una configuración)' },
};

export function getProduct(id) {
  return PRODUCTS[id] || null;
}

export async function getPaypalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !secret) {
    throw new Error('PayPal no configurado (faltan PAYPAL_CLIENT_ID/PAYPAL_CLIENT_SECRET)');
  }
  const auth = Buffer.from(`${clientId}:${secret}`).toString('base64');
  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error(`PayPal OAuth failed: ${res.status}`);
  const data = await res.json();
  return data.access_token;
}

export async function paypalFetch(path, { method = 'GET', body } = {}) {
  const token = await getPaypalAccessToken();
  const res = await fetch(`${PAYPAL_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || data?.details?.[0]?.description || `PayPal API error: ${res.status}`;
    throw new Error(msg);
  }
  return data;
}
