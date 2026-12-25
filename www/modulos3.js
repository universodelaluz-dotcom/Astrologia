/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Módulos avanzados III
   Reloj de las 12 horas · Animal secreto · Carta compuesta de pareja ·
   Ming Gua de equipo
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang === 'en'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function elName(el) { return (typeof elementName === 'function') ? elementName(el) : el; }
  function anName(a) { return (typeof animalName === 'function') ? animalName(a) : a; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  var ELS5 = ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'];

  // ═══════════════════════════════════════════════════════════════════
  //  1 · RELOJ DE LAS 12 HORAS — 十二时辰
  // ═══════════════════════════════════════════════════════════════════

  var HOUR_USE = {
    0: { es: 'Sueño profundo y reparación. Nada de decisiones.', en: 'Deep sleep and repair. No decisions.' },
    1: { es: 'Hígado trabajando. Duerme; si estás despierto, el cuerpo te lo cobra.', en: 'Liver at work. Sleep; if you are awake, the body charges you for it.' },
    2: { es: 'Amanecer interno. Buena para meditar, escribir y planear a solas.', en: 'Inner dawn. Good for meditating, writing and planning alone.' },
    3: { es: 'Arranque del día. Ejercicio, orden y primeras tareas duras.', en: 'Day launch. Exercise, tidying and the first hard tasks.' },
    4: { es: 'Mejor hora para el trabajo pesado y la concentración larga.', en: 'Best hour for heavy work and long focus.' },
    5: { es: 'Reuniones, ventas y presentaciones. La energía está arriba.', en: 'Meetings, sales and presentations. Energy is high.' },
    6: { es: 'Cima del día. Decisiones grandes, negociar, exponerte.', en: 'Peak of the day. Big decisions, negotiating, being seen.' },
    7: { es: 'Digestión y bajón. Come bien, no firmes nada importante.', en: 'Digestion and dip. Eat well, do not sign anything important.' },
    8: { es: 'Segundo aire. Tareas creativas y trabajo en equipo.', en: 'Second wind. Creative tasks and teamwork.' },
    9: { es: 'Cierre y cobranza. Ordena, cobra, termina pendientes.', en: 'Closing and collecting. Tidy up, collect, finish loose ends.' },
    10: { es: 'Social y familiar. Cena, pareja, conversaciones que importan.', en: 'Social and family. Dinner, partner, conversations that matter.' },
    11: { es: 'Apagar. Nada de pantallas ni discusiones. Prepara el descanso.', en: 'Shut down. No screens, no arguments. Prepare for rest.' }
  };

  // 六合 · pareja de Armonía de Seis. OJO: el LIU_HE de index.html es un
  // arreglo de PARES ([[0,1],[2,11],…]), no un mapa rama→rama. Indexarlo por
  // rama devuelve un arreglo, así que compararlo contra un número siempre da
  // falso y el bono nunca se aplicaba. Se resuelve con la pareja explícita.
  function liuHePartner(bi) {
    bi = ((bi % 12) + 12) % 12;
    return bi <= 1 ? (1 - bi) : (13 - bi);
  }
  function isLiuHe(a, b) { return liuHePartner(a) === ((b % 12) + 12) % 12; }

  // Tarjeta de cada una de las 12 horas dobles, desde HOUR_USE
  function registerHourCards() {
    if (typeof window.baziRegisterCard !== 'function' || typeof HOUR_RANGES === 'undefined') return;
    for (var bi = 0; bi < 12; bi++) {
      var an = anName(BRANCH_ANIMAL[bi]);
      window.baziRegisterCard('hora-' + bi,
        'Hora del ' + an + ' ' + BRANCHES[bi] + ' · ' + HOUR_RANGES[bi],
        HOUR_USE[bi].es + '<br><br>Es el bloque de ' + elName(BRANCH_EL[bi]) + ' ' + BRANCH_POL[bi] +
        '. Ese uso tradicional es fijo, pero el puntaje de la derecha <strong>cambia cada día</strong>: sale de cruzar esta hora con tu carta y con la rama del día de hoy.',
        an + ' hour ' + BRANCHES[bi] + ' · ' + HOUR_RANGES[bi],
        HOUR_USE[bi].en + '<br><br>It is the ' + elName(BRANCH_EL[bi]) + ' ' + BRANCH_POL[bi] +
        ' block. That traditional use is fixed, but the score on the right <strong>changes daily</strong>: it comes from crossing this hour with your chart and with today\'s day branch.');
    }
  }

  function hourScore(c, bi, todayBi) {
    if (typeof cycleElScore !== 'function' || typeof energyBranchAffinity !== 'function') return 50;
    var masterEl = STEM_EL[c.dp.si];
    var elFit = cycleElScore(BRANCH_EL[bi], masterEl);
    var persFit = energyBranchAffinity(bi, c.dp.bi);
    var s = elFit * .45 + persFit * .4;
    // Relación con la rama del día de hoy
    if (isLiuHe(bi, todayBi)) s += 9;
    if ((bi + 6) % 12 === todayBi % 12) s -= 12;
    if (c.kongWang && c.kongWang.indexOf(bi) > -1) s -= 6;
    s += 15;
    return Math.max(3, Math.min(97, Math.round(s)));
  }

  function renderHourClock() {
    var box = $('hourClockContent'); if (!box) return;
    var c = chart(); var en = EN();
    if (!c) { box.innerHTML = ''; return; }
    var now = new Date();
    var di = dayIndex(now.getFullYear(), now.getMonth() + 1, now.getDate());
    var todayBi = di % 12;
    var curBi = Math.floor(((now.getHours() + 1) % 24) / 2);

    var rows = [];
    for (var bi = 0; bi < 12; bi++) rows.push({ bi: bi, s: hourScore(c, bi, todayBi) });
    var best = rows.slice().sort(function (a, b) { return b.s - a.s; })[0];
    var worst = rows.slice().sort(function (a, b) { return a.s - b.s; })[0];

    var html = '<div class="card"><div class="ys-kicker">' + (en ? 'Clock of the 12 hours' : 'Reloj de las 12 horas') + ' · 十二时辰 ' + IB('doce-horas') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'The Chinese day has 12 double-hours, each ruled by an animal. This ranks today\'s against <em>your</em> chart.'
        : 'El día chino tiene 12 horas dobles, cada una regida por un animal. Esto las rankea hoy contra <em>tu</em> carta.') + '</div>' +
      '<div class="hc-highlights">' +
      '<div class="hc-hl good"><div class="hc-hl-k">' + (en ? 'BEST HOUR TODAY' : 'MEJOR HORA HOY') + '</div>' +
      '<div class="hc-hl-v">' + HOUR_RANGES[best.bi] + '</div>' +
      '<div class="hc-hl-a">' + anName(BRANCH_ANIMAL[best.bi]) + ' ' + BRANCHES[best.bi] + '</div></div>' +
      '<div class="hc-hl bad"><div class="hc-hl-k">' + (en ? 'HOUR TO AVOID' : 'HORA A EVITAR') + '</div>' +
      '<div class="hc-hl-v">' + HOUR_RANGES[worst.bi] + '</div>' +
      '<div class="hc-hl-a">' + anName(BRANCH_ANIMAL[worst.bi]) + ' ' + BRANCHES[worst.bi] + '</div></div>' +
      '</div></div>';

    html += '<div class="card"><div class="sec-title">' + (en ? 'Hour by hour' : 'Hora por hora') + ' ' + IB('hora-puntaje') + '</div>';
    rows.forEach(function (r) {
      var col = energyScoreColor(r.s);
      var isNow = r.bi === curBi;
      html += '<div class="hc-row' + (isNow ? ' now' : '') + '">' +
        '<div class="hc-time">' + HOUR_RANGES[r.bi] + (isNow ? '<span class="hc-now">' + (en ? 'NOW' : 'AHORA') + '</span>' : '') + '</div>' +
        '<img class="hc-img" src="assets/' + BRANCH_IMG[r.bi] + '.png" alt="">' +
        '<div class="hc-body">' +
        '<div class="hc-animal">' + anName(BRANCH_ANIMAL[r.bi]) + ' <span class="hc-cn">' + BRANCHES[r.bi] + '</span> ' + IB('hora-' + r.bi) + '</div>' +
        '<div class="hc-use">' + (en ? HOUR_USE[r.bi].en : HOUR_USE[r.bi].es) + '</div>' +
        '<div class="hc-track"><i style="width:' + r.s + '%;background:' + col + '"></i></div>' +
        '</div>' +
        '<div class="hc-score" style="color:' + col + '">' + r.s + '</div>' +
        '</div>';
    });
    html += '</div>';
    box.innerHTML = html;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  2 · TUS CUATRO ANIMALES — 四柱生肖
  // ═══════════════════════════════════════════════════════════════════
  //  El "animal secreto" en astrología china ES el animal de la HORA de
  //  nacimiento: el que sale en privado. No hay que inventarle otro.
  //
  //  (Antes aquí se derivaba un animal del tallo oculto dominante mapeándolo
  //  de vuelta a una rama. Eso no es una técnica tradicional y además era
  //  degenerado: 戊 vive en 辰 y 戌, 己 vive en 丑 y 未, así que en el 36% de
  //  las cartas el animal lo decidía el orden del bucle. Se eliminó.)

  var PILLAR_ROLE = {
    year: {
      es: 'Tu máscara', en: 'Your mask', cn: '年柱',
      d: 'El animal que todo mundo conoce. Es cómo te lee la sociedad y qué generación te tocó — no tu carácter, tu envoltura.',
      dEn: 'The animal everybody knows. It is how society reads you and which generation you belong to — not your character, your wrapper.'
    },
    month: {
      es: 'Tu motor', en: 'Your engine', cn: '月柱',
      d: 'Padres, carrera y el ambiente donde te formaste. Es lo que te empuja y de dónde saliste.',
      dEn: 'Parents, career and the environment that shaped you. It is what pushes you and where you came from.'
    },
    day: {
      es: 'Tú de verdad', en: 'The real you', cn: '日柱',
      d: 'El pilar más importante de tu carta. Aquí vive quién eres realmente y tu vida de pareja. Si solo pudieras ver un pilar, es este.',
      dEn: 'The most important pillar in your chart. Here lives who you really are and your partnership life. If you could only see one pillar, this is it.'
    },
    hour: {
      es: 'Tu animal secreto', en: 'Your secret animal', cn: '时柱',
      d: 'El que sale cuando nadie te ve. Tu yo privado, tus hijos y tu vejez. Es el que la gente descubre después de años de conocerte.',
      dEn: 'The one that comes out when nobody is watching. Your private self, your children and your old age. The one people discover after years of knowing you.'
    }
  };

  // Tallo oculto dominante: sigue siendo información real y útil — pero es un
  // TALLO, no un animal. Se presenta como lo que es.
  function dominantHiddenStem(c) {
    if (!c) return null;
    var counts = {};
    var pillars = [c.yp, c.mp, c.dp];
    if (c.hourKnown) pillars.push(c.hp);
    var weights = [1, 1.8, 1.4, 1];
    pillars.forEach(function (p, i) {
      HIDDEN_STEMS[p.bi].forEach(function (si, idx) {
        var w = weights[i] * (idx === 0 ? 1 : idx === 1 ? .45 : .25);
        counts[si] = (counts[si] || 0) + w;
      });
    });
    var total = Object.keys(counts).reduce(function (s, k) { return s + counts[k]; }, 0) || 1;
    var topSi = parseInt(Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0], 10);
    // Ramas donde ese tallo es el principal — pueden ser DOS, y se dicen las dos.
    var homes = [];
    for (var b = 0; b < 12; b++) if (HIDDEN_STEMS[b][0] === topSi) homes.push(b);
    return {
      si: topSi, el: STEM_EL[topSi], homes: homes,
      pct: Math.round(counts[topSi] / total * 100)
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  //  LO QUE SE INTEGRÓ EN «LOS CUATRO PILARES»
  // ═══════════════════════════════════════════════════════════════════
  //  Antes esto era una pantalla aparte, «Tus Cuatro Animales». Se quitó
  //  porque repetía lo que ya enseña la pantalla de los Cuatro Pilares: los
  //  cuatro animales, con su imagen y su elemento, ya estaban ahí.
  //
  //  De aquella pantalla solo tres cosas eran información NUEVA, y son las que
  //  se conservan y se inyectan dentro de Cuatro Pilares:
  //    · el PAPEL de cada pilar (máscara / motor / tú de verdad / secreto),
  //      que ahora va como etiqueta bajo cada pilar en vez de repetir la ficha
  //    · el amigo secreto 六合
  //    · el tallo oculto dominante 藏干
  //
  //  El resto era la misma carta contada dos veces.

  // Etiqueta del papel bajo cada uno de los cuatro pilares ya dibujados.
  function pintarRoles() {
    var c = chart(); if (!c) return;
    var wrap = $('pillarsWrap'); if (!wrap) return;
    var pil = wrap.querySelectorAll('.pillar');
    if (pil.length < 4) return;
    var en = EN();
    var keys = ['year', 'month', 'day', 'hour'];
    keys.forEach(function (k, i) {
      var role = PILLAR_ROLE[k];
      var el = pil[i].querySelector('.p-role');
      if (!el) {
        el = document.createElement('div');
        el.className = 'p-role';
        pil[i].appendChild(el);
      }
      var falta = (k === 'hour' && !c.hourKnown);
      el.innerHTML = falta
        ? '<i>' + (en ? 'needs your hour' : 'pide tu hora') + '</i>'
        : (en ? role.en : role.es);
      el.classList.toggle('secret', k === 'hour' && !falta);
      el.classList.toggle('dim', falta);
    });
  }

  function renderPillarExtras() {
    var box = $('pilaresExtra'); if (!box) return;
    var c = chart(); var en = EN();
    if (!c) { box.innerHTML = ''; return; }

    pintarRoles();

    var html = '';

    // Qué significa cada papel — el texto útil de la pantalla vieja, en una
    // sola tarjeta en vez de cuatro fichas que repetían los animales.
    html += '<div class="card"><div class="sec-title">' +
      (en ? 'What each pillar is' : 'Qué es cada pilar') + ' · 四柱生肖 ' + IB('cuatro-animales') + '</div>' +
      '<div class="ys-sub" style="text-align:left;">' + (en
        ? 'You do not have one animal, you have four — one per pillar. The famous one is only the year.'
        : 'No tienes un animal, tienes cuatro — uno por pilar. El famoso es solo el del año.') + '</div>';
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var role = PILLAR_ROLE[k];
      var bi = k === 'year' ? c.yp.bi : k === 'month' ? c.mp.bi : k === 'day' ? c.dp.bi : c.hp.bi;
      var falta = (k === 'hour' && !c.hourKnown);
      html += '<div class="pr-row' + (k === 'day' ? ' main' : '') + (k === 'hour' && !falta ? ' secret' : '') + '">' +
        '<div class="pr-head"><b>' + (en ? role.en : role.es) + '</b>' +
        '<span class="pr-cn">' + role.cn + '</span>' +
        (falta ? '' : '<span class="pr-an">' + anName(BRANCH_ANIMAL[bi]) + '</span>') +
        (k === 'hour' ? ' ' + IB('animal-secreto') : '') + '</div>' +
        '<div class="pr-d">' + (en ? role.dEn : role.d) + '</div></div>';
    });
    if (!c.hourKnown) {
      html += '<div class="zw-warn" style="margin-top:10px;">' + (en
        ? '⚠ Your secret animal is precisely the one that needs your birth hour, and this chart does not have it. Add the hour in "My people" to unlock it.'
        : '⚠ Tu animal secreto es justo el que necesita tu hora de nacimiento, y esta carta no la tiene. Agrega la hora en "Mis personas" para desbloquearlo.') + '</div>';
    }
    html += '</div>';

    // Amigo secreto (六合) de tu rama del día — concepto tradicional
    var friend = liuHePartner(c.dp.bi);
    var fe = EC[BRANCH_EL[friend]];
    html += '<div class="card"><div class="sec-title">' + (en ? 'Your secret friend' : 'Tu amigo secreto') + ' · 六合 ' + IB('amigo-secreto') + '</div>' +
      '<div class="ys-sub" style="text-align:left;">' + (en
        ? 'Of the twelve animals, exactly one forms a Six Harmony with your Day Branch. It is the one that calms you, covers your blind spot and rarely fights you.'
        : 'De los doce animales, exactamente uno forma Armonía de Seis con tu Rama del Día. Es el que te calma, te cubre el punto ciego y casi nunca te pelea.') + '</div>' +
      '<div class="sa-friend">' +
      '<div class="sa-fr-side"><img class="sa-img2" src="assets/' + BRANCH_IMG[c.dp.bi] + '.png" alt=""><div class="sa-fr-n">' + anName(BRANCH_ANIMAL[c.dp.bi]) + '</div><div class="sa-fr-l">' + (en ? 'you' : 'tú') + '</div></div>' +
      '<div class="sa-fr-link">六合</div>' +
      '<div class="sa-fr-side"><img class="sa-img2 sa-glow" src="assets/' + BRANCH_IMG[friend] + '.png" alt=""><div class="sa-fr-n" style="color:' + fe.txt + '">' + anName(BRANCH_ANIMAL[friend]) + '</div><div class="sa-fr-l">' + (en ? 'your ally' : 'tu aliado') + '</div></div>' +
      '</div></div>';

    // Tallo oculto dominante — presentado como tallo, no como animal
    var dh = dominantHiddenStem(c);
    if (dh) {
      var de = EC[dh.el];
      html += '<div class="card"><div class="sec-title">' + (en ? 'Your dominant hidden stem' : 'Tu tallo oculto dominante') + ' · 藏干 ' + IB('tallo-oculto') + '</div>' +
        '<div class="ys-sub" style="text-align:left;">' + (en
          ? 'Inside every branch there are hidden stems that do not show on the surface. Weighing all of yours, one dominates. This is a <em>stem</em>, not an animal — it has no zodiac sign of its own.'
          : 'Dentro de cada rama hay tallos ocultos que no se ven en la superficie. Pesando todos los tuyos, uno domina. Esto es un <em>tallo</em>, no un animal — no tiene signo del zodíaco propio.') + '</div>' +
        '<div class="sa-stem" style="border-color:' + de.brd + ';">' +
        '<div class="sa-stem-cn" style="color:' + de.txt + '">' + STEMS[dh.si] + '</div>' +
        '<div class="sa-stem-el" style="color:' + de.txt + '">' + elName(dh.el) + ' ' + STEM_POL[dh.si] + ' ' + ECHR[dh.el] + '</div>' +
        '<div class="sa-stem-pct">' + dh.pct + '% ' + (en ? 'of all your hidden stems' : 'de todos tus tallos ocultos') + '</div>' +
        '</div>' +
        '<div class="cp-note">' + (en
          ? 'It is the strongest force in your chart that nobody sees from outside — it acts through your branches without appearing in them. It lives in the ' +
          dh.homes.map(function (b) { return BRANCHES[b] + ' (' + anName(BRANCH_ANIMAL[b]) + ')'; }).join(en ? ' and ' : ' y ') +
          (dh.homes.length > 1 ? ' branches, both equally' : ' branch') + '.'
          : 'Es la fuerza más fuerte de tu carta que nadie ve desde fuera — actúa a través de tus ramas sin aparecer en ellas. Habita en ' +
          (dh.homes.length > 1 ? 'las ramas ' : 'la rama ') +
          dh.homes.map(function (b) { return BRANCHES[b] + ' (' + anName(BRANCH_ANIMAL[b]) + ')'; }).join(' y ') +
          (dh.homes.length > 1 ? ', en las dos por igual' : '') + '.') + '</div>' +
        '</div>';
    }

    box.innerHTML = html;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  3 · CARTA COMPUESTA DE PAREJA — la unidad como tercera entidad
  // ═══════════════════════════════════════════════════════════════════

  function profileToChart(p) {
    if (!p) return null;
    var hourKnown = p.hourSpecified && p.hr != null;
    var yp = yearPillar(p.y, p.m, p.d, p.clockHr != null ? p.clockHr : (hourKnown ? p.hr : 12), p.clockMn != null ? p.clockMn : p.mn || 0, p.utcOffset), mp = monthPillar(p.m, p.d, yp.si, p.y, p.clockHr != null ? p.clockHr : (hourKnown ? p.hr : 12), p.clockMn != null ? p.clockMn : p.mn, p.utcOffset);
    var di = profileDayIndex(p), dp = { si: di % 10, bi: di % 12 };
    var hp = hourPillar(hourKnown ? p.hr : 12, dp.si);
    var entries = [{ pillar: yp, role: 'year' }, { pillar: mp, role: 'month' }, { pillar: dp, role: 'day' }];
    if (hourKnown) entries.push({ pillar: hp, role: 'hour' });
    var bal = calculateElementStrength(entries, mp.bi);
    return { name: p.name, profile: p, yp: yp, mp: mp, dp: dp, hp: hp, hourKnown: hourKnown, counts: bal.percentages, elementBalance: bal, kongWang: getKongWang(di) };
  }

  var _compA = '', _compB = '';

  function renderComposite() {
    var box = $('compositeContent'); if (!box) return;
    var en = EN();
    var profiles = (typeof _profiles !== 'undefined') ? _profiles : [];
    var opts = function (sel) {
      return '<option value="">' + (en ? 'Choose…' : 'Elegir…') + '</option>' +
        profiles.map(function (p) { return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    };

    var html = '<div class="card"><div class="ys-kicker">' + (en ? 'Composite chart' : 'Carta compuesta') + ' · 合盘 ' + IB('compuesta') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'Compatibility asks "do we get along?". This asks something else: what does the couple become <em>as a single unit</em> — what does it have too much of, and what is missing from both of you at once.'
        : 'La compatibilidad pregunta "¿nos llevamos?". Esto pregunta otra cosa: en qué se convierte la pareja <em>como una sola unidad</em> — de qué le sobra, y qué les falta a los dos al mismo tiempo.') + '</div>' +
      '<div class="fx-form">' +
      '<div class="fx-fg"><label>' + (en ? 'Person A' : 'Persona A') + '</label><select id="cpA" onchange="baziComposite()">' + opts(_compA) + '</select></div>' +
      '<div class="fx-fg"><label>' + (en ? 'Person B' : 'Persona B') + '</label><select id="cpB" onchange="baziComposite()">' + opts(_compB) + '</select></div>' +
      '</div>';
    if (!profiles.length) html += '<div class="fx-help">' + (en ? 'Save at least two people in "My people" first.' : 'Guarda al menos dos personas en "Mis personas" primero.') + '</div>';
    html += '</div><div id="compositeResult"></div>';
    box.innerHTML = html;
    if (_compA && _compB) window.baziComposite();
  }

  window.baziComposite = function () {
    var en = EN();
    var a = ($('cpA') || {}).value, b = ($('cpB') || {}).value;
    _compA = a; _compB = b;
    var out = $('compositeResult'); if (!out) return;
    if (!a || !b) { out.innerHTML = ''; return; }
    if (a === b) { out.innerHTML = '<div class="fx-help">' + (en ? 'Pick two different people.' : 'Elige dos personas distintas.') + '</div>'; return; }
    var profiles = _profiles || [];
    var pa = profiles.filter(function (p) { return p.id === a; })[0];
    var pb = profiles.filter(function (p) { return p.id === b; })[0];
    var ca = profileToChart(pa), cb = profileToChart(pb);
    if (!ca || !cb) return;

    // Suma de fuerzas crudas: la unidad como una sola carta
    var raw = {};
    ELS5.forEach(function (e) { raw[e] = (ca.elementBalance.raw[e] || 0) + (cb.elementBalance.raw[e] || 0); });
    var total = ELS5.reduce(function (s, e) { return s + raw[e]; }, 0) || 1;
    var pct = {}; ELS5.forEach(function (e) { pct[e] = Math.round(raw[e] / total * 100); });

    var sorted = ELS5.slice().sort(function (x, y) { return pct[y] - pct[x]; });
    var dom = sorted[0], weakest = sorted[4];
    var missing = ELS5.filter(function (e) { return raw[e] < total * .04; });

    var elA = STEM_EL[ca.dp.si], elB = STEM_EL[cb.dp.si];
    var rel = dmRelation(elA, elB, en);

    var html = '<div class="card"><div class="sec-title">' + (en ? 'The couple as one chart' : 'La pareja como una sola carta') + ' ' + IB('compuesta-barras') + '</div>' +
      '<div class="cp-names">' + esc(pa.name) + ' <span>+</span> ' + esc(pb.name) + '</div>' +
      '<div class="el-wrap">' + ELS5.map(function (e) {
        var c2 = EC[e];
        return '<div class="el-row"><div class="el-name" style="color:' + c2.txt + ';">' + elName(e) + '</div>' +
          '<div class="el-track"><div class="el-fill" style="width:' + pct[e] + '%;background:' + c2.txt + ';box-shadow:0 0 8px ' + c2.txt + '44;"></div></div>' +
          '<div class="el-count" style="color:' + c2.txt + ';">' + pct[e] + '%</div></div>';
      }).join('') + '</div>' +
      '<div class="cp-note"><b style="color:' + EC[dom].txt + '">' + elName(dom) + ' ' + ECHR[dom] + ' (' + pct[dom] + '%)</b> ' +
      (en ? 'dominates the relationship. ' : 'domina la relación. ') +
      (missing.length
        ? (en ? 'Together you are missing <b>' + missing.map(elName).join(', ') + '</b> — neither of you supplies it, so it has to come from outside: friends, environment, habits.'
          : 'Juntos les falta <b>' + missing.map(elName).join(', ') + '</b> — ninguno de los dos lo aporta, así que tiene que venir de fuera: amigos, entorno, hábitos.')
        : (en ? 'The weakest link is <b>' + elName(weakest) + '</b> (' + pct[weakest] + '%) — that is the area you will both neglect.'
          : 'El eslabón más débil es <b>' + elName(weakest) + '</b> (' + pct[weakest] + '%) — esa es el área que los dos van a descuidar.')) +
      '</div></div>';

    html += '<div class="card"><div class="sec-title">' + (en ? 'Who does what to whom' : 'Quién le hace qué a quién') + ' ' + IB('compuesta-flujo') + '</div>' +
      '<div class="cp-flow">' +
      '<div class="cp-person"><div class="cp-p-name">' + esc(pa.name) + '</div><div class="cp-p-el" style="color:' + EC[elA].txt + '">' + STEMS[ca.dp.si] + ' ' + elName(elA) + '</div></div>' +
      '<div class="cp-rel"><div class="cp-rel-arrow">' + rel.arrow + '</div><div class="cp-rel-name">' + rel.name + '</div></div>' +
      '<div class="cp-person"><div class="cp-p-name">' + esc(pb.name) + '</div><div class="cp-p-el" style="color:' + EC[elB].txt + '">' + STEMS[cb.dp.si] + ' ' + elName(elB) + '</div></div>' +
      '</div>' +
      '<div class="cp-note">' + rel.desc + '</div></div>';

    // Qué le conviene a la pareja
    var need = missing.length ? missing[0] : weakest;
    var recipe = (typeof window.baziRecipe !== 'undefined') ? window.baziRecipe[need] : null;
    if (recipe) {
      html += '<div class="card"><div class="sec-title">' + (en ? 'Prescription for the couple' : 'Receta para la pareja') + ' ' + IB('yongshen-receta') + '</div>' +
        '<div class="ys-sub" style="text-align:left;">' + (en
          ? 'To rebalance the relationship, bring more <b style="color:' + EC[need].txt + '">' + elName(need) + '</b> into the space you share.'
          : 'Para reequilibrar la relación, metan más <b style="color:' + EC[need].txt + '">' + elName(need) + '</b> al espacio que comparten.') + '</div>' +
        '<div class="ys-row"><div class="ys-row-icon">🎨</div><div class="ys-row-body"><div class="ys-row-label">' + (en ? 'Colors at home' : 'Colores en casa') + '</div><div class="ys-row-val">' + (en ? recipe.colorsEn : recipe.colors).join(' · ') + '</div></div></div>' +
        '<div class="ys-row"><div class="ys-row-icon">🧭</div><div class="ys-row-body"><div class="ys-row-label">' + (en ? 'Shared direction' : 'Dirección compartida') + '</div><div class="ys-row-val">' + (en ? recipe.dirsEn : recipe.dirs).join(' · ') + '</div></div></div>' +
        '<div class="ys-row"><div class="ys-row-icon">🌱</div><div class="ys-row-body"><div class="ys-row-label">' + (en ? 'Habit to build together' : 'Hábito para construir juntos') + '</div><div class="ys-row-val">' + (en ? recipe.habitEn : recipe.habit) + '</div></div></div>' +
        '</div>';
    }

    out.innerHTML = html;
  };

  function dmRelation(a, b, en) {
    if (a === b) return { arrow: '=', name: en ? 'Twins' : 'Gemelos', desc: en ? 'Same element: you understand each other instantly and compete just as fast. Great as allies, exhausting as rivals — divide territory clearly.' : 'Mismo elemento: se entienden al instante y compiten igual de rápido. Buenísimos como aliados, agotadores como rivales — dividan territorio con claridad.' };
    if (EL_GENERATES[a] === b) return { arrow: '→', name: en ? 'A feeds B' : 'A nutre a B', desc: en ? 'The first one gives and the second one grows. Generous and warm — but watch that the giver does not empty out. The one receiving must give back in another currency.' : 'El primero da y el segundo crece. Generoso y cálido — pero cuidado con que quien da se vacíe. Quien recibe tiene que devolver en otra moneda.' };
    if (EL_GENERATES[b] === a) return { arrow: '←', name: en ? 'B feeds A' : 'B nutre a A', desc: en ? 'The second one gives and the first one grows. Same warning in reverse: the supporter needs to be fed too, or resentment builds quietly.' : 'El segundo da y el primero crece. La misma advertencia al revés: quien sostiene también necesita ser alimentado, o el resentimiento se acumula en silencio.' };
    if (EL_CONTROLS[a] === b) return { arrow: '⇒', name: en ? 'A controls B' : 'A controla a B', desc: en ? 'The first shapes and pressures the second. It works when it is mentorship and breaks when it becomes control. The second one needs their own space to not shrink.' : 'El primero moldea y presiona al segundo. Funciona cuando es mentoría y se rompe cuando se vuelve control. El segundo necesita espacio propio para no encogerse.' };
    return { arrow: '⇐', name: en ? 'B controls A' : 'B controla a A', desc: en ? 'The second shapes and pressures the first. Productive if it stays as structure, corrosive if it turns into judgment.' : 'El segundo moldea y presiona al primero. Productivo si se queda en estructura, corrosivo si se vuelve juicio.' };
  }

  // ═══════════════════════════════════════════════════════════════════
  //  4 · MING GUA DE EQUIPO — quién complementa a quién
  // ═══════════════════════════════════════════════════════════════════

  function renderTeam() {
    var box = $('teamContent'); if (!box) return;
    var en = EN();
    var profiles = (typeof _profiles !== 'undefined') ? _profiles : [];

    var html = '<div class="card"><div class="ys-kicker">' + (en ? 'Team map' : 'Mapa de equipo') + ' · 团队 ' + IB('equipo-mingua') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'Every saved person, read as a Day Master element. It shows who feeds whom, who pressures whom, and where the friction is going to show up.'
        : 'Cada persona guardada, leída como elemento de Maestro del Día. Muestra quién nutre a quién, quién presiona a quién, y dónde va a aparecer la fricción.') + '</div></div>';

    if (profiles.length < 2) {
      html += '<div class="card"><div class="fx-help">' + (en ? 'Save at least two people in "My people" to build the map.' : 'Guarda al menos dos personas en "Mis personas" para armar el mapa.') + '</div></div>';
      box.innerHTML = html; return;
    }

    var people = profiles.map(function (p) {
      var c = profileToChart(p);
      var el = STEM_EL[c.dp.si];
      var kua = null;
      try {
        var ly = lunarAdjustedYear(p.y, p.m || 7, p.d || 1);
        var male = p.gender ? p.gender === 'm' : true;
        var last2 = ly % 100; while (last2 > 9) last2 = String(last2).split('').reduce(function (s, d) { return s + (+d); }, 0);
        var k = male ? ((ly >= 2000 ? 9 : 10) - last2) : (last2 + (ly >= 2000 ? 6 : 5));
        k = ((k - 1) % 9 + 9) % 9 + 1; if (k === 5) k = male ? 2 : 8;
        kua = k;
      } catch (e) { }
      return { p: p, c: c, el: el, kua: kua, group: kua ? ([1, 3, 4, 9].indexOf(kua) > -1 ? 'E' : 'O') : null };
    });

    // Composición elemental del equipo
    var tally = {}; ELS5.forEach(function (e) { tally[e] = 0; });
    people.forEach(function (x) { tally[x.el]++; });
    var absent = ELS5.filter(function (e) { return tally[e] === 0; });

    html += '<div class="card"><div class="sec-title">' + (en ? 'Composition' : 'Composición') + ' ' + IB('equipo-composicion') + '</div>' +
      '<div class="tm-tally">' + ELS5.map(function (e) {
        return '<div class="tm-t' + (tally[e] ? '' : ' empty') + '"><span style="color:' + EC[e].txt + '">' + ECHR[e] + '</span>' +
          '<b style="color:' + EC[e].txt + '">' + tally[e] + '</b><i>' + elName(e) + '</i></div>';
      }).join('') + '</div>' +
      '<div class="cp-note">' + (absent.length
        ? (en ? 'Your team has nobody carrying <b>' + absent.map(elName).join(', ') + '</b>. That is the capability you will keep outsourcing or dropping. Hire for it.'
          : 'Tu equipo no tiene a nadie cargando <b>' + absent.map(elName).join(', ') + '</b>. Esa es la capacidad que van a seguir subcontratando o dejando caer. Contrata para eso.')
        : (en ? 'All five elements are covered — a structurally complete team.'
          : 'Los cinco elementos están cubiertos — un equipo estructuralmente completo.')) + '</div></div>';

    // Personas
    html += '<div class="card"><div class="sec-title">' + (en ? 'The people' : 'Las personas') + '</div>';
    people.forEach(function (x) {
      html += '<div class="tm-person">' +
        '<div class="tm-el" style="background:' + EC[x.el].bg + ';border-color:' + EC[x.el].brd + ';color:' + EC[x.el].txt + '">' + ECHR[x.el] + '</div>' +
        '<div class="tm-body"><div class="tm-name">' + esc(x.p.name) + '</div>' +
        '<div class="tm-meta">' + STEMS[x.c.dp.si] + ' ' + elName(x.el) +
        (x.kua ? ' · Kua ' + x.kua + ' (' + (x.group === 'E' ? (en ? 'East' : 'Este') : (en ? 'West' : 'Oeste')) + ')' : '') + '</div></div>' +
        '</div>';
    });
    html += '</div>';

    // Pares
    html += '<div class="card"><div class="sec-title">' + (en ? 'Pair by pair' : 'Par por par') + ' ' + IB('equipo-pares') + '</div>';
    for (var i = 0; i < people.length; i++) {
      for (var j = i + 1; j < people.length; j++) {
        var A = people[i], B = people[j];
        var r = dmRelation(A.el, B.el, en);
        var sameGroup = A.group && B.group && A.group === B.group;
        var cls = (EL_GENERATES[A.el] === B.el || EL_GENERATES[B.el] === A.el) ? 'good' : (A.el === B.el ? 'neutral' : 'tense');
        html += '<div class="tm-pair ' + cls + '">' +
          '<div class="tm-pair-head">' + esc(A.p.name) + ' <b>' + r.arrow + '</b> ' + esc(B.p.name) +
          '<span class="tm-pair-tag">' + r.name + '</span></div>' +
          '<div class="tm-pair-desc">' + r.desc + '</div>' +
          (A.kua && B.kua ? '<div class="tm-pair-kua">' + (sameGroup
            ? (en ? '✓ Same Kua group — they are comfortable in the same physical spaces and directions.' : '✓ Mismo grupo Kua — están cómodos en los mismos espacios y direcciones.')
            : (en ? '· Different Kua groups — what feels good to one feels off to the other. Give them separate desks facing different ways.' : '· Grupos Kua distintos — lo que a uno le acomoda al otro le incomoda. Dales escritorios separados mirando a lados distintos.')) + '</div>' : '') +
          '</div>';
      }
    }
    html += '</div>';
    box.innerHTML = html;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenHourClock = function () { renderHourClock(); navPush('scr-hourclock', EN() ? 'Clock of 12 Hours' : 'Reloj de las 12 Horas'); };
  window.baziOpenComposite = function () { renderComposite(); navPush('scr-composite', EN() ? 'Composite Chart' : 'Carta Compuesta'); };
  window.baziOpenTeam = function () { renderTeam(); navPush('scr-team', EN() ? 'Team Map' : 'Mapa de Equipo'); };

  var SCREENS = [
    ['scr-hourclock', 'hourClockContent'],
    ['scr-composite', 'compositeContent'], ['scr-team', 'teamContent']
  ];

  var CELLS = [
    { fn: 'baziOpenHourClock', icon: '🕐', bg: 'rgba(90,170,240,.12)', info: 'doce-horas', es: 'Reloj de las 12 Horas', en: 'Clock of the 12 Hours', sEs: 'Tu mejor y peor hora de hoy', sEn: 'Your best and worst hour today' },
    { fn: 'baziOpenComposite', icon: '💞', bg: 'rgba(226,110,150,.12)', info: 'compuesta', es: 'Carta Compuesta de Pareja', en: 'Couple Composite Chart', sEs: 'La relación como una sola carta', sEn: 'The relationship as a single chart' },
    { fn: 'baziOpenTeam', icon: '👥', bg: 'rgba(91,204,138,.12)', info: 'equipo-mingua', es: 'Mapa de Equipo', en: 'Team Map', sEs: 'Quién complementa a quién en tu grupo', sEn: 'Who complements whom in your group' }
  ];

  var CSS = [
    /* Reloj */
    '.hc-highlights{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px;}',
    '.hc-hl{border:1.5px solid var(--border);border-radius:12px;padding:11px 8px;text-align:center;background:var(--soft-bg);}',
    '.hc-hl.good{border-color:#5bcc8a;}.hc-hl.bad{border-color:#f05f6d;}',
    '.hc-hl-k{font-size:12.5px;letter-spacing:.14em;color:var(--dim);}',
    '.hc-hl-v{font-size:15.5px;color:var(--cream);margin:4px 0 2px;font-weight:700;}',
    '.hc-hl-a{font-size:14px;color:var(--dim);}',
    '.hc-row{display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid var(--border);}',
    '.hc-row:last-child{border-bottom:none;}',
    '.hc-row.now{background:rgba(190,140,255,.08);border-radius:9px;padding-left:6px;padding-right:6px;}',
    '.hc-time{flex:0 0 74px;font-size:14px;color:var(--cream);}',
    '.hc-now{display:block;font-size:12px;letter-spacing:.14em;color:var(--gold);}',
    '.hc-img{width:30px;height:30px;object-fit:contain;flex:0 0 auto;}',
    '.hc-body{flex:1;min-width:0;}',
    '.hc-animal{font-size:14.5px;color:var(--cream);}',
    '.hc-cn{color:var(--dim);font-size:14px;}',
    '.hc-use{font-size:13.5px;color:var(--dim);line-height:1.45;margin:1px 0 4px;}',
    '.hc-track{height:4px;border-radius:3px;background:var(--subtle-track);overflow:hidden;}',
    '.hc-track i{display:block;height:100%;border-radius:3px;}',
    '.hc-score{flex:0 0 30px;text-align:right;font-size:15.5px;font-weight:700;}',
    /* Papel de cada pilar, bajo los pilares que dibuja index.html */
    '.p-role{font-size:11.5px;line-height:1.3;letter-spacing:.06em;text-transform:uppercase;',
    'color:var(--gold);text-align:center;margin-top:6px;padding-top:5px;border-top:1px solid var(--border);}',
    '.p-role.secret{color:var(--gold);font-weight:700;}',
    '.p-role.dim{color:var(--dim);text-transform:none;letter-spacing:0;}',
    '.p-role i{font-style:normal;opacity:.8;}',
    /* Qué es cada pilar */
    '.pr-row{border-left:3px solid var(--border);padding:8px 0 8px 10px;margin-top:9px;}',
    '.pr-row.main{border-left-color:var(--gold);}',
    '.pr-row.secret{border-left-color:#c85a9a;}',
    '.pr-head{display:flex;align-items:baseline;gap:7px;flex-wrap:wrap;}',
    '.pr-head b{font-size:14.5px;color:var(--cream);}',
    '.pr-cn{font-family:"Noto Serif SC",serif;font-size:14px;color:var(--gold);}',
    '.pr-an{font-size:13px;color:var(--dim);border:1px solid var(--border);border-radius:20px;padding:0 8px;}',
    '.pr-d{font-size:14px;line-height:1.55;color:var(--dim);margin-top:4px;padding-right:5px;}',
    /* Amigo secreto y tallo oculto */
    '.sa-img2{width:62px;height:62px;object-fit:contain;flex:0 0 auto;}',
    '.sa-img2.sa-glow{filter:drop-shadow(0 0 11px rgba(190,140,255,.55));}',
    '.sa-friend{display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0 2px;}',
    '.sa-fr-side{text-align:center;}',
    '.sa-fr-n{font-size:15.5px;color:var(--cream);margin-top:2px;}',
    '.sa-fr-l{font-size:13px;letter-spacing:.12em;color:var(--dim);text-transform:uppercase;}',
    '.sa-fr-link{font-size:15.5px;color:var(--gold);font-family:"Noto Serif SC",serif;flex:0 0 auto;}',
    '.sa-stem{text-align:center;border:1.5px solid var(--border);border-radius:14px;padding:14px;margin:6px 0 2px;background:var(--soft-bg);}',
    '.sa-stem-cn{font-size:46px;font-family:"Noto Serif SC",serif;line-height:1.1;}',
    '.sa-stem-el{font-size:15.5px;margin-top:2px;}',
    '.sa-stem-pct{font-size:14px;color:var(--dim);margin-top:3px;}',
    /* Compuesta */
    '.cp-names{text-align:center;font-size:15.5px;color:var(--cream);margin:6px 0 14px;}',
    '.cp-names span{color:var(--gold);margin:0 5px;}',
    '.cp-note{font-size:14.5px;line-height:1.62;color:var(--cream);opacity:.92;margin-top:12px;}',
    '.cp-flow{display:flex;align-items:center;gap:8px;margin:10px 0 4px;}',
    '.cp-person{flex:1;text-align:center;background:var(--soft-bg);border:1px solid var(--border);border-radius:11px;padding:10px 6px;min-width:0;}',
    '.cp-p-name{font-size:14.5px;color:var(--cream);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.cp-p-el{font-size:14.5px;margin-top:3px;}',
    '.cp-rel{flex:0 0 66px;text-align:center;}',
    '.cp-rel-arrow{font-size:24px;color:var(--gold);line-height:1;}',
    '.cp-rel-name{font-size:13px;color:var(--dim);margin-top:3px;line-height:1.3;}',
    /* Equipo */
    '.tm-tally{display:flex;gap:6px;margin-top:10px;}',
    '.tm-t{flex:1;text-align:center;background:var(--soft-bg);border:1px solid var(--border);border-radius:10px;padding:8px 3px;}',
    '.tm-t.empty{opacity:.35;}',
    '.tm-t span{font-size:16px;display:block;}',
    '.tm-t b{font-size:17px;display:block;line-height:1.2;}',
    '.tm-t i{font-size:12.5px;color:var(--dim);font-style:normal;display:block;}',
    '.tm-person{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--border);}',
    '.tm-person:last-child{border-bottom:none;}',
    '.tm-el{flex:0 0 34px;height:34px;border-radius:9px;border:1px solid;display:flex;align-items:center;justify-content:center;font-size:16px;}',
    '.tm-name{font-size:15px;color:var(--cream);}',
    '.tm-meta{font-size:14px;color:var(--dim);margin-top:1px;}',
    '.tm-pair{border-left:3px solid var(--border);padding:9px 0 9px 10px;margin-bottom:9px;background:var(--soft-bg);border-radius:0 10px 10px 0;}',
    '.tm-pair.good{border-left-color:#5bcc8a;}.tm-pair.tense{border-left-color:#e0a04a;}.tm-pair.neutral{border-left-color:#5aaaf0;}',
    '.tm-pair-head{font-size:15px;color:var(--cream);display:flex;flex-wrap:wrap;align-items:center;gap:6px;}',
    '.tm-pair-head b{color:var(--gold);font-size:15.5px;}',
    '.tm-pair-tag{font-size:13.5px;color:var(--dim);border:1px solid var(--border);border-radius:20px;padding:1px 8px;}',
    '.tm-pair-desc{font-size:14px;line-height:1.55;color:var(--dim);margin-top:4px;padding-right:6px;}',
    '.tm-pair-kua{font-size:14px;color:var(--gold);margin-top:4px;line-height:1.5;padding-right:6px;}',
    '@media(max-width:360px){.hc-highlights{grid-template-columns:1fr;}.cp-flow{flex-direction:column;}.cp-rel{flex:0 0 auto;}}'
  ].join('');

  // Los tiles de este módulo no se traducían al cambiar de idioma. Se
  // reconstruyen con innerHTML para no perder el botón "?".
  function updateTileLabels() {
    var en = EN();
    CELLS.forEach(function (cell) {
      var t = document.querySelector('[data-bazi-mod3="' + cell.fn + '"] .nav-cell-title');
      if (t) t.innerHTML = (en ? cell.en : cell.es) + ' ' + IB(cell.info);
      var s = document.querySelector('[data-bazi-mod3="' + cell.fn + '"] .nav-cell-sub');
      if (s) s.textContent = en ? cell.sEn : cell.sEs;
    });
  }

  // La pantalla de Cuatro Pilares la dibuja index.html, así que hay que
  // enterarse de cuándo se abre para añadirle lo nuestro. Se envuelve navPush
  // en vez de tocar el index.html de 554 KB.
  function hookPilares() {
    if (window._baziPilaresHooked || typeof window.navPush !== 'function') return;
    window._baziPilaresHooked = true;
    var orig = window.navPush;
    window.navPush = function (screenId) {
      var r = orig.apply(this, arguments);
      if (screenId === 'scr-pilares') {
        // Dos motivos para no pintar de inmediato: index.html anima los
        // pilares dentro de un rAF (y hasta entonces no hay .pillar donde
        // colgar las etiquetas), y la PRIMERA vez que se entra la carta
        // todavía puede no estar calculada. Se reintenta un momento.
        var intentos = 0;
        (function intentar() {
          if (++intentos > 12) return;                       // ~1.9 s y se rinde
          if (!chart() || document.querySelectorAll('#pillarsWrap .pillar').length < 4) {
            setTimeout(intentar, 160); return;
          }
          try { renderPillarExtras(); }
          catch (e) { if (window.console) console.error('[pilares-extra]', e); }
        })();
      }
      return r;
    };
  }

  function hookLang() {
    if (window._baziMod3LangHooked || typeof window.setLang !== 'function') return;
    window._baziMod3LangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        updateTileLabels();
        ['scr-hourclock', 'scr-composite', 'scr-team'].forEach(function (id) {
          var el = $(id);
          if (el && el.classList.contains('active')) {
            if (id === 'scr-hourclock') renderHourClock();
            else if (id === 'scr-composite') renderComposite();
            else renderTeam();
          }
        });
        var pil = $('scr-pilares');
        if (pil && pil.classList.contains('active')) renderPillarExtras();
      } catch (e) { }
      return r;
    };
  }

  function boot() {
    if (!$('bazi-modulos3-css')) {
      var s = document.createElement('style'); s.id = 'bazi-modulos3-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    SCREENS.forEach(function (sc) {
      if ($(sc[0])) return;
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = sc[0];
      d.innerHTML = '<div id="' + sc[1] + '"></div>';
      results.parentNode.appendChild(d);
    });
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-mod3]')) {
      var en = EN();
      CELLS.forEach(function (cell) {
        var d = document.createElement('div');
        d.className = 'nav-cell';
        d.setAttribute('data-bazi-mod3', cell.fn);
        d.setAttribute('onclick', cell.fn + '()');
        d.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + cell.bg + ';">' + cell.icon + '</div>' +
          '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? cell.en : cell.es) + ' ' + IB(cell.info) + '</div>' +
          '<div class="nav-cell-sub">' + (en ? cell.sEn : cell.sEs) + '</div></div>' +
          '<div class="nav-cell-arrow">›</div>';
        list.appendChild(d);
      });
    }
    // Contenedor para lo que se rescató de «Tus Cuatro Animales», al final de
    // la pantalla de Cuatro Pilares que ya trae index.html.
    var pil = $('scr-pilares');
    if (pil && !$('pilaresExtra')) {
      var ex = document.createElement('div');
      ex.id = 'pilaresExtra';
      pil.appendChild(ex);
    }
    hookPilares();
    registerHourCards();
    hookLang();
    // Para el mazo de Cartas de Hoy: puntaje de cada hora doble y su uso tradicional.
    window.baziHourScore = function (c, bi, todayBi) { return hourScore(c || chart(), bi, todayBi); };
    window.baziHourUse = HOUR_USE;
    window.baziDominantHiddenStem = dominantHiddenStem;
    window.baziLiuHePartner = liuHePartner;
    window.baziProfileToChart = profileToChart;
    window.baziModules3Ready = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
