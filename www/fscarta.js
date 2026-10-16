/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Carta Feng Shui 风水
   ───────────────────────────────────────────────────────────────────────
   Para PRINCIPIANTES. La idea: que alguien que nunca ha oído "feng shui"
   pueda abrir esto y, en diez minutos, empezar a acomodar su casa, su
   oficina o un cuarto según lo que quiere mejorar.

   Por dentro mide cada uno de los nueve rincones del espacio cruzando:
     · tus elementos         (Dios Útil / Dios Dañino  → modulos.js)
     · tu número personal    (Kua y sus 8 direcciones  → modulos.js)
     · la energía del año    (Estrellas Voladoras      → modulos2.js)
     · tus rincones de suerte (salen del día de nacimiento)
   y con eso da un semáforo por área de vida. Los números existen (se
   usan para ordenar prioridades) pero NO se enseñan: a un principiante un
   "52" no le dice nada. Lo que sí se enseña es el porqué, en palabras.

   Diagramas: un cuarto con el rincón marcado, una brújula personal verde y
   roja, y el círculo de los cinco elementos. Son SVG con colores literales
   para poder dibujarlos también dentro del PDF.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang === 'en'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function T(es, en) { return EN() ? en : es; }
  function L(pair) { return EN() ? pair[1] : pair[0]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  // ═══════════════════════════════════════════════════════════════════
  //  TABLAS
  // ═══════════════════════════════════════════════════════════════════

  var ELS = ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'];
  var EL_EN = { Madera: 'Wood', Fuego: 'Fire', Tierra: 'Earth', Metal: 'Metal', Agua: 'Water' };
  var EL_HEX = { Madera: '#4b9d5e', Fuego: '#f05f6d', Tierra: '#d4b24a', Metal: '#9aa1a8', Agua: '#5aaaf0' };
  var EL_INK = { Madera: '#2f7a45', Fuego: '#c43a48', Tierra: '#a8841f', Metal: '#6c747c', Agua: '#2e7fc4' };
  var EL_ICON = { Madera: '🌳', Fuego: '🔥', Tierra: '⛰️', Metal: '🪙', Agua: '💧' };
  var GEN = { Madera: 'Fuego', Fuego: 'Tierra', Tierra: 'Metal', Metal: 'Agua', Agua: 'Madera' };
  var CTL = { Madera: 'Tierra', Tierra: 'Agua', Agua: 'Fuego', Fuego: 'Metal', Metal: 'Madera' };
  function inv(map, el) { for (var k in map) if (map[k] === el) return k; }
  function elN(el) { return EN() ? EL_EN[el] : el; }

  var ST = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

  var DIR_ES = { N: 'Norte', NE: 'Noreste', E: 'Este', SE: 'Sureste', S: 'Sur', SO: 'Suroeste', O: 'Oeste', NO: 'Noroeste', centro: 'Centro' };
  var DIR_EN = { N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SO: 'Southwest', O: 'West', NO: 'Northwest', centro: 'Centre' };
  function dirN(d) { return EN() ? DIR_EN[d] : DIR_ES[d]; }
  var DIR_DEG = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SO: 225, O: 270, NO: 315 };
  var BR_DIR = ['N', 'NE', 'NE', 'E', 'SE', 'SE', 'S', 'SO', 'SO', 'O', 'NO', 'NO'];

  // Material de cada elemento para el espacio, en palabras de la calle
  var ELD = {
    Madera: {
      col: ['verde', 'verde jade', 'turquesa'], colEn: ['green', 'jade green', 'turquoise'], hex: ['#4b9d5e', '#2f8f6a', '#3fbfa8'],
      mat: 'plantas vivas, bambú, madera natural', matEn: 'live plants, bamboo, natural wood',
      organ: 'el hígado', organEn: 'the liver', feel: 'crecer, empezar cosas', feelEn: 'growing, starting things'
    },
    Fuego: {
      col: ['rojo', 'naranja', 'morado'], colEn: ['red', 'orange', 'purple'], hex: ['#d64545', '#e07a30', '#9c3fbf'],
      mat: 'luz brillante, velas, lámparas', matEn: 'bright light, candles, lamps',
      organ: 'el corazón', organEn: 'the heart', feel: 'brillar, ser visto', feelEn: 'shining, being seen'
    },
    Tierra: {
      col: ['amarillo', 'café claro', 'beige'], colEn: ['yellow', 'light brown', 'beige'], hex: ['#d4b24a', '#b98b3e', '#d9c9a0'],
      mat: 'cerámica, barro, piedras, cristales', matEn: 'ceramic, clay, stones, crystals',
      organ: 'el estómago', organEn: 'the stomach', feel: 'estabilidad, sentirte en casa', feelEn: 'stability, feeling at home'
    },
    Metal: {
      col: ['blanco', 'gris', 'dorado'], colEn: ['white', 'grey', 'gold'], hex: ['#e9ecef', '#9aa1a8', '#d4b24a'],
      mat: 'objetos de metal, campanas, piedras blancas', matEn: 'metal objects, bells, white stones',
      organ: 'los pulmones', organEn: 'the lungs', feel: 'orden, claridad, decidir', feelEn: 'order, clarity, deciding'
    },
    Agua: {
      col: ['azul', 'negro', 'azul marino'], colEn: ['blue', 'black', 'navy'], hex: ['#5aaaf0', '#2b3140', '#2f4f8f'],
      mat: 'espejos, vidrio, una fuente pequeña', matEn: 'mirrors, glass, a small fountain',
      organ: 'los riñones', organEn: 'the kidneys', feel: 'fluir, descansar, intuición', feelEn: 'flowing, resting, intuition'
    }
  };
  function cols(el, n) { var d = ELD[el]; return (EN() ? d.colEn : d.col).slice(0, n || 2).join(' / '); }

  // Los nueve rincones del espacio (norte arriba)
  var SECT = {
    NO: { el: 'Metal', icon: '🤝', area: 'carrera', es: 'Ayuda y mentores', en: 'Help & mentors' },
    N: { el: 'Agua', icon: '💼', area: 'carrera', es: 'Trabajo', en: 'Work' },
    NE: { el: 'Tierra', icon: '📚', area: 'mente', es: 'Estudio', en: 'Study' },
    O: { el: 'Metal', icon: '🎨', area: 'crea', es: 'Creatividad e hijos', en: 'Creativity & kids' },
    centro: { el: 'Tierra', icon: '☯️', area: 'salud', es: 'Salud (el centro)', en: 'Health (the centre)' },
    E: { el: 'Madera', icon: '🏠', area: 'casa', es: 'Familia', en: 'Family' },
    SO: { el: 'Tierra', icon: '💞', area: 'amor', es: 'Amor y pareja', en: 'Love & partner' },
    S: { el: 'Fuego', icon: '✨', area: 'fama', es: 'Fama', en: 'Fame' },
    SE: { el: 'Madera', icon: '💰', area: 'dinero', es: 'Dinero', en: 'Money' }
  };
  var GRID_ORDER = ['NO', 'N', 'NE', 'O', 'centro', 'E', 'SO', 'S', 'SE'];

  // Las 8 direcciones de tu número personal (Kua): ajuste y nombre en palabras simples
  var HOUSE = {
    sq: { d: 12, es: 'tu dirección de éxito y dinero', en: 'your success and money direction', short: ['Éxito', 'Success'], good: true },
    ty: { d: 10, es: 'tu dirección de salud', en: 'your health direction', short: ['Salud', 'Health'], good: true },
    yn: { d: 10, es: 'tu dirección de pareja y familia', en: 'your partner and family direction', short: ['Pareja', 'Partner'], good: true },
    fw: { d: 8, es: 'tu dirección de calma y estudio', en: 'your calm and study direction', short: ['Calma', 'Calm'], good: true },
    hh: { d: -5, es: 'una dirección de pequeños contratiempos', en: 'a direction of small setbacks', short: ['Evitar', 'Avoid'], good: false },
    wg: { d: -10, es: 'una dirección de pérdidas', en: 'a direction of losses', short: ['Evitar', 'Avoid'], good: false },
    ls: { d: -12, es: 'una dirección de obstáculos', en: 'a direction of obstacles', short: ['Evitar', 'Avoid'], good: false },
    jm: { d: -14, es: 'tu dirección más pesada', en: 'your heaviest direction', short: ['Evitar', 'Avoid'], good: false }
  };

  // Qué trae la energía del año a cada rincón, en palabras simples
  var STAR_D = { 1: 6, 2: -8, 3: -6, 4: 6, 5: -14, 6: 8, 7: -6, 8: 10, 9: 10 };
  var STAR_CURE = { 2: 'Metal', 3: 'Fuego', 5: 'Metal', 7: 'Agua' };
  var STAR_NAME = {
    1: ['oportunidades de trabajo', 'work opportunities'], 2: ['cansancio y salud delicada', 'tiredness and delicate health'],
    3: ['discusiones', 'arguments'], 4: ['romance y estudio', 'romance and study'],
    5: ['riesgo de accidentes (la más delicada)', 'accident risk (the most delicate)'], 6: ['apoyo de gente importante', 'support from important people'],
    7: ['robos y gastos', 'theft and spending'], 8: ['dinero', 'money'], 9: ['alegría y éxito', 'joy and success']
  };

  // BaZi → dirección. Índices: tallo 0-9 (甲…癸), rama 0-11 (子…亥).
  var NOBLE = { 0: [1, 7], 1: [0, 8], 2: [11, 9], 3: [11, 9], 4: [1, 7], 5: [0, 8], 6: [1, 7], 7: [2, 6], 8: [3, 5], 9: [3, 5] };
  var WENCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  var LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  var PEACH_BR = { 0: 9, 2: 3, 1: 6, 3: 0 };   // clave = rama % 4

  // ═══════════════════════════════════════════════════════════════════
  //  CONTEXTO: junta todo lo que ya calcula la app
  // ═══════════════════════════════════════════════════════════════════

  var _year = null, _sel = null, _goal = null, _space = 'casa';

  // El año de feng shui empieza en Li Chun (≈4 feb), no el 1 de enero.
  function fsYearNow() {
    var d = new Date(), y = d.getFullYear();
    if (d.getMonth() === 0 || (d.getMonth() === 1 && d.getDate() < 4)) y--;
    return y;
  }
  function annualGrid(year) {
    if (typeof window.baziFlyGrid === 'function' && typeof window.baziAnnualStar === 'function') {
      return window.baziFlyGrid(window.baziAnnualStar(year), true);
    }
    var order = ['centro', 'NO', 'O', 'NE', 'S', 'N', 'SO', 'E', 'SE'];
    var center = (11 - (year % 9)) % 9; if (center === 0) center = 9;
    var g = {};
    order.forEach(function (d, i) { g[d] = ((center + i - 1) % 9) + 1; });
    return g;
  }

  function context() {
    var c = chart(); if (!c) return null;
    var ys = (typeof window.baziYongShen === 'function') ? window.baziYongShen(c) : null;
    var kua = (typeof window.baziKua === 'function') ? window.baziKua() : null;
    if (!ys || !kua) return null;
    var y = _year || fsYearNow();
    var ybi = ((y - 4) % 12 + 12) % 12;
    var ctx = { c: c, ys: ys, kua: kua, b: kua.data, year: y, ybi: ybi, grid: annualGrid(y) };
    ctx.dm = ys.dmEl;
    ctx.pct = ys.pct || c.counts || {};

    ctx.taiSui = BR_DIR[ybi];
    ctx.sanSha = ({ 0: 'S', 1: 'E', 2: 'N', 3: 'O' })[ybi % 4];

    var ds = c.dp.si, db = c.dp.bi, yb = c.yp ? c.yp.bi : db;
    var peach = [];
    [db, yb].forEach(function (b) { var d = BR_DIR[PEACH_BR[b % 4]]; if (peach.indexOf(d) < 0) peach.push(d); });
    ctx.stars = {
      peach: peach,
      noble: NOBLE[ds].map(function (b) { return BR_DIR[b]; }).filter(function (d, i, a) { return a.indexOf(d) === i; }),
      wen: BR_DIR[WENCHANG[ds]],
      lu: BR_DIR[LU[ds]]
    };

    ctx.house = {};
    Object.keys(HOUSE).forEach(function (k) { ctx.house[ctx.b[k]] = k; });

    ctx.sec = scoreSectors(ctx);
    ctx.areas = scoreAreas(ctx);
    ctx.areaById = {};
    ctx.areas.forEach(function (r) { ctx.areaById[r.a.id] = r; });
    return ctx;
  }

  // Semáforo. Los números se usan por dentro; al usuario solo le llega esto.
  function tl(score) {
    if (score >= 58) return { k: 'g', c: '#5bcc8a', ink: '#2f9e63', dot: '🟢', es: 'Te apoya', en: 'Supports you' };
    if (score >= 42) return { k: 'y', c: '#d4b24a', ink: '#a8841f', dot: '🟡', es: 'Se puede mejorar', en: 'Can improve' };
    return { k: 'r', c: '#f05f6d', ink: '#c43a48', dot: '🔴', es: 'Atiende primero', en: 'Needs attention' };
  }

  // ═══════════════════════════════════════════════════════════════════
  //  MEDICIÓN (por dentro): puntaje de cada rincón, con su razón en palabras
  // ═══════════════════════════════════════════════════════════════════

  function scoreSectors(ctx) {
    var ys = ctx.ys, out = {};
    GRID_ORDER.forEach(function (d) {
      var s = SECT[d], parts = [], sc = 50;
      function add(delta, es, en) { sc += delta; parts.push({ d: delta, es: es, en: en }); }

      var e = s.el;
      if (e === ys.primary) add(20, 'Este rincón es de elemento ' + e + ', tu elemento amigo: te da fuerza.', 'This corner is ' + EL_EN[e] + ', your friend element: it gives you strength.');
      else if (ys.favorable.indexOf(e) > -1) add(12, 'Su elemento (' + e + ') te favorece.', 'Its element (' + EL_EN[e] + ') favours you.');
      else if (e === ys.worst) add(-20, 'Su elemento (' + e + ') es el que más te cansa.', 'Its element (' + EL_EN[e] + ') is the one that tires you most.');
      else if (ys.unfavorable.indexOf(e) > -1) add(-12, 'Su elemento (' + e + ') te cansa un poco.', 'Its element (' + EL_EN[e] + ') tires you a little.');
      else add(0, 'Su elemento (' + e + ') no te ayuda ni te estorba.', 'Its element (' + EL_EN[e] + ') neither helps nor hinders you.');

      if (d !== 'centro') {
        var hk = ctx.house[d];
        if (hk) add(HOUSE[hk].d, 'Aquí cae ' + HOUSE[hk].es + '.', 'Here sits ' + HOUSE[hk].en + '.');
      }

      var n = ctx.grid[d];
      if (n) add(STAR_D[n], 'Este año la energía que llega aquí trae: ' + STAR_NAME[n][0] + '.', 'This year the energy arriving here brings: ' + STAR_NAME[n][1] + '.');

      if (d !== 'centro') {
        if (ctx.stars.peach.indexOf(d) > -1) add(4, 'Aquí cae tu rincón de suerte para el amor.', 'Your lucky corner for love sits here.');
        if (ctx.stars.noble.indexOf(d) > -1) add(4, 'Aquí cae tu rincón de suerte para recibir ayuda.', 'Your lucky corner for receiving help sits here.');
        if (ctx.stars.wen === d) add(4, 'Aquí cae tu rincón de suerte para estudiar.', 'Your lucky corner for studying sits here.');
        if (ctx.stars.lu === d) add(4, 'Aquí cae tu rincón de suerte para el dinero.', 'Your lucky corner for money sits here.');
        if (ctx.sanSha === d) add(-10, 'Es zona de cuidado este año: mejor sin obras ni ruido fuerte.', 'It is a caution zone this year: better no building work or loud noise.');
        if (ctx.taiSui === d) add(-4, 'También es zona de cuidado este año (sin obras).', 'Also a caution zone this year (no building work).');
      } else {
        var dev = ELS.reduce(function (t, el) { return t + Math.abs((ctx.pct[el] || 0) - 20); }, 0);
        var bal = Math.round(24 - dev * 0.3);
        add(bal, bal >= 0 ? 'Tus cinco elementos están bastante parejos.' : 'Tus elementos están muy desparejos y el centro lo resiente.',
          bal >= 0 ? 'Your five elements are fairly even.' : 'Your elements are very uneven and the centre feels it.');
      }
      out[d] = { dir: d, el: e, score: clamp(Math.round(sc), 5, 97), parts: parts, star: n };
    });
    return out;
  }

  function adjust(ctx, el, roleEs, roleEn, low) {
    var p = ctx.pct[el] || 0, ok = p >= low;
    return {
      d: ok ? 5 : -6,
      es: ok ? 'En tu carta tienes bastante ' + el + ' (' + roleEs + '): buen apoyo para esto.' : 'En tu carta tienes poco ' + el + ' (' + roleEs + '): ayúdalo desde tu espacio.',
      en: ok ? 'Your chart has plenty of ' + EL_EN[el] + ' (' + roleEn + '): good support for this.' : 'Your chart has little ' + EL_EN[el] + ' (' + roleEn + '): help it from your space.'
    };
  }
  function partnerEl(ctx) { return ctx.kua.male ? CTL[ctx.dm] : inv(CTL, ctx.dm); }

  // ═══════════════════════════════════════════════════════════════════
  //  LAS 8 ÁREAS Y SU PLAN (todo en palabras simples)
  // ═══════════════════════════════════════════════════════════════════
  //  Fichas: %D rincón de esa área · %S dirección de éxito · %H de salud
  //  %F de calma · %W rincón de estudio personal · %C colores amigos
  //  %O objeto sugerido · %P "tu casa / tu oficina / tu cuarto"

  var AREAS = [
    { id: 'amor', icon: '💞', es: 'Amor y pareja', en: 'Love & partner', w: [['SO', 1]],
      adj: function (x) { return adjust(x, partnerEl(x), 'lo que atrae pareja', 'what attracts a partner', 8); },
      what: ['La relación con tu pareja, o la posibilidad de encontrar una.', 'Your relationship, or the chance of finding one.'],
      hoy: [['Párate en el rincón %D de %P y quita lo que esté roto, sucio o sea de una ex pareja.', 'Stand in the %D corner of %P and remove anything broken, dirty or from an ex.'],
        ['Pon dos cosas iguales juntas ahí (dos velas, dos cojines, dos figuras): el amor se llama en pares.', 'Put two matching things together there (two candles, two cushions, two figures): love is called in pairs.'],
        ['Revisa tu cama: que se pueda entrar por los dos lados y que no haya cosas guardadas debajo.', 'Check your bed: it should be reachable from both sides with nothing stored under it.']],
      sem: [['Cambia la ropa de cama a tus colores amigos: %C.', 'Change the bedding to your friend colours: %C.'],
        ['Saca de la recámara la tele, la computadora y el trabajo.', 'Take the TV, computer and work out of the bedroom.']],
      mes: ['Si quieres un empujón extra: %O en el rincón %D.', 'For an extra push: %O in the %D corner.'],
      evita: [['Una sola silla, un solo cojín o fotos tuyas solo en ese rincón.', 'A single chair, a single cushion or photos of just you in that corner.'],
        ['Agua o plantas secas en la recámara.', 'Water or dead plants in the bedroom.']],
      of: ['En el trabajo el "amor" son las buenas relaciones: mantén limpio y en pares el rincón %D de tu oficina.', 'At work "love" means good relationships: keep the %D corner of your office clean and in pairs.'] },
    { id: 'dinero', icon: '💰', es: 'Dinero', en: 'Money', w: [['SE', 1]],
      adj: function (x) { return adjust(x, CTL[x.dm], 'lo que atrae dinero', 'what attracts money', 8); },
      what: ['Cómo entra, se queda y se mueve tu dinero.', 'How your money comes in, stays and moves.'],
      hoy: [['Limpia a fondo el rincón %D de %P: polvo, papeles viejos, cables enredados.', 'Clean the %D corner of %P thoroughly: dust, old papers, tangled cables.'],
        ['Arregla lo que gotea o esté fundido (llaves, focos): el dinero "se fuga" por lo roto.', 'Fix what leaks or is burnt out (taps, bulbs): money "leaks" through what is broken.'],
        ['Pon ahí algo que brille o se mueva: una lámpara encendida o una planta viva.', 'Put something there that shines or moves: a lit lamp or a live plant.']],
      sem: [['Acomoda tu escritorio o mesa de trabajo mirando hacia %S.', 'Arrange your desk or work table facing %S.'],
        ['Despeja la puerta de entrada: nada tirado detrás ni zapatos amontonados.', 'Clear the front door: nothing dumped behind it and no piled shoes.']],
      mes: ['Pon %O (en tonos %C) en el rincón %D.', 'Place %O (in %C tones) in the %D corner.'],
      evita: [['Baño, basura o bodega llena en el rincón %D.', 'A bathroom, bin or full storeroom in the %D corner.'],
        ['Cajones atascados y billetes arrugados regados.', 'Jammed drawers and crumpled notes lying around.']],
      of: ['En tu oficina: escritorio viendo la puerta, pared sólida atrás, y la caja o cartera ordenada cerca.', 'In your office: desk facing the door, solid wall behind, and your till or wallet tidy nearby.'] },
    { id: 'salud', icon: '🌿', es: 'Salud y energía', en: 'Health & energy', w: [['centro', 0.6], ['E', 0.4]],
      adj: function (x) {
        var weak = ELS.slice().sort(function (a, b) { return (x.pct[a] || 0) - (x.pct[b] || 0); })[0];
        var heavy = ELS.slice().sort(function (a, b) { return (x.pct[b] || 0) - (x.pct[a] || 0); })[0];
        var w = x.pct[weak] || 0, h = x.pct[heavy] || 0;
        return {
          d: (w < 8 ? -5 : 3) + (h > 32 ? -4 : 2),
          es: 'Lo que menos tienes es ' + weak + ': cuida ' + ELD[weak].organ + '. Lo que más tienes es ' + heavy + ': no lo cargues más.',
          en: 'What you have least of is ' + EL_EN[weak] + ': look after ' + ELD[weak].organEn + '. What you have most of is ' + EL_EN[heavy] + ': do not load it further.'
        };
      },
      what: ['Tu energía diaria y qué tan bien descansas.', 'Your daily energy and how well you rest.'],
      hoy: [['Despeja el centro de %P: ahí no debe haber cosas pesadas, rotas ni cajas.', 'Clear the centre of %P: no heavy, broken things or boxes there.'],
        ['Abre las ventanas 10 minutos para que entre aire fresco.', 'Open the windows for 10 minutes to let fresh air in.'],
        ['Tira medicinas vencidas y plantas secas.', 'Throw out expired medicine and dead plants.']],
      sem: [['Duerme con la cabeza hacia %H.', 'Sleep with your head toward %H.'],
        ['Mira "Tus elementos" más abajo: ahí dice cuál órgano cuidar y con qué.', 'See "Your elements" below: it says which organ to look after and how.']],
      mes: ['Una planta sana o algo en tonos %C en el rincón %D.', 'A healthy plant or something in %C tones in the %D corner.'],
      evita: [['Cocina o baño justo en el centro.', 'A kitchen or bathroom right in the centre.'],
        ['La estufa pegada a la cabecera de la cama.', 'The stove right against the head of the bed.']],
      of: ['En tu oficina: ventana abierta un rato, planta sana y levántate cada hora; el centro libre de cajas.', 'In your office: window open now and then, a healthy plant, stand up every hour; keep the centre clear of boxes.'] },
    { id: 'casa', icon: '🏠', es: 'Paz en casa y familia', en: 'Peace at home & family', w: [['E', 0.5], ['centro', 0.3], ['SO', 0.2]],
      adj: function (x) { return adjust(x, inv(GEN, x.dm), 'lo que te da apoyo', 'what supports you', 10); },
      what: ['La armonía con quienes viven contigo.', 'Harmony with the people you live with.'],
      hoy: [['Pon fotos felices de la familia en el rincón %D.', 'Put happy family photos in the %D corner.'],
        ['Limpia la entrada: sacude el tapete y quita zapatos amontonados.', 'Clean the entrance: shake out the mat and remove piled shoes.'],
        ['Recoge el rincón más desordenado de la casa.', 'Tidy the messiest corner of the home.']],
      sem: [['Haz una comida a la semana en la mesa, sin pantallas.', 'Have one meal a week at the table, without screens.'],
        ['Arregla algo que lleve tiempo roto (una puerta, una lámpara).', 'Fix something that has been broken for a while (a door, a lamp).']],
      mes: ['Una planta sana o %O en el rincón %D.', 'A healthy plant or %O in the %D corner.'],
      evita: [['Cosas de gente con la que tuviste un conflicto, o heredadas con mala historia.', 'Things from people you fought with, or inherited with a bad history.'],
        ['Pasillos largos que van derecho a la puerta: pon una planta o un mueble.', 'Long corridors running straight to the door: add a plant or a piece of furniture.']],
      of: ['En tu oficina: un rincón agradable para el equipo, con luz y una planta viva.', 'In your office: a pleasant corner for the team, with light and a live plant.'] },
    { id: 'carrera', icon: '💼', es: 'Trabajo y carrera', en: 'Work & career', w: [['N', 0.6], ['NO', 0.4]],
      adj: function (x) { return adjust(x, GEN[x.dm], 'tu talento', 'your talent', 10); },
      what: ['Avanzar en tu trabajo y que la gente te apoye.', 'Moving forward at work and having people back you.'],
      hoy: [['Ordena tu escritorio: solo lo que usas hoy a la vista.', 'Tidy your desk: only what you use today in sight.'],
        ['Siéntate con una pared sólida atrás y viendo la puerta.', 'Sit with a solid wall behind you and facing the door.'],
        ['Despeja el rincón %D de %P: polvo, papeles viejos, cables.', 'Clear the %D corner of %P: dust, old papers, cables.']],
      sem: [['Al trabajar, mira hacia %S si puedes.', 'When working, face %S if you can.'],
        ['En el rincón Noroeste pon algo de metal y el contacto de quien te apoya.', 'In the Northwest corner put something metal and the contact of someone who backs you.']],
      mes: ['Pon %O en el rincón %D.', 'Place %O in the %D corner.'],
      evita: [['Trabajar con la espalda a la puerta o a una ventana grande.', 'Working with your back to the door or a big window.'],
        ['Papeles viejos y cajones atascados.', 'Old papers and jammed drawers.']],
      of: ['En tu oficina: pared atrás, nada de basura bajo el escritorio y una planta viva a un lado.', 'In your office: wall behind, no clutter under the desk and a live plant to one side.'] },
    { id: 'mente', icon: '📚', es: 'Estudio y claridad mental', en: 'Study & mental clarity', w: [['NE', 1]],
      adj: function (x) { return adjust(x, inv(GEN, x.dm), 'lo que te nutre al aprender', 'what feeds you when learning', 10); },
      what: ['Concentrarte, aprender y pensar con claridad.', 'Focusing, learning and thinking clearly.'],
      hoy: [['Haz un rincón de estudio en %D: mesa limpia y buena luz.', 'Make a study corner in %D: clean table and good light.'],
        ['Guarda el celular fuera de tu vista mientras estudias.', 'Keep your phone out of sight while studying.'],
        ['Deja la mesa casi vacía: solo lo de esta tarea.', 'Leave the table almost empty: only this task.']],
      sem: [['Si puedes, siéntate mirando hacia %F.', 'If you can, sit facing %F.'],
        ['Prueba estudiar en tu rincón personal de estudio: %W.', 'Try studying in your personal study corner: %W.']],
      mes: ['Pon %O en el rincón %D.', 'Place %O in the %D corner.'],
      evita: [['TV y celular sobre el escritorio de estudio.', 'TV and phone on the study desk.'],
        ['Pendientes amontonados a la vista.', 'Piles of pending things in view.']],
      of: ['Al trabajar o estudiar: pantalla a la altura de los ojos y una sola tarea sobre la mesa.', 'When working or studying: screen at eye level and a single task on the table.'] },
    { id: 'fama', icon: '✨', es: 'Reconocimiento', en: 'Recognition', w: [['S', 1]],
      adj: function (x) { return adjust(x, 'Fuego', 'visibilidad', 'visibility', 12); },
      what: ['Que te vean, te reconozcan y confíen en ti.', 'Being seen, recognised and trusted.'],
      hoy: [['Pon buena luz en el rincón %D y cambia los focos fundidos.', 'Put good light in the %D corner and replace burnt-out bulbs.'],
        ['Cuelga ahí diplomas, premios o fotos de tus logros.', 'Hang diplomas, awards or photos of your achievements there.'],
        ['Cuida tu imagen: ropa y espacio de trabajo presentables.', 'Look after your image: presentable clothes and workspace.']],
      sem: [['Una planta de hojas puntiagudas bien cuidada, o una vela (con cuidado) por las tardes.', 'A well-kept pointy-leaf plant, or a candle (carefully) in the evenings.'],
        ['Quita el agua y lo azul oscuro de ese rincón.', 'Remove water and dark blue from that corner.']],
      mes: ['Pon %O en el rincón %D.', 'Place %O in the %D corner.'],
      evita: [['Un rincón oscuro o con cosas del pasado.', 'A dark corner or one full of old things.'],
        ['Mucha agua o azul oscuro ahí.', 'Lots of water or dark blue there.']],
      of: ['En tu oficina: diplomas y logros a la vista, y buena iluminación en tu área.', 'In your office: diplomas and achievements on view, and good lighting in your area.'] },
    { id: 'crea', icon: '🎨', es: 'Creatividad e hijos', en: 'Creativity & kids', w: [['O', 1]],
      adj: function (x) { return adjust(x, GEN[x.dm], 'tu forma de expresarte', 'your way of expressing yourself', 10); },
      what: ['Crear, expresarte, tener hijos o empezar proyectos.', 'Creating, expressing yourself, having children or starting projects.'],
      hoy: [['Prepara en el rincón %D tu mesa para crear, con lo que usas a la mano.', 'Set up your making table in the %D corner, with what you use at hand.'],
        ['Termina o tira un proyecto viejo que ya no vas a hacer.', 'Finish or throw out an old project you will not do.'],
        ['Pon cosas redondas, blancas o doradas ahí.', 'Put round, white or gold things there.']],
      sem: [['Aparta 30 minutos fijos a la semana para crear en ese rincón.', 'Set aside 30 fixed minutes a week to create in that corner.'],
        ['Si buscas hijos, que ese rincón sea alegre y sin cosas filosas.', 'If you want children, keep that corner cheerful and free of sharp things.']],
      mes: ['Pon %O en el rincón %D.', 'Place %O in the %D corner.'],
      evita: [['Guardar cosas "por si acaso" en ese rincón.', 'Storing things "just in case" in that corner.'],
        ['Objetos filosos apuntando a donde se juega o se crea.', 'Sharp objects pointing at where people play or create.']],
      of: ['En tu oficina: un rincón con tus materiales de trabajo creativo, ordenado y a la vista.', 'In your office: a corner with your creative materials, tidy and in sight.'] }
  ];

  var SPACES = {
    casa: { es: 'tu casa', en: 'your home', lab: ['Casa', 'Home'], ic: '🏠',
      tip: ['Piensa en toda tu casa como un cuadrado, con el norte arriba. Párate en el centro de la casa y usa la brújula del celular para encontrar cada rincón.', 'Think of your whole home as a square, north at the top. Stand in the centre of the home and use your phone compass to find each corner.'] },
    oficina: { es: 'tu oficina', en: 'your office', lab: ['Oficina', 'Office'], ic: '💼',
      tip: ['Piensa solo en tu oficina o área de trabajo. Párate en el centro (si compartes espacio, usa tu escritorio como centro) y usa la brújula del celular.', 'Think only of your office or work area. Stand in the centre (if you share the space, use your desk as the centre) and use your phone compass.'] },
    cuarto: { es: 'este cuarto', en: 'this room', lab: ['Un cuarto', 'One room'], ic: '🚪',
      tip: ['Piensa solo en este cuarto. Párate en su centro y usa la brújula del celular para ubicar los rincones.', 'Think only of this room. Stand in its centre and use your phone compass to locate the corners.'] }
  };

  function scoreAreas(ctx) {
    return AREAS.map(function (a) {
      var base = a.w.reduce(function (t, p) { return t + ctx.sec[p[0]].score * p[1]; }, 0);
      var adj = a.adj(ctx);
      return { a: a, adj: adj, score: clamp(Math.round(base + adj.d), 5, 97), main: a.w[0][0] };
    });
  }

  // Un objeto concreto para un elemento en una dirección (usa objetos.js si está)
  function objFor(el, dir) {
    if (typeof window.baziObjectsFor !== 'function') return null;
    var list = window.baziObjectsFor(el, dir === 'centro' ? null : dir);
    if (!list || !list.length) list = window.baziObjectsFor(el);
    return list && list[0] ? list[0] : null;
  }
  function objName(el, dir) {
    var o = objFor(el, dir);
    return o ? (EN() ? o.en : o.es) : T('un objeto de ' + el, 'an object of ' + EL_EN[el]);
  }
  function fill(str, ctx, dir) {
    var prim = ctx.ys.primary, sp = SPACES[_space] || SPACES.casa;
    return str.replace(/%D/g, dirN(dir)).replace(/%S/g, dirN(ctx.b.sq)).replace(/%H/g, dirN(ctx.b.ty))
      .replace(/%F/g, dirN(ctx.b.fw)).replace(/%W/g, dirN(ctx.stars.wen)).replace(/%C/g, cols(prim, 2))
      .replace(/%O/g, objName(prim, dir)).replace(/%P/g, EN() ? sp.en : sp.es).replace(/%E/g, elN(prim));
  }
  function bullets(arr) { return arr.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''); }

  // ═══════════════════════════════════════════════════════════════════
  //  DIAGRAMAS (SVG con colores literales; sirven en pantalla y en el PDF)
  // ═══════════════════════════════════════════════════════════════════
  //  tc = color del texto. En pantalla 'var(--cream)', en el PDF un hex.

  function svgText(x, y, txt, size, tc, weight, anchor) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" style="fill:' + tc + ';font:' + (weight || 600) + ' ' + size + 'px Georgia,serif">' + esc(txt) + '</text>';
  }

  // Cuarto visto desde arriba con el rincón resaltado
  function roomSVG(x, dir, tc) {
    var sz = 300, pad = 16, cell = (sz - pad * 2) / 3, s = x.sec[dir], t = tl(s.score);
    var svg = '<svg viewBox="0 0 ' + sz + ' ' + (sz + 26) + '" class="fc-svg" role="img">';
    svg += '<rect x="' + pad + '" y="' + (pad + 22) + '" width="' + (sz - pad * 2) + '" height="' + (sz - pad * 2) + '" rx="14" style="fill:rgba(255,255,255,.05);stroke:' + tc + ';stroke-width:2"/>';
    svg += svgText(sz / 2, 16, T('N ↑ norte', 'N ↑ north'), 13, tc, 700);
    GRID_ORDER.forEach(function (d, i) {
      var col = i % 3, row = Math.floor(i / 3), cx0 = pad + col * cell, cy0 = pad + 22 + row * cell, on = d === dir;
      svg += '<rect x="' + (cx0 + 3) + '" y="' + (cy0 + 3) + '" width="' + (cell - 6) + '" height="' + (cell - 6) + '" rx="9" style="fill:' + (on ? t.c : 'transparent') + ';fill-opacity:' + (on ? .35 : 0) + ';stroke:' + (on ? t.c : tc) + ';stroke-opacity:' + (on ? 1 : .25) + ';stroke-width:' + (on ? 3 : 1) + '"/>';
      svg += svgText(cx0 + cell / 2, cy0 + cell / 2 + (on ? -2 : 5), d === 'centro' ? '☯' : d, on ? 15 : 12, tc, on ? 700 : 500).replace('<text', '<text opacity="' + (on ? 1 : .5) + '"');
      if (on) svg += svgText(cx0 + cell / 2, cy0 + cell / 2 + 20, T('Aquí', 'Here'), 12, tc, 700);
    });
    // Tú en el centro, con flecha al rincón
    var ccx = pad + 1.5 * cell, ccy = pad + 22 + 1.5 * cell;
    if (dir !== 'centro') {
      var a = (DIR_DEG[dir] - 90) * Math.PI / 180, ex = ccx + Math.cos(a) * cell * 0.95, ey = ccy + Math.sin(a) * cell * 0.95;
      svg += '<line x1="' + ccx + '" y1="' + ccy + '" x2="' + ex + '" y2="' + ey + '" style="stroke:' + tc + ';stroke-width:2.5;stroke-dasharray:6 5;opacity:.8"/>';
      var ah = 8, a1 = a + 2.6, a2 = a - 2.6;
      svg += '<polygon points="' + ex + ',' + ey + ' ' + (ex + Math.cos(a1) * ah) + ',' + (ey + Math.sin(a1) * ah) + ' ' + (ex + Math.cos(a2) * ah) + ',' + (ey + Math.sin(a2) * ah) + '" style="fill:' + tc + ';opacity:.8"/>';
    }
    svg += '<circle cx="' + ccx + '" cy="' + ccy + '" r="12" style="fill:#7a5cc0"/>';
    svg += svgText(ccx, ccy + 4, T('Tú', 'You'), 10, '#ffffff', 700);
    return svg + '</svg>';
  }

  // Brújula personal: 4 direcciones buenas en verde, 4 a evitar en rojo
  function compassSVG(x, tc) {
    var size = 320, cx = size / 2, cy = size / 2, rIn = 46, rOut = 140, P = Math.PI / 180;
    var svg = '<svg viewBox="0 0 ' + size + ' ' + size + '" class="fc-svg" role="img">';
    Object.keys(DIR_DEG).forEach(function (d) {
      var hk = x.house[d], h = HOUSE[hk], good = h.good, col = good ? '#5bcc8a' : '#f05f6d', deg = DIR_DEG[d];
      var a0 = (deg - 22.5 - 90) * P, a1 = (deg + 22.5 - 90) * P;
      function pt(r, a) { return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }
      svg += '<path d="M' + pt(rIn, a0) + ' L' + pt(rOut, a0) + ' A' + rOut + ',' + rOut + ' 0 0 1 ' + pt(rOut, a1) + ' L' + pt(rIn, a1) + ' A' + rIn + ',' + rIn + ' 0 0 0 ' + pt(rIn, a0) + ' Z" style="fill:' + col + ';fill-opacity:' + (good ? .38 : .16) + ';stroke:' + col + ';stroke-width:1.6"/>';
      var am = (deg - 90) * P, rm = (rIn + rOut) / 2;
      var mx = cx + rm * Math.cos(am), my = cy + rm * Math.sin(am);
      svg += svgText(mx.toFixed(1), (my - 4).toFixed(1), d, 15, tc, 700);
      svg += svgText(mx.toFixed(1), (my + 13).toFixed(1), good ? L(h.short) : '✕', good ? 12 : 14, tc, good ? 700 : 600);
    });
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rIn - 6) + '" style="fill:rgba(255,255,255,.07);stroke:' + tc + ';stroke-opacity:.4"/>';
    svg += svgText(cx, cy + 5, T('Tú', 'You'), 15, tc, 700);
    return svg + '</svg>';
  }

  // Círculo de los cinco elementos: cada uno alimenta al siguiente
  function elementsSVG(x, tc) {
    var size = 330, cx = size / 2, cy = size / 2 + 4, R = 112, P = Math.PI / 180;
    var order = ['Fuego', 'Tierra', 'Metal', 'Agua', 'Madera'], pos = {};
    order.forEach(function (el, i) { var a = (-90 + i * 72) * P; pos[el] = { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), a: a }; });
    var svg = '<svg viewBox="0 0 ' + size + ' ' + (size + 8) + '" class="fc-svg" role="img">';
    svg += '<defs><marker id="fcArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:' + tc + ';opacity:.5"/></marker></defs>';
    order.forEach(function (el, i) {
      var nx = order[(i + 1) % 5], p = pos[el], q = pos[nx], dx = q.x - p.x, dy = q.y - p.y, len = Math.sqrt(dx * dx + dy * dy), r = 41;
      svg += '<line x1="' + (p.x + dx / len * r).toFixed(1) + '" y1="' + (p.y + dy / len * r).toFixed(1) + '" x2="' + (q.x - dx / len * (r + 3)).toFixed(1) + '" y2="' + (q.y - dy / len * (r + 3)).toFixed(1) + '" style="stroke:' + tc + ';stroke-opacity:.45;stroke-width:2" marker-end="url(#fcArr)"/>';
    });
    order.forEach(function (el) {
      var p = pos[el], pc = x.pct[el] || 0, lvl = pc < 8 ? T('poco', 'little') : (pc > 30 ? T('mucho', 'a lot') : T('justo', 'just right'));
      var friend = el === x.ys.primary, tired = el === x.ys.worst;
      svg += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="38" style="fill:' + EL_HEX[el] + ';fill-opacity:.28;stroke:' + (friend ? '#2f9e63' : (tired ? '#c43a48' : EL_HEX[el])) + ';stroke-width:' + (friend || tired ? 4 : 2) + (tired ? ';stroke-dasharray:5 4' : '') + '"/>';
      var tag = friend ? T('✔ amigo', '✔ friend') : (tired ? T('✖ cansa', '✖ tires') : '');
      svg += svgText(p.x.toFixed(1), (p.y + (tag ? -7 : -2)).toFixed(1), elN(el), 14, tc, 700);
      svg += svgText(p.x.toFixed(1), (p.y + (tag ? 8 : 14)).toFixed(1), lvl, 11.5, tc, 500);
      if (tag) svg += svgText(p.x.toFixed(1), (p.y + 23).toFixed(1), tag, 11.5, friend ? '#2f9e63' : '#c43a48', 700);
    });
    svg += svgText(cx, cy - 4, T('cada uno', 'each one'), 11, tc, 500).replace('<text', '<text opacity=".7"');
    svg += svgText(cx, cy + 11, T('alimenta al siguiente', 'feeds the next'), 11, tc, 500).replace('<text', '<text opacity=".7"');
    return svg + '</svg>';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  var TC = 'var(--cream)';
  function checks() { try { return JSON.parse(localStorage.getItem('bazi_fsc_done_v1') || '{}'); } catch (e) { return {}; } }
  function saveChecks(o) { try { localStorage.setItem('bazi_fsc_done_v1', JSON.stringify(o)); } catch (e) { } }

  function render() {
    var box = $('fscartaContent'); if (!box) return;
    var x = context();
    if (!x) {
      box.innerHTML = '<div class="card"><div class="fc-empty">' + T('Calcula una carta primero y aquí aparecerá tu Carta Feng Shui.', 'Calculate a chart first and your Feng Shui Chart will appear here.') + '</div></div>';
      return;
    }
    if (!_goal) _goal = x.areas.slice().sort(function (a, b) { return a.score - b.score; })[0].a.id;
    if (!_sel) _sel = x.areaById[_goal].main;
    box.innerHTML = secHero(x) + secHow() + '<div id="fcGoalBox">' + goalBox(x) + '</div>' + secMap(x) + secCompass(x) +
      secElements(x) + secLuck(x) + secRooms(x) + secYear(x) + secPdf() + secCalc() + secGlossary();
  }

  // — Cabecera en palabras
  function secHero(x) {
    var ys = x.ys, name = x.c.name ? esc(x.c.name) : '';
    var sorted = x.areas.slice().sort(function (p, q) { return q.score - p.score; });
    var best = sorted[0], worst = sorted[sorted.length - 1], n = { g: 0, y: 0, r: 0 };
    x.areas.forEach(function (r) { n[tl(r.score).k]++; });
    var allGood = tl(worst.score).k === 'g';
    var head = allGood
      ? T('Tu espacio ya te apoya en casi todo. Solo hay que mantenerlo.', 'Your space already supports you in almost everything. Just keep it up.')
      : T('Tu espacio te apoya más en <strong>' + esc(best.a.es.toLowerCase()) + '</strong>. Lo que más conviene arreglar primero es <strong>' + esc(worst.a.es.toLowerCase()) + '</strong>.',
        'Your space supports you most in <strong>' + esc(best.a.en.toLowerCase()) + '</strong>. What is best to fix first is <strong>' + esc(worst.a.en.toLowerCase()) + '</strong>.');
    var pr = ys.primary, wr = ys.worst;
    return '<div class="card fc-hero">' +
      '<div class="fc-kick">' + T('Tu Carta Feng Shui', 'Your Feng Shui Chart') + ' ' + IB('fsc-carta') + '</div>' +
      (name ? '<div class="fc-name">' + name + '</div>' : '') +
      '<div class="fc-head">' + head + '</div>' +
      '<div class="fc-tl-row"><span class="fc-tl g">🟢 ' + n.g + '</span><span class="fc-tl y">🟡 ' + n.y + '</span><span class="fc-tl r">🔴 ' + n.r + '</span></div>' +
      '<div class="fc-tl-leg">' + T('áreas de tu vida: 🟢 te apoya · 🟡 se puede mejorar · 🔴 atiende primero', 'life areas: 🟢 supports you · 🟡 can improve · 🔴 needs attention') + ' ' + IB('fsc-semaforo') + '</div>' +
      (allGood ? '' : '<button class="fc-btn fc-go" onclick="baziFSGoal(\'' + worst.a.id + '\',true)">' + worst.a.icon + ' ' + T('Empezar por ' + worst.a.es.toLowerCase(), 'Start with ' + worst.a.en.toLowerCase()) + ' →</button>') +
      '<div class="fc-friends">' +
      '<div class="fc-friend g"><div class="fc-friend-t">' + EL_ICON[pr] + ' ' + T('Tu elemento amigo', 'Your friend element') + ' ' + IB('fsc-amigo') + '</div>' +
      '<div class="fc-friend-n">' + elN(pr) + '</div><div class="fc-friend-x">' + T('Úsalo en colores y objetos: ', 'Use it in colours and objects: ') + cols(pr, 3) + '.</div></div>' +
      '<div class="fc-friend r"><div class="fc-friend-t">' + EL_ICON[wr] + ' ' + T('El que más te cansa', 'The one that tires you most') + '</div>' +
      '<div class="fc-friend-n">' + elN(wr) + '</div><div class="fc-friend-x">' + T('No hace falta quitarlo: solo no lo uses de más.', 'No need to remove it: just do not overuse it.') + '</div></div>' +
      '</div></div>';
  }

  function secHow() {
    var steps = [['🧍', T('Párate en el centro', 'Stand in the centre'), T('de tu casa, oficina o cuarto', 'of your home, office or room')],
      ['🧭', T('Abre la brújula', 'Open the compass'), T('de tu celular y busca el norte', 'on your phone and find north')],
      ['📍', T('Ubica el rincón', 'Find the corner'), T('que te toca y acomódalo', 'that applies and arrange it')]];
    return '<div class="card"><div class="sec-title">' + T('Cómo usar esta carta', 'How to use this chart') + '</div>' +
      '<div class="fc-steps">' + steps.map(function (s, i) {
        return '<div class="fc-how"><div class="fc-how-n">' + (i + 1) + '</div><div class="fc-how-ic">' + s[0] + '</div><div class="fc-how-t">' + s[1] + '</div><div class="fc-how-x">' + s[2] + '</div></div>';
      }).join('<div class="fc-how-arrow">›</div>') + '</div>' +
      '<div class="fc-sub" style="margin:10px 0 0">' + T('No necesitas comprar nada para empezar: casi todo es limpiar, despejar y mover.', 'You do not need to buy anything to start: it is mostly cleaning, clearing and moving.') + '</div></div>';
  }

  // — Tu intención: chips + plan + diagrama + casillas
  function goalBox(x) {
    var r = x.areaById[_goal], a = r.a, dir = r.main, t = tl(r.score), sp = SPACES[_space];
    var h = '<div class="card fc-goal"><div class="sec-title">' + T('¿Qué quieres mejorar?', 'What do you want to improve?') + '</div>' +
      '<div class="fc-chips-g">';
    x.areas.forEach(function (q) {
      h += '<button class="fc-gchip' + (q.a.id === _goal ? ' on' : '') + '" onclick="baziFSGoal(\'' + q.a.id + '\')">' + q.a.icon + ' ' + T(q.a.es, q.a.en) + ' ' + tl(q.score).dot + '</button>';
    });
    h += '</div><div class="fc-sub" style="margin:12px 0 6px">' + T('¿Dónde lo vas a acomodar?', 'Where will you arrange it?') + '</div><div class="fc-chips-g">';
    Object.keys(SPACES).forEach(function (k) {
      h += '<button class="fc-gchip' + (k === _space ? ' on' : '') + '" onclick="baziFSSpace(\'' + k + '\')">' + SPACES[k].ic + ' ' + L(SPACES[k].lab) + '</button>';
    });
    h += '</div>';

    h += '<div class="fc-plan" style="border-color:' + t.c + '88;">' +
      '<div class="fc-plan-head"><div class="fc-plan-ic">' + a.icon + '</div><div><div class="fc-plan-t">' + T('Tu plan: ', 'Your plan: ') + T(a.es, a.en) + '</div>' +
      '<div class="fc-plan-s">' + L(a.what) + '</div></div></div>' +
      '<div class="fc-pill" style="background:' + t.c + '26;color:' + t.ink + ';border-color:' + t.c + '77">' + t.dot + ' ' + T(t.es, t.en) + ' · ' + T('hoy en ' + sp.es, 'today in ' + sp.en) + '</div>' +
      '<div class="fc-room-diag">' + roomSVG(x, dir, TC) +
      '<div class="fc-room-cap"><strong>' + T('Tu rincón: ', 'Your corner: ') + dirN(dir) + '</strong><br>' + esc(L(sp.tip)) + '</div></div>';

    var done = checks(), total = 0, ok = 0;
    function block(title, arr, key) {
      var s = '<div class="fc-ck-h">' + title + '</div>';
      arr.forEach(function (it, i) {
        var id = a.id + ':' + key + i, on = !!done[id]; total++; if (on) ok++;
        s += '<label class="fc-ck' + (on ? ' on' : '') + '"><input type="checkbox" ' + (on ? 'checked ' : '') + 'onchange="baziFSCheck(\'' + id + '\')"><span>' + esc(fill(L(it), x, dir)) + '</span></label>';
      });
      return s;
    }
    var body = block('⏱ ' + T('Hoy · 10 minutos y gratis', 'Today · 10 minutes and free'), a.hoy, 'h') +
      block('📅 ' + T('Esta semana', 'This week'), a.sem, 's');
    h += '<div class="fc-prog"><div class="fc-prog-bar"><i style="width:' + Math.round(ok / Math.max(total, 1) * 100) + '%"></i></div><span>' + ok + ' / ' + total + ' ' + T('hechas', 'done') + '</span></div>' + body;
    h += '<div class="fc-ck-h">🛍 ' + T('Este mes · si quieres un empujón extra (opcional)', 'This month · if you want an extra push (optional)') + '</div>' +
      '<div class="fc-note">' + esc(fill(L(a.mes), x, dir)) + '</div>';
    if (_space === 'oficina') h += '<div class="fc-note fc-office">💼 ' + esc(fill(L(a.of), x, dir)) + '</div>';
    h += '<div class="fc-ck-h fc-no-h">🚫 ' + T('Evita', 'Avoid') + '</div><ul class="fc-ul fc-no">' + bullets(a.evita.map(function (q) { return fill(L(q), x, dir); })) + '</ul>';
    var n = x.sec[dir].star;
    if (STAR_CURE[n]) h += '<div class="fc-note fc-warn">⚠ ' + T('Este año ese rincón recibe una energía delicada (' + STAR_NAME[n][0] + '). Calma con ' + cols(STAR_CURE[n], 2) + ' y evita obras o ruido ahí.',
      'This year that corner gets delicate energy (' + STAR_NAME[n][1] + '). Calm it with ' + cols(STAR_CURE[n], 2) + ' and avoid building work or noise there.') + '</div>';
    return h + '</div></div>';
  }

  window.baziFSGoal = function (id, scroll) {
    _goal = id; var x = context(); if (!x) return;
    _sel = x.areaById[id].main;
    var el = $('fcGoalBox'); if (el) el.innerHTML = goalBox(x);
    var d = $('fcDetail'); if (d) d.innerHTML = detail(x, _sel);
    refreshMapSel();
    if (scroll && el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  window.baziFSSpace = function (k) {
    _space = k; var x = context(); if (!x) return;
    var el = $('fcGoalBox'); if (el) el.innerHTML = goalBox(x);
  };
  window.baziFSCheck = function (id) {
    var o = checks(); o[id] = !o[id]; saveChecks(o);
    var x = context(), el = $('fcGoalBox'), top = el ? el.getBoundingClientRect().top : 0;
    if (x && el) el.innerHTML = goalBox(x);
  };

  // — Mapa de nueve rincones con semáforo
  function secMap(x) {
    var h = '<div class="card"><div class="sec-title">' + T('El mapa de tu espacio', 'The map of your space') + ' ' + IB('fsc-bagua') + '</div>' +
      '<div class="fc-sub">' + T('Así se divide cualquier espacio en nueve rincones, con el norte arriba. Cada rincón cuida un área de tu vida. Toca uno para entender su color.', 'This is how any space splits into nine corners, north at the top. Each corner looks after an area of your life. Tap one to understand its colour.') + '</div>' +
      '<div class="fc-grid">';
    GRID_ORDER.forEach(function (d) {
      var s = x.sec[d], t = tl(s.score), meta = SECT[d];
      h += '<div class="fc-cell' + (_sel === d ? ' sel' : '') + '" data-d="' + d + '" style="--fc-c:' + t.c + ';" onclick="baziFSSel(\'' + d + '\')">' +
        '<div class="fc-cell-ic">' + meta.icon + '</div><div class="fc-cell-name">' + T(meta.es, meta.en) + '</div>' +
        '<div class="fc-cell-dir">' + dirN(d) + '</div><div class="fc-cell-st">' + t.dot + '</div></div>';
    });
    return h + '</div><div id="fcDetail">' + detail(x, _sel) + '</div></div>';
  }

  function detail(x, d) {
    var s = x.sec[d], meta = SECT[d], t = tl(s.score), a = x.areaById[meta.area].a;
    var h = '<div class="fc-detail" style="border-color:' + t.c + '88;">' +
      '<div class="fc-detail-t">' + meta.icon + ' ' + T(meta.es, meta.en) + ' · ' + dirN(d) + '</div>' +
      '<div class="fc-pill" style="background:' + t.c + '26;color:' + t.ink + ';border-color:' + t.c + '77">' + t.dot + ' ' + T(t.es, t.en) + '</div>' +
      '<div class="fc-detail-w">' + T('Este rincón cuida: ', 'This corner looks after: ') + L(a.what) + '</div>' +
      '<div class="fc-ck-h">' + T('Por qué este color', 'Why this colour') + '</div><div class="fc-why">';
    s.parts.forEach(function (p) {
      h += '<div class="fc-why-row ' + (p.d > 0 ? 'up' : (p.d < 0 ? 'dn' : 'eq')) + '"><b>' + (p.d > 0 ? '✔' : (p.d < 0 ? '✖' : '•')) + '</b><span>' + T(p.es, p.en) + '</span></div>';
    });
    h += '</div><button class="fc-btn fc-go" onclick="baziFSGoal(\'' + a.id + '\',true)">' + a.icon + ' ' + T('Ver mi plan de ' + a.es.toLowerCase(), 'See my plan for ' + a.en.toLowerCase()) + ' →</button></div>';
    return h;
  }
  function refreshMapSel() {
    document.querySelectorAll('#scr-fscarta .fc-cell').forEach(function (c) { c.classList.toggle('sel', c.getAttribute('data-d') === _sel); });
  }
  window.baziFSSel = function (d) {
    _sel = d; var x = context(); if (!x) return;
    var el = $('fcDetail'); if (el) el.innerHTML = detail(x, d);
    refreshMapSel();
  };

  // — Brújula personal
  function secCompass(x) {
    var b = x.b;
    return '<div class="card"><div class="sec-title">' + T('Tu brújula personal', 'Your personal compass') + ' ' + IB('fsc-numero') + '</div>' +
      '<div class="fc-sub">' + T('Tu número personal es el <strong>' + x.kua.k + '</strong>. Con él, cuatro direcciones te sientan bien (verde) y cuatro conviene evitarlas para dormir o trabajar (rojo).', 'Your personal number is <strong>' + x.kua.k + '</strong>. With it, four directions suit you (green) and four are best avoided for sleeping or working (red).') + '</div>' +
      '<div class="fc-diag">' + compassSVG(x, TC) + '</div>' +
      '<div class="fc-legend">' +
      '<div><b>🛏️ ' + T('Para dormir', 'To sleep') + ':</b> ' + T('cabeza hacia ' + dirN(b.ty) + ' (salud) o ' + dirN(b.yn) + ' (pareja).', 'head toward ' + dirN(b.ty) + ' (health) or ' + dirN(b.yn) + ' (partner).') + '</div>' +
      '<div><b>💼 ' + T('Para trabajar', 'To work') + ':</b> ' + T('siéntate mirando ' + dirN(b.sq) + ' (éxito) o ' + dirN(b.fw) + ' (concentración).', 'sit facing ' + dirN(b.sq) + ' (success) or ' + dirN(b.fw) + ' (focus).') + '</div>' +
      '<div><b>🚫 ' + T('Evita', 'Avoid') + ':</b> ' + T('dormir o trabajar mirando ' + dirN(b.jm) + ', tu dirección más pesada.', 'sleeping or working facing ' + dirN(b.jm) + ', your heaviest direction.') + '</div></div></div>';
  }

  // — Elementos
  function secElements(x) {
    var h = '<div class="card"><div class="sec-title">' + T('Tus elementos', 'Your elements') + ' ' + IB('fsc-elementos') + '</div>' +
      '<div class="fc-sub">' + T('Todo tiene cinco tipos de energía: Madera, Fuego, Tierra, Metal y Agua. Tu fecha de nacimiento dice cuánto tienes de cada una. Lo que te falta, lo sumas con colores y objetos; lo que te sobra, no lo cargues más.', 'Everything has five kinds of energy: Wood, Fire, Earth, Metal and Water. Your birth date says how much of each you have. What you lack, add with colours and objects; what you have too much of, do not load further.') + '</div>' +
      '<div class="fc-diag">' + elementsSVG(x, TC) + '</div>';
    ELS.forEach(function (el) {
      var p = x.pct[el] || 0, d = ELD[el], fav = x.ys.favorable.indexOf(el) > -1, st = p < 8 ? 'low' : (p > 30 ? 'high' : 'mid'), txt, tag;
      if (st === 'low') { tag = T('Poco', 'Little'); txt = T('Te falta' + (fav ? ' y te conviene' : '') + '. Súmalo con colores ' + d.col.join(', ') + ' y ' + d.mat + '.', 'You lack it' + (fav ? ' and it suits you' : '') + '. Add it with ' + d.colEn.join(', ') + ' colours and ' + d.matEn + '.'); }
      else if (st === 'high') { tag = T('Mucho', 'A lot'); txt = T('Te sobra: no sumes más. Para bajarlo usa ' + elN(GEN[el]) + ' (' + cols(GEN[el], 2) + ') o ' + elN(inv(CTL, el)) + ' (' + cols(inv(CTL, el), 2) + ').', 'You have plenty: add no more. To lower it use ' + elN(GEN[el]) + ' (' + cols(GEN[el], 2) + ') or ' + elN(inv(CTL, el)) + ' (' + cols(inv(CTL, el), 2) + ').'); }
      else { tag = T('Justo', 'Just right'); txt = fav ? T('Equilibrado y de tu lado: úsalo sin miedo.', 'Balanced and on your side: use it freely.') : T('Equilibrado: déjalo como está.', 'Balanced: leave it as is.'); }
      h += '<div class="fc-elrow"><div class="fc-elrow-top"><span class="fc-el" style="color:' + EL_HEX[el] + ';border-color:' + EL_HEX[el] + '88">' + EL_ICON[el] + ' ' + elN(el) + '</span>' +
        '<span class="fc-elbar"><i style="width:' + Math.max(8, Math.min(p * 2.4, 100)) + '%;background:' + EL_HEX[el] + '"></i></span><span class="fc-eltag">' + tag + '</span></div>' +
        '<div class="fc-eltxt">' + txt + '</div>' +
        '<div class="fc-sw">' + d.hex.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '<span>' + T('Si lo usas en tu cuerpo: ', 'For your body: ') + T('cuida ' + d.organ, 'look after ' + d.organEn) + '</span></div></div>';
    });
    return h + '</div>';
  }

  // — Rincones de suerte personales
  function luckRows(x) {
    var s = x.stars;
    function dirs(a) { return a.map(dirN).join(' · '); }
    return [
      ['💘', T('Tu rincón del amor', 'Your love corner'), dirs(s.peach), T('Si buscas pareja, pon flores frescas en pares. Si ya tienes pareja, mejor sin flores ni agua ahí.', 'If you want a partner, put fresh flowers in pairs. If you already have one, better no flowers or water there.')],
      ['🤝', T('Tu rincón de la ayuda', 'Your help corner'), dirs(s.noble), T('Mantenlo limpio y con luz. Trabajar mirando hacia allá ayuda a que aparezca quien te eche la mano.', 'Keep it clean and lit. Working while facing it helps people who lend a hand to show up.')],
      ['📖', T('Tu rincón del estudio', 'Your study corner'), dirN(s.wen), T('El mejor lugar para tu escritorio de estudio o tu sillón de lectura.', 'The best place for your study desk or reading chair.')],
      ['🪙', T('Tu rincón del dinero personal', 'Your personal money corner'), dirN(s.lu), T('Pon tu caja, cartera o escritorio mirando hacia ahí.', 'Put your till, wallet or desk looking toward it.')]
    ];
  }
  function secLuck(x) {
    var h = '<div class="card"><div class="sec-title">' + T('Tus rincones de suerte', 'Your lucky corners') + ' ' + IB('fsc-suerte') + '</div>' +
      '<div class="fc-sub">' + T('Salen de tu día de nacimiento, así que son tuyos aunque cambies de casa.', 'They come from your birth day, so they are yours even if you move house.') + '</div>';
    luckRows(x).forEach(function (r) {
      h += '<div class="fc-row"><div class="fc-row-ic">' + r[0] + '</div><div class="fc-row-b"><div class="fc-row-t">' + r[1] + '</div><div class="fc-row-d">' + r[2] + '</div><div class="fc-row-x">' + r[3] + '</div></div></div>';
    });
    return h + '</div>';
  }

  // — Cuartos
  function roomRows(x) {
    var b = x.b, prim = x.ys.primary, c2 = cols(prim, 2);
    function dd(k) { return '<strong>' + dirN(b[k]) + '</strong>'; }
    return [
      ['🛏️', T('Recámara', 'Bedroom'), T('Duerme con la cabeza hacia ' + dd('ty') + ' si quieres salud, ' + dd('yn') + ' si quieres pareja y armonía o ' + dd('fw') + ' si quieres calma. Evita ' + dd('jm') + '. Pared sólida detrás de la cama, sin espejo frente a ella y colores suaves (' + c2 + ').',
        'Sleep with your head toward ' + dd('ty') + ' for health, ' + dd('yn') + ' for partner and harmony or ' + dd('fw') + ' for calm. Avoid ' + dd('jm') + '. Solid wall behind the bed, no mirror facing it and soft colours (' + c2 + ').')],
      ['🍳', T('Cocina', 'Kitchen'), T('Quien cocina debe mirar hacia ' + dd('sq') + '. Mantén la estufa limpia y usa todos los quemadores por turnos: es símbolo de dinero.', 'Whoever cooks should face ' + dd('sq') + '. Keep the stove clean and use all burners in turn: it symbolises money.')],
      ['🛋️', T('Sala', 'Living room'), T('Tu asiento favorito mirando hacia ' + dd('sq') + ' o ' + dd('yn') + ', con una pared sólida atrás y viendo la puerta. Detalles en ' + c2 + '.', 'Your favourite seat facing ' + dd('sq') + ' or ' + dd('yn') + ', with a solid wall behind and facing the door. Details in ' + c2 + '.')],
      ['💼', T('Escritorio', 'Desk'), T('Siéntate mirando ' + dd('sq') + ' si buscas éxito y dinero, o ' + dd('fw') + ' si necesitas concentrarte. Pared atrás. Pon algo de ' + elN(prim) + ' (' + c2 + ') a un lado.', 'Sit facing ' + dd('sq') + ' for success and money, or ' + dd('fw') + ' to concentrate. Wall behind. Put something of ' + elN(prim) + ' (' + c2 + ') to one side.')],
      ['🚿', T('Baño', 'Bathroom'), T('Tapa abajo y puerta cerrada siempre. Si cae en ' + dd('wg') + ' o ' + dd('hh') + ' es lo mejor posible. Una planta o luz lo mantiene fresco.', 'Lid down and door always closed. If it sits in ' + dd('wg') + ' or ' + dd('hh') + ' that is the best case. A plant or light keeps it fresh.')],
      ['🚪', T('Entrada', 'Entrance'), T('Despejada y con luz, sin zapatos amontonados. Si puedes, que la puerta abra hacia ' + dd('sq') + ' o ' + dd('yn') + '. Un tapete en ' + cols(prim, 1) + ' te da la bienvenida.', 'Clear and lit, no piled shoes. If you can, let the door open toward ' + dd('sq') + ' or ' + dd('yn') + '. A mat in ' + cols(prim, 1) + ' welcomes you.')]
    ];
  }
  function secRooms(x) {
    var h = '<div class="card"><div class="sec-title">' + T('Cuarto por cuarto', 'Room by room') + '</div>' +
      '<div class="fc-sub">' + T('Antes de mover muebles pesados, prueba girar la cama o el escritorio: suele bastar.', 'Before moving heavy furniture, try turning the bed or the desk: it is usually enough.') + '</div>';
    roomRows(x).forEach(function (r) {
      h += '<div class="fc-row"><div class="fc-row-ic">' + r[0] + '</div><div class="fc-row-b"><div class="fc-row-t">' + r[1] + '</div><div class="fc-row-x">' + r[2] + '</div></div></div>';
    });
    return h + '</div>';
  }

  // — El año
  function yearRows(x) {
    var g = x.grid;
    function where(n) { var o = null; GRID_ORDER.forEach(function (d) { if (g[d] === n) o = d; }); return o; }
    function two(a, b) { return [a, b].filter(Boolean).map(dirN).join(' · '); }
    return [
      ['🚧', T('No hagas obras en', 'No building work in'), two(x.taiSui, x.sanSha), T('Evita taladrar, romper pared, cavar o hacer ruido fuerte y seguido hacia esas direcciones durante el año.', 'Avoid drilling, breaking walls, digging or loud, repeated noise toward those directions during the year.'), 'r'],
      ['⚠️', T('Zona delicada (salud y accidentes)', 'Delicate zone (health and accidents)'), two(where(5), where(2)), T('Mantenla tranquila: sin ruido, sin rojo ni velas. Pon algo de metal (una campana, una esfera).', 'Keep it calm: no noise, no red or candles. Put something metal there (a bell, a sphere).'), 'y'],
      ['💬', T('Zona de discusiones y robos', 'Zone of arguments and theft'), two(where(3), where(7)), T('En la de discusiones, una luz roja suave; en la de robos, buenas cerraduras.', 'In the arguments one, a soft red light; in the theft one, good locks.'), 'y'],
      ['🍀', T('Zonas de suerte (dinero y alegría)', 'Lucky zones (money and joy)'), two(where(8), where(9)), T('Úsalas a diario: pasa tiempo ahí, con luz y movimiento.', 'Use them daily: spend time there, with light and movement.'), 'g']
    ];
  }
  function secYear(x) {
    var now = fsYearNow();
    var h = '<div class="card"><div class="sec-title">' + T('Lo que cambia este año', 'What changes this year') + ' ' + IB('fsc-ano') + '</div>' +
      '<div class="fc-ynav"><button class="fc-arrow" onclick="baziFSYear(-1)">‹</button><div class="fc-ynum">' + x.year + (x.year === now ? ' · ' + T('en curso', 'current') : '') + '</div><button class="fc-arrow" onclick="baziFSYear(1)">›</button></div>' +
      '<div class="fc-sub">' + T('Cada año la energía se mueve a otros rincones. El año empieza el 4 de febrero, no el 1 de enero. Los colores del mapa ya cuentan esto.', 'Each year the energy moves to other corners. The year starts on 4 February, not 1 January. The map colours already include this.') + '</div>';
    yearRows(x).forEach(function (r) {
      h += '<div class="fc-row fc-tone-' + r[4] + '"><div class="fc-row-ic">' + r[0] + '</div><div class="fc-row-b"><div class="fc-row-t">' + r[1] + '</div><div class="fc-row-d">' + r[2] + '</div><div class="fc-row-x">' + r[3] + '</div></div></div>';
    });
    return h + '</div>';
  }
  window.baziFSYear = function (d) {
    var n = (_year || fsYearNow()) + d;
    if (n < 1950 || n > 2100) return;
    _year = n; render();
  };

  // — Cómo se calculó (explicado, plegable)
  function secCalc() {
    return '<details class="card fc-calc"><summary>' + T('¿De dónde salen los colores?', 'Where do the colours come from?') + '</summary>' +
      '<div class="fc-calc-t">' + T(
        'Para cada rincón juntamos <strong>cuatro cosas</strong>:<br>① <strong>Tus elementos</strong>, que salen de tu fecha y hora de nacimiento: el rincón gana si su elemento te favorece y pierde si te cansa.<br>② <strong>Tu número personal</strong>: qué direcciones te sientan bien o mal.<br>③ <strong>La energía del año</strong>: cada año otros rincones reciben suerte o riesgo.<br>④ <strong>Tus rincones de suerte</strong>: amor, ayuda, estudio y dinero, de tu día de nacimiento.<br><br>Cada rincón arranca neutro, suma o resta por esas cosas y al final se pinta de 🟢, 🟡 o 🔴. Cada área de tu vida mezcla sus rincones con lo que dice tu carta. Es una brújula para decidir por dónde empezar, no una predicción.',
        'For each corner we combine <strong>four things</strong>:<br>① <strong>Your elements</strong>, from your birth date and time: the corner gains if its element favours you and loses if it tires you.<br>② <strong>Your personal number</strong>: which directions suit you or not.<br>③ <strong>The year\'s energy</strong>: each year other corners get luck or risk.<br>④ <strong>Your lucky corners</strong>: love, help, study and money, from your birth day.<br><br>Each corner starts neutral, adds or subtracts for those things and ends up 🟢, 🟡 or 🔴. Each life area blends its corners with what your chart says. It is a compass for deciding where to start, not a prediction.') + '</div></details>';
  }

  // — Glosario corto
  var GLOS = [
    [['Energía (qi)', 'Energy (qi)'], ['La "vibra" de un lugar. Si está limpio, ordenado y con luz, se siente ligera; si está lleno de cosas, se siente pesada.', 'The "vibe" of a place. When clean, tidy and lit it feels light; when full of clutter it feels heavy.']],
    [['Los cinco elementos', 'The five elements'], ['Madera, Fuego, Tierra, Metal y Agua: cinco tipos de energía, cada una con sus colores y materiales. Tú y tu casa tienen una mezcla.', 'Wood, Fire, Earth, Metal and Water: five kinds of energy, each with its colours and materials. You and your home hold a mix.']],
    [['Tu elemento amigo', 'Your friend element'], ['El elemento que más te hace falta y te sienta bien, según tu fecha de nacimiento. En BaZi se llama "Dios Útil".', 'The element you most need and that suits you, from your birth date. In BaZi it is called the "Useful God".']],
    [['Mapa de nueve rincones (Bagua)', 'Nine-corner map (Bagua)'], ['Dividir un espacio en nueve partes, cada una ligada a un área de tu vida: dinero, amor, trabajo, etc.', 'Splitting a space into nine parts, each tied to an area of your life: money, love, work, etc.']],
    [['Tu número personal (Kua)', 'Your personal number (Kua)'], ['Un número que sale de tu año de nacimiento y sexo. Dice qué cuatro direcciones te sientan bien y cuáles evitar.', 'A number from your birth year and sex. It says which four directions suit you and which to avoid.']],
    [['Rincones de suerte', 'Lucky corners'], ['Cuatro direcciones que salen de tu día de nacimiento: amor, ayuda, estudio y dinero.', 'Four directions from your birth day: love, help, study and money.']],
    [['Energía del año', 'Energy of the year'], ['Cada año la suerte y el riesgo se mueven a otros rincones. Se renueva el 4 de febrero.', 'Each year luck and risk move to other corners. It renews on 4 February.']],
    [['Zona de cuidado', 'Caution zone'], ['Direcciones del año (Tai Sui y San Sha) donde conviene no hacer obras ni ruido fuerte.', 'Directions of the year (Tai Sui and San Sha) where it is best to avoid building work and loud noise.']]
  ];
  function secGlossary() {
    return '<div class="card"><div class="sec-title">' + T('Palabras que vas a ver', 'Words you will see') + '</div>' +
      GLOS.map(function (g) { return '<details class="fc-gl"><summary>' + L(g[0]) + '</summary><div>' + L(g[1]) + '</div></details>'; }).join('') +
      '<div class="fc-method-t" style="margin-top:12px">' + T('Esta carta junta varias escuelas de feng shui y tu BaZi. Un maestro la afinaría viendo el terreno y cuándo se construyó la casa, cosa que una app no ve. Úsala para empezar, no como sentencia.', 'This chart blends several feng shui schools and your BaZi. A master would refine it by seeing the terrain and when the home was built, which an app cannot see. Use it to get started, not as a verdict.') + '</div></div>';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PDF — la misma carta, para guardar o compartir
  // ═══════════════════════════════════════════════════════════════════
  //  Usa el motor de documentos de index.html (_PdfDoc: páginas en canvas
  //  dentro de un PDF). Los diagramas SVG se convierten a imagen y se
  //  dibujan en la página; la lógica y los textos son los de la pantalla.

  var PDF_TC = '#2a2a33';
  function plain(h) { return (typeof _pdfStripHtml === 'function') ? _pdfStripHtml(String(h)) : String(h).replace(/<[^>]*>/g, ''); }
  function svgToImg(svg, w, h) {
    return new Promise(function (res) {
      var s = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" ');
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { res(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  function drawImg(doc, img, h, maxW) {
    if (!img) return;
    var w = Math.min(maxW || PDF_CW, PDF_CW);
    doc.custom(h, function (g, x0, y0, pw) { g.drawImage(img, x0 + (pw - w) / 2, y0, w, h); });
  }

  function pdfCover(x) {
    var cv = _pdfPageCanvas(), g = cv.getContext('2d'), w = PDFW, pr = x.ys.primary, wr = x.ys.worst;
    var n = { g: 0, y: 0, r: 0 };
    x.areas.forEach(function (r) { n[tl(r.score).k]++; });
    var sorted = x.areas.slice().sort(function (p, q) { return q.score - p.score; });
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, PDFH);
    g.strokeStyle = P_RULE; g.lineWidth = 2.5; g.strokeRect(46, 46, w - 92, PDFH - 92);
    g.strokeStyle = _pdfHexA(P_RULE, .4); g.lineWidth = 1.2; g.strokeRect(58, 58, w - 116, PDFH - 116);
    g.textAlign = 'center';
    g.fillStyle = P_GOLD2; g.font = '600 30px Cinzel,Georgia,serif'; g.fillText('风水 · FENG SHUI', w / 2, 180);
    g.fillStyle = P_FAINT; g.font = '600 24px Cinzel,Georgia,serif'; g.fillText(T('TU CARTA FENG SHUI', 'YOUR FENG SHUI CHART'), w / 2, 224);
    g.fillStyle = P_INK; g.font = '700 76px Cinzel,Georgia,serif'; g.fillText(x.c.name || '', w / 2, 322);
    g.fillStyle = P_SUB; g.font = '28px Georgia,serif';
    g.fillText(typeof _pdfDateLabel === 'function' ? _pdfDateLabel(x.c) : '', w / 2, 372);
    g.fillStyle = P_RULE; g.fillRect(w / 2 - 90, 402, 180, 2);

    // Tres círculos de semáforo
    var items = [['g', n.g, '#5bcc8a', T('te apoya', 'supports you')], ['y', n.y, '#d4b24a', T('se puede mejorar', 'can improve')], ['r', n.r, '#f05f6d', T('atiende primero', 'needs attention')]];
    items.forEach(function (it, i) {
      var cx = w / 2 + (i - 1) * 270, cy = 560;
      g.fillStyle = it[2]; g.beginPath(); g.arc(cx, cy, 82, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.font = '700 84px Cinzel,Georgia,serif'; g.fillText(String(it[1]), cx, cy + 28);
      g.fillStyle = P_SUB; g.font = '600 22px Georgia,serif'; g.fillText(it[3], cx, cy + 128);
    });
    g.fillStyle = P_FAINT; g.font = '22px Georgia,serif';
    g.fillText(T('áreas de tu vida, según el color', 'areas of your life, by colour'), w / 2, 745);

    var worst = sorted[sorted.length - 1], best = sorted[0];
    g.fillStyle = P_INK; g.font = '600 31px Georgia,serif';
    var head = tl(worst.score).k === 'g' ? T('Tu espacio ya te apoya en casi todo.', 'Your space already supports you in almost everything.')
      : T('Te apoya más en ' + best.a.es.toLowerCase() + '. Empieza por ' + worst.a.es.toLowerCase() + '.', 'It supports you most in ' + best.a.en.toLowerCase() + '. Start with ' + worst.a.en.toLowerCase() + '.');
    _pdfWrap(g, head, 800).slice(0, 3).forEach(function (l, i) { g.fillText(l, w / 2, 830 + i * 44); });

    // Elemento amigo y el que cansa
    [[pr, T('TU ELEMENTO AMIGO', 'YOUR FRIEND ELEMENT'), '#2f9e63', -230], [wr, T('EL QUE MÁS TE CANSA', 'THE ONE THAT TIRES YOU'), '#c43a48', 230]].forEach(function (b) {
      g.fillStyle = b[2]; g.font = '600 20px Cinzel,Georgia,serif'; g.fillText(b[1], w / 2 + b[3], 1040);
      g.fillStyle = EL_INK[b[0]]; g.font = '700 64px Cinzel,Georgia,serif'; g.fillText(elN(b[0]), w / 2 + b[3], 1112);
      g.fillStyle = P_SUB; g.font = '22px Georgia,serif'; g.fillText(cols(b[0], 3), w / 2 + b[3], 1154);
    });

    g.fillStyle = P_FAINT; g.font = 'italic 22px Georgia,serif';
    _pdfWrap(g, T('Una guía para acomodar tu casa, oficina o cuarto según lo que quieres mejorar. Empieza por lo más fácil: limpiar y despejar.',
      'A guide to arranging your home, office or room around what you want to improve. Start with the easiest: cleaning and clearing.'), 800)
      .slice(0, 3).forEach(function (l, i) { g.fillText(l, w / 2, 1360 + i * 34); });
    var now = new Date();
    g.fillStyle = P_FAINT; g.font = '20px Georgia,serif';
    g.fillText(T('Documento generado el ', 'Document generated on ') + now.toLocaleDateString(EN() ? 'en-US' : 'es-MX', { day: 'numeric', month: 'long', year: 'numeric' }), w / 2, PDFH - 110);
    _pdfWatermark(g, .065);
    g.textAlign = 'left';
    return cv;
  }

  // Mapa 3×3 en la página (sin números: color y palabra)
  function pdfDrawMap(g, px, py, pw, x) {
    var gap = 14, cw = (pw - 2 * gap) / 3, ch = 170;
    GRID_ORDER.forEach(function (d, i) {
      var col = i % 3, row = Math.floor(i / 3), cx0 = px + col * (cw + gap), cy0 = py + row * (ch + gap);
      var s = x.sec[d], t = tl(s.score), meta = SECT[d];
      g.fillStyle = _pdfHexA(t.ink, .12); _rr(g, cx0, cy0, cw, ch, 16); g.fill();
      g.strokeStyle = t.ink; g.lineWidth = 2.2; _rr(g, cx0, cy0, cw, ch, 16); g.stroke();
      g.fillStyle = t.ink; g.fillRect(cx0 + 16, cy0, cw - 32, 7);
      g.textAlign = 'center';
      g.fillStyle = P_FAINT; g.font = '600 18px Cinzel,Georgia,serif'; g.fillText(dirN(d).toUpperCase(), cx0 + cw / 2, cy0 + 38);
      g.fillStyle = P_INK; g.font = '700 24px Georgia,serif';
      _pdfWrap(g, T(meta.es, meta.en), cw - 16).slice(0, 2).forEach(function (l, k) { g.fillText(l, cx0 + cw / 2, cy0 + 82 + k * 30); });
      g.fillStyle = t.ink; g.font = '600 20px Georgia,serif'; g.fillText(T(t.es, t.en), cx0 + cw / 2, cy0 + 148);
    });
    g.textAlign = 'left';
  }

  function pdfH(doc, text, color) { doc.h2(text, color); }
  function pdfList(doc, arr, color) { arr.forEach(function (t) { doc.bullet(t, color); }); }

  async function pdfChapters(doc, x) {
    var prim = x.ys.primary, sp = SPACES.casa;
    var imgs = {
      compass: await svgToImg(compassSVG(x, PDF_TC), 640, 640),
      elements: await svgToImg(elementsSVG(x, PDF_TC), 660, 676)
    };
    var sorted = x.areas.slice().sort(function (p, q) { return p.score - q.score; });

    // 1 · Cómo usarla + mapa
    doc.startChapter(T('Cómo usar esta carta', 'How to use this chart'), '风水');
    doc.para(T('1. Párate en el centro de tu casa, oficina o cuarto.\n2. Abre la brújula de tu celular y busca el norte.\n3. Ubica el rincón que te toca y acomódalo con los pasos de cada área.\n\nNo necesitas comprar nada para empezar: casi todo es limpiar, despejar y mover.',
      '1. Stand in the centre of your home, office or room.\n2. Open your phone compass and find north.\n3. Find the corner that applies and arrange it with the steps for each area.\n\nYou do not need to buy anything to start: it is mostly cleaning, clearing and moving.'), { color: P_INK });
    doc.h2(T('El mapa de tu espacio', 'The map of your space'));
    doc.para(T('Así se divide cualquier espacio en nueve rincones, con el norte arriba. 🟢 verde: te apoya · amarillo: se puede mejorar · rojo: atiende primero.', 'This is how any space splits into nine corners, north at the top. Green: supports you · yellow: can improve · red: needs attention.').replace('🟢 ', ''), { color: P_SUB });
    doc.custom(3 * 170 + 2 * 14 + 8, function (g, x0, y0, w) { pdfDrawMap(g, x0, y0, w, x); });
    doc.gap(10);
    GRID_ORDER.slice().sort(function (a, b) { return x.sec[a].score - x.sec[b].score; }).forEach(function (d) {
      var s = x.sec[d], meta = SECT[d], t = tl(s.score);
      if (t.k === 'g') return;
      doc.ensure(150);
      doc.h2(T(meta.es, meta.en) + ' · ' + dirN(d) + ' · ' + T(t.es, t.en), t.ink);
      s.parts.forEach(function (p) { doc.bullet((p.d > 0 ? '✔ ' : (p.d < 0 ? '✖ ' : '• ')) + T(p.es, p.en), p.d > 0 ? '#2f9e63' : (p.d < 0 ? '#c43a48' : P_FAINT)); });
    });

    // 2 · Brújula personal
    doc.startChapter(T('Tu brújula personal', 'Your personal compass'), '八宅');
    doc.para(T('Tu número personal es el ' + x.kua.k + '. Con él, cuatro direcciones te sientan bien (verde) y cuatro conviene evitarlas para dormir o trabajar (rojo).', 'Your personal number is ' + x.kua.k + '. With it, four directions suit you (green) and four are best avoided for sleeping or working (red).'), { color: P_INK });
    drawImg(doc, imgs.compass, 640, 640);
    doc.gap(8);
    var b = x.b;
    doc.bullet(T('Para dormir: cabeza hacia ' + dirN(b.ty) + ' (salud) o ' + dirN(b.yn) + ' (pareja).', 'To sleep: head toward ' + dirN(b.ty) + ' (health) or ' + dirN(b.yn) + ' (partner).'), '#2f9e63');
    doc.bullet(T('Para trabajar: siéntate mirando ' + dirN(b.sq) + ' (éxito) o ' + dirN(b.fw) + ' (concentración).', 'To work: sit facing ' + dirN(b.sq) + ' (success) or ' + dirN(b.fw) + ' (focus).'), '#2f9e63');
    doc.bullet(T('Evita dormir o trabajar mirando ' + dirN(b.jm) + ', tu dirección más pesada.', 'Avoid sleeping or working facing ' + dirN(b.jm) + ', your heaviest direction.'), '#c43a48');

    // 3 · Elementos
    doc.startChapter(T('Tus elementos', 'Your elements'), '五行');
    doc.para(T('Todo tiene cinco tipos de energía. Lo que te falta lo sumas con colores y objetos; lo que te sobra, no lo cargues más.', 'Everything has five kinds of energy. What you lack, add with colours and objects; what you have too much of, do not load further.'), { color: P_INK });
    drawImg(doc, imgs.elements, 654, 654);
    doc.gap(8);
    ELS.forEach(function (el) {
      var p = x.pct[el] || 0, d = ELD[el], fav = x.ys.favorable.indexOf(el) > -1, st = p < 8 ? 'low' : (p > 30 ? 'high' : 'mid'), txt;
      if (st === 'low') txt = T('Poco. Te falta' + (fav ? ' y te conviene' : '') + '. Súmalo con ' + d.col.join(', ') + ' y ' + d.mat + '.', 'Little. You lack it' + (fav ? ' and it suits you' : '') + '. Add it with ' + d.colEn.join(', ') + ' and ' + d.matEn + '.');
      else if (st === 'high') txt = T('Mucho. No sumes más; para bajarlo usa ' + elN(GEN[el]) + ' (' + cols(GEN[el], 2) + ') o ' + elN(inv(CTL, el)) + ' (' + cols(inv(CTL, el), 2) + ').', 'A lot. Add no more; to lower it use ' + elN(GEN[el]) + ' (' + cols(GEN[el], 2) + ') or ' + elN(inv(CTL, el)) + ' (' + cols(inv(CTL, el), 2) + ').');
      else txt = T('Justo. ', 'Just right. ') + (fav ? T('Está de tu lado: úsalo sin miedo.', 'On your side: use it freely.') : T('Déjalo como está.', 'Leave it as is.'));
      doc.ensure(130);
      doc.para(elN(el), { size: 26, lh: 34, color: EL_INK[el], font: '700 26px Cinzel,Georgia,serif', after: 2 });
      doc.para(txt, { size: 22, lh: 32, color: P_SUB, after: 12 });
    });

    // 4 · Plan por objetivo (los más urgentes primero)
    doc.startChapter(T('Tu plan por objetivo', 'Your plan by goal'), '行动');
    doc.para(T('Primero los que más necesitan ayuda. Cada plan va de lo gratis y rápido a lo opcional.', 'Those needing most help come first. Each plan goes from free and quick to optional.'), { color: P_INK });
    sorted.forEach(function (r) {
      var a = r.a, dir = r.main, t = tl(r.score);
      doc.ensure(420);
      doc.h2(T(a.es, a.en) + ' · ' + T(t.es, t.en), t.ink);
      doc.para(L(a.what) + ' ' + T('Tu rincón: ', 'Your corner: ') + dirN(dir) + '.', { size: 22, lh: 32, color: P_SUB });
      doc.para(T('HOY · 10 MINUTOS', 'TODAY · 10 MINUTES'), { size: 20, lh: 28, color: '#2f9e63', font: '700 20px Cinzel,Georgia,serif', after: 4 });
      a.hoy.forEach(function (q) { doc.bullet('☐ ' + fill(L(q), x, dir), '#2f9e63'); });
      doc.para(T('ESTA SEMANA', 'THIS WEEK'), { size: 20, lh: 28, color: P_GOLD, font: '700 20px Cinzel,Georgia,serif', after: 4 });
      a.sem.forEach(function (q) { doc.bullet('☐ ' + fill(L(q), x, dir), P_GOLD); });
      doc.para(T('ESTE MES · OPCIONAL', 'THIS MONTH · OPTIONAL'), { size: 20, lh: 28, color: P_GOLD, font: '700 20px Cinzel,Georgia,serif', after: 4 });
      doc.bullet(fill(L(a.mes), x, dir), P_GOLD);
      doc.para(T('EVITA', 'AVOID'), { size: 20, lh: 28, color: '#c43a48', font: '700 20px Cinzel,Georgia,serif', after: 4 });
      a.evita.forEach(function (q) { doc.bullet(fill(L(q), x, dir), '#c43a48'); });
      var n = x.sec[dir].star;
      if (STAR_CURE[n]) doc.para('⚠ ' + T('Este año ese rincón recibe energía delicada (' + STAR_NAME[n][0] + '). Calma con ' + cols(STAR_CURE[n], 2) + ' y evita obras o ruido ahí.', 'This year that corner gets delicate energy (' + STAR_NAME[n][1] + '). Calm it with ' + cols(STAR_CURE[n], 2) + ' and avoid building work or noise there.'), { color: '#c0652a', size: 21, lh: 31 });
      doc.gap(10);
    });

    // 5 · Rincones de suerte y cuartos
    doc.startChapter(T('Suerte y cuartos', 'Luck and rooms'), '星宅');
    doc.h2(T('Tus rincones de suerte', 'Your lucky corners'));
    doc.para(T('Salen de tu día de nacimiento: son tuyos aunque cambies de casa.', 'They come from your birth day: they are yours even if you move house.'), { color: P_INK });
    luckRows(x).forEach(function (r) {
      doc.ensure(130);
      doc.para(r[1] + ' · ' + r[2], { size: 25, lh: 34, color: P_GOLD, font: '700 25px Cinzel,Georgia,serif', after: 2 });
      doc.para(r[3], { size: 22, lh: 32, color: P_SUB, after: 12 });
    });
    doc.h2(T('Cuarto por cuarto', 'Room by room'));
    roomRows(x).forEach(function (r) {
      doc.ensure(130);
      doc.para(r[1], { size: 25, lh: 34, color: P_GOLD, font: '700 25px Cinzel,Georgia,serif', after: 2 });
      doc.para(plain(r[2]), { size: 22, lh: 32, color: P_SUB, after: 12 });
    });

    // 6 · Año
    doc.startChapter(T('Lo que cambia en ', 'What changes in ') + x.year, '流年');
    doc.para(T('Cada año la energía se mueve a otros rincones. El año empieza el 4 de febrero.', 'Each year the energy moves to other corners. The year starts on 4 February.'), { color: P_INK });
    yearRows(x).forEach(function (r) {
      doc.ensure(130);
      var col = r[4] === 'g' ? '#2f9e63' : (r[4] === 'r' ? '#c43a48' : '#c0652a');
      doc.para(r[1] + ' · ' + plain(r[2]), { size: 24, lh: 34, color: col, font: '700 24px Cinzel,Georgia,serif', after: 2 });
      doc.para(r[3], { size: 22, lh: 32, color: P_SUB, after: 12 });
    });

    // 7 · Palabras
    doc.startChapter(T('Palabras que vas a ver', 'Words you will see'), '词汇');
    GLOS.forEach(function (gl) {
      doc.ensure(100);
      doc.para(L(gl[0]), { size: 25, lh: 34, color: P_GOLD, font: '700 25px Cinzel,Georgia,serif', after: 2 });
      doc.para(L(gl[1]), { size: 22, lh: 32, color: P_SUB, after: 12 });
    });
    doc.gap(10);
    doc.para(T('Esta carta junta varias escuelas de feng shui y tu BaZi. Un maestro la afinaría viendo el terreno y cuándo se construyó la casa, cosa que una app no ve. Úsala para empezar, no como sentencia.', 'This chart blends several feng shui schools and your BaZi. A master would refine it by seeing the terrain and when the home was built, which an app cannot see. Use it to get started, not as a verdict.'), { size: 21, lh: 31, color: P_FAINT, font: 'italic 21px Georgia,serif' });
  }

  async function buildPdfPages() {
    var x = context(); if (!x) return null;
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) { } }
    if (typeof _pdfPreloadImages === 'function') await _pdfPreloadImages();
    var doc = new _PdfDoc(x.c.name);
    await pdfChapters(doc, x);
    _pdfFinalize(doc);
    return [pdfCover(x)].concat(doc.pages);
  }

  window.baziFSPdf = async function (action) {
    var en = EN();
    if (!chart()) return;
    var btns = [].slice.call(document.querySelectorAll('.fc-pdf-btn'));
    btns.forEach(function (b) { b.classList.add('busy'); b.disabled = true; });
    var toast = function (m) { if (typeof showToast === 'function') showToast(m); };
    toast(en ? 'Building your Feng Shui PDF…' : 'Generando tu PDF de Feng Shui…');
    try {
      var canvases = await buildPdfPages();
      if (!canvases) return;
      var pages = canvases.map(function (cv) { return { bytes: _pdfDataURLToBytes(cv.toDataURL('image/jpeg', .93)), w: cv.width, h: cv.height }; });
      var blob = _buildPdfBlob(pages);
      var safe = (chart().name || 'BaZi').replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-') || 'BaZi';
      var filename = 'Carta-Feng-Shui-' + safe + '.pdf';
      var isNative = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
      var plugins = window.Capacitor && window.Capacitor.Plugins;
      var title = en ? 'My Feng Shui Chart' : 'Mi Carta Feng Shui';
      if (isNative && plugins && plugins.Filesystem) {
        var b64 = await _blobToBase64(blob);
        if (action === 'share' && plugins.Share) {
          var saved = await plugins.Filesystem.writeFile({ path: filename, data: b64, directory: 'CACHE' });
          await plugins.Share.share({ title: title, text: title, files: [saved.uri], dialogTitle: title });
        } else {
          await plugins.Filesystem.writeFile({ path: filename, data: b64, directory: 'DOCUMENTS', recursive: true });
          toast(en ? 'PDF saved in Documents.' : 'PDF guardado en Documentos.');
        }
      } else {
        var file = new File([blob], filename, { type: 'application/pdf' });
        if (action === 'share' && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: title, text: title, files: [file] });
        } else {
          _downloadPdfInBrowser(blob, filename);
          toast(en ? 'PDF downloaded.' : 'PDF descargado.');
        }
      }
    } catch (e) {
      if (!(e && e.name === 'AbortError')) { console.error('PDF Feng Shui', e); toast(en ? 'Could not build the PDF.' : 'No se pudo generar el PDF.'); }
    } finally {
      btns.forEach(function (b) { b.classList.remove('busy'); b.disabled = false; });
    }
  };

  function secPdf() {
    return '<div class="card fc-pdf"><div class="sec-title">' + T('Llévatela en PDF', 'Take it as a PDF') + '</div>' +
      '<div class="fc-sub">' + T('Tu carta con mapa, brújula, plan por objetivo y glosario, en un documento para imprimir, guardar o compartir.', 'Your chart with map, compass, plan by goal and glossary, as a document to print, keep or share.') + '</div>' +
      '<div class="fc-pdf-row"><button class="fc-btn fc-pdf-btn" onclick="baziFSPdf(\'download\')">📄 ' + T('Descargar PDF', 'Download PDF') + '</button>' +
      '<button class="fc-btn fc-pdf-btn ghost" onclick="baziFSPdf(\'share\')">↗ ' + T('Compartir', 'Share') + '</button></div></div>';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  TARJETAS "?" — pocas y cortas
  // ═══════════════════════════════════════════════════════════════════

  var CARDS = [
    ['fsc-carta', '¿Qué es esta carta?',
      'Es una guía para <strong>acomodar tu casa, oficina o cuarto</strong> según lo que quieres mejorar: amor, dinero, salud, trabajo y más.<br><br>Se basa en el feng shui (el arte chino de acomodar los espacios) y en <strong>tus elementos</strong>, que salen de tu fecha de nacimiento. Así las recomendaciones son para ti, no genéricas.<br><br>Empieza por el plan: casi todo es limpiar, despejar y mover cosas.',
      'What is this chart?',
      'It is a guide to <strong>arranging your home, office or room</strong> around what you want to improve: love, money, health, work and more.<br><br>It is based on feng shui (the Chinese art of arranging spaces) and on <strong>your elements</strong>, which come from your birth date. So the advice is for you, not generic.<br><br>Start with the plan: it is mostly cleaning, clearing and moving things.'],
    ['fsc-semaforo', 'Qué significan los colores',
      '🟢 <strong>Te apoya</strong>: ese rincón o área ya trabaja a tu favor. Solo mantenlo limpio.<br>🟡 <strong>Se puede mejorar</strong>: está parejo; un cambio pequeño ayuda.<br>🔴 <strong>Atiende primero</strong>: es donde un arreglo sencillo más se nota.<br><br>No es una calificación ni una predicción: es una forma de decidir por dónde empezar.',
      'What the colours mean',
      '🟢 <strong>Supports you</strong>: that corner or area already works in your favour. Just keep it clean.<br>🟡 <strong>Can improve</strong>: it is even; a small change helps.<br>🔴 <strong>Needs attention</strong>: this is where a simple fix shows most.<br><br>It is not a grade or a prediction: it is a way to decide where to start.'],
    ['fsc-amigo', 'Tu elemento amigo',
      'De los cinco elementos (Madera, Fuego, Tierra, Metal y Agua), es el que <strong>más te hace falta y mejor te sienta</strong>, según tu fecha de nacimiento. En BaZi se llama "Dios Útil".<br><br>Úsalo como tu "color de la suerte": en la ropa de cama, un cuadro, una planta, un objeto. Con poquito basta.',
      'Your friend element',
      'Of the five elements (Wood, Fire, Earth, Metal and Water), it is the one you <strong>most need and that suits you best</strong>, from your birth date. In BaZi it is called the "Useful God".<br><br>Use it as your "lucky colour": in bedding, a picture, a plant, an object. A little is enough.'],
    ['fsc-bagua', 'El mapa de nueve rincones',
      'Cualquier espacio se puede dividir en <strong>nueve rincones</strong> (ocho direcciones y el centro). Cada rincón se relaciona con un área de tu vida: dinero al sureste, amor al suroeste, trabajo al norte, y así.<br><br>Lo usas parándote en el centro, mirando la brújula del celular y ubicando cada rincón.',
      'The nine-corner map',
      'Any space can be split into <strong>nine corners</strong> (eight directions and the centre). Each corner relates to an area of your life: money in the southeast, love in the southwest, work in the north, and so on.<br><br>You use it by standing in the centre, checking your phone compass and locating each corner.'],
    ['fsc-numero', 'Tu número personal',
      'Sale de tu año de nacimiento y sexo (en feng shui se llama Kua). Con él se sabe <strong>hacia dónde mirar</strong>: cuatro direcciones te sientan bien y cuatro conviene evitarlas al dormir o trabajar.<br><br>Es lo más fácil de aplicar: gira la cama o el escritorio.',
      'Your personal number',
      'It comes from your birth year and sex (in feng shui it is called Kua). It tells you <strong>which way to face</strong>: four directions suit you and four are best avoided when sleeping or working.<br><br>It is the easiest to apply: turn the bed or the desk.'],
    ['fsc-elementos', 'Los cinco elementos en tu casa',
      'Madera (plantas, verde), Fuego (luz, rojo), Tierra (cerámica, amarillo), Metal (objetos metálicos, blanco y dorado) y Agua (espejos, azul y negro).<br><br>Cada uno <strong>alimenta al siguiente</strong> en círculo. Si te falta uno, lo sumas con sus colores; si te sobra, no lo cargues más.',
      'The five elements at home',
      'Wood (plants, green), Fire (light, red), Earth (ceramic, yellow), Metal (metal objects, white and gold) and Water (mirrors, blue and black).<br><br>Each one <strong>feeds the next</strong> in a circle. If you lack one, add its colours; if you have too much, do not load it further.'],
    ['fsc-suerte', 'Tus rincones de suerte',
      'Cuatro direcciones que salen de tu <strong>día de nacimiento</strong>: una para el amor, una para recibir ayuda, una para estudiar y una para el dinero. Son tuyas siempre, aunque cambies de casa.',
      'Your lucky corners',
      'Four directions from your <strong>birth day</strong>: one for love, one for receiving help, one for studying and one for money. They are always yours, even if you move house.'],
    ['fsc-ano', 'Lo que cambia cada año',
      'Cada año la suerte y el riesgo <strong>se mueven a otros rincones</strong>. Hay zonas de suerte, zonas delicadas y zonas donde conviene no hacer obras ni ruido fuerte.<br><br>El año de feng shui empieza el <strong>4 de febrero</strong>, no el 1 de enero. Conviene revisar tu casa en esa fecha.',
      'What changes each year',
      'Each year luck and risk <strong>move to other corners</strong>. There are lucky zones, delicate zones and zones where it is best to avoid building work and loud noise.<br><br>The feng shui year starts on <strong>4 February</strong>, not 1 January. It is worth reviewing your home on that date.']
  ];

  function registerCards() {
    if (typeof window.baziRegisterCard !== 'function') return false;
    CARDS.forEach(function (c) { window.baziRegisterCard(c[0], c[1], c[2], c[3], c[4]); });
    return true;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  ESTILO
  // ═══════════════════════════════════════════════════════════════════

  var CSS = [
    '#scr-fscarta{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '#scr-fscarta>div>*:last-child{margin-bottom:14px;}',
    '.fc-empty{text-align:center;color:var(--dim);font-size:15px;line-height:1.6;padding:10px 4px;}',
    '.fc-sub{font-size:14.5px;line-height:1.62;color:var(--dim);margin:-2px 0 12px;}',
    '.fc-svg{width:100%;height:auto;display:block;}',
    '.fc-diag{max-width:330px;margin:0 auto 6px;}',
    '.fc-pill{display:inline-block;font-size:13.5px;font-weight:700;border:1px solid;border-radius:20px;padding:3px 12px;margin:8px 0 2px;}',

    '.fc-hero{text-align:center;}',
    '.fc-kick{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--dim);}',
    '.fc-name{font:700 22px/1.2 Georgia,serif;color:var(--gold-lt);margin-top:6px;}',
    '.fc-head{font-size:17px;line-height:1.55;margin:12px 0 10px;text-align:left;}',
    '.fc-head strong{color:var(--gold);}',
    '.fc-tl-row{display:flex;justify-content:center;gap:10px;}',
    '.fc-tl{font:700 20px Georgia,serif;border-radius:14px;padding:6px 16px;border:1.5px solid;}',
    '.fc-tl.g{border-color:#5bcc8a;background:rgba(91,204,138,.12);}.fc-tl.y{border-color:#d4b24a;background:rgba(212,178,74,.12);}.fc-tl.r{border-color:#f05f6d;background:rgba(240,95,109,.12);}',
    '.fc-tl-leg{font-size:12.5px;color:var(--dim);margin-top:8px;line-height:1.5;}',
    '.fc-btn{margin-top:12px;width:100%;padding:12px;border-radius:12px;border:1px solid var(--gold);background:var(--soft-bg);color:var(--gold);font-size:15px;font-weight:600;cursor:pointer;}',
    '.fc-btn.ghost{background:transparent;}.fc-btn.busy{opacity:.55;pointer-events:none;}',
    '.fc-go{background:var(--gold);color:#fff;border-color:var(--gold);}',
    '.fc-friends{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:14px;text-align:left;}',
    '.fc-friend{border-radius:13px;padding:10px 11px;border:1.5px solid;}',
    '.fc-friend.g{border-color:rgba(91,204,138,.6);background:rgba(91,204,138,.09);}.fc-friend.r{border-color:rgba(240,95,109,.5);background:rgba(240,95,109,.07);}',
    '.fc-friend-t{font-size:12px;color:var(--dim);line-height:1.35;}',
    '.fc-friend-n{font:700 20px Georgia,serif;margin:3px 0;}',
    '.fc-friend-x{font-size:12.8px;line-height:1.45;color:var(--dim);}',

    '.fc-steps{display:flex;align-items:stretch;gap:4px;}',
    '.fc-how{flex:1;text-align:center;border-radius:13px;background:rgba(255,255,255,.05);padding:10px 4px;position:relative;}',
    '.fc-how-n{position:absolute;top:-8px;left:-4px;width:22px;height:22px;border-radius:50%;background:var(--gold);color:#fff;font:700 12px Georgia,serif;display:flex;align-items:center;justify-content:center;}',
    '.fc-how-ic{font-size:30px;}.fc-how-t{font-size:13.5px;font-weight:700;margin-top:3px;line-height:1.25;}.fc-how-x{font-size:12px;color:var(--dim);line-height:1.35;margin-top:2px;}',
    '.fc-how-arrow{align-self:center;color:var(--gold);font-size:22px;}',

    '.fc-chips-g{display:flex;flex-wrap:wrap;gap:7px;}',
    '.fc-gchip{font-size:14px;border:1.5px solid var(--border);border-radius:20px;padding:7px 12px;background:transparent;color:var(--cream);cursor:pointer;}',
    '.fc-gchip.on{border-color:var(--gold);background:var(--soft-bg);color:var(--gold);font-weight:700;}',
    '.fc-plan{margin-top:14px;border:1.5px solid;border-radius:16px;padding:13px;}',
    '.fc-plan-head{display:flex;gap:11px;align-items:center;}',
    '.fc-plan-ic{font-size:32px;}.fc-plan-t{font-size:17px;font-weight:700;}.fc-plan-s{font-size:14px;color:var(--dim);line-height:1.45;margin-top:2px;}',
    '.fc-room-diag{display:flex;gap:12px;align-items:center;margin:10px 0 4px;}',
    '.fc-room-diag .fc-svg{flex:0 0 46%;max-width:46%;}',
    '.fc-room-cap{font-size:13.8px;line-height:1.55;}',
    '.fc-prog{display:flex;align-items:center;gap:10px;margin:12px 0 2px;font-size:13px;color:var(--dim);}',
    '.fc-prog-bar{flex:1;height:8px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden;}',
    '.fc-prog-bar i{display:block;height:100%;background:#5bcc8a;border-radius:5px;transition:width .25s;}',
    '.fc-ck-h{font-size:12.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);margin:14px 0 4px;font-weight:700;}',
    '.fc-no-h{color:#f0907a;}',
    '.fc-ck{display:flex;gap:10px;align-items:flex-start;padding:8px 0;font-size:14.8px;line-height:1.55;cursor:pointer;border-top:1px solid rgba(255,255,255,.06);}',
    '.fc-ck input{margin-top:4px;width:19px;height:19px;flex:0 0 auto;accent-color:#2f9e63;}',
    '.fc-ck.on span{opacity:.5;text-decoration:line-through;}',
    '.fc-note{font-size:14.5px;line-height:1.6;padding:9px 11px;border-radius:11px;background:rgba(255,255,255,.05);margin-top:6px;}',
    '.fc-office{background:rgba(90,170,240,.12);}.fc-warn{background:rgba(224,137,74,.14);color:var(--cream);}',
    '.fc-ul{margin:0;padding-left:20px;}.fc-ul li{font-size:14.5px;line-height:1.58;margin-bottom:5px;}.fc-no li{color:var(--dim);}',

    '.fc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;}',
    '.fc-cell{position:relative;text-align:center;padding:10px 3px 8px;border-radius:14px;background:color-mix(in srgb,var(--fc-c) 11%,transparent);border:1.5px solid color-mix(in srgb,var(--fc-c) 55%,transparent);cursor:pointer;}',
    '.fc-cell:active{transform:scale(.97);}.fc-cell.sel{border-color:var(--fc-c);box-shadow:0 0 0 2px color-mix(in srgb,var(--fc-c) 35%,transparent);}',
    '.fc-cell-ic{font-size:25px;line-height:1.1;}.fc-cell-name{font-size:12.5px;font-weight:700;line-height:1.25;margin-top:3px;min-height:31px;}',
    '.fc-cell-dir{font-size:11px;color:var(--dim);}.fc-cell-st{font-size:13px;margin-top:1px;}',
    '.fc-detail{margin-top:12px;border:1.5px solid;border-radius:14px;padding:12px;}',
    '.fc-detail-t{font-size:16.5px;font-weight:700;}.fc-detail-w{font-size:14.5px;line-height:1.55;margin-top:6px;}',
    '.fc-why-row{display:flex;gap:9px;align-items:flex-start;padding:5px 0;font-size:14.2px;line-height:1.5;}',
    '.fc-why-row b{flex:0 0 22px;text-align:center;}.fc-why-row.up b{color:#5bcc8a;}.fc-why-row.dn b{color:#f0907a;}.fc-why-row.eq b{color:var(--dim);}',

    '.fc-legend{font-size:14.2px;line-height:1.6;margin-top:6px;}.fc-legend div{padding:4px 0;}',

    '.fc-el{display:inline-block;font-size:13px;border:1px solid;border-radius:20px;padding:2px 10px;white-space:nowrap;}',
    '.fc-elrow{padding:10px 0;border-top:1px solid rgba(255,255,255,.07);}',
    '.fc-elrow-top{display:flex;align-items:center;gap:9px;}',
    '.fc-elbar{flex:1;height:7px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden;}.fc-elbar i{display:block;height:100%;border-radius:4px;}',
    '.fc-eltag{font-size:12.5px;font-weight:700;width:46px;text-align:right;}',
    '.fc-eltxt{font-size:14.2px;line-height:1.58;margin-top:6px;}',
    '.fc-sw{display:flex;align-items:center;gap:5px;margin-top:6px;font-size:12.5px;color:var(--dim);}',
    '.fc-sw i{width:15px;height:15px;border-radius:50%;border:1px solid rgba(255,255,255,.25);flex:0 0 auto;}.fc-sw span{margin-left:5px;}',

    '.fc-row{display:flex;gap:11px;align-items:flex-start;padding:11px 0;border-top:1px solid rgba(255,255,255,.07);}',
    '.fc-row-ic{font-size:23px;flex:0 0 30px;text-align:center;}.fc-row-b{flex:1;min-width:0;}',
    '.fc-row-t{font-size:15px;font-weight:700;}.fc-row-d{font:700 16.5px Georgia,serif;color:var(--gold-lt);margin-top:2px;}',
    '.fc-row-x{font-size:14px;line-height:1.6;color:var(--dim);margin-top:3px;}.fc-row-x strong{color:var(--gold);}',
    '.fc-tone-r{border-left:3px solid #f05f6d;padding-left:8px;}.fc-tone-y{border-left:3px solid #d4b24a;padding-left:8px;}.fc-tone-g{border-left:3px solid #5bcc8a;padding-left:8px;}',
    '.fc-ynav{display:flex;align-items:center;justify-content:center;gap:12px;margin:2px 0 10px;}',
    '.fc-arrow{width:34px;height:34px;border-radius:50%;border:1px solid rgba(158,110,224,.28);background:rgba(158,110,224,.10);color:var(--gold);font-size:20px;line-height:1;cursor:pointer;}',
    '.fc-ynum{font:700 22px Georgia,serif;color:var(--gold-lt);min-width:150px;text-align:center;}',

    '.fc-pdf-row{display:flex;gap:8px;}.fc-pdf-row .fc-btn{margin-top:0;flex:1;}',
    '.fc-calc summary,.fc-gl summary{cursor:pointer;font-size:15px;font-weight:700;list-style:none;}',
    '.fc-calc summary::-webkit-details-marker,.fc-gl summary::-webkit-details-marker{display:none;}',
    '.fc-calc summary::after,.fc-gl summary::after{content:"+";float:right;color:var(--gold);font-size:20px;line-height:1;}',
    '.fc-calc[open] summary::after,.fc-gl[open] summary::after{content:"–";}',
    '.fc-calc-t{font-size:14.2px;line-height:1.7;margin-top:10px;color:var(--dim);}',
    '.fc-gl{padding:9px 0;border-top:1px solid rgba(255,255,255,.07);}.fc-gl:first-of-type{border-top:none;}',
    '.fc-gl div{font-size:14.2px;line-height:1.6;color:var(--dim);margin-top:6px;}',
    '.fc-method-t{font-size:13.2px;line-height:1.6;color:var(--dim);}'
  ].join('');

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenFSCarta = function () {
    _year = null; _goal = null; _sel = null;   // al entrar: año en curso y empieza por lo más urgente
    render();
    navPush('scr-fscarta', EN() ? 'Feng Shui Chart' : 'Carta Feng Shui');
  };

  var CELL = {
    icon: '🗺️', bg: 'rgba(90,170,240,.14)', info: 'fsc-carta',
    es: 'Carta Feng Shui', en: 'Feng Shui Chart',
    sEs: 'Cómo acomodar tu casa u oficina: amor, dinero, salud',
    sEn: 'How to arrange your home or office: love, money, health'
  };

  function boot() {
    if (!$('bazi-fscarta-css')) {
      var s = document.createElement('style'); s.id = 'bazi-fscarta-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-fscarta')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-fscarta';
      d.innerHTML = '<div id="fscartaContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-fsc]')) {
      var d2 = document.createElement('div');
      d2.className = 'nav-cell';
      d2.setAttribute('data-bazi-fsc', '1');
      d2.setAttribute('onclick', 'baziOpenFSCarta()');
      d2.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + CELL.bg + ';">' + CELL.icon + '</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + T(CELL.es, CELL.en) + ' ' + IB(CELL.info) + '</div>' +
        '<div class="nav-cell-sub">' + T(CELL.sEs, CELL.sEn) + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(d2);
    }
    if (!registerCards()) {
      var tries = 0;
      var t = setInterval(function () { if (registerCards() || ++tries > 40) clearInterval(t); }, 100);
    }
    hookLang();
    window.baziFSCartaReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  function hookLang() {
    if (window._baziFscLangHooked || typeof window.setLang !== 'function') return;
    window._baziFscLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var t = document.querySelector('[data-bazi-fsc] .nav-cell-title');
        if (t) t.innerHTML = T(CELL.es, CELL.en) + ' ' + IB(CELL.info);
        var s = document.querySelector('[data-bazi-fsc] .nav-cell-sub');
        if (s) s.textContent = T(CELL.sEs, CELL.sEn);
        var scr = $('scr-fscarta');
        if (scr && scr.classList.contains('active')) render();
      } catch (e) { }
      return r;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
