import { kv } from '../_kv.js';
import { paypalFetch, getProduct } from '../_paypal.js';
import { licenseKey } from '../_license.js';
import { issueSyncToken } from '../_sync.js';
import { registrarVenta, paisDe, esPrueba } from '../_medir.js';

// POST /api/paypal/capture-order  { orderId, product }
// Captura el pago en PayPal y verifica que el importe coincide con el precio
// esperado del producto. Para 'full' guarda la licencia Premium ligada al correo
// de la cuenta PayPal del comprador. Para 'pdf' solo confirma el pago (el PDF se
// genera en el propio dispositivo). El correo NO viene del cliente: se toma de
// la cuenta PayPal del comprador.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const { orderId } = req.body || {};
  const productId = (req.body?.product === 'pdf') ? 'pdf' : 'full';
  const product = getProduct(productId);
  if (!orderId || !product) {
    return res.status(400).json({ error: 'invalid_params' });
  }

  try {
    const capture = await paypalFetch(`/v2/checkout/orders/${orderId}/capture`, { method: 'POST' });
    const captureUnit = capture?.purchase_units?.[0]?.payments?.captures?.[0];
    const status = captureUnit?.status;
    const amount = captureUnit?.amount;

    if (status !== 'COMPLETED' || amount?.value !== product.price || amount?.currency_code !== product.currency) {
      console.warn('[paypal/capture-order] unexpected capture', { productId, status, amount });
      return res.status(402).json({ error: 'payment_not_completed' });
    }

    // La venta para el panel de embudos. Va antes de todo lo demás para que
    // cuente aunque luego falle guardar la licencia (el dinero ya entró).
    await registrarVenta({
      captureId: captureUnit.id,
      producto: productId,
      precio: amount.value,
      moneda: amount.currency_code,
      nombre: capture?.payer?.name?.given_name || '',
      pais: String(capture?.payer?.address?.country_code || paisDe(req) || '').toUpperCase().slice(0, 2),
      prueba: esPrueba(req),
    });

    // Correo del comprador según PayPal (fuente de verdad, no el cliente).
    const payerEmail = String(
      capture?.payer?.email_address || captureUnit?.payee?.email_address || ''
    ).trim().toLowerCase();

    if (productId === 'pdf') {
      // Producto de un solo PDF: no crea licencia de app. Registramos la venta
      // para tener trazabilidad y devolvemos OK para que el cliente genere el PDF.
      try {
        await kv.set(`bazi:pdf-order:${captureUnit.id}`, {
          email: payerEmail || null,
          orderId,
          purchasedAt: new Date().toISOString(),
        });
      } catch (_) {}
      return res.status(200).json({ success: true, product: 'pdf', email: payerEmail || null });
    }

    // Producto 'full': desbloqueo total ligado al correo.
    if (!payerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payerEmail)) {
      console.warn('[paypal/capture-order] no payer email in capture');
      return res.status(500).json({ error: 'no_payer_email' });
    }

    await kv.set(licenseKey(payerEmail), {
      premium: true,
      orderId,
      captureId: captureUnit.id,
      purchasedAt: new Date().toISOString(),
    });

    // PayPal es quien puso el correo, así que ya está probado: se emite el
    // token de sincronización de una vez para no pedirle un código al que
    // acaba de pagar.
    const syncToken = await issueSyncToken(payerEmail);

    return res.status(200).json({ success: true, product: 'full', premium: true, email: payerEmail, syncToken });
  } catch (error) {
    console.error('[paypal/capture-order]', error);
    return res.status(500).json({ error: error.message || 'capture_failed' });
  }
}
