package com.bazi.astro;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Planes y cartas en PDF con Google Play. Los donativos van aparte
 * (DonativosPlugin). Qué desbloquea cada compra se decide en www/planes.js.
 */
@CapacitorPlugin(name = "Compras")
public class ComprasPlugin extends Plugin {

    private interface Tarea {
        void correr(boolean conectado);
    }

    private BillingClient client;
    private PluginCall pendiente;
    private final List<Tarea> espera = new ArrayList<>();
    private final Map<String, ProductDetails> detalles = new ConcurrentHashMap<>();

    /** Varias llamadas a la vez comparten una sola conexión. */
    private synchronized void conectado(PluginCall call, Runnable entonces) {
        if (client == null) {
            client = BillingClient.newBuilder(getContext())
                .setListener(this::alComprar)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .build();
        }
        if (client.isReady()) {
            entonces.run();
            return;
        }
        espera.add(ok -> {
            if (ok) entonces.run();
            else call.reject("billing_no_disponible");
        });
        if (espera.size() > 1) return;
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult result) {
                soltar(result.getResponseCode() == BillingClient.BillingResponseCode.OK);
            }

            @Override
            public void onBillingServiceDisconnected() {
                soltar(false);
            }
        });
    }

    private void soltar(boolean ok) {
        List<Tarea> tareas;
        synchronized (this) {
            tareas = new ArrayList<>(espera);
            espera.clear();
        }
        for (Tarea t : tareas) t.correr(ok);
    }

    private List<QueryProductDetailsParams.Product> lista(JSArray ids, String tipo) throws Exception {
        List<QueryProductDetailsParams.Product> out = new ArrayList<>();
        for (String id : ids.<String>toList()) {
            out.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(tipo).build());
        }
        return out;
    }

    @PluginMethod
    public void productos(PluginCall call) {
        final List<QueryProductDetailsParams.Product> unicos;
        final List<QueryProductDetailsParams.Product> subs;
        try {
            unicos = lista(call.getArray("inapp"), BillingClient.ProductType.INAPP);
            subs = lista(call.getArray("subs"), BillingClient.ProductType.SUBS);
        } catch (Exception e) {
            call.reject("bad_ids");
            return;
        }
        conectado(call, () -> client.queryProductDetailsAsync(
            QueryProductDetailsParams.newBuilder().setProductList(unicos).build(),
            (r1, a) -> {
                final JSArray out = new JSArray();
                for (ProductDetails d : a.getProductDetailsList()) anotar(out, d);
                client.queryProductDetailsAsync(
                    QueryProductDetailsParams.newBuilder().setProductList(subs).build(),
                    (r2, b) -> {
                        for (ProductDetails d : b.getProductDetailsList()) anotar(out, d);
                        JSObject res = new JSObject();
                        res.put("productos", out);
                        call.resolve(res);
                    });
            }));
    }

    private void anotar(JSArray out, ProductDetails d) {
        String precio = null;
        if (d.getOneTimePurchaseOfferDetails() != null) {
            precio = d.getOneTimePurchaseOfferDetails().getFormattedPrice();
        } else {
            ProductDetails.SubscriptionOfferDetails o = oferta(d);
            if (o != null) {
                List<ProductDetails.PricingPhase> fases = o.getPricingPhases().getPricingPhaseList();
                precio = fases.get(fases.size() - 1).getFormattedPrice();
            }
        }
        if (precio == null) return;
        detalles.put(d.getProductId(), d);
        JSObject item = new JSObject();
        item.put("id", d.getProductId());
        item.put("precio", precio);
        out.put(item);
    }

    /** El plan base (sin promociones) de una suscripción. */
    private ProductDetails.SubscriptionOfferDetails oferta(ProductDetails d) {
        List<ProductDetails.SubscriptionOfferDetails> ofertas = d.getSubscriptionOfferDetails();
        if (ofertas == null) return null;
        for (ProductDetails.SubscriptionOfferDetails o : ofertas) {
            if (o.getOfferId() == null) return o;
        }
        return ofertas.isEmpty() ? null : ofertas.get(0);
    }

    @PluginMethod
    public void comprar(PluginCall call) {
        ProductDetails d = detalles.get(call.getString("id", ""));
        if (d == null) {
            call.reject("unknown_product");
            return;
        }
        String perfil = call.getString("perfil", "");
        String viejo = call.getString("viejo", "");
        conectado(call, () -> getActivity().runOnUiThread(() -> {
            BillingFlowParams.ProductDetailsParams.Builder item =
                BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
            ProductDetails.SubscriptionOfferDetails o = oferta(d);
            if (o != null) item.setOfferToken(o.getOfferToken());
            List<BillingFlowParams.ProductDetailsParams> items = new ArrayList<>();
            items.add(item.build());
            BillingFlowParams.Builder params = BillingFlowParams.newBuilder().setProductDetailsParamsList(items);
            // Para qué persona es la carta: viaja con la compra por si la app se cierra a media compra.
            if (!perfil.isEmpty()) params.setObfuscatedProfileId(perfil);
            // Cambio de mensual a anual (o al revés): sustituye la suscripción activa.
            if (!viejo.isEmpty()) {
                params.setSubscriptionUpdateParams(BillingFlowParams.SubscriptionUpdateParams.newBuilder()
                    .setOldPurchaseToken(viejo).build());
            }
            pendiente = call;
            BillingResult result = client.launchBillingFlow(getActivity(), params.build());
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                pendiente = null;
                call.reject("billing_" + result.getResponseCode());
            }
        }));
    }

    private void alComprar(BillingResult result, List<Purchase> compras) {
        PluginCall call = pendiente;
        pendiente = null;
        if (call == null) return;
        if (result.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED) {
            JSObject out = new JSObject();
            out.put("estado", "cancelado");
            call.resolve(out);
            return;
        }
        if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
            call.reject("billing_" + result.getResponseCode());
            return;
        }
        JSObject out = new JSObject();
        out.put("estado", "ok");
        call.resolve(out);
    }

    /** Todo lo comprado y vigente. Falla entera si Play no responde a alguna de las dos consultas. */
    @PluginMethod
    public void compras(PluginCall call) {
        conectado(call, () -> client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (r1, unicas) -> {
                if (r1.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    call.reject("billing_" + r1.getResponseCode());
                    return;
                }
                client.queryPurchasesAsync(
                    QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(),
                    (r2, subs) -> {
                        if (r2.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                            call.reject("billing_" + r2.getResponseCode());
                            return;
                        }
                        JSArray out = new JSArray();
                        for (Purchase p : unicas) out.put(dato(p));
                        for (Purchase p : subs) out.put(dato(p));
                        JSObject res = new JSObject();
                        res.put("compras", out);
                        call.resolve(res);
                    });
            }));
    }

    private JSObject dato(Purchase p) {
        JSObject o = new JSObject();
        JSArray ids = new JSArray();
        for (String id : p.getProducts()) ids.put(id);
        o.put("productos", ids);
        o.put("token", p.getPurchaseToken());
        o.put("pagada", p.getPurchaseState() == Purchase.PurchaseState.PURCHASED);
        o.put("reconocida", p.isAcknowledged());
        o.put("tiempo", p.getPurchaseTime());
        o.put("perfil", p.getAccountIdentifiers() == null ? "" : p.getAccountIdentifiers().getObfuscatedProfileId());
        return o;
    }

    /** Planes: se confirman (si no, Google devuelve el dinero a los tres días). */
    @PluginMethod
    public void reconocer(PluginCall call) {
        String token = call.getString("token", "");
        conectado(call, () -> client.acknowledgePurchase(
            AcknowledgePurchaseParams.newBuilder().setPurchaseToken(token).build(),
            result -> terminar(call, result)));
    }

    /** Cartas sueltas: se consumen para poder comprar la de otra persona. */
    @PluginMethod
    public void consumir(PluginCall call) {
        String token = call.getString("token", "");
        conectado(call, () -> client.consumeAsync(
            ConsumeParams.newBuilder().setPurchaseToken(token).build(),
            (result, t) -> terminar(call, result)));
    }

    private void terminar(PluginCall call, BillingResult result) {
        if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) call.resolve();
        else call.reject("billing_" + result.getResponseCode());
    }
}
