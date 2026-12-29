package com.bazi.astro;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;
import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

/** Widget "Hoy": pinta la lectura del día que la app dejó guardada. */
public class DragonWidget extends AppWidgetProvider {
    static final String PREFS = "widget";
    static final String DIAS = "dias";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        RemoteViews v = vista(c);
        for (int id : ids) m.updateAppWidget(id, v);
    }

    static void refrescar(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, DragonWidget.class));
        if (ids.length == 0) return;
        RemoteViews v = vista(c);
        for (int id : ids) m.updateAppWidget(id, v);
    }

    private static RemoteViews vista(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_dragon);
        Date ahora = new Date();
        String clave = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(ahora);
        String signo = "", puntos = "", texto = "";
        try {
            String json = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(DIAS, "{}");
            JSONObject dia = new JSONObject(json).optJSONObject(clave);
            if (dia != null) {
                signo = dia.optString("signo");
                puntos = dia.optString("puntos");
                texto = dia.optString("texto");
            }
        } catch (Exception e) { /* sin datos: se muestra la invitación a abrir */ }

        v.setTextViewText(R.id.widget_fecha, DateFormat.getDateInstance(DateFormat.MEDIUM).format(ahora));
        v.setTextViewText(R.id.widget_signo, signo.isEmpty() ? "DragonShen" : signo);
        v.setTextViewText(R.id.widget_puntos, puntos);
        v.setViewVisibility(R.id.widget_puntos, puntos.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.widget_texto, texto.isEmpty() ? c.getString(R.string.widget_abre) : texto);

        Intent abrir = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(R.id.widget_raiz,
            PendingIntent.getActivity(c, 0, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }
}
