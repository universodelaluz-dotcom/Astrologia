package com.bazi.astro;

import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DriveAuthPlugin.class);
        registerPlugin(DonativosPlugin.class);
        registerPlugin(VozPlugin.class);
        registerPlugin(ComprasPlugin.class);
        registerPlugin(WidgetPlugin.class);
        super.onCreate(savedInstanceState);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                handleHardwareBack();
            }
        });
    }

    private void handleHardwareBack() {
        WebView wv = getBridge().getWebView();
        // Let the web app consume Back first: picker -> detail -> results -> home.
        // Do not minimize from native; the web app owns this navigation.
        wv.evaluateJavascript(
            "window.baziHandleBack ? window.baziHandleBack() : 'missing'",
            new ValueCallback<String>() {
                @Override
                public void onReceiveValue(String value) {
                    // Back is intentionally swallowed on home to avoid accidental exits.
                }
            }
        );
    }

    @Override
    public void onBackPressed() {
        handleHardwareBack();
    }
}
