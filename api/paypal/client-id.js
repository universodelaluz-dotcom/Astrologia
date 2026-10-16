// GET /api/paypal/client-id
// El Client ID de PayPal es público (no el secret) — se sirve así para poder
// cambiar sandbox/live desde el dashboard de Vercel sin rebuild del frontend.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.status(200).json({
    clientId: process.env.PAYPAL_CLIENT_ID || null,
    mode: process.env.PAYPAL_MODE === 'live' ? 'live' : 'sandbox',
  });
}
