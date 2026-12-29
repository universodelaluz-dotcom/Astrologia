package com.bazi.astro;

import android.content.Context;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Recibe de la web las lecturas de los próximos días para el widget. */
@CapacitorPlugin(name = "Widget")
public class WidgetPlugin extends Plugin {
    @PluginMethod
    public void guardar(PluginCall call) {
        JSObject dias = call.getObject("dias");
        if (dias == null) { call.reject("sin datos"); return; }
        Context c = getContext();
        c.getSharedPreferences(DragonWidget.PREFS, Context.MODE_PRIVATE)
            .edit().putString(DragonWidget.DIAS, dias.toString()).apply();
        DragonWidget.refrescar(c);
        call.resolve();
    }
}
