/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Cartas de Hoy 今日牌
   ───────────────────────────────────────────────────────────────────────
   Un mazo de ~15 recomendaciones PRÁCTICAS para el día de hoy, calculadas
   contra la carta del usuario. Una carta a la vez: se guarda o se descarta.

   Todo sale de cálculos reales (energía del día, Dios Útil, Kua, oficial
   del día, estrellas anuales, hexagrama). Por eso el badge de impacto se
   deriva del número, no de un adjetivo elegido a mano.

   REGLA DE ORO: nada en el pipeline de datos puede leer la hora actual ni
   Math.random(). Si no, recargar a otra hora rebaraja el mazo.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang === 'en'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function elName(e) { return (typeof elementName === 'function') ? elementName(e) : e; }
  function anName(a) { return (typeof animalName === 'function') ? animalName(a) : a; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function has(fn) { return typeof window[fn] === 'function'; }

  var FREE_CARDS = 3;
  var DECK_SIZE = 15;

  // ── Determinismo ──────────────────────────────────────────────────────
  function daySeed(c, y, m, d) {
    var base = y * 10000 + m * 100 + d;
    if (c) base = base * 31 + c.dp.si * 12 + c.dp.bi;
    return base >>> 0;
  }
  function hash(seed, id) {
    var h = seed >>> 0;
    for (var i = 0; i < id.length; i++) h = (((h << 5) - h) + id.charCodeAt(i)) >>> 0;
    return h;
  }
  function pickFrom(seed, arr) { return arr[hash(seed, 'p') % arr.length]; }

  // ── Impacto: distancia al promedio, con signo ─────────────────────────
  function impactFrom(score) {
    var dev = Math.abs(score - 50);
    return { imp: Math.round(50 + dev), dir: score >= 50 ? 'up' : 'down' };
  }
  function levelOf(imp) {
    if (imp >= 82) return 'critical';
    if (imp >= 68) return 'high';
    if (imp >= 54) return 'medium';
    return 'low';
  }
  var LEVEL_TXT = {
    critical: { es: 'Impacto muy alto', en: 'Very high impact' },
    high: { es: 'Impacto alto', en: 'High impact' },
    medium: { es: 'Impacto medio', en: 'Medium impact' },
    low: { es: 'Matiz del día', en: 'Nuance of the day' }
  };
  var FAM_TXT = {
    TIEMPO: { es: 'TIEMPO', en: 'TIMING' }, DINERO: { es: 'DINERO', en: 'MONEY' },
    CUERPO: { es: 'CUERPO', en: 'BODY' }, VINCULOS: { es: 'VÍNCULOS', en: 'PEOPLE' },
    ESPACIO: { es: 'ESPACIO', en: 'SPACE' }, ELEMENTO: { es: 'ELEMENTO', en: 'ELEMENT' },
    ORACULO: { es: 'ORÁCULO', en: 'ORACLE' }
  };
  function levelColor(lv, dir) {
    if (lv === 'critical') return dir === 'down' ? '#f05f6d' : 'var(--gold)';
    if (lv === 'high') return dir === 'down' ? '#e0a04a' : '#5bcc8a';
    if (lv === 'medium') return '#5aaaf0';
    return 'var(--dim)';
  }
  function dirIcon(d) { return d === 'up' ? '🚀' : d === 'down' ? '⚠' : '◆'; }

  // ── Contexto del día ──────────────────────────────────────────────────
  var _monthCache = {};

  function hourRows(c, todayBi) {
    if (!has('baziHourScore')) return [];
    var out = [];
    for (var bi = 0; bi < 12; bi++) out.push({ bi: bi, s: window.baziHourScore(c, bi, todayBi) });
    return out;
  }

  // Máximo y mínimo de overall del mes. Son ~30 buildEnergyDay, así que se
  // cachea por mes+perfil: en un móvil lento no conviene repetirlo por render.
  function monthExtremes(ctx) {
    var key = ctx.y + '-' + ctx.m + '|' + pid();
    if (_monthCache[key]) return _monthCache[key];
    var days = new Date(ctx.y, ctx.m, 0).getDate(), best = null, worst = null;
    for (var d = 1; d <= days; d++) {
      var e;
      try { e = buildEnergyDay(ctx.c, ctx.y, ctx.m, d); } catch (err) { continue; }
      if (!best || e.overall > best.v) best = { d: d, v: e.overall };
      if (!worst || e.overall < worst.v) worst = { d: d, v: e.overall };
    }
    var r = { best: best, worst: worst };
    _monthCache[key] = r;
    return r;
  }

  function buildCtx() {
    var c = chart(); if (!c) return null;
    var n = new Date(), y = n.getFullYear(), m = n.getMonth() + 1, d = n.getDate();
    var di, e, mBi;
    try {
      di = dayIndex(y, m, d);
      e = buildEnergyDay(c, y, m, d);
      mBi = monthPillar(m, d, yearPillar(y, m, d).si, y).bi;
    } catch (err) { return null; }
    var ctx = {
      en: EN(), c: c, y: y, m: m, d: d, di: di, bi: di % 12, si: di % 10,
      e: e, mBi: mBi,
      ys: has('baziYongShen') ? window.baziYongShen(c) : null,
      kua: has('baziKua') ? window.baziKua() : null,
      fly: (has('baziFlyGrid') && has('baziAnnualStar')) ? window.baziFlyGrid(window.baziAnnualStar(y), true) : null,
      jc: (window.baziJianChu) ? window.baziJianChu[((di % 12) - mBi + 12) % 12] : null,
      jcIdx: ((di % 12) - mBi + 12) % 12,
      dayKW: (typeof getKongWang === 'function') ? getKongWang(di) : [],
      hours: hourRows(c, di % 12),
      seed: daySeed(c, y, m, d)
    };
    ctx.recipe = (ctx.ys && window.baziRecipe) ? window.baziRecipe[ctx.ys.primary] : null;
    return ctx;
  }

  function T(o, en) { return o ? (en ? o.en : o.es) : ''; }

  // Cada carta se construye en los DOS idiomas a la vez, así que no se puede
  // usar animalName()/elementName(): esos leen el idioma global y dejarían
  // nombres en español dentro del texto en inglés ("Seek a Cabra").
  function anL(bi, en) {
    var es = BRANCH_ANIMAL[bi];
    if (!en) return es;
    return (typeof ANIMAL_NAMES_EN !== 'undefined' && ANIMAL_NAMES_EN[es]) ? ANIMAL_NAMES_EN[es] : es;
  }
  function elL(el, en) {
    if (!en) return el;
    return (typeof ELEMENT_NAMES_EN !== 'undefined' && ELEMENT_NAMES_EN[el]) ? ELEMENT_NAMES_EN[el] : el;
  }

  // Concordancia: Rata, Serpiente y Cabra son femeninos en español; y en inglés
  // "Ox" pide "an". Sin esto sale "un Cabra" / "a Ox".
  var FEM_BI = { 0: 1, 5: 1, 7: 1 };
  function unAn(bi, en) {
    var a = anL(bi, en);
    if (en) return (/^[AEIOU]/i.test(a) ? 'an ' : 'a ') + a;
    return (FEM_BI[bi] ? 'una ' : 'un ') + a;
  }

  // Horas en que una persona está despierta. La mejor hora del día puede caer a
  // las 3 de la mañana: el puntaje es correcto, pero recomendar agendar algo
  // importante ahí no sirve de nada. Se recomienda dentro de 05:00–22:59.
  function wakingRows(rows) {
    var w = rows.filter(function (r) { return r.bi >= 3; });
    return w.length ? w : rows;
  }
  function dirLabel(d, en) {
    var M = { N: ['Norte', 'North'], NE: ['Noreste', 'Northeast'], E: ['Este', 'East'], SE: ['Sureste', 'Southeast'],
      S: ['Sur', 'South'], SO: ['Suroeste', 'Southwest'], O: ['Oeste', 'West'], NO: ['Noroeste', 'Northwest'],
      centro: ['Centro', 'Center'] };
    return M[d] ? M[d][en ? 1 : 0] : d;
  }
  function palaceOf(grid, star) {
    if (!grid) return null;
    for (var k in grid) if (grid[k] === star) return k;
    return null;
  }
  function howTo(en, items) {
    return '<div class="tc-how"><b>' + (en ? 'Do it like this:' : 'Hazlo así:') + '</b><ul>' +
      items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div>';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  LAS CARTAS · cada builder devuelve un objeto o null si no aplica hoy
  // ═══════════════════════════════════════════════════════════════════
  var BUILDERS = [];
  function card(fn) { BUILDERS.push(fn); }

  // 1 · Tono general del día
  card(function (ctx) {
    var s = ctx.e.overall, i = impactFrom(s), en = ctx.en;
    var ti, sub, bo;
    if (s >= 80) {
      ti = { es: 'Empuja hoy: es de tus mejores días', en: 'Push today: one of your best days' };
      sub = { es: 'La energía del día va contigo, no contra ti.', en: 'The day\'s energy runs with you, not against you.' };
      bo = { es: 'Estos días no son tantos al mes. Lo que llevas posponiendo por miedo — la llamada, la propuesta, la conversación — hoy sale con menos fricción.', en: 'There are not many of these in a month. What you have been postponing out of fear — the call, the pitch, the conversation — meets less friction today.' };
    } else if (s >= 52) {
      ti = { es: 'Día parejo: cumple, no estrenes', en: 'Even day: deliver, do not launch' };
      sub = { es: 'Ni viento a favor ni en contra.', en: 'No tailwind, no headwind.' };
      bo = { es: 'Un día así rinde en lo que ya está andando. Avanza pendientes, cierra lo abierto y guarda los estrenos para un día con más empuje.', en: 'A day like this pays off on what is already moving. Advance loose ends, close what is open, and save launches for a day with more push.' };
    } else {
      ti = { es: 'Hoy conserva, no expandas', en: 'Conserve today, do not expand' };
      sub = { es: 'La energía del día te pide bajar el ritmo.', en: 'The day\'s energy asks you to slow down.' };
      bo = { es: 'No es un día maldito, es un día de mantenimiento. Ordena, descansa y pospón lo que necesite tu mejor versión.', en: 'Not a cursed day, a maintenance day. Tidy up, rest, and postpone whatever needs your best self.' };
    }
    return { id: 'dia-general', fam: 'TIEMPO', imp: i.imp, dir: i.dir, ti: ti, sub: sub, pin: 'first',
      bo: { es: bo.es + howTo(false, s >= 52 ? ['Escoge <b>una sola</b> cosa importante y hazla temprano.', 'Revisa tu mejor hora en la carta de horas.'] : ['Baja una expectativa hoy, no tres.', 'Cierra el día antes de lo normal.']),
        en: bo.en + howTo(true, s >= 52 ? ['Pick <b>one</b> important thing and do it early.', 'Check your best hour in the timing card.'] : ['Lower one expectation today, not three.', 'Close the day earlier than usual.']) },
      meta: (en ? 'Day energy: ' : 'Energía del día: ') + s + '/100' };
  });

  // 2 · La mejor hora
  card(function (ctx) {
    if (!ctx.hours.length) return null;
    var best = wakingRows(ctx.hours).slice().sort(function (a, b) { return b.s - a.s; })[0];
    var i = impactFrom(best.s); i.dir = 'up';
    var rango = HOUR_RANGES[best.bi];
    var usoEs = window.baziHourUse ? T(window.baziHourUse[best.bi], false) : '';
    var usoEn = window.baziHourUse ? T(window.baziHourUse[best.bi], true) : '';
    return { id: 'hora-oro', fam: 'TIEMPO', imp: i.imp, dir: 'up',
      ti: { es: 'Agenda lo difícil de ' + rango, en: 'Schedule the hard thing for ' + rango },
      sub: { es: 'Hora del ' + anL(best.bi, false) + ' — tu mejor franja de hoy.', en: anL(best.bi, true) + ' hour — your best window today.' },
      bo: { es: usoEs + ' Esta franja se calcula cruzando tu Maestro del Día con la rama de hoy, así que mañana será otra.' + howTo(false, ['Bloquea esa franja en tu calendario <b>ahora</b>.', 'Mete ahí la llamada o la decisión que más pesa.']),
        en: usoEn + ' This window comes from crossing your Day Master with today\'s branch, so tomorrow it will be another.' + howTo(true, ['Block that window in your calendar <b>now</b>.', 'Put the heaviest call or decision inside it.']) },
      meta: (ctx.en ? 'Hour score: ' : 'Puntaje de la hora: ') + best.s + '/100' };
  });

  // 3 · La hora a evitar
  card(function (ctx) {
    if (!ctx.hours.length) return null;
    var worst = wakingRows(ctx.hours).slice().sort(function (a, b) { return a.s - b.s; })[0];
    var i = impactFrom(worst.s); i.dir = 'down';
    var rango = HOUR_RANGES[worst.bi];
    return { id: 'hora-nula', fam: 'TIEMPO', imp: i.imp, dir: 'down',
      ti: { es: 'No firmes ni discutas de ' + rango, en: 'Do not sign or argue between ' + rango },
      sub: { es: 'Tu franja más floja de hoy.', en: 'Your weakest window today.' },
      bo: { es: 'No significa que te vaya a pasar algo malo: significa que en esa franja tu juicio y tu paciencia rinden menos. Es mala hora para decidir, buena para tareas mecánicas.' + howTo(false, ['Mueve cualquier junta tensa fuera de esa franja.', 'Úsala para trámites, correos y orden.']),
        en: 'It does not mean something bad will happen: it means your judgment and patience yield less in that window. Bad hour to decide, good for mechanical work.' + howTo(true, ['Move any tense meeting out of that window.', 'Use it for paperwork, email and tidying.']) },
      meta: (ctx.en ? 'Hour score: ' : 'Puntaje de la hora: ') + worst.s + '/100' };
  });

  // 4 · Oficial del día (建除)
  card(function (ctx) {
    if (!ctx.jc) return null;
    var jc = ctx.jc, q = jc[5], i = impactFrom(q);
    var nombre = ctx.en ? jc[2] : jc[1].split(' · ')[1];
    return { id: 'jianchu-hoy', fam: 'TIEMPO', imp: i.imp, dir: i.dir,
      ti: { es: 'Hoy es día de ' + jc[0] + ' ' + (jc[1].split(' · ')[1]), en: 'Today is a ' + jc[0] + ' ' + jc[2] + ' day' },
      sub: { es: 'Uno de los Doce Oficiales del calendario chino.', en: 'One of the Twelve Day Officers of the Chinese calendar.' },
      bo: { es: jc[3] + ' Este ciclo de doce rota día con día y es la base de los almanaques chinos de pared.' + howTo(false, [q >= 66 ? 'Aprovecha: hoy el calendario te acompaña.' : 'Ojo: hoy el calendario no ayuda para todo.', 'Cruza esto con tu mejor hora antes de agendar.']),
        en: jc[4] + ' This cycle of twelve rotates daily and is the backbone of Chinese wall almanacs.' + howTo(true, [q >= 66 ? 'Use it: the calendar is with you today.' : 'Careful: the calendar does not help with everything today.', 'Cross this with your best hour before scheduling.']) },
      meta: nombre + ' · ' + q + '/100' };
  });

  // 5 · Color de hoy
  card(function (ctx) {
    if (!ctx.ys || !ctx.recipe) return null;
    var r = ctx.recipe, en = ctx.en;
    var idx = hash(ctx.seed, 'color') % r.colors.length;
    var colorEs = r.colors[idx], colorEn = r.colorsEn[idx];
    var imp = 62;
    if (ctx.e.stemEl === ctx.ys.worst || ctx.e.branchEl === ctx.ys.worst) imp += 12;
    if (ctx.e.stemEl === ctx.ys.primary || ctx.e.branchEl === ctx.ys.primary) imp += 8;
    return { id: 'color-hoy', fam: 'ELEMENTO', imp: imp, dir: 'up', ac: r.hex[idx],
      ti: { es: 'Ponte algo ' + colorEs.toLowerCase() + ' hoy', en: 'Wear something ' + colorEn.toLowerCase() + ' today' },
      sub: { es: 'Refuerza tu ' + elL(ctx.ys.primary, false) + ', el elemento que te alimenta.', en: 'It reinforces your ' + elL(ctx.ys.primary, true) + ', the element that feeds you.' },
      bo: { es: 'De toda tu receta personal, el color es la palanca más constante: lo traes puesto todo el día sin pensarlo. No hace falta vestirse entero de ese color — basta con que esté presente.' + howTo(false, ['Una prenda, un accesorio o la funda del teléfono.', 'Si hoy tienes algo importante, que sea visible.']),
        en: 'Of your whole prescription, color is the steadiest lever: you wear it all day without thinking. You do not need to dress head to toe — it just needs to be present.' + howTo(true, ['One garment, an accessory or your phone case.', 'If today matters, make it visible.']) },
      meta: elName(ctx.ys.primary) + ' ' + (typeof ECHR !== 'undefined' ? ECHR[ctx.ys.primary] : '') };
  });

  // 6 · Dirección para hoy, según el área más floja
  card(function (ctx) {
    if (!ctx.kua || !ctx.kua.data) return null;
    var k = ctx.kua.data, e = ctx.e, en = ctx.en;
    var subs = [{ n: 'money', v: e.money, d: k.sq }, { n: 'health', v: e.health, d: k.ty }, { n: 'love', v: e.love, d: k.yn }];
    var peor = subs.slice().sort(function (a, b) { return a.v - b.v; })[0];
    var i = impactFrom(100 - peor.v); if (i.imp > 78) i.imp = 78;
    var area = { money: ['el dinero', 'money'], health: ['la salud', 'health'], love: ['los vínculos', 'relationships'] }[peor.n];
    return { id: 'direccion-hoy', fam: 'ESPACIO', imp: i.imp, dir: 'up',
      ti: { es: 'Trabaja mirando al ' + dirLabel(peor.d, false) + ' hoy', en: 'Work facing ' + dirLabel(peor.d, true) + ' today' },
      sub: { es: 'Es tu dirección de refuerzo para ' + area[0] + ', que hoy va floja.', en: 'Your support direction for ' + area[1] + ', which is weak today.' },
      bo: { es: 'Sale de tu número Kua ' + ctx.kua.k + '. La dirección hacia la que <em>miras</em> mientras trabajas pesa más que dónde esté el mueble, porque son horas seguidas.' + howTo(false, ['Gira la silla o cámbiate de lado de la mesa.', 'Si no puedes, al menos siéntate así en la junta importante.']),
        en: 'It comes from your Kua number ' + ctx.kua.k + '. The direction you <em>face</em> while working matters more than where the desk sits, because it is hours on end.' + howTo(true, ['Turn the chair or switch sides of the table.', 'If you cannot, at least sit that way in the meeting that matters.']) },
      meta: 'Kua ' + ctx.kua.k + ' · ' + (en ? area[1] : area[0]) + ' ' + peor.v + '/100' };
  });

  // 7 · Sector a activar (estrella 9 anual)
  card(function (ctx) {
    if (!ctx.fly) return null;
    var pal = palaceOf(ctx.fly, 9); if (!pal || pal === 'centro') return null;
    var imp = (ctx.kua && ctx.kua.data && ctx.kua.data.sq === pal) ? 80 : 66;
    return { id: 'sector-oro', fam: 'ESPACIO', imp: imp, dir: 'up',
      ti: { es: 'Enciende luz 10 minutos en el ' + dirLabel(pal, false), en: 'Turn on a light for 10 minutes in the ' + dirLabel(pal, true) },
      sub: { es: 'Ahí cayó la Estrella 9 este año — la que reina ahora.', en: 'Star 9 landed there this year — the one reigning now.' },
      bo: { es: 'La 9 Púrpura es la estrella del periodo actual (2024-2043): fama, alegría y multiplicación. Se activa con luz, color cálido y presencia humana.' + howTo(false, ['Párate en el centro de tu casa con la brújula y ubica ese rumbo.', 'Luz brillante, algo rojo o púrpura, y pasa tiempo ahí.']),
        en: 'The 9 Purple is the star of the current period (2024-2043): fame, joy and multiplication. It activates with light, warm color and human presence.' + howTo(true, ['Stand at the center of your home with a compass and find that heading.', 'Bright light, something red or purple, and spend time there.']) },
      meta: (ctx.en ? 'Star 9 in ' : 'Estrella 9 en ') + dirLabel(pal, ctx.en) };
  });

  // 8 · Gente de hoy
  card(function (ctx) {
    var en = ctx.en;
    var aliadoBi = has('baziLiuHePartner') ? window.baziLiuHePartner(ctx.bi) : null;
    var chocaBi = (ctx.bi + 6) % 12;
    var afin = 50;
    try { afin = energyBranchAffinity(ctx.bi, ctx.c.dp.bi); } catch (e) { }
    var i = impactFrom(afin);
    return { id: 'persona-hoy', fam: 'VINCULOS', imp: i.imp, dir: i.dir,
      ti: aliadoBi != null
        ? { es: 'Busca ' + unAn(aliadoBi, false) + ', evita cerrar con ' + unAn(chocaBi, false),
            en: 'Seek ' + unAn(aliadoBi, true) + ', avoid closing with ' + unAn(chocaBi, true) }
        : { es: 'Hoy manda el ' + anL(ctx.bi, false), en: 'Today the ' + anL(ctx.bi, true) + ' rules' },
      sub: { es: 'Hoy es día de ' + anL(ctx.bi, false) + '.', en: 'Today is a ' + anL(ctx.bi, true) + ' day.' },
      bo: { es: 'El animal del día forma armonía con uno de los doce y choque con su opuesto. No es que la persona sea buena o mala: es que hoy el trato con ese perfil fluye o se traba.' + howTo(false, ['Si tienes que pedir algo, pídeselo a ' + unAn(aliadoBi != null ? aliadoBi : ctx.bi, false) + '.', 'Con ' + unAn(chocaBi, false) + ', hoy escucha más y decide menos.']),
        en: 'The day animal harmonizes with one of the twelve and clashes with its opposite. It is not that the person is good or bad: it is that dealings with that profile flow or jam today.' + howTo(true, ['If you must ask for something, ask ' + unAn(aliadoBi != null ? aliadoBi : ctx.bi, true) + '.', 'With ' + unAn(chocaBi, true) + ', listen more and decide less today.']) },
      meta: (typeof BRANCHES !== 'undefined' ? BRANCHES[ctx.bi] : '') + ' · ' + anL(ctx.bi, en) };
  });

  // 9 · Hexagrama del día
  card(function (ctx) {
    if (!has('baziDailyHex') || !window.baziIChingData) return null;
    var dh;
    try { dh = window.baziDailyHex(); } catch (e) { return null; }
    var n = dh.hex.num, d = window.baziIChingData[n];
    var deep = window.baziIChingDeep ? window.baziIChingDeep[n] : null;
    if (!d) return null;
    var imgEs = deep ? deep[0] : '', imgEn = deep ? deep[1] : '';
    return { id: 'hexagrama-hoy', fam: 'ORACULO', imp: 64 + dh.changing.length * 4, dir: 'flat', pin: 'last',
      ti: { es: 'El oráculo de hoy: ' + d[2], en: 'Today\'s oracle: ' + d[3] },
      sub: { es: 'Hexagrama ' + n + ' · ' + d[0] + ' ' + d[1], en: 'Hexagram ' + n + ' · ' + d[0] + ' ' + d[1] },
      bo: { es: '<em>' + imgEs + '</em><br><br>' + d[4] + howTo(false, ['Léelo despacio: no es una orden, es una imagen.', dh.changing.length ? 'Tiene ' + dh.changing.length + ' línea(s) mutante(s): la situación está a punto de moverse.' : 'Sin líneas mutantes: la situación es estable.']),
        en: '<em>' + imgEn + '</em><br><br>' + d[5] + howTo(true, ['Read it slowly: it is not an order, it is an image.', dh.changing.length ? 'It has ' + dh.changing.length + ' changing line(s): the situation is about to move.' : 'No changing lines: the situation is stable.']) },
      meta: d[0] + ' ' + n + '/64' };
  });

  // 10 · Sabor / comida
  card(function (ctx) {
    if (!ctx.recipe) return null;
    var r = ctx.recipe, en = ctx.en;
    var saborEs = r.flavor.split('·')[0].trim(), saborEn = r.flavorEn.split('·')[0].trim();
    return { id: 'sabor-hoy', fam: 'CUERPO', imp: 52, dir: 'flat',
      ti: { es: 'Come ' + saborEs.toLowerCase() + ' hoy', en: 'Eat ' + saborEn.toLowerCase() + ' today' },
      sub: { es: 'El sabor que refuerza tu ' + elL(ctx.ys.primary, false) + '.', en: 'The flavor that reinforces your ' + elL(ctx.ys.primary, true) + '.' },
      bo: { es: r.flavor + '<br><br>Es la palanca más suave de tu receta: se trata de <em>incluir</em> ese sabor en la semana, no de comer solo eso. Y que quede claro, esto es tradición, no nutrición.' + howTo(false, ['Métele ese sabor a una comida de hoy.', 'Si tienes una condición médica, manda tu doctor.']),
        en: r.flavorEn + '<br><br>It is the gentlest lever in your prescription: it is about <em>including</em> that flavor in the week, not eating only that. And to be clear, this is tradition, not nutrition.' + howTo(true, ['Work that flavor into one meal today.', 'If you have a medical condition, your doctor decides.']) },
      meta: en ? r.organEn : r.organ };
  });

  // 11 · Número del día
  card(function (ctx) {
    if (!ctx.recipe) return null;
    var nums = ctx.recipe.numbers, n = nums[hash(ctx.seed, 'num') % nums.length];
    return { id: 'numero-hoy', fam: 'ELEMENTO', imp: 51, dir: 'flat',
      ti: { es: 'Tu número de hoy es el ' + n, en: 'Your number today is ' + n },
      sub: { es: 'Del elemento que te alimenta.', en: 'From the element that feeds you.' },
      bo: { es: 'Cada elemento tiene números asociados. Se usan donde puedes elegir sin que te cueste nada: cuántas plantas pones, qué asiento tomas, cuántas cosas agrupas.' + howTo(false, ['Úsalo si hoy tienes que elegir entre opciones parejas.', 'Es lo más ligero de la receta: no decidas nada importante con esto.']),
        en: 'Each element has associated numbers. Use them where choosing costs nothing: how many plants, which seat, how many things you group.' + howTo(true, ['Use it if you must choose between equal options today.', 'It is the lightest part of the prescription: do not decide anything important with it.']) },
      meta: (ctx.en ? 'Numbers: ' : 'Números: ') + nums.join(' · ') };
  });

  // ── Condicionales ─────────────────────────────────────────────────────

  // 12 · Día vacío
  card(function (ctx) {
    var c = ctx.c, en = ctx.en;
    var tuVacio = c.kongWang && c.kongWang.indexOf(ctx.bi) > -1;
    var vacioDia = ctx.dayKW && ctx.dayKW.indexOf(c.dp.bi) > -1;
    if (!tuVacio && !vacioDia) return null;
    if (tuVacio) {
      return { id: 'kongwang-hoy', fam: 'TIEMPO', imp: 84, dir: 'down',
        ti: { es: 'Día vacío: aplaza lo definitivo', en: 'Void day: postpone anything final' },
        sub: { es: 'Hoy cae en tu Kong Wang 空亡 natal.', en: 'Today falls in your natal Kong Wang 空亡.' },
        bo: { es: 'Las ramas vacías son las dos que le faltan a tu decena del ciclo de sesenta. Cuando el día cae ahí, el esfuerzo tiende a no cuajar: las cosas se hacen y luego se deshacen.' + howTo(false, ['Nada de firmas, mudanzas ni promesas grandes.', 'Es buen día para estudiar, ordenar y lo espiritual.']),
          en: 'Void branches are the two missing from your decade in the sixty-cycle. When the day lands there, effort tends not to stick: things get done and then undone.' + howTo(true, ['No signatures, no moving, no big promises.', 'A good day for study, tidying and inner work.']) },
        meta: (typeof BRANCHES !== 'undefined' ? BRANCHES[ctx.bi] : '') + ' 空亡' };
    }
    return { id: 'kongwang-hoy', fam: 'TIEMPO', imp: 72, dir: 'down',
      ti: { es: 'Hoy no te van a ver: no te expongas', en: 'You will not be seen today: do not expose yourself' },
      sub: { es: 'Tu rama cae en el vacío del día.', en: 'Your branch falls in the day\'s void.' },
      bo: { es: 'Es el vacío al revés: no es que tu esfuerzo se deshaga, es que hoy pasa desapercibido. Presentarte, pedir reconocimiento o lanzar algo hoy rinde poco.' + howTo(false, ['Guarda el lanzamiento para otro día.', 'Aprovecha para trabajar sin interrupciones.']),
        en: 'It is the void in reverse: your effort does not unravel, it goes unnoticed. Presenting, asking for recognition or launching today yields little.' + howTo(true, ['Save the launch for another day.', 'Use it to work without interruptions.']) },
      meta: '空亡' };
  });

  // 13 · Choque de rama
  card(function (ctx) {
    var c = ctx.c, op = (ctx.bi + 6) % 12;
    var esDia = op === c.dp.bi, esAnio = op === c.yp.bi;
    if (!esDia && !esAnio) return null;
    var miBi = esDia ? c.dp.bi : c.yp.bi;
    var aliadoBi = has('baziLiuHePartner') ? window.baziLiuHePartner(miBi) : null;
    var franja = aliadoBi != null ? HOUR_RANGES[aliadoBi] : null;
    return { id: 'choque-rama', fam: 'VINCULOS', imp: esDia ? 88 : 72, dir: 'down',
      ti: { es: 'Hoy choca con tu ' + anL(miBi, false) + ': baja la velocidad', en: 'Today clashes with your ' + anL(miBi, true) + ': slow down' },
      sub: { es: esDia ? 'Choque 冲 contra tu Rama del Día — el más personal.' : 'Choque 冲 contra tu signo del año.', en: esDia ? 'Clash 冲 against your Day Branch — the most personal one.' : 'Clash 冲 against your year sign.' },
      bo: { es: 'El choque son dos ramas opuestas empujándose. Se siente como fricción, prisa y discusiones que salen de la nada. No es desgracia: es que hoy todo cuesta un poco más de lo normal.' + howTo(false, ['Deja para mañana lo irreversible.', 'Maneja y camina con más cuidado del normal.'].concat(aliadoBi != null ? ['Trae algo del ' + anL(aliadoBi, false) + ' o usa su franja (' + franja + '): es tu mitigación.'] : [])),
        en: 'A clash is two opposite branches pushing. It feels like friction, rush and arguments out of nowhere. Not disaster: everything just costs a bit more today.' + howTo(true, ['Leave the irreversible for tomorrow.', 'Drive and walk with more care than usual.'].concat(aliadoBi != null ? ['Carry something of the ' + anL(aliadoBi, true) + ' or use its window (' + franja + '): that is your mitigation.'] : [])) },
      meta: (typeof BRANCHES !== 'undefined' ? BRANCHES[ctx.bi] + ' 冲 ' + BRANCHES[esDia ? c.dp.bi : c.yp.bi] : '') };
  });

  // 14 · Armonía de seis
  card(function (ctx) {
    if (!has('baziLiuHePartner')) return null;
    var c = ctx.c, p = window.baziLiuHePartner(ctx.bi);
    var esDia = p === c.dp.bi, esAnio = p === c.yp.bi;
    if (!esDia && !esAnio) return null;
    return { id: 'armonia-hoy', fam: 'VINCULOS', imp: esDia ? 82 : 68, dir: 'up',
      ti: { es: 'Hoy alguien te dice que sí: pide', en: 'Someone says yes today: ask' },
      sub: { es: 'El día forma Armonía de Seis 六合 con tu carta.', en: 'The day forms a Six Harmony 六合 with your chart.' },
      bo: { es: 'De las doce ramas, exactamente una armoniza con la tuya, y hoy es esa. Es la relación más suave del sistema: las cosas se destraban sin que tengas que forzarlas.' + howTo(false, ['Pide el aumento, el favor o la cita hoy.', 'Retoma esa conversación que quedó a medias.']),
        en: 'Of the twelve branches, exactly one harmonizes with yours, and today is that one. It is the gentlest relationship in the system: things unjam without forcing.' + howTo(true, ['Ask for the raise, the favor or the date today.', 'Pick up that conversation that stalled.']) },
      meta: (typeof BRANCHES !== 'undefined' ? BRANCHES[ctx.bi] + ' 六合 ' + BRANCHES[esDia ? c.dp.bi : c.yp.bi] : '') };
  });

  // 15 · Dios Útil activo
  card(function (ctx) {
    if (!ctx.ys) return null;
    var st = ctx.e.stemEl === ctx.ys.primary, br = ctx.e.branchEl === ctx.ys.primary;
    if (!st && !br) return null;
    var imp = (st && br) ? 86 : st ? 78 : 70;
    var r = ctx.recipe;
    return { id: 'diosutil-activo', fam: 'ELEMENTO', imp: imp, dir: 'up',
      ti: { es: 'Tu elemento de suerte está en el aire hoy', en: 'Your lucky element is in the air today' },
      sub: { es: elL(ctx.ys.primary, false) + ' — tu Dios Útil — aparece en el día.', en: elL(ctx.ys.primary, true) + ' — your Useful God — shows up in the day.' },
      bo: { es: 'Tu Dios Útil es el elemento que tu carta necesita para funcionar. Hoy el propio día lo trae, así que todo lo que hagas en esa dirección rinde el doble.' + (r ? '<br><br>' + r.habit : '') + howTo(false, ['Hoy es el día para lo que llevas posponiendo.', 'Vístete de tu color y trabaja mirando a tu dirección.']),
        en: 'Your Useful God is the element your chart needs to work. Today the day itself brings it, so anything you do in that direction pays double.' + (r ? '<br><br>' + r.habitEn : '') + howTo(true, ['Today is the day for what you keep postponing.', 'Wear your color and work facing your direction.']) },
      meta: elName(ctx.ys.primary) + ' ' + (st && br ? '(tallo + rama)' : st ? '(tallo)' : '(rama)') };
  });

  // 16 · Exceso del elemento que drena
  card(function (ctx) {
    if (!ctx.ys) return null;
    var st = ctx.e.stemEl === ctx.ys.worst, br = ctx.e.branchEl === ctx.ys.worst;
    if (!st && !br) return null;
    var r = ctx.recipe, en = ctx.en;
    var colEs = r ? r.colors[0] : '', colEn = r ? r.colorsEn[0] : '';
    var dirEs = r ? r.dirs[0] : '', dirEn = r ? r.dirsEn[0] : '';
    return { id: 'diosutil-exceso', fam: 'ELEMENTO', imp: 74, dir: 'down',
      ti: { es: 'Hoy sobra ' + elL(ctx.ys.worst, false) + ': compénsalo', en: 'Too much ' + elL(ctx.ys.worst, true) + ' today: balance it' },
      sub: { es: 'El día trae justo el elemento que te desequilibra.', en: 'The day brings exactly the element that unbalances you.' },
      bo: { es: 'No es que el día sea malo: es que hoy viene cargado de lo que tú ya tienes de sobra. Se siente como pesadez, terquedad o cansancio sin causa.' + howTo(false, [colEs ? 'Ponte ' + colEs.toLowerCase() + ' para contrapesar.' : 'Usa el color de tu Dios Útil.', dirEs ? 'Trabaja mirando al ' + dirEs + '.' : 'Mira hacia tu dirección favorable.', 'No tomes hoy decisiones desde la frustración.']),
        en: 'Not that the day is bad: it comes loaded with what you already have in excess. It feels like heaviness, stubbornness or unexplained fatigue.' + howTo(true, [colEn ? 'Wear ' + colEn.toLowerCase() + ' to counterweight.' : 'Use your Useful God color.', dirEn ? 'Work facing ' + dirEn + '.' : 'Face your favorable direction.', 'Do not make decisions from frustration today.']) },
      meta: elName(ctx.ys.worst) + ' ' + (typeof ECHR !== 'undefined' ? ECHR[ctx.ys.worst] : '') };
  });

  // 17 · Sector prohibido (5 amarilla)
  card(function (ctx) {
    if (!ctx.fly) return null;
    var pal = palaceOf(ctx.fly, 5); if (!pal || pal === 'centro') return null;
    var choca = ctx.kua && ctx.kua.data && (ctx.kua.data.sq === pal || ctx.kua.data.ty === pal);
    return { id: 'sector-prohibido', fam: 'ESPACIO', imp: choca ? 88 : 70, dir: 'down',
      ti: choca ? { es: 'La 5 Amarilla cayó en tu mejor sector', en: 'The 5 Yellow landed in your best sector' }
        : { es: 'No muevas nada en el ' + dirLabel(pal, false), en: 'Do not disturb the ' + dirLabel(pal, true) },
      sub: { es: 'Estrella 5 五黄 este año en el ' + dirLabel(pal, false) + '.', en: 'Star 5 五黄 is in the ' + dirLabel(pal, true) + ' this year.' },
      bo: { es: 'La 5 Amarilla es la más severa de las nueve: accidentes, pérdidas y enfermedad. No se "activa", se deja quieta. Es un aviso <strong>del año entero</strong>, no solo de hoy.' + (choca ? ' Y este año cayó justo en una de tus direcciones buenas, así que conviene tratarla en serio.' : '') + howTo(false, ['Nada de obra, taladro ni excavar ahí este año.', 'Metal pesado: un cuenco de latón o seis monedas.', 'Si es tu recámara, muévete si puedes.']),
        en: 'The 5 Yellow is the harshest of the nine: accidents, loss and illness. You do not "activate" it, you leave it still. This is a warning for <strong>the whole year</strong>, not just today.' + (choca ? ' And this year it landed on one of your good directions, so it is worth treating seriously.' : '') + howTo(true, ['No construction, drilling or digging there this year.', 'Heavy metal: a brass bowl or six coins.', 'If it is your bedroom, move if you can.']) },
      meta: (ctx.en ? 'Star 5 in ' : 'Estrella 5 en ') + dirLabel(pal, ctx.en) };
  });

  // 18 · Dinero
  card(function (ctx) {
    var v = ctx.e.money; if (Math.abs(v - 50) < 12) return null;
    var i = impactFrom(v), up = i.dir === 'up';
    var wealthEl = null;
    try { wealthEl = EL_CONTROLS[STEM_EL[ctx.c.dp.si]]; } catch (e) { }
    return { id: 'dinero-hoy', fam: 'DINERO', imp: i.imp, dir: i.dir,
      ti: up ? { es: 'Cobra, pide y factura hoy', en: 'Collect, ask and invoice today' } : { es: 'Hoy no compres nada grande', en: 'Do not buy anything big today' },
      sub: { es: 'Tu marcador de dinero hoy: ' + v + '/100.', en: 'Your money score today: ' + v + '/100.' },
      bo: { es: (up ? 'El día favorece la entrada de recursos. Las gestiones de cobro y las propuestas económicas encuentran menos resistencia.' : 'El día no favorece las salidas grandes. No es que vayas a perder dinero: es que hoy juzgas mal el valor de las cosas.')
        + (wealthEl ? '<br><br>Tu elemento de riqueza es <b>' + elL(wealthEl, false) + '</b> — el que tu Maestro del Día controla.' : '')
        + howTo(false, up ? ['Manda la factura o el recordatorio de pago hoy.', 'Si ibas a pedir más, pide hoy.'] : ['Posterga la compra grande 48 horas.', 'Revisa dos veces cualquier cifra que firmes.']),
        en: (up ? 'The day favors resources coming in. Collections and financial proposals meet less resistance.' : 'The day does not favor large outflows. Not that you will lose money: today you misjudge the value of things.')
          + (wealthEl ? '<br><br>Your wealth element is <b>' + elL(wealthEl, true) + '</b> — the one your Day Master controls.' : '')
          + howTo(true, up ? ['Send the invoice or the payment reminder today.', 'If you were going to ask for more, ask today.'] : ['Postpone the big purchase 48 hours.', 'Double-check any figure you sign.']) },
      meta: (ctx.en ? 'Money ' : 'Dinero ') + v + '/100' };
  });

  // 19 · Salud
  card(function (ctx) {
    var v = ctx.e.health; if (Math.abs(v - 50) < 12) return null;
    var i = impactFrom(v), up = i.dir === 'up';
    var organ = ctx.recipe ? (ctx.en ? ctx.recipe.organEn : ctx.recipe.organ) : '';
    return { id: 'salud-hoy', fam: 'CUERPO', imp: i.imp, dir: i.dir,
      ti: up ? { es: 'Hoy el cuerpo aguanta carga: úsalo', en: 'Your body takes load today: use it' } : { es: 'Protege tu cuerpo hoy y cierra temprano', en: 'Protect your body today and close early' },
      sub: { es: 'Tu marcador de salud hoy: ' + v + '/100.', en: 'Your health score today: ' + v + '/100.' },
      bo: { es: (up ? 'Buen día para entrenar fuerte, empezar un hábito físico o resolver algo que venías arrastrando por cansancio.' : 'No es un aviso médico: es que hoy tu reserva está baja. Forzar hoy te cuesta dos días.')
        + (organ ? '<br><br>Tu foco corporal: ' + organ : '')
        + howTo(false, up ? ['Mueve el cuerpo hoy, aunque sean 20 minutos.', 'Aprovecha para la cita médica que pospones.'] : ['Duerme antes de lo normal.', 'Baja la intensidad del ejercicio.', 'Si algo te duele, ve al doctor — no a tu carta.']),
        en: (up ? 'A good day to train hard, start a physical habit or resolve something you dragged out of tiredness.' : 'This is not medical advice: your reserve is low today. Forcing it today costs you two days.')
          + (organ ? '<br><br>Your body focus: ' + organ : '')
          + howTo(true, up ? ['Move your body today, even 20 minutes.', 'Use it for the medical appointment you postpone.'] : ['Sleep earlier than usual.', 'Lower the intensity of exercise.', 'If something hurts, see a doctor — not your chart.']) },
      meta: (ctx.en ? 'Health ' : 'Salud ') + v + '/100' };
  });

  // 20 · Amor / vínculos
  card(function (ctx) {
    var v = ctx.e.love; if (Math.abs(v - 50) < 12) return null;
    var i = impactFrom(v), up = i.dir === 'up';
    return { id: 'amor-hoy', fam: 'VINCULOS', imp: i.imp, dir: i.dir,
      ti: up ? { es: 'Habla hoy de lo que llevas callando', en: 'Say today what you have been holding back' } : { es: 'Hoy no plantees el tema pendiente', en: 'Do not raise the pending topic today' },
      sub: { es: 'Tu marcador de vínculos hoy: ' + v + '/100.', en: 'Your relationship score today: ' + v + '/100.' },
      bo: { es: (up ? 'El día abre el canal: lo que digas hoy se recibe mejor de lo que esperas. Sirve igual para una declaración que para una disculpa.' : 'El día cierra el canal. Lo mismo que dirías hoy, mañana se entiende mejor. Hoy la misma frase suena más dura de lo que la piensas.')
        + howTo(false, up ? ['Manda el mensaje que tienes en borradores.', 'Propón el plan: hoy te dicen que sí.'] : ['Guarda la conversación difícil para otro día.', 'Si algo te molesta, escríbelo y no lo mandes todavía.']),
        en: (up ? 'The day opens the channel: what you say lands better than you expect. Works for a declaration as much as an apology.' : 'The day closes the channel. The same thing you would say today reads better tomorrow. Today the same sentence sounds harsher than you mean it.')
          + howTo(true, up ? ['Send the message sitting in your drafts.', 'Propose the plan: today they say yes.'] : ['Save the hard conversation for another day.', 'If something bothers you, write it and do not send it yet.']) },
      meta: (ctx.en ? 'Love ' : 'Amor ') + v + '/100' };
  });

  // 21 · Ritmo del mes — la carta más fuerte cuando aplica
  card(function (ctx) {
    var mx;
    try { mx = monthExtremes(ctx); } catch (e) { return null; }
    if (!mx || !mx.best || !mx.worst) return null;
    var esMax = mx.best.d === ctx.d && mx.best.v > mx.worst.v + 8;
    var esMin = mx.worst.d === ctx.d && mx.best.v > mx.worst.v + 8;
    if (!esMax && !esMin) return null;
    return { id: 'ritmo-mes', fam: 'TIEMPO', imp: esMax ? 90 : 86, dir: esMax ? 'up' : 'down',
      ti: esMax ? { es: 'Hoy es tu mejor día del mes', en: 'Today is your best day of the month' } : { es: 'Hoy es el punto más bajo del mes', en: 'Today is the low point of the month' },
      sub: { es: 'Comparado con los ' + new Date(ctx.y, ctx.m, 0).getDate() + ' días de este mes.', en: 'Compared against all ' + new Date(ctx.y, ctx.m, 0).getDate() + ' days of this month.' },
      bo: { es: (esMax ? 'Se calcularon los treinta y tantos días del mes contra tu carta y hoy salió arriba de todos. No hay muchos días así.' : 'Se calcularon todos los días del mes contra tu carta y hoy salió el más bajo. Mañana ya mejora.')
        + howTo(false, esMax ? ['Si tenías algo guardado esperando el momento, es hoy.', 'No lo desperdicies en tareas que puede hacer cualquiera.'] : ['Hoy no midas tu valor por lo que produzcas.', 'Cancela una cosa. Solo una, pero cáncela.']),
        en: (esMax ? 'All the days of this month were computed against your chart and today came out on top. There are not many days like this.' : 'All the days of this month were computed against your chart and today came out lowest. Tomorrow already improves.')
          + howTo(true, esMax ? ['If you were saving something for the right moment, it is today.', 'Do not waste it on tasks anyone could do.'] : ['Do not measure your worth by output today.', 'Cancel one thing. Just one, but cancel it.']) },
      meta: (ctx.en ? 'Month range: ' : 'Rango del mes: ') + mx.worst.v + '–' + mx.best.v };
  });

  // 22 · Freno de emergencia
  card(function (ctx) {
    if (!(ctx.e.overall < 40 && ctx.e.health < 45)) return null;
    return { id: 'freno', fam: 'CUERPO', imp: 90, dir: 'down',
      ti: { es: 'Cancela algo hoy', en: 'Cancel something today' },
      sub: { es: 'Energía general y salud, las dos abajo.', en: 'General energy and health, both low.' },
      bo: { es: 'Es raro que los dos marcadores caigan juntos. Cuando pasa, empujar sale caro: los errores de hoy se pagan el resto de la semana.' + howTo(false, ['Escoge el compromiso más pesado de hoy y muévelo.', 'No es flojera, es cálculo: mañana rindes el doble.']),
        en: 'It is rare for both markers to drop together. When it happens, pushing is expensive: today\'s mistakes get paid for all week.' + howTo(true, ['Pick today\'s heaviest commitment and move it.', 'This is not laziness, it is arithmetic: tomorrow you deliver double.']) },
      meta: (ctx.en ? 'Energy ' : 'Energía ') + ctx.e.overall + ' · ' + (ctx.en ? 'health ' : 'salud ') + ctx.e.health };
  });

  // ── Selección determinista del mazo ───────────────────────────────────
  function buildDeck(ctx) {
    var cands = [];
    BUILDERS.forEach(function (b) {
      var k = null;
      try { k = b(ctx); } catch (e) { k = null; }
      if (k) cands.push(k);
    });
    cands.forEach(function (k) {
      k.level = levelOf(k.imp);
      k.tb = hash(ctx.seed, k.id);
      if (!k.ac) k.ac = levelColor(k.level, k.dir);
    });
    cands.sort(function (a, b) { return (b.imp - a.imp) || (a.tb - b.tb); });

    // Reparto por familia: evita tres seguidas del mismo tema
    var out = [], defer = [];
    cands.forEach(function (k) {
      if (out.length >= DECK_SIZE) return;
      var n = out.length;
      if (n >= 2 && out[n - 1].fam === k.fam && out[n - 2].fam === k.fam) { defer.push(k); return; }
      out.push(k);
    });
    defer.forEach(function (k) { if (out.length < DECK_SIZE) out.push(k); });

    var first = out.filter(function (k) { return k.pin === 'first'; });
    var last = out.filter(function (k) { return k.pin === 'last'; });
    var mid = out.filter(function (k) { return !k.pin; });
    return first.concat(mid, last);
  }

  // ── Persistencia ──────────────────────────────────────────────────────
  var LS = 'bazi_cards_v1';
  var _store = null, _dirty = false, _flushT = null;

  function pid() {
    var p = (typeof _activeProfileId !== 'undefined' && _activeProfileId) ? _activeProfileId : null;
    if (p) return String(p);
    var c = chart();
    return c ? ('c' + c.dp.si + c.dp.bi + c.yp.si + c.yp.bi) : '_';
  }
  function dayKey() {
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0') + '|' + pid();
  }
  function store() {
    if (_store) return _store;
    try { _store = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { _store = {}; }
    if (!_store || typeof _store !== 'object') _store = {};
    return _store;
  }
  function entry(k) {
    var s = store();
    if (!s[k]) s[k] = { t: Date.now(), s: [], x: [] };
    return s[k];
  }
  function flush() {
    _flushT = null; if (!_dirty) return;
    _dirty = false;
    try { pruneStore(); localStorage.setItem(LS, JSON.stringify(_store)); } catch (e) { }
  }
  function markDirty() {
    _dirty = true;
    if (_flushT) return;
    _flushT = setTimeout(flush, 250);
  }
  function pruneStore() {
    var s = _store, now = Date.now(), D = 86400000, keys = Object.keys(s);
    keys.forEach(function (k) {
      var e = s[k]; if (!e) { delete s[k]; return; }
      var age = (now - (e.t || 0)) / D;
      if (age > 90) { delete s[k]; return; }
      if (age > 14 && (!e.s || !e.s.length)) delete s[k];
    });
    keys = Object.keys(s);
    if (keys.length > 400) {
      keys.sort(function (a, b) { return (s[a].t || 0) - (s[b].t || 0); });
      keys.slice(0, keys.length - 400).forEach(function (k) { delete s[k]; });
    }
  }
  function snapshot(k) {
    return { id: k.id, lv: k.level, dr: k.dir, ac: k.ac, fam: k.fam, imp: k.imp,
      ti_es: k.ti.es, ti_en: k.ti.en, sub_es: k.sub.es, sub_en: k.sub.en };
  }

  window.baziCardsReset = function () { try { delete store()[dayKey()]; markDirty(); flush(); } catch (e) { } };

  // Volver a repartir el mazo del día. Borra el día entero, así que las
  // cartas que se guardaron hoy también se van: si no, no volverían al
  // mazo y la segunda pasada saldría incompleta. Por eso se pregunta
  // antes, y solo cuando de verdad hay algo que perder.
  window.baziCardsRestart = function () {
    var en = EN(), e = entry(dayKey()), guardadas = (e.s || []).length;
    if (guardadas) {
      var msg = en
        ? 'Deal today\'s deck again?\n\nThe ' + guardadas + ' card' + (guardadas === 1 ? '' : 's') +
          ' you saved today will go back into the deck and leave Saved.'
        : '¿Repartir otra vez el mazo de hoy?\n\n' + (guardadas === 1
            ? 'La carta que guardaste hoy vuelve al mazo y sale de Guardadas.'
            : 'Las ' + guardadas + ' cartas que guardaste hoy vuelven al mazo y salen de Guardadas.');
      if (!window.confirm(msg)) return;
    }
    window.baziCardsReset();
    window.baziCardsTab('hoy');
    if (typeof window.showToast === 'function') {
      window.showToast(en ? 'Fresh deck for today.' : 'Mazo de hoy otra vez completo.');
    }
  };

  // ── API para la notificación diaria ───────────────────────────────────
  window.baziTopCard = function () {
    var ctx = buildCtx(); if (!ctx) return null;
    var deck = buildDeck(ctx); if (!deck.length) return null;
    var top = deck.slice().sort(function (a, b) { return b.imp - a.imp; })[0];
    var en = EN();
    return { title: en ? top.ti.en : top.ti.es, body: en ? top.sub.en : top.sub.es, imp: top.imp, id: top.id };
  };

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════
  var _tab = 'hoy';
  var _deck = [];
  var _live = [];          // los 3 nodos vivos del mazo
  var _lastDayKey = null;
  var _busy = false;

  function isLocked() {
    return (typeof window.baziIsPremium === 'function') ? !window.baziIsPremium() : false;
  }

  function cardHTML(k, depth, idx, locked) {
    var en = EN();
    var lvTxt = T(LEVEL_TXT[k.level], en), famTxt = T(FAM_TXT[k.fam], en) || k.fam;
    var head = '<div class="tc-badge" style="--ac:' + k.ac + '">' +
      '<span class="tc-lv">' + lvTxt + ' ' + dirIcon(k.dir) + '</span>' +
      '<em class="tc-fam">' + famTxt + '</em></div>';
    if (locked) {
      return '<article class="tc-card tc-locked" style="--d:' + depth + ';--ac:' + k.ac + '">' + head +
        '<div class="tc-blur"><h3 class="tc-ti">' + esc(T(k.ti, en)) + '</h3>' +
        '<div class="tc-sub">' + esc(T(k.sub, en)) + '</div></div>' +
        '<div class="tc-lock">' +
        '<div class="tc-lock-ico">🔒</div>' +
        '<div class="tc-lock-t">' + (en ? 'Unlock your remaining cards' : 'Desbloquea tus cartas restantes') + '</div>' +
        '<button class="tc-lock-b" onclick="baziCardsBuy()">' + (en ? 'See how' : 'Ver cómo') + '</button>' +
        '</div></article>';
    }
    return '<article class="tc-card" style="--d:' + depth + ';--ac:' + k.ac + '" data-idx="' + idx + '">' +
      '<span class="tc-stamp save">' + (en ? 'SAVE' : 'GUARDAR') + '</span>' +
      '<span class="tc-stamp skip">' + (en ? 'SKIP' : 'DESCARTAR') + '</span>' +
      head +
      '<h3 class="tc-ti">' + esc(T(k.ti, en)) + '</h3>' +
      '<div class="tc-sub">' + esc(T(k.sub, en)) + '</div>' +
      '<div class="tc-bo">' + T(k.bo, en) + '</div>' +
      (k.meta ? '<div class="tc-meta">' + esc(k.meta) + ' ' + IB('cartas-impacto') + '</div>' : '') +
      '</article>';
  }

  function pending() {
    var e = entry(dayKey());
    var done = {};
    (e.s || []).forEach(function (o) { done[o.id] = 1; });
    (e.x || []).forEach(function (id) { done[id] = 1; });
    return _deck.filter(function (k) { return !done[k.id]; });
  }

  function renderStack() {
    var host = $('tcStack'); if (!host) return;
    var list = pending(), locked = isLocked();
    var e = entry(dayKey());
    var usadas = (e.s || []).length + (e.x || []).length;

    if (!list.length) {
      host.innerHTML = '<div class="tc-done"><div class="tc-done-i">✓</div>' +
        '<div class="tc-done-t">' + (EN() ? 'That is all for today' : 'Eso es todo por hoy') + '</div>' +
        '<div class="tc-done-s">' + (EN() ? 'You saved ' : 'Guardaste ') + (e.s || []).length +
        (EN() ? ' cards. Come back tomorrow for a new deck.' : ' cartas. Vuelve mañana por un mazo nuevo.') + '</div>' +
        '<button class="fs-btn" onclick="baziCardsTab(\'save\')">' + (EN() ? 'See saved' : 'Ver guardadas') + '</button>' +
        '<div class="tc-done-again">' +
        '<button class="tc-restart" onclick="baziCardsRestart()">↻ ' + (EN() ? 'Restart' : 'Reiniciar') + '</button>' +
        '<div class="tc-restart-hint">' + (EN() ? 'Deal today\'s deck again' : 'Reparte otra vez el mazo de hoy') + '</div>' +
        '</div></div>';
      _live = [];
      updateCounts();
      return;
    }
    var show = list.slice(0, 3);
    var html = '';
    for (var i = show.length - 1; i >= 0; i--) {
      var absIdx = usadas + i;                       // posición en el mazo del día
      html += cardHTML(show[i], i, i, locked && absIdx >= FREE_CARDS);
    }
    host.innerHTML = html;
    _live = [].slice.call(host.querySelectorAll('.tc-card'));
    var top = _live[_live.length - 1];
    if (top) { top.classList.add('tc-top'); bindGesture(top); }
    updateCounts();
  }

  function updateCounts() {
    var e = entry(dayKey()), rest = pending().length, locked = isLocked();
    var c1 = $('tcCountHoy'), c2 = $('tcCountSave'), c3 = $('tcCountSkip'), lbl = $('tcRemaining');
    if (c1) c1.textContent = rest;
    if (c2) c2.textContent = (e.s || []).length;
    if (c3) c3.textContent = (e.x || []).length;
    if (lbl) {
      var usadas = (e.s || []).length + (e.x || []).length;
      var libres = Math.max(0, FREE_CARDS - usadas);
      var conLlave = Math.max(0, rest - libres);
      if (!locked) {
        lbl.innerHTML = '<b>' + rest + '</b> ' + (EN() ? (rest === 1 ? 'left' : 'left') : (rest === 1 ? 'restante' : 'restantes'));
      } else if (libres > 0) {
        lbl.innerHTML = '<b>' + libres + '</b> ' + (EN() ? (libres === 1 ? 'free' : 'free') : (libres === 1 ? 'libre' : 'libres')) +
          ' · ' + conLlave + ' 🔒';
      } else {
        lbl.innerHTML = '<b>' + conLlave + '</b> ' + (EN() ? 'cards locked 🔒' : (conLlave === 1 ? 'carta con llave 🔒' : 'cartas con llave 🔒'));
      }
    }
    var topLocked = _live.length && _live[_live.length - 1].classList.contains('tc-locked');
    var acts = $('tcActs');
    if (acts) acts.style.visibility = (rest && !topLocked) ? 'visible' : 'hidden';
  }

  // ── Gesto ─────────────────────────────────────────────────────────────
  function RM() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches; }

  function bindGesture(el) {
    if (el._bound || el.classList.contains('tc-locked')) return;
    el._bound = true;
    var sx = 0, sy = 0, dx = 0, dy = 0, t0 = 0, drag = false, axis = null, id = null;
    var sSave = el.querySelector('.tc-stamp.save'), sSkip = el.querySelector('.tc-stamp.skip');

    el.addEventListener('pointerdown', function (e) {
      if (_busy) return;
      drag = true; axis = null; id = e.pointerId;
      sx = e.clientX; sy = e.clientY; dx = dy = 0; t0 = Date.now();
      el.style.transition = 'none';
      try { el.setPointerCapture(id); } catch (err) { }
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      if (axis === null) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        // Si el gesto es vertical se suelta la carta para que la pantalla scrollee.
        if (axis === 'y') { drag = false; el.style.transition = ''; try { el.releasePointerCapture(id); } catch (err) { } return; }
      }
      e.preventDefault();
      var rot = RM() ? 0 : dx / 18;
      el.style.transform = 'translate(' + dx + 'px,' + (dy * .22) + 'px) rotate(' + rot + 'deg)';
      if (sSave) sSave.style.opacity = Math.max(0, Math.min(1, dx / 90));
      if (sSkip) sSkip.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    });
    function end() {
      if (!drag) return;
      drag = false;
      el.style.transition = '';
      var w = el.getBoundingClientRect().width || 300;
      var vel = Math.abs(dx) / Math.max(1, Date.now() - t0);
      // La velocidad sola no basta: un toque con micro-movimiento rápido da una
      // velocidad enorme sobre casi cero distancia y descartaría la carta sin
      // que el usuario lo pretendiera. El flick exige además recorrido mínimo.
      var salir = Math.abs(dx) > w * .28 || (vel > .6 && Math.abs(dx) > 48);
      if (salir) { flyOut(dx > 0 ? 1 : -1); }
      else {
        el.style.transform = '';
        if (sSave) sSave.style.opacity = 0;
        if (sSkip) sSkip.style.opacity = 0;
      }
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  // Salida de la carta de arriba. dirSign: +1 guardar, -1 descartar.
  function flyOut(dirSign) {
    if (_busy) return;
    var top = _live[_live.length - 1]; if (!top) return;
    // Una carta con candado no se puede consumir ni con los botones ni con el
    // teclado: el único camino desde ahí es desbloquear.
    if (top.classList.contains('tc-locked')) { window.baziCardsBuy(); return; }
    var list = pending(); if (!list.length) return;
    var k = list[0];
    _busy = true;

    var committed = false;
    function commit() {
      if (committed) return; committed = true;
      var e = entry(dayKey());
      if (dirSign > 0) e.s.push(snapshot(k)); else e.x.push(k.id);
      e.t = Date.now();
      markDirty();
      _busy = false;
      renderStack();
      if (_tab !== 'hoy') renderTab();
    }

    if (typeof playUISound === 'function') { try { playUISound(dirSign > 0 ? 3 : 2); } catch (err) { } }
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (err) { } }

    top.classList.add('flying');
    var st = top.querySelector('.tc-stamp.' + (dirSign > 0 ? 'save' : 'skip'));
    if (st) st.style.opacity = 1;
    top.style.transform = 'translate(' + (dirSign * 125) + '%,0) rotate(' + (dirSign * 20) + 'deg)';
    top.style.opacity = '0';

    // transitionend NO dispara si el nodo se quita o la pestaña se oculta:
    // el respaldo por tiempo no es opcional.
    top.addEventListener('transitionend', commit, { once: true });
    setTimeout(commit, 420);
  }

  window.baziCardsAct = function (s) { flyOut(s); };
  window.baziCardsBuy = function () { if (typeof window.baziOpenBuy === 'function') window.baziOpenBuy(); };

  // ── Pestañas ──────────────────────────────────────────────────────────
  window.baziCardsTab = function (t) {
    _tab = t;
    ['hoy', 'save', 'skip'].forEach(function (n) {
      var b = document.querySelector('.tc-tab[data-tab="' + n + '"]');
      if (b) b.classList.toggle('active', n === t);
      var p = $('tcPane' + n);
      if (p) p.hidden = (n !== t);
    });
    renderTab();
  };

  function fechaLegible(k, en) {
    var f = k.split('|')[0], p = f.split('-');
    var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var diff = Math.round((hoy - dt) / 86400000);
    if (diff === 0) return en ? 'Today' : 'Hoy';
    if (diff === 1) return en ? 'Yesterday' : 'Ayer';
    var M = en ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return dt.getDate() + ' ' + M[dt.getMonth()];
  }

  function renderTab() {
    var en = EN();
    if (_tab === 'hoy') { renderStack(); return; }
    if (_tab === 'save') {
      var s = store(), me = pid(), grupos = [];
      Object.keys(s).forEach(function (k) {
        if (k.split('|')[1] !== me) return;
        if (!s[k].s || !s[k].s.length) return;
        grupos.push({ k: k, t: s[k].t || 0, items: s[k].s });
      });
      grupos.sort(function (a, b) { return b.t - a.t; });
      var host = $('tcPanesave'); if (!host) return;
      if (!grupos.length) {
        host.innerHTML = '<div class="tc-empty">' + (en ? 'Tap ♥ on a card to keep it here.' : 'Toca ♥ en una carta para tenerla aquí.') + '</div>';
        return;
      }
      host.innerHTML = grupos.map(function (g) {
        return '<div class="tc-group">' + fechaLegible(g.k, en) + '</div>' + g.items.map(function (o) {
          return '<div class="tc-item" style="--ac:' + (o.ac || 'var(--dim)') + '">' +
            '<div class="tc-item-b"><div class="tc-item-lv">' + T(LEVEL_TXT[o.lv], en) + ' ' + dirIcon(o.dr) + ' · ' + (T(FAM_TXT[o.fam], en) || o.fam || '') + '</div>' +
            '<div class="tc-item-t">' + esc(en ? o.ti_en : o.ti_es) + '</div>' +
            '<div class="tc-item-s">' + esc(en ? o.sub_en : o.sub_es) + '</div></div>' +
            '<button class="tc-item-x" onclick="baziCardsUnsave(\'' + g.k + '\',\'' + o.id + '\')" aria-label="' + (en ? 'Remove' : 'Quitar') + '">✕</button></div>';
        }).join('');
      }).join('');
      return;
    }
    // descartadas — solo hoy
    var e = entry(dayKey()), host2 = $('tcPaneskip'); if (!host2) return;
    if (!e.x || !e.x.length) {
      host2.innerHTML = '<div class="tc-empty">' + (en ? 'Nothing dismissed today.' : 'Nada descartado hoy.') + '</div>';
      return;
    }
    host2.innerHTML = e.x.map(function (id) {
      var k = _deck.filter(function (c) { return c.id === id; })[0];
      var ti = k ? T(k.ti, en) : id;
      return '<div class="tc-item" style="--ac:var(--dim)"><div class="tc-item-b">' +
        '<div class="tc-item-t">' + esc(ti) + '</div></div>' +
        '<button class="tc-item-x" onclick="baziCardsUndo(\'' + id + '\')" aria-label="' + (en ? 'Undo' : 'Devolver') + '">↩</button></div>';
    }).join('');
  }

  window.baziCardsUnsave = function (key, id) {
    var s = store(); if (!s[key]) return;
    s[key].s = (s[key].s || []).filter(function (o) { return o.id !== id; });
    markDirty(); renderTab(); updateCounts();
  };
  window.baziCardsUndo = function (id) {
    var e = entry(dayKey());
    e.x = (e.x || []).filter(function (x) { return x !== id; });
    markDirty(); renderTab(); updateCounts();
  };

  // ── Pantalla ──────────────────────────────────────────────────────────
  function render() {
    var box = $('todayCardsContent'); if (!box) return;
    var en = EN(), ctx = buildCtx();
    if (!ctx) {
      box.innerHTML = '<div class="card"><div class="ys-sub">' + (en ? 'Calculate a chart first.' : 'Calcula tu carta primero.') + '</div></div>';
      return;
    }
    _deck = buildDeck(ctx);
    _lastDayKey = dayKey();
    box.innerHTML =
      '<div class="card tc-intro"><div class="ys-kicker">' + (en ? 'Your cards for today' : 'Tus cartas de hoy') + ' · 今日牌 ' + IB('cartas-hoy') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'Concrete things to do today, calculated from your chart against this exact date. Swipe or use the buttons.'
        : 'Cosas concretas que hacer hoy, calculadas de tu carta contra esta fecha exacta. Desliza o usa los botones.') + '</div></div>' +
      '<div class="tc-tabs">' +
      '<button class="tc-tab active" data-tab="hoy" onclick="baziCardsTab(\'hoy\')">' + (en ? 'Today' : 'Hoy') + ' <i id="tcCountHoy">0</i></button>' +
      '<button class="tc-tab" data-tab="save" onclick="baziCardsTab(\'save\')">' + (en ? 'Saved' : 'Guardadas') + ' <i id="tcCountSave">0</i></button>' +
      '<button class="tc-tab" data-tab="skip" onclick="baziCardsTab(\'skip\')">' + (en ? 'Dismissed' : 'Descartadas') + ' <i id="tcCountSkip">0</i></button>' +
      '</div>' +
      '<div class="tc-pane" id="tcPanehoy">' +
      '<div class="tc-stack dealing" id="tcStack" tabindex="0"></div>' +
      '<div class="tc-count" id="tcRemaining"></div>' +
      '<div class="tc-acts" id="tcActs">' +
      '<button class="tc-btn skip" onclick="baziCardsAct(-1)" aria-label="' + (en ? 'Dismiss' : 'Descartar') + '">✕</button>' +
      '<button class="tc-btn save" onclick="baziCardsAct(1)" aria-label="' + (en ? 'Save' : 'Guardar') + '">♥</button>' +
      '</div></div>' +
      '<div class="tc-pane" id="tcPanesave" hidden></div>' +
      '<div class="tc-pane" id="tcPaneskip" hidden></div>';
    _tab = 'hoy';
    fitStack();
    renderStack();
    var st = $('tcStack');
    if (st) setTimeout(function () { st.classList.remove('dealing'); }, 700);
    // Teclado sobre el mazo
    if (st) st.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); flyOut(-1); }
      else if (ev.key === 'ArrowRight') { ev.preventDefault(); flyOut(1); }
    });
  }

  // El mazo ocupa el espacio que queda para que contador y botones ✕/♥ quepan
  // sobre la barra de navegación sin tener que hacer scroll.
  function fitStack() {
    var st = $('tcStack'), acts = $('tcActs'), scr = $('scr-todaycards');
    if (!st || !acts || !scr || !scr.clientHeight) return;
    var sr = scr.getBoundingClientRect(), tr = st.getBoundingClientRect();
    var top = tr.top - sr.top + scr.scrollTop;
    var tail = acts.getBoundingClientRect().bottom - tr.bottom;
    var padB = parseFloat(getComputedStyle(scr).paddingBottom) || 0;
    var h = Math.floor(scr.clientHeight - top - tail - padB);
    st.style.height = Math.max(270, Math.min(500, h)) + 'px';
  }
  window.addEventListener('resize', function () { if (_tab === 'hoy') fitStack(); });

  window.baziOpenTodayCards = function () {
    // Si la app quedó abierta y cruzó la medianoche, mazo nuevo.
    if (_lastDayKey && _lastDayKey !== dayKey()) _deck = [];
    render();
    navPush('scr-todaycards', EN() ? 'Today\'s Cards' : 'Cartas de Hoy');
    requestAnimationFrame(fitStack);
  };

  // Exports para depuración y pruebas
  window.baziBuildDeck = function () { var c = buildCtx(); return c ? buildDeck(c) : []; };
  window.baziCardsCtx = buildCtx;

  // ── CSS ───────────────────────────────────────────────────────────────
  var CSS = [
    // Capacitor 8 publica --safe-area-inset-bottom (barra de navegación de Android);
    // env() queda de respaldo para navegador/iOS.
    '#scr-todaycards{padding-bottom:calc(18px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));}',
    '.tc-intro{margin-bottom:12px;}',
    '.tc-tabs{display:flex;gap:6px;margin-bottom:12px;}',
    '.tc-tab{flex:1;background:var(--soft-bg);border:1px solid var(--border);color:var(--dim);border-radius:12px;padding:9px 6px;font-family:inherit;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;}',
    '.tc-tab.active{border-color:var(--gold);color:var(--cream);background:rgba(190,140,255,.12);}',
    '.tc-tab i{font-style:normal;font-size:13.5px;background:var(--subtle-track);border-radius:20px;padding:1px 7px;color:var(--dim);}',
    '.tc-tab.active i{background:var(--gold);color:var(--card);font-weight:700;}',
    '.tc-pane{animation:tcFade .18s ease;}',
    '@keyframes tcFade{from{opacity:0}to{opacity:1}}',
    '.tc-stack{position:relative;height:clamp(360px,60vh,500px);perspective:900px;outline:none;}',
    '.tc-card{position:absolute;inset:0;background:var(--card);border:1.5px solid var(--ac,var(--border));border-radius:18px;',
    'padding:16px 15px;overflow:hidden;display:flex;flex-direction:column;will-change:transform;touch-action:pan-y;user-select:none;-webkit-user-select:none;',
    'box-shadow:0 6px 22px var(--shadow);',
    'transform:translateY(calc(var(--d)*11px)) scale(calc(1 - var(--d)*.045));opacity:calc(1 - var(--d)*.16);',
    'transition:transform .34s cubic-bezier(.22,.9,.28,1), opacity .34s ease;}',
    '.tc-card>*{flex-shrink:0;}',
    '.tc-card:not(.tc-top){pointer-events:none;filter:saturate(.7);}',
    '.tc-card.tc-top{cursor:grab;}',
    // touch-action NO se hereda: sin esto, cada hijo de la carta (sobre todo el
    // cuerpo con scroll) vuelve a "auto" y el navegador se queda el gesto
    // horizontal, así que la carta solo se podía arrastrar desde los pocos
    // huecos libres. Con pan-y en todo el contenido, el arrastre lateral
    // funciona desde cualquier punto y el scroll vertical del cuerpo sigue vivo.
    '.tc-card,.tc-card *{touch-action:pan-y;}',
    '.tc-card .tc-lock-b,.tc-card button{touch-action:manipulation;}',
    '.tc-card.flying{pointer-events:none;}',
    '@keyframes tcDeal{from{transform:translateY(46px) rotate(7deg) scale(.9);opacity:0;}}',
    '.tc-stack.dealing .tc-card{animation:tcDeal .48s cubic-bezier(.2,.85,.3,1) backwards;animation-delay:calc(var(--d)*.08s);}',
    '.tc-badge{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;}',
    '.tc-lv{font-size:14px;font-weight:700;color:var(--cream);background:var(--soft-bg);background:color-mix(in srgb,var(--ac) 20%,transparent);border:1.5px solid var(--ac);border-radius:20px;padding:3px 11px;letter-spacing:.02em;}',
    '.tc-fam{font-size:12.5px;letter-spacing:.16em;color:var(--dim);font-style:normal;}',
    '.tc-ti{font-size:21px;line-height:1.28;color:var(--cream);font-weight:700;margin:0 0 6px;}',
    '.tc-sub{font-size:14.5px;line-height:1.5;color:var(--ac);color:color-mix(in srgb,var(--ac) 65%,var(--cream));opacity:.95;margin-bottom:10px;}',
    '.tc-bo{font-size:14.5px;line-height:1.62;color:var(--cream);opacity:.9;overflow-y:auto;flex:1 1 auto;min-height:0;margin-bottom:34px;overscroll-behavior:contain;}',
    '.tc-how{margin-top:9px;padding-top:9px;border-top:1px solid var(--border);}',
    '.tc-how b{color:var(--gold);font-size:13.5px;letter-spacing:.14em;text-transform:uppercase;}',
    '.tc-how ul{margin:5px 0 0;padding-left:17px;}',
    '.tc-how li{font-size:14.5px;line-height:1.55;margin-bottom:3px;}',
    '.tc-meta{position:absolute;left:15px;right:15px;bottom:12px;font-size:13.5px;color:var(--dim);border-top:1px solid var(--border);padding-top:7px;}',
    '.tc-stamp{position:absolute;top:16px;font-size:15.5px;font-weight:900;letter-spacing:.1em;padding:5px 12px;border-radius:8px;border:2.5px solid;opacity:0;pointer-events:none;z-index:4;}',
    '.tc-stamp.save{right:14px;color:#5bcc8a;border-color:#5bcc8a;transform:rotate(12deg);}',
    '.tc-stamp.skip{left:14px;color:#f05f6d;border-color:#f05f6d;transform:rotate(-12deg);}',
    '.tc-count{text-align:center;font-size:14px;line-height:22px;min-height:22px;color:var(--dim);margin-top:12px;}',
    '.tc-count b{color:var(--gold);font-size:15.5px;}',
    '.tc-acts{display:flex;justify-content:center;gap:26px;margin-top:12px;}',
    '.tc-btn{width:58px;height:58px;border-radius:50%;border:1.5px solid var(--border);background:var(--card);font-size:22px;cursor:pointer;box-shadow:0 4px 14px var(--shadow);transition:transform .12s;}',
    '.tc-btn:active{transform:scale(.9);}',
    '.tc-btn.save{color:#5bcc8a;border-color:rgba(91,204,138,.5);}',
    '.tc-btn.skip{color:#f05f6d;border-color:rgba(240,95,109,.5);}',
    '.tc-locked .tc-blur{filter:blur(6px);opacity:.55;pointer-events:none;}',
    '.tc-lock{position:absolute;inset:auto 0 0;top:38%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:0 18px;}',
    '.tc-lock-ico{font-size:30px;}',
    '.tc-lock-t{font-size:15px;color:var(--cream);line-height:1.4;}',
    '.tc-lock-b{background:var(--gold);color:#2C1348;border:none;border-radius:22px;padding:10px 22px;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;}',
    '.tc-done{text-align:center;padding:52px 20px;}',
    '.tc-done-i{font-size:38px;color:#5bcc8a;}',
    '.tc-done-t{font-size:17px;color:var(--cream);margin:8px 0 5px;}',
    '.tc-done-s{font-size:14.5px;color:var(--dim);line-height:1.55;margin-bottom:16px;}',
    // Reiniciar va debajo de "Ver guardadas" y en segundo plano: rehacer el
    // día es la excepción, no lo que se hace normalmente.
    '.tc-done-again{margin-top:18px;padding-top:16px;border-top:1px solid var(--border);}',
    '.tc-restart{background:none;border:1px solid var(--border);color:var(--gold);border-radius:22px;',
    'padding:9px 20px;font-size:14.5px;font-family:inherit;cursor:pointer;min-height:40px;',
    '-webkit-tap-highlight-color:transparent;transition:background .15s,transform .1s;}',
    '.tc-restart:active{background:var(--soft-bg);transform:scale(.97);}',
    '.tc-restart-hint{margin-top:8px;font-size:13.5px;color:var(--dim);line-height:1.5;}',
    '.tc-empty{text-align:center;font-size:14.5px;color:var(--dim);padding:40px 20px;line-height:1.6;}',
    '.tc-group{font-size:13.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold);margin:14px 2px 7px;}',
    '.tc-item{display:flex;align-items:flex-start;gap:9px;background:var(--card);border:1px solid var(--border);border-left:3px solid var(--ac);border-radius:0 12px 12px 0;padding:10px 11px;margin-bottom:7px;}',
    '.tc-item-b{flex:1;min-width:0;}',
    '.tc-item-lv{font-size:13px;letter-spacing:.1em;color:var(--dim);text-transform:uppercase;}',
    '.tc-item-t{font-size:15px;color:var(--cream);line-height:1.35;margin:2px 0;}',
    '.tc-item-s{font-size:14px;color:var(--dim);line-height:1.45;}',
    '.tc-item-x{background:none;border:none;color:var(--dim);font-size:15.5px;cursor:pointer;padding:4px 6px;flex:0 0 auto;}',
    '@media(prefers-reduced-motion:reduce){.tc-stack.dealing .tc-card{animation:none!important;}.tc-card{transition-duration:.001s!important;}.tc-card.flying{transition:opacity .12s linear!important;}.tc-pane{animation:none;}}',
    '@media(max-width:360px){.tc-ti{font-size:18px;}.tc-stack{height:clamp(340px,58vh,460px);}.tc-btn{width:52px;height:52px;font-size:20px;}}'
  ].join('');

  // ── Tarjetas de ayuda ─────────────────────────────────────────────────
  function registerCards() {
    if (typeof window.baziRegisterCard !== 'function') return;
    window.baziRegisterCard('cartas-hoy',
      '¿Qué son las Cartas de Hoy?',
      'Cada día se calcula un mazo de recomendaciones <strong>concretas</strong> a partir de tu carta cruzada con la fecha de hoy: tu mejor hora, el color que te conviene, hacia dónde trabajar, con quién cerrar tratos y qué no hacer.<br><br>No son textos genéricos de horóscopo. Cada carta sale de un cálculo real — la energía del día, tu Dios Útil, tu número Kua, el Oficial del Día, las estrellas del año — y por eso puedes tocar el "?" de cada una y ver de dónde salió.<br><br><strong>El mazo es fijo durante todo el día.</strong> No cambia aunque recargues, y mañana es otro. Desliza a la derecha para guardar una carta, a la izquierda para descartarla.',
      'What are Today\'s Cards?',
      'Each day a deck of <strong>concrete</strong> recommendations is computed from your chart crossed with today\'s date: your best hour, the color that suits you, which way to work, who to close deals with and what not to do.<br><br>These are not generic horoscope lines. Every card comes from a real calculation — the day\'s energy, your Useful God, your Kua number, the Day Officer, the year\'s stars — which is why you can tap the "?" on each one and see where it came from.<br><br><strong>The deck is fixed all day.</strong> It does not change if you reload, and tomorrow is a different one. Swipe right to save a card, left to dismiss it.');

    window.baziRegisterCard('cartas-impacto',
      'De dónde sale el "impacto"',
      'El badge no es adorno ni marketing: se calcula. Cada carta nace de un número real entre 0 y 100 — tu energía del día, el puntaje de una hora, la calidad del Oficial del Día — y el impacto mide <strong>qué tan lejos está ese número del promedio</strong>.<br><br>Un día en 88 y un día en 12 tienen el <em>mismo</em> impacto (88), porque los dos son igual de extremos; lo que cambia es la dirección: 🚀 a favor, ⚠ en contra.<br><br><strong>Impacto muy alto</strong> (82+) es algo que de verdad conviene atender hoy. <strong>Matiz del día</strong> (menos de 54) es información de fondo, no una urgencia.<br><br>Las cartas que solo pueden estar o no estar — un choque de rama, un día vacío — llevan un valor fijo según la severidad que la tradición les da.',
      'Where the "impact" comes from',
      'The badge is not decoration or marketing: it is computed. Every card is born from a real number between 0 and 100 — your day energy, an hour\'s score, the Day Officer\'s quality — and the impact measures <strong>how far that number sits from average</strong>.<br><br>A day at 88 and a day at 12 have the <em>same</em> impact (88), because both are equally extreme; what changes is direction: 🚀 with you, ⚠ against you.<br><br><strong>Very high impact</strong> (82+) is something genuinely worth attending to today. <strong>Nuance of the day</strong> (under 54) is background information, not urgency.<br><br>Cards that can only be present or absent — a branch clash, a void day — carry a fixed value based on the severity tradition assigns them.');
  }

  // ── Idioma ────────────────────────────────────────────────────────────
  function hookLang() {
    if (window._baziCardsLangHooked || typeof window.setLang !== 'function') return;
    window._baziCardsLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var en = EN();
        var t = document.querySelector('[data-bazi-cards] .nav-cell-title');
        // innerHTML, no textContent: textContent borraría el botón "?".
        if (t) t.innerHTML = (en ? 'Today\'s Cards' : 'Cartas de Hoy') + ' ' + IB('cartas-hoy');
        var s = document.querySelector('[data-bazi-cards] .nav-cell-sub');
        if (s) s.textContent = en ? '15 concrete things to do today' : '15 cosas concretas que hacer hoy';
        var scr = $('scr-todaycards');
        if (scr && scr.classList.contains('active')) render();
      } catch (e) { }
      return r;
    };
  }

  // ── Boot ──────────────────────────────────────────────────────────────
  function boot() {
    if (!$('bazi-cartashoy-css')) {
      var s = document.createElement('style');
      s.id = 'bazi-cartashoy-css'; s.textContent = CSS;
      document.head.appendChild(s);
    }
    var results = $('scr-results');
    if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-todaycards')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-todaycards';
      d.innerHTML = '<div id="todayCardsContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-cards]')) {
      var en = EN();
      var c = document.createElement('div');
      c.className = 'nav-cell';
      c.setAttribute('data-bazi-cards', 'baziOpenTodayCards');
      c.setAttribute('onclick', 'baziOpenTodayCards()');
      c.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:rgba(190,140,255,.14);">🃏</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? 'Today\'s Cards' : 'Cartas de Hoy') + ' ' + IB('cartas-hoy') + '</div>' +
        '<div class="nav-cell-sub">' + (en ? '15 concrete things to do today' : '15 cosas concretas que hacer hoy') + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.insertBefore(c, list.firstChild);   // primero: es la pantalla de uso diario
    }
    registerCards();
    hookLang();
    window.baziCardsReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
    else setTimeout(function () { if (typeof window.baziApplyGates === 'function') window.baziApplyGates(); }, 400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
