/* Portada: barra propia, saludo, iconos de línea y barra de pestañas abajo. */
(function () {
  'use strict';
  var IDI = ['es', 'en', 'pt', 'fr', 'de', 'it'];
  var TXT = {
    hola: ['Hola', 'Hello', 'Olá', 'Bonjour', 'Hallo', 'Ciao'],
    herramientas: ['Herramientas', 'Tools', 'Ferramentas', 'Outils', 'Werkzeuge', 'Strumenti'],
    inicio: ['Inicio', 'Home', 'Início', 'Accueil', 'Start', 'Home'],
    nueva: ['Nueva carta', 'New chart', 'Novo mapa', 'Nouveau', 'Neu', 'Nuova'],
    personas: ['Personas', 'People', 'Pessoas', 'Personnes', 'Personen', 'Persone'],
    ajustes: ['Ajustes', 'Settings', 'Ajustes', 'Réglages', 'Optionen', 'Opzioni'],
    tema: ['Cambiar tema', 'Switch theme', 'Mudar tema', 'Changer de thème', 'Design wechseln', 'Cambia tema']
  };
  function L(k) { var i = IDI.indexOf(typeof _lang !== 'undefined' ? _lang : 'es'); return TXT[k][i < 0 ? 1 : i]; }
  var $ = function (id) { return document.getElementById(id); };
  function svg(d, n) { return '<svg width="' + (n || 22) + '" height="' + (n || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    inicio: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>',
    nueva: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/>',
    personas: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0112 0M16 5a3.5 3.5 0 010 6.5M17.5 14.5A6 6 0 0121 20"/>',
    ajustes: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.35a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    luna: '<path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z"/>',
    carta: '<path d="M4 4h16v16H4zM9 4v16M15 4v16M4 9h16"/>',
    tiempo: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    fengshui: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
    gente: '<path d="M12 20S3.500 15 3.500 9.200A4.700 4.700 0 0112 6.500a4.700 4.700 0 018.500 2.700C20.500 15 12 20 12 20z"/>',
    cuerpo: '<path d="M7 12V6a1.500 1.500 0 013 0v5-7a1.500 1.500 0 013 0v7-6a1.500 1.500 0 013 0v7-4a1.500 1.500 0 013 0v7a6 6 0 01-6 6h-1a6 6 0 01-4.600-2.200L3.500 14a1.600 1.600 0 012.400-2z"/>',
    oraculo: '<circle cx="12" cy="12" r="9"/><path d="M12 3a4.500 4.500 0 010 9 4.500 4.500 0 000 9"/><path d="M12 7.500v.01M12 16.500v.01"/>'
  };
  window.baziIconoArea = function (id) { return svg(I[id] || I.carta, 24); };

  function irInicio() {
    var hay = typeof _currentChart !== 'undefined' && _currentChart;
    navRoot(hay ? 'results' : 'home');
    $(hay ? 'scr-results' : 'scr-home').scrollTop = 0;
  }
  var TABS = {
    inicio: irInicio,
    nueva: function () { startNewProfile(); },
    personas: function () { openProfiles(); },
    ajustes: function () { navPush('scr-settings', t('home.settings.title')); }
  };
  window.baziTab = function (k) { if (window.baziSonido) baziSonido('toque'); if (window.baziVibra) baziVibra(); TABS[k](); marcar(); };

  function marcar() {
    var raiz = typeof _detailStack !== 'undefined' && !_detailStack.length;
    document.body.classList.toggle('en-raiz', raiz);
    var activa = $('scr-results').classList.contains('active') ? 'inicio' : ($('scr-home').classList.contains('active') ? (typeof _currentChart !== 'undefined' && _currentChart ? 'nueva' : 'inicio') : '');
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === activa); });
  }
  function pintarBarras() {
    var tabs = $('tabs');
    if (!tabs) {
      tabs = document.createElement('nav'); tabs.id = 'tabs';
      $('viewport').parentNode.insertBefore(tabs, $('viewport').nextSibling);
    }
    tabs.innerHTML = Object.keys(TABS).map(function (k) {
      return '<button type="button" data-k="' + k + '" onclick="baziTab(\'' + k + '\')">' + svg(I[k]) + '<span>' + L(k) + '</span></button>';
    }).join('');
    var bar = document.querySelector('.app-bar'), tema = $('barTema');
    if (!tema) {
      tema = document.createElement('button'); tema.type = 'button'; tema.id = 'barTema';
      tema.innerHTML = svg(I.luna, 20);
      tema.onclick = function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); };
      bar.appendChild(tema);
    }
    tema.setAttribute('aria-label', L('tema'));
    marcar();
  }

  // ── Saludo y título de la rejilla ─────────────────────────────────────
  function saludo() {
    var hero = $('resultHero'); if (!hero || !hero.firstElementChild) return;
    var h = hero.querySelector('.po-hola');
    if (!h) { h = document.createElement('div'); h.className = 'po-hola'; hero.appendChild(h); }
    var v = $('resultProfileValue'), n = v ? v.textContent.trim() : '';
    var propio = typeof _currentChart !== 'undefined' && _currentChart && _currentChart.profile && _currentChart.profile.name;
    var texto = L('hola') + (propio && n && !/^(mi carta|my chart|mi mapa|meu mapa|mon thème|meine|la mia)/i.test(n) ? ', ' + n.split(/\s+/)[0] : '') + '.';
    if (h.textContent !== texto) h.textContent = texto;
  }
  function titulo() {
    var g = $('baziGrupos'); if (!g) return;
    var t = $('poHerr');
    if (!t) { t = document.createElement('div'); t.id = 'poHerr'; t.className = 'po-titulo'; }
    if (g.previousElementSibling !== t) g.parentNode.insertBefore(t, g);
    if (t.textContent !== L('herramientas')) t.textContent = L('herramientas');
  }

  function iniciar() {
    pintarBarras(); saludo(); titulo();
    ['_updateBar', 'navRoot', 'navPush', 'navPop'].forEach(function (n) {
      var orig = window[n];
      window[n] = function () { var r = orig.apply(this, arguments); marcar(); return r; };
    });
    new MutationObserver(saludo).observe($('resultHero'), { childList: true });
    new MutationObserver(titulo).observe($('scr-results'), { childList: true });
    var origLang = window.setLang;
    window.setLang = function () { var r = origLang.apply(this, arguments); pintarBarras(); saludo(); titulo(); return r; };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
