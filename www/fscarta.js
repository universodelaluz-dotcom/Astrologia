/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Carta Feng Shui 风水命盘
   ───────────────────────────────────────────────────────────────────────
   Las demás pantallas de feng shui responden UNA pregunta cada una: el Kua
   dice hacia dónde mirar, las Estrellas Voladoras dicen qué sector del año
   cuidar, Objetos dice qué comprar. Esta es la carta que las junta, igual
   que "Tu Carta" junta los pilares: UNA lectura de tu espacio, medida con
   TU BaZi.

   Mide cada uno de los nueve sectores del Bagua con cuatro cosas que ya
   calcula la app:
     · tus elementos     (Dios Útil / Dios Dañino   → modulos.js)
     · tu Kua y Ba Zhai  (las 8 casas por dirección → modulos.js)
     · las estrellas del año (Estrellas Voladoras   → modulos2.js)
     · tus estrellas personales (flor de durazno, noble, Wen Chang, Lu):
       salen del tallo y la rama de TU día — aquí se vuelven direcciones.
   y con eso puntúa ocho áreas de vida: amor, dinero, salud, hogar,
   carrera, mente, reputación y creatividad.

   La puntuación NO es una profecía: es un termómetro explicado. Cada punto
   que suma o resta se enseña con su razón, para que se pueda discutir.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang === 'en'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function T(es, en) { return EN() ? en : es; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  // ═══════════════════════════════════════════════════════════════════
  //  TABLAS
  // ═══════════════════════════════════════════════════════════════════

  var ELS = ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'];
  var EL_EN = { Madera: 'Wood', Fuego: 'Fire', Tierra: 'Earth', Metal: 'Metal', Agua: 'Water' };
  var EL_CN = { Madera: '木', Fuego: '火', Tierra: '土', Metal: '金', Agua: '水' };
  var EL_HEX = { Madera: '#4b9d5e', Fuego: '#f05f6d', Tierra: '#d4b24a', Metal: '#b9bec4', Agua: '#5aaaf0' };
  var GEN = { Madera: 'Fuego', Fuego: 'Tierra', Tierra: 'Metal', Metal: 'Agua', Agua: 'Madera' };
  var CTL = { Madera: 'Tierra', Tierra: 'Agua', Agua: 'Fuego', Fuego: 'Metal', Metal: 'Madera' };
  function inv(map, el) { for (var k in map) if (map[k] === el) return k; }
  function elN(el) { return EN() ? EL_EN[el] : el; }

  var STEM_EL = ['Madera', 'Madera', 'Fuego', 'Fuego', 'Tierra', 'Tierra', 'Metal', 'Metal', 'Agua', 'Agua'];
  var BR = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ST = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

  var DIR_ES = { N: 'Norte', NE: 'Noreste', E: 'Este', SE: 'Sureste', S: 'Sur', SO: 'Suroeste', O: 'Oeste', NO: 'Noroeste', centro: 'Centro' };
  var DIR_EN = { N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SO: 'Southwest', O: 'West', NO: 'Northwest', centro: 'Centre' };
  function dirN(d) { return EN() ? DIR_EN[d] : DIR_ES[d]; }
  var BR_DIR = ['N', 'NE', 'NE', 'E', 'SE', 'SE', 'S', 'SO', 'SO', 'O', 'NO', 'NO'];

  // Material de cada elemento para el espacio
  var ELD = {
    Madera: {
      col: ['verde', 'verde jade', 'turquesa'], colEn: ['green', 'jade green', 'turquoise'], hex: ['#4b9d5e', '#2f8f6a', '#3fbfa8'],
      mat: 'plantas vivas, bambú, madera natural, papel', matEn: 'live plants, bamboo, natural wood, paper',
      shape: 'columnas y rayas verticales', shapeEn: 'columns and vertical stripes',
      organ: 'hígado y vesícula', organEn: 'liver and gallbladder'
    },
    Fuego: {
      col: ['rojo', 'naranja', 'púrpura'], colEn: ['red', 'orange', 'purple'], hex: ['#d64545', '#e07a30', '#9c3fbf'],
      mat: 'luz brillante, velas, lámparas, cuero', matEn: 'bright light, candles, lamps, leather',
      shape: 'triángulos y formas en punta', shapeEn: 'triangles and pointed shapes',
      organ: 'corazón e intestino delgado', organEn: 'heart and small intestine'
    },
    Tierra: {
      col: ['amarillo', 'ocre', 'beige'], colEn: ['yellow', 'ochre', 'beige'], hex: ['#d4b24a', '#b98b3e', '#d9c9a0'],
      mat: 'cerámica, barro, piedra, cristales', matEn: 'ceramic, clay, stone, crystals',
      shape: 'cuadrados y superficies planas', shapeEn: 'squares and flat surfaces',
      organ: 'bazo y estómago', organEn: 'spleen and stomach'
    },
    Metal: {
      col: ['blanco', 'gris', 'dorado'], colEn: ['white', 'grey', 'gold'], hex: ['#e9ecef', '#9aa1a8', '#d4b24a'],
      mat: 'metal, latón, piedras blancas, campanas', matEn: 'metal, brass, white stones, bells',
      shape: 'círculos, óvalos y cúpulas', shapeEn: 'circles, ovals and domes',
      organ: 'pulmón e intestino grueso', organEn: 'lungs and large intestine'
    },
    Agua: {
      col: ['azul', 'negro', 'azul marino'], colEn: ['blue', 'black', 'navy'], hex: ['#5aaaf0', '#2b3140', '#2f4f8f'],
      mat: 'espejos, vidrio, agua serena, fuentes', matEn: 'mirrors, glass, still water, fountains',
      shape: 'formas onduladas e irregulares', shapeEn: 'wavy, irregular shapes',
      organ: 'riñón y vejiga', organEn: 'kidneys and bladder'
    }
  };
  function cols(el, n) { var d = ELD[el]; return (EN() ? d.colEn : d.col).slice(0, n || 2).join(' / '); }

  // Los nueve sectores del Bagua (por brújula, norte arriba)
  var SECT = {
    NO: { el: 'Metal', es: 'Mentores y viajes', en: 'Helpful people & travel', cn: '贵人' },
    N: { el: 'Agua', es: 'Carrera y camino', en: 'Career & path', cn: '事业' },
    NE: { el: 'Tierra', es: 'Conocimiento', en: 'Knowledge', cn: '知识' },
    O: { el: 'Metal', es: 'Creatividad e hijos', en: 'Creativity & children', cn: '子女' },
    centro: { el: 'Tierra', es: 'Salud y centro', en: 'Health & centre', cn: '太极' },
    E: { el: 'Madera', es: 'Familia y raíces', en: 'Family & roots', cn: '家庭' },
    SO: { el: 'Tierra', es: 'Amor y pareja', en: 'Love & partnership', cn: '婚姻' },
    S: { el: 'Fuego', es: 'Fama y reputación', en: 'Fame & reputation', cn: '名声' },
    SE: { el: 'Madera', es: 'Riqueza', en: 'Wealth', cn: '财富' }
  };
  var GRID_ORDER = ['NO', 'N', 'NE', 'O', 'centro', 'E', 'SO', 'S', 'SE'];

  // Las 8 casas del Ba Zhai: ajuste al puntaje y nombre corto
  var HOUSE = {
    sq: { d: 12, es: 'Aliento vital 生气', en: 'Life-giving 生气' },
    ty: { d: 10, es: 'Médico celestial 天医', en: 'Heavenly doctor 天医' },
    yn: { d: 10, es: 'Longevidad 延年', en: 'Longevity 延年' },
    fw: { d: 8, es: 'Estabilidad 伏位', en: 'Stability 伏位' },
    hh: { d: -5, es: 'Percances 祸害', en: 'Mishaps 祸害' },
    wg: { d: -10, es: 'Cinco fantasmas 五鬼', en: 'Five ghosts 五鬼' },
    ls: { d: -12, es: 'Seis daños 六煞', en: 'Six killings 六煞' },
    jm: { d: -14, es: 'Ruptura vital 绝命', en: 'Life-severing 绝命' }
  };

  // Efecto de cada estrella voladora del año sobre el puntaje y qué hacer con ella
  var STAR_D = { 1: 6, 2: -8, 3: -6, 4: 6, 5: -14, 6: 8, 7: -6, 8: 10, 9: 10 };
  var STAR_CURE = { 2: 'Metal', 3: 'Fuego', 5: 'Metal', 7: 'Agua' };
  var STAR_NAME = {
    1: ['Carrera', 'Career'], 2: ['Enfermedad', 'Illness'], 3: ['Conflicto', 'Conflict'], 4: ['Romance y estudio', 'Romance & study'],
    5: ['Desastre', 'Disaster'], 6: ['Autoridad', 'Authority'], 7: ['Robo', 'Robbery'], 8: ['Riqueza', 'Wealth'], 9: ['Prosperidad', 'Prosperity']
  };

  // BaZi → dirección. Índices: tallo 0-9 (甲…癸), rama 0-11 (子…亥).
  var NOBLE = { 0: [1, 7], 1: [0, 8], 2: [11, 9], 3: [11, 9], 4: [1, 7], 5: [0, 8], 6: [1, 7], 7: [2, 6], 8: [3, 5], 9: [3, 5] };
  var WENCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  var LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  // Flor de durazno por grupo trino de la rama (申子辰→酉, 寅午戌→卯, 巳酉丑→午, 亥卯未→子)
  var PEACH_BR = { 0: 9, 2: 3, 1: 6, 3: 0 };   // clave = rama % 4

  // ═══════════════════════════════════════════════════════════════════
  //  CONTEXTO: junta todo lo que ya calcula la app
  // ═══════════════════════════════════════════════════════════════════

  var _year = null, _sel = 'SE', _open = {};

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

    // Direcciones del año
    ctx.taiSui = BR_DIR[ybi];
    ctx.sanSha = ({ 0: 'S', 1: 'E', 2: 'N', 3: 'O' })[ybi % 4];

    // Estrellas personales (de tu día; la flor de durazno también de tu año)
    var ds = c.dp.si, db = c.dp.bi, yb = c.yp ? c.yp.bi : db;
    var peach = [];
    [db, yb].forEach(function (b) { var d = BR_DIR[PEACH_BR[b % 4]]; if (peach.indexOf(d) < 0) peach.push(d); });
    ctx.stars = {
      peach: peach,
      noble: NOBLE[ds].map(function (b) { return BR_DIR[b]; }).filter(function (d, i, a) { return a.indexOf(d) === i; }),
      wen: BR_DIR[WENCHANG[ds]],
      lu: BR_DIR[LU[ds]]
    };

    // Casa del Kua en cada dirección
    ctx.house = {};
    Object.keys(HOUSE).forEach(function (k) { ctx.house[ctx.b[k]] = k; });

    ctx.sec = scoreSectors(ctx);
    ctx.areas = scoreAreas(ctx);
    ctx.total = Math.round(GRID_ORDER.reduce(function (s, d) { return s + ctx.sec[d].score; }, 0) / 9);
    return ctx;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  MEDICIÓN: puntaje de cada sector, con su razón
  // ═══════════════════════════════════════════════════════════════════

  function scoreSectors(ctx) {
    var ys = ctx.ys, out = {};
    GRID_ORDER.forEach(function (d) {
      var s = SECT[d], parts = [], sc = 50;
      function add(delta, es, en) { sc += delta; parts.push({ d: delta, es: es, en: en }); }

      // 1 · Elemento del sector contra tu Dios Útil
      var e = s.el;
      if (e === ys.primary) add(20, 'Su elemento (' + e + ') es tu Dios Útil: te alimenta.', 'Its element (' + EL_EN[e] + ') is your Useful God: it feeds you.');
      else if (ys.favorable.indexOf(e) > -1) add(12, 'Su elemento (' + e + ') está de tu lado.', 'Its element (' + EL_EN[e] + ') is on your side.');
      else if (e === ys.worst) add(-20, 'Su elemento (' + e + ') es el que más te drena.', 'Its element (' + EL_EN[e] + ') is the one that drains you most.');
      else if (ys.unfavorable.indexOf(e) > -1) add(-12, 'Su elemento (' + e + ') te desgasta.', 'Its element (' + EL_EN[e] + ') wears you down.');
      else add(0, 'Su elemento (' + e + ') es neutro para ti.', 'Its element (' + EL_EN[e] + ') is neutral for you.');

      // 2 · Casa del Kua en esa dirección
      if (d !== 'centro') {
        var hk = ctx.house[d];
        if (hk) add(HOUSE[hk].d,
          'Es tu dirección «' + HOUSE[hk].es + '» (Kua ' + ctx.kua.k + ').',
          'It is your «' + HOUSE[hk].en + '» direction (Kua ' + ctx.kua.k + ').');
      }

      // 3 · Estrella voladora del año
      var n = ctx.grid[d];
      if (n) {
        var sn = STAR_NAME[n];
        add(STAR_D[n], 'Este año cae aquí la estrella ' + n + ' (' + sn[0] + ').', 'This year star ' + n + ' (' + sn[1] + ') lands here.');
      }

      // 4 · Tus estrellas personales
      if (d !== 'centro') {
        if (ctx.stars.peach.indexOf(d) > -1) add(4, 'Aquí está tu flor de durazno 桃花 (atractivo y romance).', 'Your peach blossom 桃花 sits here (charm and romance).');
        if (ctx.stars.noble.indexOf(d) > -1) add(4, 'Aquí está tu noble 天乙贵人 (ayuda inesperada).', 'Your noble 天乙贵人 sits here (unexpected help).');
        if (ctx.stars.wen === d) add(4, 'Aquí está tu Wen Chang 文昌 (mente y estudio).', 'Your Wen Chang 文昌 sits here (mind and study).');
        if (ctx.stars.lu === d) add(4, 'Aquí está tu Lu 禄 (tu sueldo natural).', 'Your Lu 禄 sits here (your natural income).');
        // 5 · Cuidados del año
        if (ctx.sanSha === d) add(-10, 'Aquí está el San Sha 三煞 del año: no remodeles.', 'The year\'s San Sha 三煞 is here: do not renovate.');
        if (ctx.taiSui === d) add(-4, 'Aquí está el Tai Sui 太岁: sin obra ni ruido sostenido.', 'The Tai Sui 太岁 is here: no building work or sustained noise.');
      } else {
        // El centro se mide con el equilibrio de TU carta
        var dev = ELS.reduce(function (t, el) { return t + Math.abs((ctx.pct[el] || 0) - 20); }, 0);
        var bal = Math.round(24 - dev * 0.3);
        add(bal, bal >= 0 ? 'Tus cinco elementos están razonablemente equilibrados.' : 'Tu carta tiene los elementos muy desbalanceados: el centro lo paga.',
          bal >= 0 ? 'Your five elements are reasonably balanced.' : 'Your chart is strongly unbalanced: the centre pays for it.');
      }

      out[d] = { dir: d, el: e, score: clamp(Math.round(sc), 5, 97), parts: parts, star: n };
    });
    return out;
  }

  // Cada área mezcla sectores y un ajuste leído de TU carta.
  function adjust(ctx, el, roleEs, roleEn, low) {
    var p = ctx.pct[el] || 0, ok = p >= low;
    return {
      d: ok ? 5 : -6,
      es: ok ? 'Tu carta tiene ' + el + ' (' + roleEs + ') al ' + p + '%: buen soporte.' : 'Tu carta tiene poco ' + el + ' (' + roleEs + '): ' + p + '%. Hay que alimentarlo desde el espacio.',
      en: ok ? 'Your chart has ' + EL_EN[el] + ' (' + roleEn + ') at ' + p + '%: good support.' : 'Your chart has little ' + EL_EN[el] + ' (' + roleEn + '): ' + p + '%. Feed it through the space.'
    };
  }
  function partnerEl(ctx) {
    var male = ctx.kua.male;
    return male ? CTL[ctx.dm] : inv(CTL, ctx.dm);
  }

  var AREAS = [
    { id: 'amor', icon: '💞', es: 'Amor y pareja', en: 'Love & partnership', cn: '婚姻', w: [['SO', 1]],
      adj: function (x) { var e = partnerEl(x); return adjust(x, e, x.kua.male ? 'tu estrella de pareja' : 'tu estrella de pareja', 'your partner star', 8); },
      haz: ['Activa el rincón %D: todo en pares (dos velas, dos cojines, dos figuras), nunca uno solo.',
        'Usa %C en la ropa de cama o en ese rincón: es tu elemento %E, el que te nutre.',
        'Cabecera hacia tu dirección Yan Nian y los dos lados de la cama accesibles.'],
      hazEn: ['Activate the %D corner: everything in pairs (two candles, two cushions, two figures), never a single one.',
        'Use %C in the bedding or in that corner: it is your element %E, the one that feeds you.',
        'Head of the bed toward your Yan Nian direction, with both sides of the bed accessible.'],
      no: ['Cuadros de soledad, una sola silla o un solo cojín en %D.', 'Televisión, computadora y agua dentro de la recámara.'],
      noEn: ['Pictures of solitude, a single chair or a single cushion in %D.', 'TV, computer and water inside the bedroom.'] },
    { id: 'dinero', icon: '💰', es: 'Dinero y riqueza', en: 'Money & wealth', cn: '财富', w: [['SE', 1]],
      adj: function (x) { return adjust(x, CTL[x.dm], 'tu elemento de riqueza', 'your wealth element', 8); },
      haz: ['Mantén limpio, luminoso y sin desorden el rincón %D; algo que se mueva o brille lo despierta.',
        'Pon %O en %C: alimenta tu elemento %E.',
        'Escritorio mirando tu dirección Sheng Qi y puerta de entrada sin obstáculos: por ahí entra el dinero.'],
      hazEn: ['Keep the %D corner clean, bright and clutter-free; something that moves or shines wakes it.',
        'Place %O in %C: it feeds your element %E.',
        'Desk facing your Sheng Qi direction and an unobstructed front door: money comes in through there.'],
      no: ['Baño, basura o bodega con tiradero en %D.', 'Goteras y cajones atascados: el dinero también "gotea".'],
      noEn: ['A bathroom, bin or cluttered storeroom in %D.', 'Leaks and jammed drawers: money "leaks" too.'] },
    { id: 'salud', icon: '🌿', es: 'Salud y vitalidad', en: 'Health & vitality', cn: '健康', w: [['centro', 0.6], ['E', 0.4]],
      adj: function (x) {
        var weak = ELS.slice().sort(function (a, b) { return (x.pct[a] || 0) - (x.pct[b] || 0); })[0];
        var heavy = ELS.slice().sort(function (a, b) { return (x.pct[b] || 0) - (x.pct[a] || 0); })[0];
        var w = x.pct[weak] || 0, h = x.pct[heavy] || 0;
        var d = (w < 8 ? -5 : 3) + (h > 32 ? -4 : 2);
        return {
          d: d,
          es: 'Lo más flojo de tu carta es ' + weak + ' (' + w + '%): cuida ' + ELD[weak].organ + '. Lo más cargado es ' + heavy + ' (' + h + '%): ' + ELD[heavy].organ + ' trabajan de más.',
          en: 'The weakest in your chart is ' + EL_EN[weak] + ' (' + w + '%): look after the ' + ELD[weak].organEn + '. The heaviest is ' + EL_EN[heavy] + ' (' + h + '%): the ' + ELD[heavy].organEn + ' work overtime.'
        };
      },
      haz: ['Despeja el centro de la casa: es su corazón. Nada pesado, roto ni oscuro ahí.',
        'Cabecera hacia tu dirección Tian Yi y ventanas abiertas cada mañana para renovar el qi.',
        'Cuida el órgano de tu elemento más débil con %C y hábitos de ese elemento.'],
      hazEn: ['Clear the centre of the home: it is its heart. Nothing heavy, broken or dark there.',
        'Head toward your Tian Yi direction and windows open every morning to renew the qi.',
        'Look after the organ of your weakest element with %C and habits of that element.'],
      no: ['Cocina o baño en el centro exacto, o la estufa justo bajo la cabecera.', 'Medicinas vencidas, plantas secas y objetos rotos acumulados.'],
      noEn: ['A kitchen or bathroom in the exact centre, or the stove right under the headboard.', 'Expired medicine, dead plants and piles of broken things.'] },
    { id: 'casa', icon: '🏠', es: 'Hogar y familia', en: 'Home & family', cn: '家庭', w: [['E', 0.5], ['centro', 0.3], ['SO', 0.2]],
      adj: function (x) { return adjust(x, inv(GEN, x.dm), 'tu apoyo y tu hogar', 'your support and home', 10); },
      haz: ['Fotos familiares felices en %D, con luz y una planta sana.',
        'Una comida a la semana con la mesa orientada a tu dirección Yan Nian.',
        'Cada temporada limpia la entrada y renueva el felpudo: el qi entra por ahí.'],
      hazEn: ['Happy family photos in %D, with light and a healthy plant.',
        'One meal a week with the table facing your Yan Nian direction.',
        'Each season clean the entrance and renew the doormat: qi comes in through there.'],
      no: ['Objetos de una ex pareja o heredados con mala historia en las áreas comunes.', 'Pasillos largos y rectos directos a la puerta: pon una planta o un biombo.'],
      noEn: ['An ex-partner\'s things or inherited items with a bad history in shared areas.', 'Long straight corridors running to the door: add a plant or a screen.'] },
    { id: 'carrera', icon: '💼', es: 'Trabajo y carrera', en: 'Work & career', cn: '事业', w: [['N', 0.6], ['NO', 0.4]],
      adj: function (x) { return adjust(x, GEN[x.dm], 'tu talento y tu obra', 'your talent and output', 10); },
      haz: ['Espejo, agua serena o algo azul/negro en %D refuerza tu camino profesional.',
        'Escritorio con la espalda a pared sólida, vista a la puerta y mirando tu dirección Sheng Qi.',
        'En el rincón de Mentores (Noroeste) pon un objeto de metal y el contacto de quien te apoya.'],
      hazEn: ['A mirror, still water or something blue/black in %D strengthens your career path.',
        'Desk with your back to a solid wall, a view of the door and facing your Sheng Qi direction.',
        'In the Helpful People corner (Northwest) place a metal object and the contact of someone who backs you.'],
      no: ['Espalda a la puerta o a una ventana grande al trabajar.', 'Papeles viejos y cajones atascados: frenan los ascensos.'],
      noEn: ['Your back to the door or a big window while working.', 'Old papers and jammed drawers: they stall promotions.'] },
    { id: 'mente', icon: '📚', es: 'Mente y estudio', en: 'Mind & study', cn: '知识', w: [['NE', 1]],
      adj: function (x) { return adjust(x, inv(GEN, x.dm), 'tu recurso, lo que aprendes', 'your resource, what you learn', 10); },
      haz: ['Un rincón de estudio en %D: piedra, libros que sí lees y luz cálida.',
        'Escritorio mirando tu dirección Fu Wei para concentrarte; tu Wen Chang está en «Tus estrellas».',
        'Deja espacio vacío en la mesa: la mente solo cabe donde hay lugar.'],
      hazEn: ['A study corner in %D: stone, books you actually read and warm light.',
        'Desk facing your Fu Wei direction for focus; your Wen Chang is in "Your stars".',
        'Leave empty space on the table: the mind only fits where there is room.'],
      no: ['Celular y TV en el escritorio de estudio.', 'Montañas de pendientes a la vista: dispersan la atención.'],
      noEn: ['Phone and TV on the study desk.', 'Mountains of pending things in view: they scatter attention.'] },
    { id: 'fama', icon: '✨', es: 'Reputación y fama', en: 'Reputation & fame', cn: '名声', w: [['S', 1]],
      adj: function (x) { return adjust(x, 'Fuego', 'la visibilidad', 'visibility', 12); },
      haz: ['Luz brillante o algo rojo/púrpura en %D: diplomas, premios y fotos de tus logros.',
        'Una planta de hoja puntiaguda sana o una vela encendida con intención por las tardes.',
        'Ropa y espacio de trabajo presentables: la reputación empieza ahí.'],
      hazEn: ['Bright light or something red/purple in %D: diplomas, awards and photos of your achievements.',
        'A healthy pointed-leaf plant or a candle lit with intention in the evenings.',
        'Presentable clothes and workspace: reputation starts there.'],
      no: ['Mucha agua o azul oscuro en el Sur: apaga el fuego de la reputación.', 'Focos fundidos y rincones oscuros.'],
      noEn: ['Lots of water or dark blue in the South: it puts out the fire of reputation.', 'Burnt-out bulbs and dark corners.'] },
    { id: 'crea', icon: '🎨', es: 'Creatividad e hijos', en: 'Creativity & children', cn: '子女', w: [['O', 1]],
      adj: function (x) { return adjust(x, GEN[x.dm], 'tu expresión', 'your expression', 10); },
      haz: ['Habilita %D para crear: mesa de trabajo, instrumentos y materiales a la vista.',
        'Metal, blanco y dorado y formas redondas si buscas hijos o proyectos nuevos.',
        'Cierra proyectos viejos antes de empezar otro: libera espacio para lo nuevo.'],
      hazEn: ['Set up %D for making things: work table, instruments and materials in view.',
        'Metal, white and gold and round shapes if you seek children or new projects.',
        'Close old projects before starting another: it frees room for the new.'],
      no: ['Cosas del pasado guardadas "por si acaso" en %D.', 'Objetos afilados apuntando al sitio donde se crea o se juega.'],
      noEn: ['Things from the past kept "just in case" in %D.', 'Sharp objects pointing at where people create or play.'] }
  ];

  function band(s) {
    if (s >= 72) return { c: '#5bcc8a', es: 'Fuerte', en: 'Strong' };
    if (s >= 58) return { c: '#5aaaf0', es: 'Favorable', en: 'Favourable' };
    if (s >= 42) return { c: '#d4b24a', es: 'Neutro', en: 'Neutral' };
    if (s >= 28) return { c: '#e0894a', es: 'A reforzar', en: 'Needs work' };
    return { c: '#f05f6d', es: 'Vulnerable', en: 'Vulnerable' };
  }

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
    var prim = ctx.ys.primary;
    return str.replace(/%D/g, dirN(dir)).replace(/%E/g, elN(prim)).replace(/%C/g, cols(prim, 2))
      .replace(/%O/g, objName(prim, dir));
  }

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  function ring(score, size) {
    var r = 44, circ = 2 * Math.PI * r, b = band(score);
    return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" class="fc-ring">' +
      '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="8"/>' +
      '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + b.c + '" stroke-width="8" stroke-linecap="round" ' +
      'stroke-dasharray="' + (circ * score / 100).toFixed(1) + ' ' + circ.toFixed(1) + '" transform="rotate(-90 50 50)"/>' +
      '<text x="50" y="58" text-anchor="middle" class="fc-ring-n" fill="' + b.c + '">' + score + '</text></svg>';
  }

  function chip(el) {
    return '<span class="fc-el" style="color:' + EL_HEX[el] + ';border-color:' + EL_HEX[el] + '66;">' + EL_CN[el] + ' ' + elN(el) + '</span>';
  }

  function render() {
    var box = $('fscartaContent'); if (!box) return;
    var ctx = context();
    if (!ctx) {
      box.innerHTML = '<div class="card"><div class="fc-empty">' + T('Calcula una carta primero y aquí aparecerá tu Carta Feng Shui.', 'Calculate a chart first and your Feng Shui Chart will appear here.') + '</div></div>';
      return;
    }
    var h = '';
    h += secHero(ctx);
    h += secPdf();
    h += secMap(ctx);
    h += secAreas(ctx);
    h += secElements(ctx);
    h += secStars(ctx);
    h += secRooms(ctx);
    h += secYear(ctx);
    h += secPlan(ctx);
    h += secGlossary();
    h += secMethod();
    box.innerHTML = h;
  }

  // — Cabecera
  function secHero(x) {
    var ys = x.ys, b = band(x.total), name = x.c.name ? esc(x.c.name) : '';
    var best = x.areas.slice().sort(function (p, q) { return q.score - p.score; })[0];
    var worst = x.areas.slice().sort(function (p, q) { return p.score - q.score; })[0];
    return '<div class="card fc-hero">' +
      '<div class="fc-kick">' + T('Carta Feng Shui', 'Feng Shui Chart') + ' · 风水命盘 ' + IB('fsc-carta') + '</div>' +
      (name ? '<div class="fc-name">' + name + '</div>' : '') +
      '<div class="fc-hero-row">' + ring(x.total, 112) +
      '<div class="fc-hero-txt"><div class="fc-hero-lab" style="color:' + b.c + '">' + T(b.es, b.en) + '</div>' +
      '<div class="fc-hero-sub">' + T('Armonía de tu espacio con tu carta', 'How well your space fits your chart') + ' ' + IB('fsc-medicion') + '</div></div></div>' +
      '<div class="fc-chips">' +
      '<span class="fc-badge">Kua <b>' + x.kua.k + '</b> · ' + (x.b.group === 'E' ? T('Este', 'East') : T('Oeste', 'West')) + '</span>' +
      '<span class="fc-badge">' + T('Maestro', 'Master') + ' <b>' + ST[x.c.dp.si] + '</b> ' + elN(x.dm) + ' · ' + (ys.strong ? T('fuerte', 'strong') : T('débil', 'weak')) + '</span>' +
      '<span class="fc-badge">' + T('Te nutre', 'Feeds you') + ' ' + chip(ys.primary) + '</span>' +
      '<span class="fc-badge">' + T('Te drena', 'Drains you') + ' ' + chip(ys.worst) + '</span></div>' +
      '<div class="fc-hero-read">' + T(
        'Tu casa te favorece más en <strong>' + esc(best.a.es.toLowerCase()) + '</strong> (' + best.score + ') y te pide más trabajo en <strong>' + esc(worst.a.es.toLowerCase()) + '</strong> (' + worst.score + '). La solución casi nunca es mudarte: es mover tres cosas en el sector correcto.',
        'Your home favours you most in <strong>' + esc(best.a.en.toLowerCase()) + '</strong> (' + best.score + ') and asks for more work in <strong>' + esc(worst.a.en.toLowerCase()) + '</strong> (' + worst.score + '). The fix is almost never moving house: it is moving three things in the right sector.') + '</div>' +
      '</div>';
  }

  // — Mapa de los nueve sectores
  function secMap(x) {
    var h = '<div class="card"><div class="sec-title">' + T('Tu mapa de energía', 'Your energy map') + ' · 八卦 ' + IB('fsc-bagua') + '</div>' +
      '<div class="fc-sub">' + T('Los nueve sectores de tu casa (o de un cuarto), con el norte arriba. Toca uno para ver por qué sacó su puntaje y qué poner.', 'The nine sectors of your home (or one room), north at the top. Tap one to see why it scored as it did and what to place.') + '</div>' +
      '<div class="fc-grid">';
    GRID_ORDER.forEach(function (d) {
      var s = x.sec[d], b = band(s.score), meta = SECT[d];
      h += '<div class="fc-cell' + (_sel === d ? ' sel' : '') + '" style="--fc-c:' + b.c + ';" onclick="baziFSSel(\'' + d + '\')">' +
        '<div class="fc-cell-dir">' + (d === 'centro' ? '☯' : d) + '</div>' +
        '<div class="fc-cell-score">' + s.score + '</div>' +
        '<div class="fc-cell-name">' + T(meta.es, meta.en) + '</div>' +
        '<div class="fc-cell-el" style="color:' + EL_HEX[meta.el] + '">' + EL_CN[meta.el] + '</div></div>';
    });
    h += '</div><div id="fcDetail">' + detail(x, _sel) + '</div></div>';
    return h;
  }

  function detail(x, d) {
    var s = x.sec[d], meta = SECT[d], b = band(s.score), prim = x.ys.primary, n = s.star;
    var h = '<div class="fc-detail" style="border-color:' + b.c + '66;">' +
      '<div class="fc-detail-head"><div><div class="fc-detail-t">' + T(meta.es, meta.en) + ' <span class="fc-cn">' + meta.cn + '</span></div>' +
      '<div class="fc-detail-s">' + dirN(d) + ' · ' + chip(meta.el) + '</div></div>' +
      '<div class="fc-detail-sc" style="color:' + b.c + '">' + s.score + '<small>' + T(b.es, b.en) + '</small></div></div>' +
      '<div class="fc-why">';
    s.parts.forEach(function (p) {
      h += '<div class="fc-why-row ' + (p.d > 0 ? 'up' : (p.d < 0 ? 'dn' : 'eq')) + '"><b>' + (p.d > 0 ? '+' + p.d : (p.d < 0 ? p.d : '·')) + '</b><span>' + T(p.es, p.en) + '</span></div>';
    });
    h += '</div>';
    // Qué poner
    var o = objFor(prim, d);
    h += '<div class="fc-do"><div class="fc-do-h">' + T('Qué poner aquí', 'What to place here') + '</div>' +
      '<div class="fc-do-t">' + T('Tu elemento ancla es ', 'Your anchor element is ') + chip(prim) + ' · ' + cols(prim, 3) + '. ' +
      (o ? T('Prueba con: ', 'Try: ') + '<strong>' + esc(EN() ? o.en : o.es) + '</strong>' + (o.cn ? ' ' + o.cn : '') + '.' : '') + '</div>';
    if (STAR_CURE[n]) {
      h += '<div class="fc-do-t fc-warn">⚠ ' + T(
        'La estrella ' + n + ' (' + STAR_NAME[n][0] + ') se calma con <strong>' + cols(STAR_CURE[n], 2) + '</strong> (' + EL_CN[STAR_CURE[n]] + '). Nada de obra ni ruido ahí.',
        'Star ' + n + ' (' + STAR_NAME[n][1] + ') is calmed with <strong>' + cols(STAR_CURE[n], 2) + '</strong> (' + EL_CN[STAR_CURE[n]] + '). No building work or noise there.') + '</div>';
    } else if (n && STAR_D[n] > 0) {
      h += '<div class="fc-do-t">✦ ' + T('Estrella ' + n + ' (' + STAR_NAME[n][0] + '): aprovéchala. Usa este sector a diario.', 'Star ' + n + ' (' + STAR_NAME[n][1] + '): make use of it. Use this sector daily.') + '</div>';
    }
    h += '</div></div>';
    return h;
  }

  window.baziFSSel = function (d) {
    _sel = d;
    var x = context(); if (!x) return;
    var el = $('fcDetail'); if (el) el.innerHTML = detail(x, d);
    var cells = document.querySelectorAll('#scr-fscarta .fc-cell');
    var i = 0;
    GRID_ORDER.forEach(function (k) { if (cells[i]) cells[i].classList.toggle('sel', k === d); i++; });
  };

  // — Las ocho áreas de vida
  function secAreas(x) {
    var h = '<div class="card"><div class="sec-title">' + T('Tus ocho áreas de vida', 'Your eight life areas') + ' ' + IB('fsc-areas') + '</div>' +
      '<div class="fc-sub">' + T('Cada área mezcla el sector que le toca con lo que dice tu carta. Toca para abrirla.', 'Each area blends the sector it belongs to with what your chart says. Tap to open it.') + '</div>';
    x.areas.forEach(function (r) {
      var a = r.a, b = band(r.score), open = !!_open[a.id], dir = r.main;
      h += '<div class="fc-area' + (open ? ' open' : '') + '">' +
        '<div class="fc-area-head" onclick="baziFSArea(\'' + a.id + '\')">' +
        '<span class="fc-area-ic">' + a.icon + '</span>' +
        '<span class="fc-area-t">' + T(a.es, a.en) + ' <span class="fc-cn">' + a.cn + '</span> ' + IB('fsc-a-' + a.id) + '</span>' +
        '<span class="fc-area-sc" style="color:' + b.c + '">' + r.score + '</span><span class="fc-caret">⌄</span></div>' +
        '<div class="fc-bar"><i style="width:' + r.score + '%;background:' + b.c + '"></i></div>' +
        '<div class="fc-area-body">' +
        '<div class="fc-area-lab" style="color:' + b.c + '">' + T(b.es, b.en) + ' · ' + T('sector', 'sector') + ' ' + dirN(dir) + '</div>' +
        '<div class="fc-why">';
      // Razones: las del sector principal + la de tu carta
      x.sec[dir].parts.slice(0, 4).forEach(function (p) {
        h += '<div class="fc-why-row ' + (p.d > 0 ? 'up' : (p.d < 0 ? 'dn' : 'eq')) + '"><b>' + (p.d > 0 ? '+' + p.d : (p.d < 0 ? p.d : '·')) + '</b><span>' + T(p.es, p.en) + '</span></div>';
      });
      h += '<div class="fc-why-row ' + (r.adj.d > 0 ? 'up' : 'dn') + '"><b>' + (r.adj.d > 0 ? '+' + r.adj.d : r.adj.d) + '</b><span>' + T(r.adj.es, r.adj.en) + '</span></div></div>' +
        '<div class="fc-do-h">' + T('Haz', 'Do') + '</div><ul class="fc-ul">';
      (EN() ? a.hazEn : a.haz).forEach(function (t) { h += '<li>' + esc(fill(t, x, dir)) + '</li>'; });
      h += '</ul><div class="fc-do-h fc-no-h">' + T('Evita', 'Avoid') + '</div><ul class="fc-ul fc-no">';
      (EN() ? a.noEn : a.no).forEach(function (t) { h += '<li>' + esc(fill(t, x, dir)) + '</li>'; });
      h += '</ul></div></div>';
    });
    return h + '</div>';
  }
  window.baziFSArea = function (id) {
    _open[id] = !_open[id];
    var items = document.querySelectorAll('#scr-fscarta .fc-area');
    AREAS.forEach(function (a, i) { if (items[i]) items[i].classList.toggle('open', !!_open[a.id]); });
  };

  // — Los cinco elementos en tu espacio
  function secElements(x) {
    var h = '<div class="card"><div class="sec-title">' + T('Tus cinco elementos en la casa', 'Your five elements at home') + ' ' + IB('fsc-elementos') + '</div>' +
      '<div class="fc-sub">' + T('Lo que tu carta tiene de más o de menos se corrige con colores, materiales y formas. No hace falta pintar la casa: basta con un objeto bien puesto.', 'What your chart has too much or too little of is corrected with colours, materials and shapes. You do not need to repaint: one well-placed object is enough.') + '</div>';
    ELS.forEach(function (el) {
      var p = x.pct[el] || 0, d = ELD[el], fav = x.ys.favorable.indexOf(el) > -1;
      var st = p < 8 ? 'low' : (p > 30 ? 'high' : 'mid');
      var txt;
      if (st === 'low') {
        txt = T('Te falta. ' + (fav ? '<strong>Y te conviene:</strong> ' : '') + 'Suma ' + d.col.join(', ') + ' y ' + d.mat + '.',
          'You lack it. ' + (fav ? '<strong>And it suits you:</strong> ' : '') + 'Add ' + d.colEn.join(', ') + ' and ' + d.matEn + '.');
      } else if (st === 'high') {
        var drain = GEN[el], ctrl = inv(CTL, el);
        txt = T('Te sobra. No sumes más. Drénalo con ' + elN(drain) + ' (' + cols(drain, 2) + ') o contenlo con ' + elN(ctrl) + ' (' + cols(ctrl, 2) + ').',
          'You have plenty. Add no more. Drain it with ' + elN(drain) + ' (' + cols(drain, 2) + ') or contain it with ' + elN(ctrl) + ' (' + cols(ctrl, 2) + ').');
      } else {
        txt = fav ? T('En equilibrio y de tu lado: úsalo con confianza en colores y materiales.', 'Balanced and on your side: use it freely in colours and materials.')
          : T('En equilibrio. Mantenlo en dosis moderadas.', 'Balanced. Keep it in moderate doses.');
      }
      h += '<div class="fc-elrow ' + st + '"><div class="fc-elrow-top">' + chip(el) +
        '<span class="fc-elbar"><i style="width:' + Math.min(p * 2.2, 100) + '%;background:' + EL_HEX[el] + '"></i></span>' +
        '<span class="fc-elpct">' + p + '%</span></div>' +
        '<div class="fc-eltxt">' + txt + '</div>' +
        '<div class="fc-sw">' + d.hex.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') +
        '<span>' + T('Formas: ', 'Shapes: ') + (EN() ? d.shapeEn : d.shape) + '</span></div></div>';
    });
    return h + '</div>';
  }

  // — Estrellas personales: del BaZi al espacio
  function starRows(x) {
    var s = x.stars;
    function dirs(a) { return a.map(dirN).join(' · '); }
    var rows = [
      ['🌸', T('Flor de durazno 桃花', 'Peach blossom 桃花'), 'fsc-peach', dirs(s.peach),
        T('Atractivo, romance y encanto social. Ponla en la recámara o la sala con flores frescas en pares. Si ya tienes pareja, no pongas agua ni flores aquí: sale de más.', 'Charm, romance and social appeal. Place it in the bedroom or lounge with fresh flowers in pairs. If you are already partnered, put no water or flowers here: it invites outsiders.')],
      ['🪽', T('Noble 天乙贵人', 'Noble 天乙贵人'), 'fsc-noble', dirs(s.noble),
        T('Ayuda inesperada: mentores, rescates, una puerta que se abre. Mantén esa zona limpia y con luz; trabajar mirando hacia ella invita a la ayuda.', 'Unexpected help: mentors, rescues, a door that opens. Keep that zone clean and lit; working while facing it invites help.')],
      ['📖', T('Wen Chang 文昌', 'Wen Chang 文昌'), 'fsc-wenchang', dirN(s.wen),
        T('Tu estrella de la mente: estudio, exámenes, escritura. El escritorio de estudio mejor mirando hacia aquí o con un cristal o torre de cuatro niveles en ese lado.', 'Your star of the mind: study, exams, writing. Best study desk faces this way, or has a crystal or four-level tower on that side.')],
      ['🪙', T('Lu 禄', 'Lu 禄'), 'fsc-lu', dirN(s.lu),
        T('Tu "sueldo natural": la dirección de donde te llega el ingreso. Pon tu caja, tu cartera o tu escritorio con la vista hacia ella.', 'Your "natural salary": the direction your income arrives from. Put your till, wallet or desk looking toward it.')]
    ];
    return rows;
  }
  function secStars(x) {
    var rows = starRows(x);
    var h = '<div class="card"><div class="sec-title">' + T('Tus estrellas personales', 'Your personal stars') + ' ' + IB('fsc-estrellas') + '</div>' +
      '<div class="fc-sub">' + T('Salen del tallo y la rama de tu día de nacimiento (' + ST[x.c.dp.si] + BR[x.c.dp.bi] + '). Son BaZi puro, convertido en direcciones.', 'They come from the stem and branch of your birth day (' + ST[x.c.dp.si] + BR[x.c.dp.bi] + '). Pure BaZi, turned into directions.') + '</div>';
    rows.forEach(function (r) {
      h += '<div class="fc-star"><div class="fc-star-ic">' + r[0] + '</div><div class="fc-star-b"><div class="fc-star-t">' + r[1] + ' ' + IB(r[2]) + '</div>' +
        '<div class="fc-star-d">' + r[3] + '</div><div class="fc-star-x">' + r[4] + '</div></div></div>';
    });
    return h + '</div>';
  }

  // — Cuartos
  function roomRows(x) {
    var b = x.b, prim = x.ys.primary, c2 = cols(prim, 2);
    function dn(k) { return '<strong>' + dirN(b[k]) + '</strong>'; }
    var rows = [
      ['🛏️', T('Recámara', 'Bedroom'), T(
        'Cabecera hacia ' + dn('ty') + ' (salud), ' + dn('yn') + ' (pareja) o ' + dn('fw') + ' (descanso); nunca hacia ' + dn('jm') + '. Paleta suave en ' + c2 + '. Pared sólida detrás de la cama y sin espejo frente a ella.',
        'Head toward ' + dn('ty') + ' (health), ' + dn('yn') + ' (partner) or ' + dn('fw') + ' (rest); never toward ' + dn('jm') + '. Soft palette in ' + c2 + '. Solid wall behind the bed and no mirror facing it.')],
      ['🍳', T('Cocina', 'Kitchen'), T(
        'Quien cocina debe mirar hacia ' + dn('sq') + '. La estufa va mejor en un sector malo (' + dn('wg') + '): el fuego quema esa energía. Estufa limpia y con todos los quemadores usados: es tu dinero.',
        'The cook should face ' + dn('sq') + '. The stove sits best in a bad sector (' + dn('wg') + '): fire burns that energy off. Keep the stove clean and use every burner in turn: it is your money.')],
      ['🛋️', T('Sala', 'Living room'), T(
        'Tu asiento principal mirando ' + dn('sq') + ' o ' + dn('yn') + ', con respaldo a pared sólida y la puerta a la vista. Acentos en ' + c2 + '.',
        'Your main seat facing ' + dn('sq') + ' or ' + dn('yn') + ', with a solid wall behind and the door in view. Accents in ' + c2 + '.')],
      ['💼', T('Oficina o escritorio', 'Office or desk'), T(
        'Siéntate mirando ' + dn('sq') + ' para dinero y carrera, o ' + dn('fw') + ' para concentrarte. Espalda a pared. Algo de ' + elN(prim) + ' en la esquina de tu Lu (' + dirN(x.stars.lu) + ').',
        'Sit facing ' + dn('sq') + ' for money and career, or ' + dn('fw') + ' for focus. Back to a wall. Something of ' + elN(prim) + ' in the corner of your Lu (' + dirN(x.stars.lu) + ').')],
      ['🚿', T('Baño', 'Bathroom'), T(
        'Mejor si cae en ' + dn('wg') + ' o ' + dn('hh') + ': se lleva esos sectores por el drenaje. Tapa abajo, puerta cerrada, y una planta o luz que lo ventile.',
        'Best if it sits in ' + dn('wg') + ' or ' + dn('hh') + ': it flushes those sectors away. Lid down, door shut, and a plant or light to freshen it.')],
      ['🚪', T('Entrada', 'Entrance'), T(
        'Despejada, luminosa y sin zapatos amontonados. Ideal que la puerta abra hacia ' + dn('sq') + ' o ' + dn('yn') + '. Un felpudo en ' + cols(prim, 1) + ' da la bienvenida a tu elemento.',
        'Clear, bright and free of piled shoes. Ideal if the door opens toward ' + dn('sq') + ' or ' + dn('yn') + '. A doormat in ' + cols(prim, 1) + ' welcomes your element.')]
    ];
    return rows;
  }
  function secRooms(x) {
    var rows = roomRows(x);
    var h = '<div class="card"><div class="sec-title">' + T('Tus cuartos, uno por uno', 'Your rooms, one by one') + ' ' + IB('fsc-cuartos') + '</div>' +
      '<div class="fc-sub">' + T('Con tu Kua ' + x.kua.k + '. Si tu casa dice otra cosa, manda el sitio: la casa decide en qué cuarto, tu Kua decide hacia dónde miras dentro de él.', 'With your Kua ' + x.kua.k + '. If your house says otherwise, the spot wins: the house decides which room, your Kua decides which way you face inside it.') + '</div>';
    rows.forEach(function (r) {
      h += '<div class="fc-room"><div class="fc-room-ic">' + r[0] + '</div><div class="fc-room-b"><div class="fc-room-t">' + r[1] + '</div><div class="fc-room-x">' + r[2] + '</div></div></div>';
    });
    return h + '</div>';
  }

  // — El año
  function yearRows(x) {
    var g = x.grid;
    function where(n) { var o = []; GRID_ORDER.forEach(function (d) { if (g[d] === n) o.push(d); }); return o[0]; }
    var d5 = where(5), d2 = where(2), d8 = where(8), d9 = where(9), d3 = where(3), d7 = where(7);
    function pt(d) { return d ? '<strong>' + dirN(d) + '</strong> (' + T('tuyo: ', 'yours: ') + x.sec[d].score + ')' : '—'; }
    var rows = [
      ['⚠️', T('Cinco Amarilla 五黄', 'Five Yellow 五黄'), pt(d5), T('No obra, no ruido, no excavar. Metal pesado: campana, esfera de latón.', 'No building, noise or digging. Heavy metal: a bell, a brass sphere.')],
      ['🩺', T('Dos Negra 二黑', 'Two Black 二黑'), pt(d2), T('Enfermedad. Metal y quietud; sin velas ni rojo.', 'Illness. Metal and stillness; no candles or red.')],
      ['⚔️', T('Tres Jade y Siete Rojo', 'Three Jade & Seven Red'), pt(d3) + ' · ' + pt(d7), T('Pleitos y robo. Luz roja en el 3; agua quieta y cerraduras en el 7.', 'Quarrels and theft. Red light on the 3; still water and good locks on the 7.')],
      ['💎', T('Ocho y Nueve (riqueza y prosperidad)', 'Eight & Nine (wealth & prosperity)'), pt(d8) + ' · ' + pt(d9), T('Tus mejores sectores del año: úsalos a diario, con luz y movimiento.', 'Your best sectors of the year: use them daily, with light and movement.')],
      ['🐲', T('Tai Sui 太岁', 'Tai Sui 太岁'), '<strong>' + dirN(x.taiSui) + '</strong>', T('Sin obra ni ruido sostenido en esa dirección todo el año.', 'No building work or sustained noise in that direction all year.')],
      ['🗡️', T('San Sha 三煞', 'San Sha 三煞'), '<strong>' + dirN(x.sanSha) + '</strong>', T('No remodelar ni mover tierra de ese lado; un año de precaución.', 'Do not renovate or move earth on that side; a year of caution.')]
    ];
    return rows;
  }
  function secYear(x) {
    var y = x.year, now = fsYearNow(), rows = yearRows(x);
    var h = '<div class="card"><div class="sec-title">' + T('Tu año', 'Your year') + ' ' + y + ' ' + IB('fsc-ano') + '</div>' +
      '<div class="fc-ynav"><button class="fc-arrow" onclick="baziFSYear(-1)">‹</button>' +
      '<div class="fc-ynum">' + y + (y === now ? ' · ' + T('en curso', 'current') : '') + '</div>' +
      '<button class="fc-arrow" onclick="baziFSYear(1)">›</button></div>' +
      '<div class="fc-sub">' + T('El año de feng shui empieza en Li Chun (4 de febrero), no el 1 de enero. Estos puntajes ya cuentan los sectores del año.', 'The feng shui year starts at Li Chun (4 February), not 1 January. These scores already include the year\'s sectors.') + '</div>';
    rows.forEach(function (r) {
      h += '<div class="fc-room"><div class="fc-room-ic">' + r[0] + '</div><div class="fc-room-b"><div class="fc-room-t">' + r[1] + '</div>' +
        '<div class="fc-room-d">' + r[2] + '</div><div class="fc-room-x">' + r[3] + '</div></div></div>';
    });
    return h + '</div>';
  }
  window.baziFSYear = function (d) {
    var n = (_year || fsYearNow()) + d;
    if (n < 1950 || n > 2100) return;
    _year = n; render();
  };

  // — Plan de acción
  function planSteps(x) {
    var low = GRID_ORDER.filter(function (d) { return d !== 'centro'; })
      .sort(function (a, b) { return x.sec[a].score - x.sec[b].score; });
    var weak = low[0], weak2 = low[1], prim = x.ys.primary;
    var steps = [
      [T('Esta semana · gratis', 'This week · free'), T(
        'Despeja y limpia el sector <strong>' + dirN(weak) + '</strong> (' + SECT[weak].es.toLowerCase() + '). Saca lo roto, lo que no usas y lo que te recuerda a algo triste. Abre ventanas y deja entrar luz.',
        'Clear and clean the <strong>' + dirN(weak) + '</strong> sector (' + SECT[weak].en.toLowerCase() + '). Remove what is broken, unused or tied to sad memories. Open windows and let light in.')],
      [T('Este mes · poco gasto', 'This month · small spend'), T(
        'Lleva tu elemento ancla (' + elN(prim) + ': ' + cols(prim, 2) + ') a <strong>' + dirN(weak) + '</strong> y a <strong>' + dirN(weak2) + '</strong>. Un solo objeto por sector basta: ' + objName(prim, weak) + '.',
        'Bring your anchor element (' + elN(prim) + ': ' + cols(prim, 2) + ') to <strong>' + dirN(weak) + '</strong> and <strong>' + dirN(weak2) + '</strong>. One object per sector is enough: ' + objName(prim, weak) + '.')],
      [T('Este año · con calma', 'This year · unhurried'), T(
        'Antes de cualquier obra, revisa el Tai Sui (' + dirN(x.taiSui) + ') y el San Sha (' + dirN(x.sanSha) + '). Reajusta la casa cada Li Chun, porque las estrellas cambian de lugar.',
        'Before any building work, check the Tai Sui (' + dirN(x.taiSui) + ') and the San Sha (' + dirN(x.sanSha) + '). Re-tune the home every Li Chun, because the stars change places.')]
    ];
    return steps;
  }
  function secPlan(x) {
    var steps = planSteps(x);
    var h = '<div class="card"><div class="sec-title">' + T('Tu plan de acción', 'Your action plan') + ' ' + IB('fsc-plan') + '</div>' +
      '<div class="fc-sub">' + T('Ordenado por lo que más rinde: primero tus sectores más débiles.', 'Ordered by what pays off most: your weakest sectors first.') + '</div>';
    steps.forEach(function (s, i) {
      h += '<div class="fc-step"><div class="fc-step-n">' + (i + 1) + '</div><div><div class="fc-step-t">' + s[0] + '</div><div class="fc-step-x">' + s[1] + '</div></div></div>';
    });
    return h + '</div>';
  }

  // — Glosario
  var GLOS = ['fsc-carta', 'fsc-medicion', 'fsc-bagua', 'fsc-elementos', 'kua', 'bazhai', 'yongshen', 'wuxing', 'ciclo-generacion',
    'ciclo-control', 'qi', 'bagua', 'luoshu', 'minggua', 'fsc-peach', 'fsc-noble', 'fsc-wenchang', 'fsc-lu',
    'estrellas-voladoras', 'wuhuang', 'taisui', 'sansha', 'shaqi', 'fawq', 'fsc-ano'];
  function secGlossary() {
    var dict, titles = {};
    try { dict = (EN() && typeof INFO_DICT_EN !== 'undefined') ? INFO_DICT_EN : INFO_DICT; } catch (e) { dict = null; }
    var chips = '';
    if (dict) GLOS.forEach(function (k) {
      var e = dict[k] || (typeof INFO_DICT !== 'undefined' ? INFO_DICT[k] : null);
      if (e && e.title) chips += '<span class="fc-term" onclick="showInfo(\'' + k + '\')">' + esc(e.title) + '</span>';
    });
    return '<div class="card"><div class="sec-title">' + T('Glosario de esta carta', 'Glossary of this chart') + '</div>' +
      '<div class="fc-sub">' + T('Toca cualquier término para ver su explicación.', 'Tap any term for its explanation.') + '</div>' +
      '<div class="fc-terms">' + chips + '</div>' +
      (typeof window.baziOpenDiccionario === 'function' ? '<button class="fc-btn" onclick="baziOpenDiccionario()">📖 ' + T('Abrir el diccionario completo', 'Open the full dictionary') + '</button>' : '') +
      '</div>';
  }

  function secMethod() {
    return '<div class="card fc-method"><div class="sec-title">' + T('Cómo leer esto', 'How to read this') + '</div>' +
      '<div class="fc-method-t">' + T(
        'Esta carta <strong>combina escuelas</strong>: el Bagua por brújula, el Ba Zhai (Kua), las Estrellas Voladoras del año y los elementos de tu BaZi. Un maestro de feng shui las pesaría con la forma del terreno y la fecha de construcción, que una app no ve. Úsala como un termómetro que ordena prioridades, no como una sentencia. La escuela occidental orienta el Bagua desde la puerta; aquí se usa la brújula, como en las demás pantallas.',
        'This chart <strong>combines schools</strong>: the compass Bagua, Ba Zhai (Kua), the year\'s Flying Stars and the elements of your BaZi. A feng shui master would weigh them against the terrain and the build date, which an app cannot see. Use it as a thermometer that sets priorities, not as a verdict. The Western school orients the Bagua from the front door; here the compass is used, as in the other screens.') + '</div></div>';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PDF — la misma carta, para guardar o compartir
  // ═══════════════════════════════════════════════════════════════════
  //  Reusa el motor de documentos de index.html (_PdfDoc: páginas en canvas
  //  convertidas a JPEG dentro de un PDF) y las MISMAS filas de datos que la
  //  pantalla, así el papel y la app no pueden contradecirse.

  var BAND_INK = { '#5bcc8a': '#2f9e63', '#5aaaf0': '#2e7fc4', '#d4b24a': '#a8841f', '#e0894a': '#c0652a', '#f05f6d': '#c43a48' };
  function inkOf(score) { var c = band(score).c; return BAND_INK[c] || c; }
  var EL_INK = { Madera: '#2f7a45', Fuego: '#c43a48', Tierra: '#a8841f', Metal: '#6c747c', Agua: '#2e7fc4' };
  function plain(h) { return (typeof _pdfStripHtml === 'function') ? _pdfStripHtml(String(h)) : String(h).replace(/<[^>]*>/g, ''); }
  function signed(d) { return (d > 0 ? '+' + d : (d < 0 ? String(d) : '·')); }

  function pdfCover(x) {
    var cv = _pdfPageCanvas(), g = cv.getContext('2d'), w = PDFW, b = band(x.total), ink = inkOf(x.total);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, PDFH);
    g.strokeStyle = P_RULE; g.lineWidth = 2.5; g.strokeRect(46, 46, w - 92, PDFH - 92);
    g.strokeStyle = _pdfHexA(P_RULE, .4); g.lineWidth = 1.2; g.strokeRect(58, 58, w - 116, PDFH - 116);
    g.textAlign = 'center';
    g.fillStyle = P_GOLD2; g.font = '600 30px Cinzel,Georgia,serif'; g.fillText('风水命盘 · FENG SHUI', w / 2, 180);
    g.fillStyle = P_FAINT; g.font = '600 24px Cinzel,Georgia,serif'; g.fillText(T('TU CARTA FENG SHUI', 'YOUR FENG SHUI CHART'), w / 2, 224);
    g.fillStyle = P_INK; g.font = '700 76px Cinzel,Georgia,serif'; g.fillText(x.c.name || '', w / 2, 322);
    g.fillStyle = P_SUB; g.font = '28px Georgia,serif';
    g.fillText(typeof _pdfDateLabel === 'function' ? _pdfDateLabel(x.c) : '', w / 2, 372);
    g.fillStyle = P_RULE; g.fillRect(w / 2 - 90, 402, 180, 2);

    // Anillo con el puntaje
    var cx = w / 2, cy = 640, r = 190;
    g.lineCap = 'round';
    g.strokeStyle = _pdfHexA(P_RULE, .25); g.lineWidth = 26; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = ink; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * x.total / 100); g.stroke();
    g.lineCap = 'butt';
    g.fillStyle = ink; g.font = '700 150px Cinzel,Georgia,serif'; g.fillText(String(x.total), cx, cy + 40);
    g.fillStyle = P_SUB; g.font = '600 30px Cinzel,Georgia,serif'; g.fillText(T(b.es, b.en).toUpperCase(), cx, cy + 100);
    g.fillStyle = P_FAINT; g.font = '24px Georgia,serif';
    g.fillText(T('Armonía de tu espacio con tu carta', 'How well your space fits your chart'), cx, cy + 270);

    // Datos clave
    var rows = [
      ['KUA', x.kua.k + ' · ' + (x.b.group === 'E' ? T('Grupo Este', 'East group') : T('Grupo Oeste', 'West group'))],
      [T('MAESTRO DEL DÍA', 'DAY MASTER'), ST[x.c.dp.si] + ' ' + elN(x.dm) + ' · ' + (x.ys.strong ? T('fuerte', 'strong') : T('débil', 'weak'))],
      [T('TE NUTRE', 'FEEDS YOU'), EL_CN[x.ys.primary] + ' ' + elN(x.ys.primary)],
      [T('TE DRENA', 'DRAINS YOU'), EL_CN[x.ys.worst] + ' ' + elN(x.ys.worst)]
    ];
    rows.forEach(function (r, i) {
      var yy = 1060 + i * 96;
      g.fillStyle = P_FAINT; g.font = '600 20px Cinzel,Georgia,serif'; g.fillText(r[0], w / 2, yy);
      g.fillStyle = P_INK; g.font = '700 34px Georgia,serif'; g.fillText(r[1], w / 2, yy + 40);
    });
    g.fillStyle = P_FAINT; g.font = 'italic 22px Georgia,serif';
    _pdfWrap(g, T('Una lectura de tu espacio medida con tus elementos, tu Kua, las estrellas del año y tus estrellas personales. Es un termómetro para ordenar prioridades, no una profecía.',
      'A reading of your space measured with your elements, your Kua, the year\'s stars and your personal stars. A thermometer to set priorities, not a prophecy.'), 820)
      .slice(0, 3).forEach(function (l, i) { g.fillText(l, w / 2, 1480 + i * 34); });
    var now = new Date();
    g.fillStyle = P_FAINT; g.font = '20px Georgia,serif';
    g.fillText(T('Documento generado el ', 'Document generated on ') + now.toLocaleDateString(EN() ? 'en-US' : 'es-MX', { day: 'numeric', month: 'long', year: 'numeric' }), w / 2, PDFH - 110);
    _pdfWatermark(g, .065);
    g.textAlign = 'left';
    return cv;
  }

  // Mapa 3×3 dibujado a mano
  function pdfDrawMap(g, px, py, pw, x) {
    var gap = 14, cw = (pw - 2 * gap) / 3, ch = 188;
    GRID_ORDER.forEach(function (d, i) {
      var col = i % 3, row = Math.floor(i / 3), cx0 = px + col * (cw + gap), cy0 = py + row * (ch + gap);
      var s = x.sec[d], ink = inkOf(s.score), meta = SECT[d];
      g.fillStyle = _pdfHexA(ink, .10); _rr(g, cx0, cy0, cw, ch, 16); g.fill();
      g.strokeStyle = ink; g.lineWidth = 2; _rr(g, cx0, cy0, cw, ch, 16); g.stroke();
      g.fillStyle = ink; g.fillRect(cx0 + 16, cy0, cw - 32, 6);
      g.textAlign = 'center';
      g.fillStyle = P_FAINT; g.font = '600 18px Cinzel,Georgia,serif'; g.fillText(d === 'centro' ? '☯' : d, cx0 + cw / 2, cy0 + 36);
      g.fillStyle = ink; g.font = '700 62px Cinzel,Georgia,serif'; g.fillText(String(s.score), cx0 + cw / 2, cy0 + 108);
      g.fillStyle = P_INK; g.font = '600 19px Georgia,serif';
      _pdfWrap(g, T(meta.es, meta.en), cw - 16).slice(0, 2).forEach(function (l, k) { g.fillText(l, cx0 + cw / 2, cy0 + 140 + k * 23); });
      g.fillStyle = EL_INK[meta.el]; g.font = '700 22px "Noto Serif SC",serif'; g.fillText(EL_CN[meta.el], cx0 + cw - 26, cy0 + 36);
    });
    g.textAlign = 'left';
  }

  function pdfBar(doc, score) {
    doc.custom(30, function (g, x0, y0, w) {
      g.fillStyle = _pdfHexA(P_RULE, .25); _rr(g, x0, y0 + 6, w, 14, 7); g.fill();
      g.fillStyle = inkOf(score); _rr(g, x0, y0 + 6, Math.max(14, w * score / 100), 14, 7); g.fill();
    });
  }

  function partBullets(doc, parts) {
    parts.forEach(function (p) {
      doc.bullet('[' + signed(p.d) + ']  ' + T(p.es, p.en), p.d > 0 ? '#2f9e63' : (p.d < 0 ? '#c43a48' : P_FAINT));
    });
  }

  function pdfChapters(doc, x) {
    var prim = x.ys.primary;

    // 1 · Mapa
    doc.startChapter(T('Tu mapa de energía', 'Your energy map'), '八卦');
    doc.para(T('Los nueve sectores de tu casa (o de un cuarto), con el norte arriba. Cada puntaje parte de 50 y suma o resta por tu elemento, tu Kua, las estrellas del año y tus estrellas personales. 72+ fuerte · 58+ favorable · 42+ neutro · 28+ a reforzar · menos, vulnerable.',
      'The nine sectors of your home (or of a room), north at the top. Each score starts at 50 and adds or subtracts for your element, your Kua, the year\'s stars and your personal stars. 72+ strong · 58+ favourable · 42+ neutral · 28+ needs work · below, vulnerable.'), { color: P_INK });
    doc.gap(4);
    doc.custom(3 * 188 + 2 * 14 + 6, function (g, x0, y0, w) { pdfDrawMap(g, x0, y0, w, x); });
    doc.gap(14);
    GRID_ORDER.slice().sort(function (a, b) { return x.sec[b].score - x.sec[a].score; }).forEach(function (d) {
      var s = x.sec[d], meta = SECT[d];
      doc.ensure(150);
      doc.h2(T(meta.es, meta.en) + ' · ' + dirN(d) + ' · ' + s.score + ' (' + T(band(s.score).es, band(s.score).en) + ')', inkOf(s.score));
      partBullets(doc, s.parts);
      var o = objFor(prim, d), line = T('Qué poner: ', 'What to place: ') + elN(prim) + ' (' + cols(prim, 3) + ')' + (o ? ' · ' + (EN() ? o.en : o.es) : '') + '.';
      doc.para(line, { color: P_INK, size: 22, lh: 32 });
      var n = s.star;
      if (STAR_CURE[n]) doc.para(T('Cuidado: la estrella ' + n + ' (' + STAR_NAME[n][0] + ') se calma con ' + cols(STAR_CURE[n], 2) + '. Sin obra ni ruido ahí.', 'Careful: star ' + n + ' (' + STAR_NAME[n][1] + ') is calmed with ' + cols(STAR_CURE[n], 2) + '. No building work or noise there.'), { color: '#c0652a', size: 22, lh: 32 });
    });

    // 2 · Áreas
    doc.startChapter(T('Tus ocho áreas de vida', 'Your eight life areas'), '八事');
    doc.para(T('Cada área mezcla el sector que le toca con lo que dice tu BaZi. Debajo de cada una: por qué sacó ese puntaje, qué hacer y qué evitar.', 'Each area blends the sector it belongs to with what your BaZi says. Under each: why it scored that way, what to do and what to avoid.'), { color: P_INK });
    x.areas.slice().sort(function (p, q) { return q.score - p.score; }).forEach(function (r) {
      var a = r.a, dir = r.main, bd = band(r.score);
      doc.ensure(260);
      doc.h2(T(a.es, a.en) + ' ' + a.cn + ' · ' + r.score + ' · ' + T(bd.es, bd.en), inkOf(r.score));
      pdfBar(doc, r.score);
      x.sec[dir].parts.slice(0, 4).forEach(function (p) { doc.bullet('[' + signed(p.d) + ']  ' + T(p.es, p.en), p.d > 0 ? '#2f9e63' : (p.d < 0 ? '#c43a48' : P_FAINT)); });
      doc.bullet('[' + signed(r.adj.d) + ']  ' + T(r.adj.es, r.adj.en), r.adj.d > 0 ? '#2f9e63' : '#c43a48');
      doc.para(T('HAZ', 'DO'), { size: 20, lh: 28, color: '#2f9e63', font: '700 20px Cinzel,Georgia,serif', after: 4 });
      (EN() ? a.hazEn : a.haz).forEach(function (t) { doc.bullet(fill(t, x, dir), '#2f9e63'); });
      doc.para(T('EVITA', 'AVOID'), { size: 20, lh: 28, color: '#c43a48', font: '700 20px Cinzel,Georgia,serif', after: 4 });
      (EN() ? a.noEn : a.no).forEach(function (t) { doc.bullet(fill(t, x, dir), '#c43a48'); });
      doc.gap(8);
    });

    // 3 · Elementos
    doc.startChapter(T('Tus cinco elementos en la casa', 'Your five elements at home'), '五行');
    doc.para(T('Lo que tu carta tiene de más o de menos se corrige con colores, materiales y formas. No hace falta pintar la casa: basta con un objeto bien puesto.', 'What your chart has too much or too little of is corrected with colours, materials and shapes. You do not need to repaint: one well-placed object is enough.'), { color: P_INK });
    ELS.forEach(function (el) {
      var p = x.pct[el] || 0, d = ELD[el], fav = x.ys.favorable.indexOf(el) > -1, st = p < 8 ? 'low' : (p > 30 ? 'high' : 'mid'), txt;
      if (st === 'low') txt = T('Te falta. ' + (fav ? 'Y te conviene. ' : '') + 'Suma ' + d.col.join(', ') + ' y ' + d.mat + '.', 'You lack it. ' + (fav ? 'And it suits you. ' : '') + 'Add ' + d.colEn.join(', ') + ' and ' + d.matEn + '.');
      else if (st === 'high') txt = T('Te sobra. No sumes más. Drénalo con ' + elN(GEN[el]) + ' (' + cols(GEN[el], 2) + ') o contenlo con ' + elN(inv(CTL, el)) + ' (' + cols(inv(CTL, el), 2) + ').', 'You have plenty. Add no more. Drain it with ' + elN(GEN[el]) + ' (' + cols(GEN[el], 2) + ') or contain it with ' + elN(inv(CTL, el)) + ' (' + cols(inv(CTL, el), 2) + ').');
      else txt = fav ? T('En equilibrio y de tu lado: úsalo con confianza.', 'Balanced and on your side: use it freely.') : T('En equilibrio. Mantenlo en dosis moderadas.', 'Balanced. Keep it in moderate doses.');
      doc.ensure(150);
      doc.h2(EL_CN[el] + ' ' + elN(el) + ' · ' + p + '%', EL_INK[el]);
      doc.para(txt, { color: P_INK, size: 23, lh: 34, after: 4 });
      doc.para(T('Formas: ', 'Shapes: ') + (EN() ? d.shapeEn : d.shape) + '.', { size: 21, lh: 30 });
    });

    // 4 · Estrellas personales y cuartos
    doc.startChapter(T('Estrellas y cuartos', 'Stars and rooms'), '星宅');
    doc.h2(T('Tus estrellas personales', 'Your personal stars'));
    doc.para(T('Salen del tallo y la rama de tu día de nacimiento (' + ST[x.c.dp.si] + BR[x.c.dp.bi] + '): BaZi puro, convertido en direcciones.', 'They come from the stem and branch of your birth day (' + ST[x.c.dp.si] + BR[x.c.dp.bi] + '): pure BaZi, turned into directions.'), { color: P_INK });
    starRows(x).forEach(function (r) {
      doc.ensure(130);
      doc.para(r[1] + ' · ' + r[3], { size: 25, lh: 34, color: P_GOLD, font: '700 25px Cinzel,Georgia,serif', after: 2 });
      doc.para(r[4], { size: 22, lh: 32, color: P_SUB, after: 12 });
    });
    doc.h2(T('Tus cuartos, uno por uno', 'Your rooms, one by one'));
    doc.para(T('Con tu Kua ' + x.kua.k + '. La casa decide en qué cuarto; tu Kua decide hacia dónde miras dentro de él.', 'With your Kua ' + x.kua.k + '. The house decides which room; your Kua decides which way you face inside it.'), { color: P_INK });
    roomRows(x).forEach(function (r) {
      doc.ensure(130);
      doc.para(r[1], { size: 25, lh: 34, color: P_GOLD, font: '700 25px Cinzel,Georgia,serif', after: 2 });
      doc.para(plain(r[2]), { size: 22, lh: 32, color: P_SUB, after: 12 });
    });

    // 5 · Año
    doc.startChapter(T('Tu año ', 'Your year ') + x.year, '流年');
    doc.para(T('El año de feng shui empieza en Li Chun (4 de febrero). Los puntajes de este documento ya cuentan los sectores del año.', 'The feng shui year starts at Li Chun (4 February). The scores in this document already include the year\'s sectors.'), { color: P_INK });
    yearRows(x).forEach(function (r) {
      doc.ensure(130);
      doc.para(r[1] + ' · ' + plain(r[2]), { size: 24, lh: 34, color: P_GOLD, font: '700 24px Cinzel,Georgia,serif', after: 2 });
      doc.para(r[3], { size: 22, lh: 32, color: P_SUB, after: 12 });
    });

    // 6 · Plan
    doc.startChapter(T('Tu plan de acción', 'Your action plan'), '行动');
    doc.para(T('Ordenado por lo que más rinde: primero tus sectores más débiles.', 'Ordered by what pays off most: your weakest sectors first.'), { color: P_INK });
    planSteps(x).forEach(function (s, i) {
      doc.ensure(130);
      doc.h2((i + 1) + '. ' + s[0]);
      doc.para(plain(s[1]), { size: 23, lh: 34, color: P_SUB });
    });
    doc.gap(10);
    doc.para(T('Esta carta combina escuelas (Bagua por brújula, Ba Zhai, Estrellas Voladoras y los elementos de tu BaZi). Un maestro la pesaría con la forma del terreno y la fecha de construcción, que una app no ve. Úsala como un termómetro, no como una sentencia.',
      'This chart combines schools (compass Bagua, Ba Zhai, Flying Stars and the elements of your BaZi). A master would weigh it against the terrain and build date, which an app cannot see. Use it as a thermometer, not a verdict.'), { size: 21, lh: 31, color: P_FAINT, font: 'italic 21px Georgia,serif' });

    // 7 · Glosario
    doc.startChapter(T('Glosario', 'Glossary'), '词汇表');
    doc.para(T('Los términos que aparecen en esta carta, explicados en palabras simples.', 'The terms that appear in this chart, explained in plain words.'), { color: P_INK });
    var dict = null;
    try { dict = (EN() && typeof INFO_DICT_EN !== 'undefined') ? INFO_DICT_EN : INFO_DICT; } catch (e) { }
    GLOS.forEach(function (k) {
      var e = dict && (dict[k] || (typeof INFO_DICT !== 'undefined' ? INFO_DICT[k] : null));
      if (!e || !e.title) return;
      doc.ensure(88);
      doc.para(plain(e.title), { size: 25, lh: 34, color: P_GOLD, font: '700 25px Cinzel,Georgia,serif', after: 2 });
      doc.para(plain(e.body), { size: 21, lh: 31, color: P_SUB, after: 12 });
    });
  }

  // Capítulos para quien quiera meterlos en otro documento (p. ej. el PDF grande)
  window.baziFSPdfChapters = function (doc) { var x = context(); if (x) pdfChapters(doc, x); };

  async function buildPdfPages() {
    var x = context(); if (!x) return null;
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) { } }
    if (typeof _pdfPreloadImages === 'function') await _pdfPreloadImages();
    var doc = new _PdfDoc(x.c.name);
    pdfChapters(doc, x);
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
          await plugins.Share.share({ title: title, text: title + ' · 风水命盘', files: [saved.uri], dialogTitle: title });
        } else {
          await plugins.Filesystem.writeFile({ path: filename, data: b64, directory: 'DOCUMENTS', recursive: true });
          toast(en ? 'PDF saved in Documents.' : 'PDF guardado en Documentos.');
        }
      } else {
        var file = new File([blob], filename, { type: 'application/pdf' });
        if (action === 'share' && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: title, text: title + ' · 风水命盘', files: [file] });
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
      '<div class="fc-sub">' + T('Tu carta completa —mapa, ocho áreas, elementos, estrellas, cuartos, año, plan y glosario— en un documento para guardar o compartir.', 'Your full chart — map, eight areas, elements, stars, rooms, year, plan and glossary — as a document to keep or share.') + '</div>' +
      '<div class="fc-pdf-row"><button class="fc-btn fc-pdf-btn" onclick="baziFSPdf(\'download\')">📄 ' + T('Descargar PDF', 'Download PDF') + '</button>' +
      '<button class="fc-btn fc-pdf-btn ghost" onclick="baziFSPdf(\'share\')">↗ ' + T('Compartir', 'Share') + '</button></div></div>';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  TARJETAS "?"  (el diccionario las recoge solas)
  // ═══════════════════════════════════════════════════════════════════

  var CARDS = [
    ['fsc-carta', 'Carta Feng Shui 风水命盘',
      'La lectura que <strong>junta</strong> las demás pantallas de feng shui. El Kua dice hacia dónde mirar, las Estrellas Voladoras qué sector del año cuidar y Objetos qué poner; esta carta los cruza con <strong>los elementos de tu BaZi</strong> y te da un mapa de nueve sectores, ocho áreas de vida y un plan.<br><br>Es la versión espacial de "Tu Carta": en vez de preguntar cómo eres, pregunta <strong>cómo debería ser tu casa para ser buena contigo</strong>.',
      'Feng Shui Chart 风水命盘',
      'The reading that <strong>joins</strong> the other feng shui screens. The Kua says which way to face, Flying Stars which sector of the year to watch and Objects what to place; this chart crosses them with <strong>the elements of your BaZi</strong> and gives you a nine-sector map, eight life areas and a plan.<br><br>It is the spatial version of "Your Chart": instead of asking who you are, it asks <strong>how your home should be to be good to you</strong>.'],
    ['fsc-medicion', 'Cómo se mide la armonía',
      'Cada sector arranca en 50 y suma o resta por cuatro cosas, todas visibles al tocarlo:<br><br><strong>Elemento</strong> del sector contra tu Dios Útil (±12 a ±20). <strong>Casa del Kua</strong> en esa dirección (±5 a ±14). <strong>Estrella voladora del año</strong> (−14 a +10). <strong>Estrellas personales</strong> y cuidados del año (+4 cada una; −10 por San Sha).<br><br>El centro se mide por el equilibrio de tus cinco elementos. Cada área de vida mezcla sus sectores y un ajuste leído de tu carta. 72+ fuerte, 58+ favorable, 42+ neutro, 28+ a reforzar, menos vulnerable.<br><br>Es un termómetro, no una profecía.',
      'How harmony is measured',
      'Each sector starts at 50 and adds or subtracts for four things, all visible when you tap it:<br><br><strong>Element</strong> of the sector against your Useful God (±12 to ±20). <strong>Kua house</strong> in that direction (±5 to ±14). <strong>Year\'s flying star</strong> (−14 to +10). <strong>Personal stars</strong> and year cautions (+4 each; −10 for San Sha).<br><br>The centre is measured by the balance of your five elements. Each life area blends its sectors and an adjustment read from your chart. 72+ strong, 58+ favourable, 42+ neutral, 28+ needs work, below that vulnerable.<br><br>It is a thermometer, not a prophecy.'],
    ['fsc-bagua', 'Mapa de nueve sectores 九宫',
      'El Bagua parte un espacio —la casa entera o un solo cuarto— en nueve sectores: ocho direcciones y el centro. Cada uno gobierna un área de la vida y tiene un elemento.<br><br><strong>NO</strong> mentores · <strong>N</strong> carrera · <strong>NE</strong> conocimiento · <strong>O</strong> creatividad · <strong>centro</strong> salud · <strong>E</strong> familia · <strong>SO</strong> amor · <strong>S</strong> fama · <strong>SE</strong> riqueza.<br><br>Aquí se orienta por <strong>brújula</strong> (Norte real). La escuela occidental lo orienta desde la puerta. Las dos son prácticas válidas.',
      'Nine-sector map 九宫',
      'The Bagua splits a space — the whole home or a single room — into nine sectors: eight directions and the centre. Each governs an area of life and has an element.<br><br><strong>NW</strong> helpful people · <strong>N</strong> career · <strong>NE</strong> knowledge · <strong>W</strong> creativity · <strong>centre</strong> health · <strong>E</strong> family · <strong>SW</strong> love · <strong>S</strong> fame · <strong>SE</strong> wealth.<br><br>Here it is oriented by <strong>compass</strong> (true North). The Western school orients it from the front door. Both are valid practices.'],
    ['fsc-areas', 'Las ocho áreas de vida',
      'Amor, dinero, salud, hogar, carrera, mente, reputación y creatividad. Cada una se calcula con el sector del Bagua que le toca más un ajuste leído de <strong>tu BaZi</strong>: por ejemplo, el dinero mira cuánto tienes del elemento que tu Maestro del Día controla (tu riqueza), y el amor mira tu estrella de pareja (riqueza si eres hombre, autoridad si eres mujer).',
      'The eight life areas',
      'Love, money, health, home, career, mind, reputation and creativity. Each is calculated from the Bagua sector it belongs to plus an adjustment read from <strong>your BaZi</strong>: money, for example, looks at how much you have of the element your Day Master controls (your wealth), and love looks at your partner star (wealth if you are a man, authority if you are a woman).'],
    ['fsc-elementos', 'Elementos en el espacio',
      'Cada elemento tiene color, material y forma. <strong>Si te falta</strong> uno, lo sumas. <strong>Si te sobra</strong>, no lo alimentas: lo drenas con el elemento que él produce, o lo contienes con el que lo controla.<br><br>Madera: verde, plantas, columnas. Fuego: rojo, luz, triángulos. Tierra: amarillo, cerámica, cuadrados. Metal: blanco y dorado, círculos. Agua: azul y negro, espejos, formas onduladas.',
      'Elements in space',
      'Each element has a colour, a material and a shape. <strong>If you lack</strong> one, you add it. <strong>If you have too much</strong>, you do not feed it: you drain it with the element it produces, or contain it with the one that controls it.<br><br>Wood: green, plants, columns. Fire: red, light, triangles. Earth: yellow, ceramic, squares. Metal: white and gold, circles. Water: blue and black, mirrors, wavy shapes.'],
    ['fsc-estrellas', 'Estrellas personales en el espacio',
      'Cuatro estrellas del BaZi que tienen dirección y, por tanto, se pueden <strong>poner en el mapa</strong> de tu casa: la flor de durazno (romance), el noble (ayuda), el Wen Chang (mente) y el Lu (ingreso). Salen del día de nacimiento, así que son tuyas aunque cambies de casa.',
      'Personal stars in space',
      'Four BaZi stars that have a direction and can therefore be <strong>placed on the map</strong> of your home: the peach blossom (romance), the noble (help), the Wen Chang (mind) and the Lu (income). They come from the birth day, so they are yours even if you move house.'],
    ['fsc-peach', 'Flor de durazno 桃花',
      'La estrella del atractivo, el romance y el encanto social. Se calcula con la rama de tu día (y tu año) por grupos de tres: 申子辰→酉 Oeste, 寅午戌→卯 Este, 巳酉丑→午 Sur, 亥卯未→子 Norte.<br><br>Para atraer pareja, actívala con flores frescas en pares. Si ya tienes pareja, no pongas agua ni flores en esa dirección: la tradición dice que invita a terceros.',
      'Peach blossom 桃花',
      'The star of attractiveness, romance and social charm. Calculated from the branch of your day (and year) in groups of three: 申子辰→酉 West, 寅午戌→卯 East, 巳酉丑→午 South, 亥卯未→子 North.<br><br>To attract a partner, activate it with fresh flowers in pairs. If you are already partnered, put no water or flowers in that direction: tradition says it invites third parties.'],
    ['fsc-noble', 'Noble 天乙贵人',
      'El "Noble del Cielo": quien te ayuda sin que lo pidas. Sale del tallo de tu día: 甲戊庚→丑未, 乙己→子申, 丙丁→亥酉, 壬癸→卯巳, 辛→寅午. Cada rama cae en una dirección.<br><br>Mantén esa zona limpia y con luz; trabajar mirando hacia ella invita a mentores, rescates y puertas que se abren.',
      'Noble 天乙贵人',
      'The "Heavenly Noble": whoever helps you without being asked. It comes from your day stem: 甲戊庚→丑未, 乙己→子申, 丙丁→亥酉, 壬癸→卯巳, 辛→寅午. Each branch falls in a direction.<br><br>Keep that zone clean and lit; working while facing it invites mentors, rescues and opening doors.'],
    ['fsc-wenchang', 'Wen Chang 文昌',
      'La "estrella literaria": mente clara, estudio, exámenes, escritura. Sale del tallo de tu día (甲→巳, 乙→午, 丙戊→申, 丁己→酉, 庚→亥, 辛→子, 壬→寅, 癸→卯).<br><br>Mejor escritorio de estudio mirando hacia esa dirección, o con una torre de cuatro niveles o un cristal de ese lado.',
      'Wen Chang 文昌',
      'The "literary star": clear mind, study, exams, writing. It comes from your day stem (甲→巳, 乙→午, 丙戊→申, 丁己→酉, 庚→亥, 辛→子, 壬→寅, 癸→卯).<br><br>Best study desk faces that direction, or has a four-level tower or a crystal on that side.'],
    ['fsc-lu', 'Lu 禄',
      'El "sueldo natural" del tallo de tu día: 甲→寅, 乙→卯, 丙戊→巳, 丁己→午, 庚→申, 辛→酉, 壬→亥, 癸→子. La dirección de la que, tradicionalmente, te llega el ingreso.<br><br>Pon tu caja, cartera o escritorio con la vista hacia ella.',
      'Lu 禄',
      'The "natural salary" of your day stem: 甲→寅, 乙→卯, 丙戊→巳, 丁己→午, 庚→申, 辛→酉, 壬→亥, 癸→子. The direction income traditionally arrives from.<br><br>Put your till, wallet or desk looking toward it.'],
    ['fsc-cuartos', 'Los cuartos y tu Kua',
      'Para cada cuarto, el Kua decide <strong>hacia dónde miras o apuntas</strong>: cabecera, escritorio, estufa, asiento. Pero la casa manda sobre el cuarto: si tu recámara cae en un sector malo, no la mudes; afina la orientación de la cama y suma tu elemento ancla.',
      'Rooms and your Kua',
      'For each room, the Kua decides <strong>which way you face or point</strong>: bed head, desk, stove, seat. But the house rules over the room: if your bedroom sits in a bad sector, do not move it; fine-tune the bed\'s orientation and add your anchor element.'],
    ['fsc-ano', 'El año de feng shui',
      'El año de feng shui empieza en <strong>Li Chun 立春</strong> (4 de febrero), no el 1 de enero. Cada año las nueve estrellas voladoras cambian de sector, y con ellas el Tai Sui y el San Sha.<br><br>Reajusta la casa en Li Chun, no en Año Nuevo.',
      'The feng shui year',
      'The feng shui year begins at <strong>Li Chun 立春</strong> (4 February), not 1 January. Each year the nine flying stars change sector, and with them the Tai Sui and San Sha.<br><br>Re-tune the home at Li Chun, not on New Year.'],
    ['fsc-plan', 'Plan de acción',
      'Lo que más rinde en feng shui no es comprar: es <strong>limpiar, despejar y mover</strong>. El plan va de lo gratis (esta semana) a lo barato (este mes) y a lo que requiere calma (este año), empezando por tus sectores más débiles.',
      'Action plan',
      'What pays off most in feng shui is not buying: it is <strong>cleaning, clearing and moving</strong>. The plan runs from free (this week) to cheap (this month) to what needs patience (this year), starting with your weakest sectors.']
  ];
  AREAS.forEach(function (a) {
    CARDS.push(['fsc-a-' + a.id, a.es + ' ' + a.cn,
      'Esta área se mide con el sector <strong>' + SECT[a.w[0][0]].es + ' (' + DIR_ES[a.w[0][0]] + ')</strong> del Bagua y un ajuste leído de tu BaZi. Toca el área en la carta para ver el desglose punto por punto y lo que conviene hacer y evitar.',
      a.en + ' ' + a.cn,
      'This area is measured with the Bagua sector <strong>' + SECT[a.w[0][0]].en + ' (' + DIR_EN[a.w[0][0]] + ')</strong> plus an adjustment read from your BaZi. Tap the area in the chart to see the point-by-point breakdown and what to do and avoid.']);
  });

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
    '.fc-empty{text-align:center;color:var(--dim);font-size:14.5px;line-height:1.6;padding:10px 4px;}',
    '.fc-sub{font-size:14px;line-height:1.6;color:var(--dim);margin:-2px 0 12px;}',
    '.fc-cn{font:600 .8em Georgia,serif;color:var(--dim);}',
    '.fc-el{display:inline-block;font-size:12.5px;border:1px solid;border-radius:20px;padding:1px 9px;white-space:nowrap;}',

    '.fc-hero{text-align:center;}',
    '.fc-kick{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--dim);}',
    '.fc-name{font:700 22px/1.2 Georgia,serif;color:var(--gold-lt);margin-top:6px;}',
    '.fc-hero-row{display:flex;align-items:center;justify-content:center;gap:16px;margin:12px 0 8px;}',
    '.fc-ring{flex:0 0 auto;}.fc-ring-n{font:700 28px Georgia,serif;}',
    '.fc-hero-txt{text-align:left;}.fc-hero-lab{font:700 22px Georgia,serif;}',
    '.fc-hero-sub{font-size:13.5px;color:var(--dim);margin-top:3px;max-width:170px;line-height:1.4;}',
    '.fc-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:6px 0 10px;}',
    '.fc-badge{font-size:13px;border:1px solid var(--border);border-radius:20px;padding:3px 10px;color:var(--cream);}',
    '.fc-badge b{color:var(--gold);}',
    '.fc-hero-read{font-size:14.5px;line-height:1.65;text-align:left;}',

    '.fc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;}',
    '.fc-cell{position:relative;text-align:center;padding:9px 3px 8px;border-radius:13px;background:rgba(255,255,255,.04);border:1.5px solid color-mix(in srgb,var(--fc-c) 45%,transparent);border-top:3px solid var(--fc-c);cursor:pointer;transition:transform .12s;}',
    '.fc-cell:active{transform:scale(.97);}',
    '.fc-cell.sel{background:color-mix(in srgb,var(--fc-c) 16%,transparent);border-color:var(--fc-c);}',
    '.fc-cell-dir{font-size:11px;letter-spacing:.14em;color:var(--dim);}',
    '.fc-cell-score{font:700 26px/1.1 Georgia,serif;color:var(--fc-c);}',
    '.fc-cell-name{font-size:11.5px;line-height:1.25;margin-top:2px;min-height:28px;}',
    '.fc-cell-el{font:700 13px Georgia,serif;margin-top:1px;}',

    '.fc-detail{margin-top:12px;border:1.5px solid;border-radius:14px;padding:12px;}',
    '.fc-detail-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;}',
    '.fc-detail-t{font-size:16.5px;font-weight:700;}.fc-detail-s{font-size:13px;color:var(--dim);margin-top:4px;}',
    '.fc-detail-sc{font:700 34px/1 Georgia,serif;text-align:right;}.fc-detail-sc small{display:block;font:600 11.5px sans-serif;margin-top:2px;}',
    '.fc-why{margin-top:10px;}',
    '.fc-why-row{display:flex;gap:9px;align-items:flex-start;padding:5px 0;font-size:13.8px;line-height:1.5;border-top:1px solid rgba(255,255,255,.06);}',
    '.fc-why-row:first-child{border-top:none;}',
    '.fc-why-row b{flex:0 0 34px;text-align:center;font-size:13px;border-radius:8px;padding:1px 0;}',
    '.fc-why-row.up b{background:rgba(91,204,138,.16);color:#5bcc8a;}',
    '.fc-why-row.dn b{background:rgba(240,95,109,.16);color:#f0907a;}',
    '.fc-why-row.eq b{background:rgba(255,255,255,.07);color:var(--dim);}',
    '.fc-do{margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,.08);}',
    '.fc-do-h{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#5fc9a0;margin-bottom:4px;}',
    '.fc-no-h{color:#f0907a;margin-top:8px;}',
    '.fc-do-t{font-size:14px;line-height:1.6;margin-top:3px;}',
    '.fc-warn{color:#f0b07a;}',

    '.fc-area{border-top:1px solid rgba(255,255,255,.07);padding:4px 0 6px;}',
    '.fc-area:first-of-type{border-top:none;}',
    '.fc-area-head{display:flex;align-items:center;gap:9px;padding:8px 0 6px;cursor:pointer;}',
    '.fc-area-ic{font-size:21px;flex:0 0 auto;}',
    '.fc-area-t{flex:1;min-width:0;font-size:15.2px;font-weight:600;line-height:1.3;}',
    '.fc-area-sc{font:700 22px Georgia,serif;flex:0 0 auto;}',
    '.fc-caret{flex:0 0 auto;color:var(--gold);transition:transform .18s;}',
    '.fc-area.open .fc-caret{transform:rotate(180deg);}',
    '.fc-bar{height:6px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden;}',
    '.fc-bar i{display:block;height:100%;border-radius:4px;}',
    '.fc-area-body{display:none;padding-top:10px;}.fc-area.open .fc-area-body{display:block;}',
    '.fc-area-lab{font-size:13px;font-weight:600;margin-bottom:4px;}',
    '.fc-ul{margin:0 0 4px;padding-left:18px;}.fc-ul li{font-size:14.2px;line-height:1.58;margin-bottom:4px;}',
    '.fc-no li{color:var(--dim);}',

    '.fc-elrow{padding:10px 0;border-top:1px solid rgba(255,255,255,.07);}.fc-elrow:first-of-type{border-top:none;}',
    '.fc-elrow-top{display:flex;align-items:center;gap:9px;}',
    '.fc-elbar{flex:1;height:6px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden;}',
    '.fc-elbar i{display:block;height:100%;border-radius:4px;}',
    '.fc-elpct{font:700 14px Georgia,serif;width:38px;text-align:right;}',
    '.fc-eltxt{font-size:14px;line-height:1.58;margin-top:6px;}',
    '.fc-elrow.low .fc-eltxt{color:var(--cream);}',
    '.fc-sw{display:flex;align-items:center;gap:5px;margin-top:6px;font-size:12.5px;color:var(--dim);}',
    '.fc-sw i{width:15px;height:15px;border-radius:50%;border:1px solid rgba(255,255,255,.25);flex:0 0 auto;}',
    '.fc-sw span{margin-left:5px;}',

    '.fc-star,.fc-room{display:flex;gap:11px;align-items:flex-start;padding:11px 0;border-top:1px solid rgba(255,255,255,.07);}',
    '.fc-star:first-of-type,.fc-room:first-of-type{border-top:none;}',
    '.fc-star-ic,.fc-room-ic{font-size:22px;flex:0 0 28px;text-align:center;}',
    '.fc-star-b,.fc-room-b{flex:1;min-width:0;}',
    '.fc-star-t,.fc-room-t{font-size:15px;font-weight:700;}',
    '.fc-star-d{font:700 17px Georgia,serif;color:var(--gold-lt);margin-top:2px;}',
    '.fc-room-d{font-size:14.5px;margin-top:2px;}',
    '.fc-star-x,.fc-room-x{font-size:13.8px;line-height:1.6;color:var(--dim);margin-top:3px;}',
    '.fc-room-x strong{color:var(--gold);}',

    '.fc-ynav{display:flex;align-items:center;justify-content:center;gap:12px;margin:2px 0 10px;}',
    '.fc-arrow{width:34px;height:34px;border-radius:50%;border:1px solid rgba(158,110,224,.28);background:rgba(158,110,224,.10);color:var(--gold);font-size:20px;line-height:1;cursor:pointer;}',
    '.fc-ynum{font:700 22px Georgia,serif;color:var(--gold-lt);min-width:150px;text-align:center;}',

    '.fc-step{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-top:1px solid rgba(255,255,255,.07);}',
    '.fc-step:first-of-type{border-top:none;}',
    '.fc-step-n{flex:0 0 28px;height:28px;border-radius:50%;background:var(--soft-bg);border:1px solid var(--gold);color:var(--gold);font:700 14px Georgia,serif;display:flex;align-items:center;justify-content:center;}',
    '.fc-step-t{font-size:12.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--dim);}',
    '.fc-step-x{font-size:14.5px;line-height:1.62;margin-top:3px;}.fc-step-x strong{color:var(--gold);}',

    '.fc-terms{display:flex;flex-wrap:wrap;gap:6px;}',
    '.fc-term{font-size:13px;border:1px solid var(--border);border-radius:20px;padding:4px 11px;color:var(--cream);cursor:pointer;}',
    '.fc-term:active{border-color:var(--gold);color:var(--gold);}',
    '.fc-btn{margin-top:12px;width:100%;padding:11px;border-radius:12px;border:1px solid var(--gold);background:var(--soft-bg);color:var(--gold);font-size:14.5px;cursor:pointer;}',
    '.fc-pdf-row{display:flex;gap:8px;}.fc-pdf-row .fc-btn{margin-top:0;flex:1;}',
    '.fc-btn.ghost{background:transparent;}',
    '.fc-btn.busy{opacity:.55;pointer-events:none;}',
    '.fc-method-t{font-size:13.8px;line-height:1.65;color:var(--dim);}'
  ].join('');

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenFSCarta = function () {
    _year = null;                 // al entrar siempre se ve el año en curso
    render();
    navPush('scr-fscarta', EN() ? 'Feng Shui Chart' : 'Carta Feng Shui');
  };

  var CELL = {
    icon: '🗺️', bg: 'rgba(90,170,240,.14)', info: 'fsc-carta',
    es: 'Carta Feng Shui', en: 'Feng Shui Chart',
    sEs: 'Tu casa medida con tu BaZi: amor, dinero, salud, hogar',
    sEn: 'Your home measured with your BaZi: love, money, health, home'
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
