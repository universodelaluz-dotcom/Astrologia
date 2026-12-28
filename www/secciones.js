/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Secciones 分类
   ───────────────────────────────────────────────────────────────────────
   La pantalla de resultados llegó a 28 accesos en una sola lista vertical.
   Encontrar algo ahí dentro era imposible. Esto los agrupa en seis áreas
   con tarjetas grandes, y cada área abre su propia pantalla.

   Cómo lo hace, y por qué importa: NO se vuelven a crear los tiles. Se
   MUEVEN los mismos nodos `.nav-cell` que ya existen a la pantalla de su
   grupo. Así siguen funcionando tal cual todos los selectores que el resto
   de la app usa sobre ellos — los candados de premium (que buscan por el
   onclick), el cambio de idioma de index.html (que busca por
   `[onclick*="scr-pilares"]`) y cualquier módulo futuro. Si se clonaran o
   se recrearan, todo eso se rompería en silencio.

   Las áreas siguen el marco de las Cinco Artes 五术 que ya explica el
   Diccionario, para que la app se ordene con el mismo criterio con el que
   se enseña a sí misma.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }

  // ═══════════════════════════════════════════════════════════════════
  //  LAS ÁREAS
  // ═══════════════════════════════════════════════════════════════════
  //  match: trozos del atributo onclick del tile. Es lo más estable que
  //  tienen — el título cambia con el idioma, el onclick no.

  var GRUPOS = [
    { id: 'carta', icon: '🀄', cn: '命',
      es: 'Tu Carta', en: 'Your Chart',
      sEs: 'Quién eres, según los ocho caracteres',
      sEn: 'Who you are, by the eight characters',
      match: ['scr-pilares', 'scr-zodiac', 'scr-elements', 'openTenGods', 'openTalentMap',
              'scr-estrellas', 'baziOpenYongShen', 'baziOpenNaYin', 'baziOpenZiWei'] },

    { id: 'tiempo', icon: '🕐', cn: '时',
      es: 'Tu Tiempo', en: 'Your Timing',
      sEs: 'Cuándo actuar: hoy, este año, tu década',
      sEn: 'When to act: today, this year, your decade',
      match: ['baziOpenTodayCards', 'openEnergyCalendar', 'openAnnualReview',
              'baziOpenTaiSui', 'scr-luck', 'baziOpenHourClock', 'baziOpenZeRi'] },

    { id: 'fengshui', icon: '🧭', cn: '风水',
      es: 'Feng Shui', en: 'Feng Shui',
      sEs: 'Tu casa, tus cuartos y qué poner en cada uno',
      sEn: 'Your home, your rooms and what to place in each',
      match: ['baziOpenFSCarta', 'baziOpenFengShui', 'baziOpenLugares', 'baziOpenFlying', 'baziOpenObjetos'] },

    { id: 'gente', icon: '💞', cn: '合',
      es: 'Tu Gente', en: 'Your People',
      sEs: 'Pareja, familia y equipo',
      sEn: 'Partner, family and team',
      match: ['scr-compat', 'openComparativa', 'baziOpenComposite', 'baziOpenTeam'] },

    { id: 'cuerpo', icon: '👤', cn: '相',
      es: 'Rostro y Mano', en: 'Face & Hand',
      sEs: 'Lo que se lee en el cuerpo — sin hora de nacimiento',
      sEn: 'What the body shows — no birth time needed',
      match: ['baziOpenRostro', 'baziOpenMano'] },

    { id: 'oraculo', icon: '☯', cn: '卜',
      es: 'Oráculos', en: 'Oracles',
      sEs: 'Cuando tienes una pregunta concreta',
      sEn: 'When you have a specific question',
      match: ['baziOpenIChing', 'baziOpenKauCim'] }
  ];

  // Accesos que no forman grupo: van sueltos al final, tal cual.
  var SUELTOS = ['baziOpenDiccionario'];

  function grupoDe(cell) {
    var oc = (cell.getAttribute('onclick') || '');
    for (var i = 0; i < GRUPOS.length; i++) {
      for (var j = 0; j < GRUPOS[i].match.length; j++) {
        if (oc.indexOf(GRUPOS[i].match[j]) >= 0) return GRUPOS[i].id;
      }
    }
    for (var k = 0; k < SUELTOS.length; k++) if (oc.indexOf(SUELTOS[k]) >= 0) return '_suelto';
    return null;   // desconocido: se deja a la vista, nunca se esconde
  }

  window.baziOpenGrupo = function (id) {
    var g = null;
    GRUPOS.forEach(function (x) { if (x.id === id) g = x; });
    if (!g) return;
    navPush('scr-grp-' + id, EN() ? g.en : g.es);
  };

  // ═══════════════════════════════════════════════════════════════════
  //  REORGANIZAR
  // ═══════════════════════════════════════════════════════════════════

  var _hecho = false;

  function organizar() {
    var results = $('scr-results'); if (!results) return false;
    var listas = results.querySelectorAll('.nav-list');
    if (!listas.length) return false;

    // 1 · Contenedor de la rejilla, donde estaba la primera lista
    var grid = $('baziGrupos');
    if (!grid) {
      grid = document.createElement('div');
      grid.id = 'baziGrupos';
      grid.className = 'gr-grid';
      listas[0].parentNode.insertBefore(grid, listas[0]);
    }

    // 2 · Una pantalla por grupo, con su propia .nav-list
    GRUPOS.forEach(function (g) {
      var scrId = 'scr-grp-' + g.id;
      if (!$(scrId)) {
        var d = document.createElement('div');
        d.className = 'screen detail'; d.id = scrId;
        d.innerHTML = '<div class="gr-head" id="grHead-' + g.id + '"></div>' +
          '<div class="nav-list" id="grList-' + g.id + '"></div>';
        results.parentNode.appendChild(d);
      }
    });

    // 3 · Mover los tiles. Se mueven los MISMOS nodos, no copias.
    var sueltos = null;
    var cells = [];
    listas.forEach(function (l) {
      [].slice.call(l.querySelectorAll('.nav-cell')).forEach(function (c) { cells.push(c); });
    });
    cells.forEach(function (cell) {
      var id = grupoDe(cell);
      if (id === null) return;                       // desconocido: se queda donde está
      if (id === '_suelto') {
        if (!sueltos) {
          sueltos = $('baziSueltos');
          if (!sueltos) {
            sueltos = document.createElement('div');
            sueltos.id = 'baziSueltos';
            sueltos.className = 'nav-list';
            grid.parentNode.insertBefore(sueltos, grid.nextSibling);
          }
        }
        sueltos.appendChild(cell);
        return;
      }
      var dest = $('grList-' + id);
      if (dest) dest.appendChild(cell);
    });

    // 4 · Las listas originales que quedaron vacías se ocultan
    listas.forEach(function (l) {
      if (!l.querySelector('.nav-cell')) l.style.display = 'none';
      else l.style.display = '';
    });

    subirLecturaDiaria();
    pintarGrid();
    pintarCabeceras();
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
    return true;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  LECTURA DIARIA ARRIBA
  // ═══════════════════════════════════════════════════════════════════
  //  En index.html la lectura diaria queda por debajo de la lista de accesos,
  //  y el Pulso de Hoy (que inyecta modulos.js) por encima. Son las dos cosas
  //  que se miran a diario, así que van juntas y arriba del todo: primero la
  //  lectura, luego el pulso.
  //
  //  Se mueve el nodo original — su onclick y el id que usa index.html para
  //  rellenarlo siguen intactos.

  function subirLecturaDiaria() {
    var daily = $('dailyPreview');
    var pulse = $('baziPulse');
    if (!daily || !pulse || !pulse.parentNode) return false;
    if (daily.nextElementSibling === pulse) return true;      // ya está puesta
    pulse.parentNode.insertBefore(daily, pulse);
    return true;
  }

  // El pulso lo crea modulos.js en su propio arranque, así que puede llegar
  // mucho después — y en el APK llega más tarde que en el navegador.
  //
  // La primera versión reintentaba 8 segundos y se rendía: en el móvil eso no
  // alcanzaba y la lectura diaria se quedaba abajo. Ahora se OBSERVA el
  // contenedor, sin plazo. La comprobación es de dos getElementById, así que
  // observar de continuo no cuesta nada, y como `subirLecturaDiaria` sale sola
  // si ya está en su sitio, tampoco se mueve nada dos veces.
  function vigilarDiaria() {
    var results = $('scr-results');
    if (!results) { setTimeout(vigilarDiaria, 300); return; }
    // El observador se instala SIEMPRE, salga bien o no el primer intento.
    // Antes solo se creaba cuando el primer intento fallaba, y entonces si el
    // pulso llegaba tarde —o si algo reordenaba la pantalla después— ya no
    // quedaba nadie vigilando.
    if (!window._baziDiariaObs) {
      window._baziDiariaObs = true;
      new MutationObserver(function () { subirLecturaDiaria(); })
        .observe(results, { childList: true });
    }
    if (subirLecturaDiaria()) return;                 // ya estaban los dos
    // Cinturón además del tirante, por si el nodo llegara sin mutación en este
    // contenedor (por ejemplo si otro módulo reconstruye la pantalla entera).
    var n = 0;
    (function reintento() {
      if (subirLecturaDiaria()) return;
      if (++n < 120) setTimeout(reintento, 500);      // hasta un minuto
    })();
  }

  function pintarGrid() {
    var grid = $('baziGrupos'); if (!grid) return;
    var en = EN();
    grid.innerHTML = GRUPOS.map(function (g) {
      var lista = $('grList-' + g.id);
      var n = lista ? lista.querySelectorAll('.nav-cell').length : 0;
      if (!n) return '';
      return '<div class="gr-card" onclick="baziOpenGrupo(\'' + g.id + '\')">' +
        '<div class="gr-ic">' + (window.baziIconoArea ? baziIconoArea(g.id) : g.icon) + '</div>' +
        '<div class="gr-cn">' + g.cn + '</div>' +
        '<div class="gr-n">' + (en ? g.en : g.es) + '</div>' +
        '<div class="gr-s">' + (en ? g.sEn : g.sEs) + '</div>' +
        '<div class="gr-c">' + n + '</div>' +
        '</div>';
    }).join('');
  }

  function pintarCabeceras() {
    var en = EN();
    GRUPOS.forEach(function (g) {
      var h = $('grHead-' + g.id); if (!h) return;
      h.innerHTML = '<div class="gr-h-ic">' + (window.baziIconoArea ? baziIconoArea(g.id) : g.icon) + '</div>' +
        '<div class="gr-h-n">' + (en ? g.en : g.es) + ' <span>' + g.cn + '</span></div>' +
        '<div class="gr-h-s">' + (en ? g.sEn : g.sEs) + '</div>';
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  //  ARRANQUE
  // ═══════════════════════════════════════════════════════════════════
  //  Cada módulo añade su tile en su propio boot, así que hay que esperar a
  //  que dejen de aparecer. Se organiza cuando la cuenta se mantiene igual
  //  dos veces seguidas, y como red se vuelve a mirar por si algo llega
  //  tarde (los tiles se crean también al calcular una carta).

  var _ultima = -1, _iguales = 0, _tics = 0;

  function vigilar() {
    var results = $('scr-results');
    if (!results) { setTimeout(vigilar, 200); return; }
    var n = results.querySelectorAll('.nav-cell').length +
      document.querySelectorAll('[id^="grList-"] .nav-cell').length;
    if (n === _ultima) _iguales++; else { _iguales = 0; _ultima = n; }
    if (n > 0 && _iguales >= 2) {
      if (organizar()) { _hecho = true; observar(); return; }
    }
    if (++_tics < 60) setTimeout(vigilar, 200);   // hasta 12 s y se rinde
  }

  // Si alguien añade un tile después (un módulo nuevo, o un re-render de la
  // app al cambiar de carta), se reorganiza solo.
  function observar() {
    var results = $('scr-results'); if (!results || window._baziGruposObs) return;
    window._baziGruposObs = true;
    var t = null;
    new MutationObserver(function () {
      var sueltas = results.querySelectorAll('.nav-list:not(#baziSueltos) .nav-cell');
      if (!sueltas.length) return;
      clearTimeout(t);
      t = setTimeout(function () { try { organizar(); } catch (e) { } }, 250);
    }).observe(results, { childList: true, subtree: true });
  }

  var CSS = [
    /* Rejilla de áreas */
    '.gr-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0 12px;}',
    '.gr-card{position:relative;background:var(--card);border:1.5px solid var(--border);border-radius:16px;',
    'padding:16px 12px 14px;text-align:center;cursor:pointer;overflow:hidden;transition:border-color .2s;}',
    '.gr-card:active{border-color:var(--gold);}',
    '.gr-ic{font-size:30px;line-height:1;}',
    '.gr-cn{font-family:"Noto Serif SC",serif;font-size:15px;color:var(--gold);opacity:.85;margin-top:3px;}',
    '.gr-n{font-size:15.5px;font-weight:700;color:var(--cream);line-height:1.25;margin-top:5px;}',
    '.gr-s{font-size:12.6px;line-height:1.4;color:var(--dim);margin-top:5px;}',
    '.gr-c{position:absolute;top:9px;right:10px;font-size:12px;color:var(--dim);',
    'border:1px solid var(--border);border-radius:20px;min-width:19px;padding:0 5px;line-height:18px;}',
    /* Cabecera dentro de cada área */
    '.gr-head{text-align:center;padding:2px 6px 12px;}',
    '.gr-h-ic{font-size:34px;line-height:1;}',
    '.gr-h-n{font-size:19px;font-weight:700;color:var(--cream);margin-top:4px;}',
    '.gr-h-n span{font-family:"Noto Serif SC",serif;color:var(--gold);font-weight:400;}',
    '.gr-h-s{font-size:13.6px;line-height:1.5;color:var(--dim);margin-top:4px;}',
    '[id^="scr-grp-"]{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '@media(max-width:330px){.gr-grid{grid-template-columns:1fr;}}'
  ].join('');

  function hookLang() {
    if (window._baziGruposLangHooked || typeof window.setLang !== 'function') return;
    window._baziGruposLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try { if (_hecho) { pintarGrid(); pintarCabeceras(); } } catch (e) { }
      return r;
    };
  }

  function boot() {
    if (!$('bazi-grupos-css')) {
      var s = document.createElement('style'); s.id = 'bazi-grupos-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    hookLang();
    vigilar();
    vigilarDiaria();
    window.baziGrupos = GRUPOS;
    window.baziReorganizar = organizar;
    window.baziSeccionesReady = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
