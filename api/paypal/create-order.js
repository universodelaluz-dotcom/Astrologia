import { paypalFetch, getProduct } from '../_paypal.js';
import { sumar, avisarPanel, paisDe, esPrueba } from '../_medir.js';

// POST /api/paypal/create-order  { product: 'full' | 'pdf' }
// El monto se fija aquí, en el servidor: nunca se confía en lo que mande el cliente.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const productId = (req.body?.product === 'pdf') ? 'pdf' : 'full';
  const product = getProduct(productId);
  if (!product) {
    return res.status(400).json({ error: 'invalid_product' });
  }
  try {
    const order = await paypalFetch('/v2/checkout/orders', {
      method: 'POST',
      body: {
        intent: 'CAPTURE',
        purchase_units: [
          {
            custom_id: productId,
            description: product.description,
            amount: { currency_code: product.currency, value: product.price },
          },
        ],
      },
    });
    // Paso 'checkout' del panel: tocó el botón de PayPal y se creó la orden.
    if (!esPrueba(req)) {
      await Promise.all([sumar('checkout'), avisarPanel({ paso: 'checkout', pais: paisDe(req) })]);
    }
    return res.status(200).json({ orderId: order.id });
  } catch (error) {
    console.error('[paypal/create-order]', error);
    return res.status(500).json({ error: error.message || 'create_order_failed' });
  }
}
