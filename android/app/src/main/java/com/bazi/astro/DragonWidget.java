package com.bazi.astro;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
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
        String signo = "", puntos = "", texto = "", nivel = "";
        int dinero = -1, salud = -1, amor = -1;
        try {
            String json = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(DIAS, "{}");
            JSONObject dia = new JSONObject(json).optJSONObject(clave);
            if (dia != null) {
                signo = dia.optString("signo");
                puntos = dia.optString("puntos");
                texto = dia.optString("texto");
                nivel = dia.optString("nivel");
                dinero = dia.optInt("dinero", -1);
                salud = dia.optInt("salud", -1);
                amor = dia.optInt("amor", -1);
            }
        } catch (Exception e) { /* sin datos: se muestra la invitación a abrir */ }

        String fecha = new SimpleDateFormat("EEEE d MMM", Locale.getDefault()).format(ahora);
        v.setTextViewText(R.id.widget_fecha, fecha.substring(0, 1).toUpperCase(Locale.getDefault()) + fecha.substring(1));
        v.setTextViewText(R.id.widget_signo, signo.isEmpty() ? "DragonShen" : signo);
        int n = -1;
        try { n = Integer.parseInt(puntos); } catch (NumberFormatException e) { /* sin carta */ }
        v.setViewVisibility(R.id.widget_aro, n < 0 ? View.GONE : View.VISIBLE);
        if (n >= 0) v.setImageViewBitmap(R.id.widget_aro, aro(c, n));
        v.setViewVisibility(R.id.widget_nivel, nivel.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.widget_nivel, nivel);
        v.setTextColor(R.id.widget_nivel, color(n));
        v.setViewVisibility(R.id.widget_barras, dinero < 0 ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.widget_n_dinero, String.valueOf(dinero));
        v.setTextViewText(R.id.widget_n_salud, String.valueOf(salud));
        v.setTextViewText(R.id.widget_n_amor, String.valueOf(amor));
        v.setProgressBar(R.id.widget_dinero, 100, Math.max(0, dinero), false);
        v.setProgressBar(R.id.widget_salud, 100, Math.max(0, salud), false);
        v.setProgressBar(R.id.widget_amor, 100, Math.max(0, amor), false);
        v.setTextViewText(R.id.widget_texto, texto.isEmpty() ? c.getString(R.string.widget_abre) : texto);

        Intent abrir = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(R.id.widget_raiz,
            PendingIntent.getActivity(c, 0, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }

    // Los mismos cuatro tramos que la app, aclarados para el fondo oscuro.
    private static int color(int n) {
        return n >= 80 ? 0xFF5BE39A : n >= 66 ? 0xFF7CC4FF : n >= 52 ? 0xFFD9B8FF : 0xFFFF9AA5;
    }

    /** Aro de puntuación: RemoteViews no dibuja arcos, así que va como imagen. */
    private static Bitmap aro(Context c, int n) {
        int lado = Math.round(68 * c.getResources().getDisplayMetrics().density);
        float grosor = lado * 0.1f;
        Bitmap b = Bitmap.createBitmap(lado, lado, Bitmap.Config.ARGB_8888);
        Canvas lienzo = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(0x40000000);
        lienzo.drawCircle(lado / 2f, lado / 2f, lado / 2f - grosor / 2, p);
        RectF caja = new RectF(grosor / 2, grosor / 2, lado - grosor / 2, lado - grosor / 2);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(grosor);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(0x33FFFFFF);
        lienzo.drawArc(caja, 0, 360, false, p);
        p.setColor(color(n));
        lienzo.drawArc(caja, -90, 3.6f * Math.min(100, n), false, p);
        p.setStyle(Paint.Style.FILL);
        p.setColor(0xFFFFFFFF);
        p.setTextAlign(Paint.Align.CENTER);
        p.setTypeface(Typeface.DEFAULT_BOLD);
        p.setTextSize(lado * 0.38f);
        lienzo.drawText(String.valueOf(n), lado / 2f, lado / 2f - (p.ascent() + p.descent()) / 2, p);
        return b;
    }
}
