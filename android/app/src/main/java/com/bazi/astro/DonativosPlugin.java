package com.bazi.astro;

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
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Donativos con Google Play: compras únicas que se pueden repetir (se consumen
 * al momento) y no desbloquean nada.
 */
@CapacitorPlugin(name = "Donativos")
public class DonativosPlugin extends Plugin {

    private BillingClient client;
    private PluginCall pending;
    private final Map<String, ProductDetails> details = new HashMap<>();

    private void connected(PluginCall call, Runnable then) {
        if (client == null) {
            client = BillingClient.newBuilder(getContext())
                .setListener(this::onPurchases)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .build();
        }
        if (client.isReady()) {
            then.run();
            return;
        }
        client.startConnection(new BillingClientStateListener() {
            private boolean answered;

            @Override
            public void onBillingSetupFinished(BillingResult result) {
                if (answered) return;
                answered = true;
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    consumePending();
                    then.run();
                } else {
                    call.reject("billing_" + result.getResponseCode());
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                if (answered) return;
                answered = true;
                call.reject("billing_disconnected");
            }
        });
    }

    @PluginMethod
    public void productos(PluginCall call) {
        final List<QueryProductDetailsParams.Product> wanted = new ArrayList<>();
        try {
            for (String id : call.getArray("ids").<String>toList()) {
                wanted.add(QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
            }
        } catch (Exception e) {
            call.reject("bad_ids");
            return;
        }
        connected(call, () -> client.queryProductDetailsAsync(
            QueryProductDetailsParams.newBuilder().setProductList(wanted).build(),
            (result, found) -> {
                JSArray list = new JSArray();
                for (ProductDetails d : found.getProductDetailsList()) {
                    if (d.getOneTimePurchaseOfferDetails() == null) continue;
                    details.put(d.getProductId(), d);
                    JSObject item = new JSObject();
                    item.put("id", d.getProductId());
                    item.put("precio", d.getOneTimePurchaseOfferDetails().getFormattedPrice());
                    list.put(item);
                }
                JSObject out = new JSObject();
                out.put("productos", list);
                call.resolve(out);
            }));
    }

    @PluginMethod
    public void comprar(PluginCall call) {
        ProductDetails d = details.get(call.getString("id", ""));
        if (d == null) {
            call.reject("unknown_product");
            return;
        }
        connected(call, () -> {
            pending = call;
            BillingFlowParams params = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(
                    BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build()))
                .build();
            BillingResult result = client.launchBillingFlow(getActivity(), params);
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                pending = null;
                call.reject("billing_" + result.getResponseCode());
            }
        });
    }

    private void onPurchases(BillingResult result, List<Purchase> purchases) {
        boolean paid = false;
        if (result.getResponseCode() == BillingClient.BillingResponseCode.OK && purchases != null) {
            for (Purchase p : purchases) {
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    consume(p);
                    paid = true;
                }
            }
        }
        PluginCall call = pending;
        pending = null;
        if (call == null) return;
        JSObject out = new JSObject();
        out.put("estado", paid ? "ok" : "cancelado");
        call.resolve(out);
    }

    private void consume(Purchase p) {
        client.consumeAsync(
            ConsumeParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
            (result, token) -> { });
    }

    /** Un donativo que quedó sin consumir (se cerró la app) no debe bloquear el siguiente. */
    private void consumePending() {
        client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (result, purchases) -> {
                for (Purchase p : purchases) {
                    // Solo donativos: consumir un plan o una carta se lo quitaría a quien lo pagó.
                    if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED
                        && p.getProducts().get(0).startsWith("donativo_")) consume(p);
                }
            });
    }
}
