package com.bazi.astro;

import android.accounts.Account;
import android.content.Intent;
import android.text.TextUtils;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.Scope;

import java.util.Collections;

/**
 * Permiso para "Mi copia en Google Drive". Solo se pide drive.file: la app ve
 * únicamente los archivos que ella misma crea.
 *
 * Usa la API de autorización de Google: si el permiso ya se concedió, da un token
 * sin enseñar nada; la ventana de Google solo se abre cuando la persona pulsa el
 * botón (interactive = true).
 */
@CapacitorPlugin(name = "DriveAuth", requestCodes = { DriveAuthPlugin.REQUEST })
public class DriveAuthPlugin extends Plugin {

    static final int REQUEST = 9471;
    private PluginCall pending;

    @PluginMethod
    public void authorize(PluginCall call) {
        String scope = call.getString("scope");
        if (TextUtils.isEmpty(scope)) {
            call.reject("missing_scope");
            return;
        }
        boolean interactive = Boolean.TRUE.equals(call.getBoolean("interactive", false));

        AuthorizationRequest.Builder builder = AuthorizationRequest.builder()
            .setRequestedScopes(Collections.singletonList(new Scope(scope)));
        // Con varias cuentas en el teléfono se usa la que ya se conectó.
        String email = call.getString("email");
        if (!TextUtils.isEmpty(email)) builder.setAccount(new Account(email, "com.google"));

        Identity.getAuthorizationClient(getActivity())
            .authorize(builder.build())
            .addOnSuccessListener(result -> {
                if (!result.hasResolution()) {
                    answer(call, result.getAccessToken());
                } else if (!interactive) {
                    answer(call, null);
                } else {
                    try {
                        pending = call;
                        getActivity().startIntentSenderForResult(
                            result.getPendingIntent().getIntentSender(), REQUEST, null, 0, 0, 0);
                    } catch (Exception e) {
                        pending = null;
                        call.reject("window_failed: " + e.getMessage());
                    }
                }
            })
            .addOnFailureListener(e -> call.reject(describe(e)));
    }

    @Override
    protected void handleOnActivityResult(int requestCode, int resultCode, Intent data) {
        super.handleOnActivityResult(requestCode, resultCode, data);
        if (requestCode != REQUEST || pending == null) return;
        PluginCall call = pending;
        pending = null;
        try {
            AuthorizationResult result = Identity.getAuthorizationClient(getActivity())
                .getAuthorizationResultFromIntent(data);
            answer(call, result.getAccessToken());
        } catch (ApiException e) {
            call.reject(describe(e));
        }
    }

    private static String describe(Exception e) {
        if (e instanceof ApiException) return "google_" + ((ApiException) e).getStatusCode() + ": " + e.getMessage();
        return String.valueOf(e.getMessage());
    }

    private static void answer(PluginCall call, String token) {
        JSObject data = new JSObject();
        data.put("token", TextUtils.isEmpty(token) ? JSObject.NULL : token);
        call.resolve(data);
    }
}
