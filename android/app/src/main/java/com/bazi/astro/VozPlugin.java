package com.bazi.astro;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

import java.util.Locale;

/** Lee en voz alta con la voz del propio teléfono (el WebView no trae speechSynthesis). */
@CapacitorPlugin(name = "Voz")
public class VozPlugin extends Plugin {

    private TextToSpeech tts;
    private boolean lista;
    private PluginCall actual;
    private String ultima;
    private int turno;

    @PluginMethod
    public void hablar(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            terminar(false);
            actual = call;
            if (lista) {
                decir(call);
                return;
            }
            if (tts != null) return; // ya está arrancando: dirá el pedido más reciente
            tts = new TextToSpeech(getContext(), estado -> getActivity().runOnUiThread(() -> {
                if (estado != TextToSpeech.SUCCESS) {
                    soltar();
                    fallar("sin-voz");
                    return;
                }
                lista = true;
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { fin(id, true); }
                    @Override public void onError(String id) { fin(id, false); }
                });
                if (actual != null) decir(actual);
            }));
        });
    }

    @PluginMethod
    public void callar(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            terminar(false);
            call.resolve();
        });
    }

    private void decir(PluginCall call) {
        try {
            JSArray partes = call.getArray("partes", new JSArray());
            turno++;
            int max = TextToSpeech.getMaxSpeechInputLength() - 1;
            int puestas = 0;
            for (int i = 0; i < partes.length(); i++) {
                JSONObject p = partes.getJSONObject(i);
                String texto = p.getString("texto");
                if (tts.setLanguage(Locale.forLanguageTag(p.getString("idioma"))) < TextToSpeech.LANG_AVAILABLE) continue;
                if (texto.length() > max) texto = texto.substring(0, max);
                String id = turno + "-" + i;
                tts.speak(texto, TextToSpeech.QUEUE_ADD, null, id);
                ultima = id;
                puestas++;
            }
            if (puestas == 0) fallar("sin-voz");
        } catch (Exception e) {
            fallar("sin-voz");
        }
    }

    private void fin(String id, boolean bien) {
        getActivity().runOnUiThread(() -> {
            if (id.equals(ultima)) terminar(bien);
        });
    }

    private void terminar(boolean completa) {
        ultima = null;
        if (!completa && lista) tts.stop();
        if (actual == null) return;
        JSObject r = new JSObject();
        r.put("completa", completa);
        actual.resolve(r);
        actual = null;
    }

    private void fallar(String motivo) {
        ultima = null;
        if (actual != null) actual.reject(motivo);
        actual = null;
    }

    private void soltar() {
        if (tts != null) tts.shutdown();
        tts = null;
        lista = false;
    }

    @Override
    protected void handleOnPause() {
        terminar(false);
    }

    @Override
    protected void handleOnDestroy() {
        soltar();
    }
}
