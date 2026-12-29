/* Banner de AdMob para la versión gratis de Android. Solo se ve en las pantallas
   principales (las de la barra de pestañas) y nunca encima de una hoja o ventanita.
   Cualquier plan (mensual, anual o completo) lo quita. */
(function () {
  'use strict';

  // Bloque "Banner principal" de DragonShen en AdMob. El ID de la app está en
  // android/app/src/main/res/values/strings.xml (admob_app_id). No tocar los propios anuncios.
  var UNIDAD = 'ca-app-pub-5924619734264769/1695021621';
  var PRUEBA = false;

  var c = window.Capacitor;
  var AdMob = c && c.isNativePlatform && c.isNativePlatform() && c.Plugins.AdMob;
  if (!AdMob) return;

  var listo = false, creado = false, visible = false, ocupado = false, alto = 0;

  function gratis() { return !!window.baziPlanes && !window.baziPlanes.todo(); }

  // La barra de pestañas está a la vista y sin nada encima.
  function enPrincipal() {
    var t = document.getElementById('tabs');
    if (!t || !document.body.classList.contains('en-raiz')) return false;
    var r = t.getBoundingClientRect();
    var e = document.elementFromPoint(r.left + r.width / 2, r.top + 10);
    return !!e && t.contains(e);
  }

  // Sube la barra y el contenido lo que mide el anuncio.
  function hueco() {
    var si = visible && alto > 0;
    document.body.classList.toggle('con-anuncio', si);
    if (si) document.body.style.setProperty('--ad-h', 'calc(' + alto + 'px + env(safe-area-inset-bottom, 0px))');
  }

  function revisar() {
    if (!listo || ocupado) return;
    var debe = gratis() && enPrincipal();
    if (debe === visible) return;
    var paso = !debe ? AdMob.hideBanner()
      : creado ? AdMob.resumeBanner()
        : AdMob.showBanner({ adId: UNIDAD, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: PRUEBA });
    ocupado = true;
    paso.then(function () { if (debe) creado = true; visible = debe; hueco(); })
      .catch(function () { })
      .then(function () { ocupado = false; });
  }

  // Consentimiento (lo exige Europa) antes de pedir el primer anuncio.
  function consentimiento() {
    return AdMob.requestConsentInfo().then(function (i) {
      if (i.status === 'REQUIRED' && i.isConsentFormAvailable) return AdMob.showConsentForm();
      return i;
    }).then(function (i) {
      // Quien está en Europa debe poder cambiar su respuesta: botón en Privacidad.
      if (i.privacyOptionsRequirementStatus === 'REQUIRED') botonOpciones();
      return i.canRequestAds !== false;
    });
  }

  function botonOpciones() {
    var sc = document.querySelector('[data-i18n-html="privacy.third.p"]');
    if (!sc || document.getElementById('adOpciones')) return;
    var b = document.createElement('button');
    b.id = 'adOpciones'; b.type = 'button'; b.className = 'ad-opciones';
    var nombres = { es: 'Opciones de privacidad de anuncios', en: 'Ad privacy options', pt: 'Opções de privacidade dos anúncios', fr: 'Options de confidentialité des annonces', de: 'Datenschutzoptionen für Werbung', it: 'Opzioni privacy annunci' };
    b.textContent = nombres[(document.documentElement.lang || 'es').slice(0, 2)] || nombres.en;
    b.onclick = function () { AdMob.showPrivacyOptionsForm().catch(function () { }); };
    sc.parentNode.insertBefore(b, sc.nextSibling);
  }

  function arrancar() {
    // Quien ya pagó no carga el SDK ni ve el formulario.
    if (!gratis()) { setTimeout(arrancar, 30000); return; }
    AdMob.addListener('bannerAdSizeChanged', function (s) {
      if (s && s.height > 0) alto = s.height;
      hueco();
    });
    AdMob.initialize().then(consentimiento).then(function (puede) {
      if (!puede) return;
      listo = true;
      setInterval(revisar, 400);
    }).catch(function () { });
  }

  // Se espera un poco para que planes.js lea lo comprado.
  window.addEventListener('load', function () { setTimeout(arrancar, 2500); });
})();
