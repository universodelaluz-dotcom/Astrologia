/* ═══════════════════════════════════════════════════════════════════
   TEMA — paleta morada + tipografía legible
   ───────────────────────────────────────────────────────────────────
   Se carga al final: su hoja de estilo va después de todo lo demás,
   así que gana sin necesidad de !important en la mayoría de reglas.
   Todo vive aquí para que el index.html no siga creciendo.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 1 · PALETA ───────────────────────────────────────────────
     Las variables se escriben como estilo en línea sobre <html> en vez
     de en una hoja: así ningún módulo que inyecte CSS después puede
     pisarlas, y basta reaplicarlas al cambiar de tema.               */
  var PALETA = {
    dark: {
      '--bg': '#150a2e',
      '--card': '#231043',
      '--gold': '#c79bff',          /* acento: lavanda brillante */
      '--gold-lt': '#e4ccff',
      '--red': '#a24fd0',
      '--cream': '#f3ecff',
      '--dim': '#cbb6ea',           /* antes #c0a8e0 — más contraste */
      '--border': 'rgba(190,150,255,.28)',
      '--bar-bg': 'rgba(21,10,46,.97)',
      '--field-bg': 'rgba(10,4,26,.55)',
      '--soft-bg': 'rgba(140,90,220,.12)',
      '--subtle-track': 'rgba(200,170,255,.10)',
      '--shadow': 'rgba(0,0,0,.4)'
    },
    light: {
      '--bg': '#f1e9fc',
      '--card': '#ffffff',
      '--gold': '#6d21a8',
      '--gold-lt': '#4c1585',
      '--red': '#8b2bb0',
      '--cream': '#1d1029',
      '--dim': '#4a3a60',           /* antes #5f5268 — más contraste */
      '--border': 'rgba(109,33,168,.24)',
      '--bar-bg': 'rgba(250,245,255,.97)',
      '--field-bg': '#ffffff',
      '--soft-bg': 'rgba(124,58,237,.08)',
      '--subtle-track': 'rgba(90,50,140,.13)',
      '--shadow': 'rgba(76,29,149,.15)'
    }
  };

  var CSS = [

    ':root{',
    '  --ui-font:"Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif;',
    '  --title-font:"Cinzel",Georgia,serif;',
    '  --cjk-font:"Noto Serif SC",serif;',
    '}',

    /* fondos con destellos: todos morados, nada de ámbar */
    'body{',
    '  background-image:',
    '    radial-gradient(ellipse at 15% 70%,rgba(140,60,220,.16) 0%,transparent 55%),',
    '    radial-gradient(ellipse at 85% 15%,rgba(190,110,255,.10) 0%,transparent 55%),',
    '    radial-gradient(ellipse at 50% 50%,rgba(90,25,175,.12) 0%,transparent 70%);',
    '}',
    ':root[data-theme="light"] body{',
    '  background-image:',
    '    radial-gradient(ellipse at 15% 70%,rgba(140,80,210,.13) 0%,transparent 55%),',
    '    radial-gradient(ellipse at 85% 15%,rgba(175,120,240,.13) 0%,transparent 55%);',
    '}',
    ':root[data-theme="light"] .screen{',
    '  background-image:',
    '    radial-gradient(ellipse at 20% 60%,rgba(132,79,200,.08) 0%,transparent 55%),',
    '    radial-gradient(ellipse at 80% 10%,rgba(160,100,230,.09) 0%,transparent 55%);',
    '}',

    /* ── 2 · TIPOGRAFÍA ─────────────────────────────────────────── */
    /* Cinzel es preciosa pero en 10-12px es un hilo. Se queda solo para
       los títulos grandes; el resto pasa a una sans del sistema, que a
       tamaño chico se lee muchísimo mejor. */
    'body,.screen,button,input,select,textarea{font-family:var(--ui-font);}',
    'body{font-synthesis-weight:auto;-webkit-font-smoothing:antialiased;letter-spacing:0;}',

    /* Georgia en cuerpos de texto chicos -> sans, con más interlínea */
    '.i-text,.el-note,.luck-dir,.luck-start,.luck-detail-rel,.luck-detail-body,',
    '.cf-note,.nav-cell-sub,.compat-verdict,.fg-hint,.profile-meta,.profile-save-hint,',
    '.backup-hint,.coords-display,.el-guide-badge,.fs-compass-read,.fx-compass-read{',
    '  font-family:var(--ui-font);line-height:1.65;',
    '}',

    /* nada por debajo de 12.5px en toda la app */
    'body,.screen{font-size:15px;}',

    /* los títulos de sección eran versalitas finísimas */
    '.sec-title{font-family:var(--title-font);font-weight:600;letter-spacing:2px;font-size:14px;}',

    /* texto corrido: nada por debajo de 14.5px, que es lo que de verdad
       se lee en un teléfono */
    '.i-text,.el-note,.luck-detail-body,.luck-start,.cf-note,.nav-cell-sub,',
    '.compat-verdict,.fx-help,.fs-live-verdict,.ys-note,.settings-about,',
    '.profile-meta,.backup-hint,.info-sheet,.info-sheet p{font-size:14.5px;}',
    '.stars-group-es,.stars-group-en,.shensha-star-pillars,.shensha-star-desc,',
    '.energy-eyebrow,.fg-hint,.result-talisman-type,.annual-sign-kicker{font-size:13.5px;}',

    /* el texto tenue seguía siendo tenue: se le sube el peso */
    '.i-text,.el-note,.nav-cell-sub,.luck-detail-body,.cf-note,.compat-verdict{',
    '  font-weight:450;',
    '}',

    /* los chinos conservan su serif */
    '.i-cn,.el-cn,.hour-cn,.luck-chars,.luck-detail-chars,.annual-sign-cn,',
    '.current-cycle-chars,.compat-tag,.compat-person-cn,.p-box{font-family:var(--cjk-font);}',

    /* etiquetas en versalitas: el interletrado grande las volvía ilegibles */
    '[class*="label"],[class*="-tag"],.small-btn,.backup-section-title{letter-spacing:.6px;}',

    /* ── 3 · REMATES ───────────────────────────────────────────── */
    '.fg input[type="text"],.fg input[type="number"],.fg select,.fg input[type="date"]{',
    '  font-family:var(--ui-font);font-size:16px;',   /* 16px evita el zoom de iOS */
    '}',
    '.btn,.fs-btn,.small-btn,.backup-btn{font-family:var(--ui-font);font-weight:600;}'

  ].join('\n');

  var _aplicando = false;

  function aplicarPaleta() {
    var root = document.documentElement;
    var p = PALETA[root.dataset.theme === 'light' ? 'light' : 'dark'];
    _aplicando = true;
    for (var k in p) if (p.hasOwnProperty(k)) root.style.setProperty(k, p[k]);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', p['--bg']);
    _aplicando = false;
  }

  function inject() {
    if (!document.getElementById('baziTemaCSS')) {
      var s = document.createElement('style');
      s.id = 'baziTemaCSS';
      s.textContent = CSS;
      document.head.appendChild(s);
    }
    aplicarPaleta();
  }

  // El index.html reescribe theme-color y las variables al cambiar de tema
  // con los colores viejos; se vuelven a pisar cuando cambia el atributo.
  new MutationObserver(function () { if (!_aplicando) aplicarPaleta(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // La paleta se pinta ya mismo para que no haya un parpadeo beige.
  aplicarPaleta();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
})();
