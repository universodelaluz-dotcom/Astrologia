/* ============================================================
   Medición para el panel de embudos (tuespiritu.com/panel.html)
   Mismo esquema que Astralmatic: POST /api/paso, todo bajo "bazi:".
   - Solo en la web: dentro del APK no hay /api y no se mide nada.
   - ?yo=1 marca este navegador como del dueño (no cuenta); ?yo=0 lo quita.
   - Cada paso se manda UNA vez por sesión.
   ============================================================ */
(function () {
  'use strict';

  var isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  var isDev = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var yo = false;
  try {
    if (/[?&]yo=1/.test(location.search)) localStorage.setItem('bazi.yo', '1');
    if (/[?&]yo=0/.test(location.search)) localStorage.removeItem('bazi.yo');
    yo = localStorage.getItem('bazi.yo') === '1';
  } catch (_) {}
  var apagado = isNative || isDev || yo;
  window.__baziYo = yo;

  function mandar(obj) {
    if (apagado) return;
    try {
      var b = JSON.stringify(obj);
      if (navigator.sendBeacon) navigator.sendBeacon('/api/paso', new Blob([b], { type: 'application/json' }));
      else fetch('/api/paso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: b, keepalive: true });
    } catch (_) {}
  }

  function paso(nombre, extra) {
    if (apagado) return;
    try {
      var k = 'bazi.paso.' + nombre;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, '1');
    } catch (_) {}
    var o = { paso: nombre };
    for (var p in (extra || {})) o[p] = extra[p];
    mandar(o);
  }
  window.baziPaso = paso;

  // De dónde llega: utm_source, el clic del anuncio (fbclid / ttclid) o quien enlazó.
  var q = new URLSearchParams(location.search);
  paso('vio', { ref: q.get('utm_source') || (q.get('fbclid') ? 'facebook' : q.get('ttclid') ? 'tiktok' : '') || document.referrer });

  // "Revelar mi destino": calculate() sin override es el botón del formulario.
  // Con override la llama la propia app (perfiles, traducción) y no cuenta.
  function engancharCalculo() {
    var orig = window.calculate;
    if (typeof orig !== 'function' || orig._medido) return;
    var envuelta = function (override, returnTarget, translationOnly) {
      var propio = !override && !translationOnly;
      if (propio) paso('calculo');
      var r = orig.apply(this, arguments);
      if (propio) {
        var err = document.getElementById('calcError');
        if (!err || err.style.display === 'none') paso('resultado');
      }
      return r;
    };
    envuelta._medido = true;
    window.calculate = envuelta;
  }

  // Permanencia (solo con la pestaña visible), scroll y latido para "dentro ahora".
  function gente() {
    if (apagado) return;
    var sid = '';
    try { sid = sessionStorage.getItem('bazi.sid') || ''; if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('bazi.sid', sid); } } catch (_) { sid = String(Date.now()); }
    var ms = 0, desde = document.hidden ? 0 : Date.now(), hondo = 0;
    addEventListener('scroll', function () {
      var alto = document.documentElement.scrollHeight - innerHeight;
      if (alto > 0) hondo = Math.max(hondo, Math.round((pageYOffset / alto) * 100));
    }, { passive: true, capture: true });
    function salida() { if (desde) { ms += Date.now() - desde; desde = 0; } mandar({ tipo: 'salida', sid: sid, ms: ms, scroll: hondo }); }
    function latir() { if (!document.hidden) mandar({ tipo: 'latido', sid: sid }); }
    latir();
    setInterval(latir, 45000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) salida(); else { desde = Date.now(); latir(); } });
    addEventListener('pagehide', salida);
  }

  gente();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', engancharCalculo);
  else engancharCalculo();
})();
