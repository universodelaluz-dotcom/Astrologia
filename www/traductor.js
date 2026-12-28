/* Traductor de lecturas.
   El código de la app escribe las lecturas en español o en inglés. Para los
   demás idiomas se toma el texto en inglés que llega a la pantalla y se cambia
   con el diccionario window.I18N_TXT[idioma] = { "texto en inglés": "traducción" }.
   Las claves con {0}, {1}… son plantillas: lo que cae en los huecos se traduce
   también. Las genera tools/armar-lecturas.cjs. */
(function () {
  'use strict';

  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var cache = {};                 // idioma -> { exact, patterns, memo }
  var originals = new WeakMap();  // nodo de texto -> { en, out }
  var observer = null;
  // Los PDF se arman en español y se traducen al dibujar, con su propio
  // diccionario window.I18N_PDF[idioma] = { "texto en español": "traducción" }.
  var pdf = null;                 // idioma del PDF que se está armando
  var listo = new Set();          // lo ya traducido no se vuelve a traducir

  function lang() { return (typeof _lang !== 'undefined') ? _lang : 'es'; }
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function table() {
    var l = pdf ? 'pdf-' + pdf : lang();
    var dict = pdf ? window.I18N_PDF && window.I18N_PDF[pdf] : window.I18N_TXT && window.I18N_TXT[l];
    if (!dict) return null;
    if (cache[l]) return cache[l];
    var exact = new Map(), patterns = [];
    Object.keys(dict).forEach(function (en) {
      if (!/\{\d+\}/.test(en)) { exact.set(en, dict[en]); return; }
      var order = [], anchor = '';
      var source = en.split(/(\{\d+\})/).map(function (part) {
        var m = /^\{(\d+)\}$/.exec(part);
        if (m) { order.push(m[1]); return '(.*?)'; }
        if (part.length > anchor.length) anchor = part;
        return escRe(part);
      }).join('');
      var letters = en.replace(/\{\d+\}/g, '').replace(/[^A-Za-z]/g, '').length;
      // Plantillas casi vacías ("{0} of {1}") solo valen para textos cortos.
      patterns.push({ re: new RegExp('^' + source + '$'), order: order, out: dict[en], anchor: anchor, letters: letters, abierta: en.charAt(0) === '{' });
    });
    patterns.sort(function (a, b) { return b.letters - a.letters; });
    // La app a veces muestra solo un trozo de un texto (la primera frase, o el
    // texto sin su carácter chino delante): esos trozos también valen.
    function add(en, tr) { if (!exact.has(en)) exact.set(en, tr); }
    Array.from(exact).forEach(function (pair) {
      var bare = /^(?:[\u3400-\u9fff]+\s+|[.,;:]\s*)/;
      var en = pair[0].replace(bare, ''), tr = pair[1].replace(bare, '');
      add(en, tr);
      // Y sin el carácter chino del final: "Name and reputation 名声".
      var tail = /(?:\s+[\u3400-\u9fff·]+|\s*\([\u3400-\u9fff]+\))$/;
      if (tail.test(en) && tail.test(tr)) add(en.replace(tail, ''), tr.replace(tail, ''));
      var a = en.split(/(?<=[.!?])\s+/), b = tr.split(/(?<=[.!?])\s+/);
      if (a.length > 1 && a.length === b.length) a.forEach(function (x, i) { add(x, b[i]); });
    });
    // Rótulos que el PDF escribe en mayúsculas a partir del texto normal.
    if (pdf) Array.from(exact).forEach(function (pair) { add(pair[0].toUpperCase(), pair[1].toUpperCase()); });
    return (cache[l] = { exact: exact, patterns: patterns, memo: new Map() });
  }

  var CORTES = [/((?<=[.!?])\s+)/, /(:\s+)([\s\S]*)/, /(\s+—\s+)/, /(\s*[·|\/]\s+)/, /(,\s+)/];

  function lookup(tb, s, depth) {
    if (!/[A-Za-z]/.test(s)) return s;
    var hit = tb.exact.get(s);
    if (hit !== undefined) return hit;
    if (tb.memo.has(s)) return tb.memo.get(s);
    var out = s;
    if (depth < 7) {
      // Adornos alrededor del texto: "✦ Texto", "Texto:", "· Texto ·".
      var deco = /^([^A-Za-zÀ-ÿ0-9]*)(.*?)([\s:·.…!?)\]—–-]*)$/.exec(s);
      if (deco && deco[2] !== s && tb.exact.has(deco[2])) out = deco[1] + tb.exact.get(deco[2]) + deco[3];
      // Caracteres chinos o cifras pegados al dato: "丁 (Fire Yin)", "Fire 火 (37%)".
      if (out === s) {
        var around = /^([^A-Za-zÀ-ÿ]*)(.*?)((?:\s*(?:×\d+|\(\d+%\)|\)|\([\u3400-\u9fff]+\)|[\u3400-\u9fff]+(?:·[\u3400-\u9fff]+)*))*)$/.exec(s);
        if (around && around[2] && around[2] !== s && (around[3] || /[\u3400-\u9fff(]/.test(around[1]))) {
          var inner = lookup(tb, around[2], depth + 1);
          if (inner !== around[2]) out = around[1] + inner + around[3];
        }
      }
      if (out === s) {
        // "Día 3: …" o "Ojo: …": si el rótulo se conoce, va antes que las
        // plantillas genéricas, que se lo comerían dentro de un hueco.
        var cab = /^([^:]{2,30}):\s+([\s\S]+)$/.exec(s), rotulo = cab && lookup(tb, cab[1], depth + 1);
        var conRotulo = cab && rotulo !== cab[1];
        for (var i = 0; i < tb.patterns.length; i++) {
          var p = tb.patterns[i];
          if (p.letters < 6 && s.length > 45) continue;
          if (conRotulo && p.letters < 14 && p.out.indexOf(':') === -1) continue;
          if (s.indexOf(p.anchor) === -1) continue;
          var m = p.re.exec(s);
          if (!m) continue;
          // Un hueco con paréntesis a medias es que la plantilla se ha tragado otra
          // frase; y las plantillas casi vacías no admiten listas dentro.
          var mal = m.slice(1).some(function (h) {
            var n = 0, roto = h.split('').some(function (c) { n += c === '(' ? 1 : c === ')' ? -1 : 0; return n < 0; });
            return roto || n !== 0 || (p.letters < 6 && h.indexOf(',') !== -1);
          });
          if (mal) continue;
          var vals = {}, unknown = false;
          for (var g = 0; g < p.order.length; g++) {
            var v = m[g + 1], t = v.trim();
            var done = t ? lookup(tb, t, depth + 1) : t;
            // "{0} de {1}" y parecidas solo valen con huecos conocidos enteros.
            if ((done === t || (pdf && p.abierta)) && /[A-Za-z]/.test(t) && !tb.exact.has(t)) unknown = true;
            vals[p.order[g]] = t ? v.replace(t, function () { return done; }) : v;
          }
          // Con casi nada de texto fijo ("{0} of {1}"), solo si los huecos se entienden.
          if (p.letters < 6 && unknown) continue;
          out = p.out.replace(/\{(\d+)\}/g, function (_, k) { return vals[k] !== undefined ? vals[k] : ''; });
          break;
        }
      }
      if (out === s && conRotulo) out = rotulo + ': ' + lookup(tb, cab[2], depth + 1);
      // Varias frases o varios datos pegados en un mismo texto.
      if (out === s) {
        // Primero por frases; solo si no hay más, por trozos cada vez menores.
        var bits = [s];
        for (var c = 0; c < CORTES.length && bits.length === 1; c++) bits = s.split(CORTES[c]).filter(function (b) { return b !== ''; });
        if (bits.length > 1) {
          out = bits.map(function (b, i) { return i % 2 ? b : lookup(tb, b, depth + 1); }).join('');
        }
      }
    }
    if (tb.memo.size > 4000) tb.memo.clear();
    tb.memo.set(s, out);
    return out;
  }

  // Para textos que no pasan por el DOM: canvas, avisos, notificaciones.
  function tr(str) {
    var tb = table();
    if (!tb || typeof str !== 'string') return str;
    var core = norm(str);
    if (!core || (pdf && listo.has(core))) return str;
    var out = lookup(tb, core, 0);
    if (pdf) listo.add(norm(out));
    if (out === core) return str;
    return (/^\s/.test(str) ? ' ' : '') + out + (/\s$/.test(str) ? ' ' : '');
  }

  function doText(node) {
    var p = node.parentNode;
    if (pdf || !p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return;
    var now = node.nodeValue, rec = originals.get(node);
    var source = (rec && rec.out === now) ? rec.en : now;
    var out = tr(source);
    if (out !== source) originals.set(node, { en: source, out: out });
    else if (rec && rec.out !== now) originals.delete(node);
    if (out !== now) node.nodeValue = out;
  }

  function doAttrs(el) {
    if (pdf) return;
    ATTRS.forEach(function (a) {
      var now = el.getAttribute(a);
      if (!now) return;
      var key = '_tr_' + a, rec = el[key];
      var source = (rec && rec.out === now) ? rec.en : now;
      var out = tr(source);
      if (out !== source) el[key] = { en: source, out: out };
      if (out !== now) el.setAttribute(a, out);
    });
  }

  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    doAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }

  // El diccionario pesa cientos de KB: solo se carga el del idioma activo.
  var loading = {};
  function load(l) {
    if (l === 'es' || l === 'en' || (window.I18N_TXT && window.I18N_TXT[l])) return Promise.resolve();
    return loading[l] || (loading[l] = new Promise(function (done) {
      var s = document.createElement('script');
      s.src = '/lecturas/' + l + '.js';
      // Al llegar se repinta lo que ya está en pantalla, lo haya pedido quien lo
      // haya pedido. Si falla, los textos se quedan en inglés.
      s.onload = function () { done(); if (lang() === l) refresh(); };
      s.onerror = function () { done(); };
      document.head.appendChild(s);
    }));
  }

  // Se llama al arrancar y en cada cambio de idioma: primero devuelve los
  // textos a su original y después traduce si el idioma tiene diccionario.
  function refresh() {
    if (!document.body) return;
    if (observer) observer.disconnect();
    walk(document.body);
    if (!table()) { load(lang()); return; }
    observer = observer || new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') doText(m.target);
        else doAttrs(m.target);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  function loadPdf(l) {
    if (window.I18N_PDF && window.I18N_PDF[l]) return Promise.resolve();
    return new Promise(function (done, fail) {
      var s = document.createElement('script');
      s.src = '/lecturas/pdf-' + l + '.js';
      s.onload = done;
      s.onerror = function () { s.remove(); fail(new Error('Sin diccionario del PDF: ' + l)); };
      document.head.appendChild(s);
    });
  }

  // Arma un PDF con la app en español y lo traduce al idioma activo.
  window.baziTrPdf = function (armar) {
    var antes = lang();
    if (antes === 'es') return Promise.resolve(armar());
    return loadPdf(antes).then(function () {
      _lang = 'es'; pdf = antes; listo.clear();
      function fin() { pdf = null; listo.clear(); if (_lang === 'es') _lang = antes; refresh(); }
      return Promise.resolve().then(armar).then(
        function (r) { fin(); return r; },
        function (e) { fin(); throw e; });
    });
  };
  // Los trozos de un párrafo ya traducido tampoco se vuelven a traducir.
  window.baziTrHecho = function (s) { if (pdf) listo.add(norm(s)); };

  var proto = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (proto) {
    ['fillText', 'strokeText', 'measureText'].forEach(function (name) {
      var native = proto[name];
      proto[name] = function (text) {
        var args = Array.prototype.slice.call(arguments);
        args[0] = tr(text);
        return native.apply(this, args);
      };
    });
  }
  ['alert', 'confirm'].forEach(function (name) {
    var native = window[name].bind(window);
    window[name] = function (msg) { return native(tr(msg)); };
  });

  window.baziTr = tr;
  // Para quien escribe texto fuera de la pantalla (avisos, PDF): esperar antes.
  window.baziTrReady = function () { return load(lang()); };
  window.baziTrRefresh = refresh;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
})();
