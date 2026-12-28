/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Módulos avanzados II
   Estrellas Voladoras (玄空飞星) · I Ching (易经)
   Depende de los globales de index.html y de la API expuesta por modulos.js
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function elName(el) { return (typeof elementName === 'function') ? elementName(el) : el; }
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }

  // ═══════════════════════════════════════════════════════════════════
  //  ESTRELLAS VOLADORAS — 玄空飞星
  // ═══════════════════════════════════════════════════════════════════

  // Orden de vuelo por los 9 palacios (Luo Shu): centro → NO → O → NE → S → N → SO → E → SE
  var FLY = ['centro', 'NO', 'O', 'NE', 'S', 'N', 'SO', 'E', 'SE'];
  // Palacio original de cada número en el Luo Shu
  var HOME = { 1: 'N', 2: 'SO', 3: 'E', 4: 'SE', 5: 'centro', 6: 'NO', 7: 'O', 8: 'NE', 9: 'S' };
  var OPPOSITE = { N: 'S', NE: 'SO', E: 'O', SE: 'NO', S: 'N', SO: 'NE', O: 'E', NO: 'SE' };
  var CARDINAL = { N: 1, E: 1, S: 1, O: 1 };

  // Las 24 montañas: 3 por palacio, en orden 地元 / 天元 / 人元
  var MOUNTAINS = {
    N: ['壬', '子', '癸'], NE: ['丑', '艮', '寅'], E: ['甲', '卯', '乙'], SE: ['辰', '巽', '巳'],
    S: ['丙', '午', '丁'], SO: ['未', '坤', '申'], O: ['庚', '酉', '辛'], NO: ['戌', '乾', '亥']
  };
  var DRAGON = ['地元', '天元', '人元'];

  // Yin/Yang de las 24 montañas. Palacios cardinales: [阳,阴,阴]. Palacios de
  // esquina: [阴,阳,阳]. Determina si la estrella vuela hacia adelante o al revés.
  function isYang(dir, dragonIdx) {
    return CARDINAL[dir] ? (dragonIdx === 0) : (dragonIdx !== 0);
  }

  // Grados → {dir, dragonIdx}. Cada montaña abarca 15°, empezando en 337.5° (壬)
  function degToMountain(deg) {
    deg = ((deg % 360) + 360) % 360;
    var idx = Math.floor(((deg + 22.5) % 360) / 15); // 0 = 壬
    var order = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    return { dir: order[Math.floor(idx / 3)], dragonIdx: idx % 3, mIdx: idx };
  }

  function mountainName(dir, dragonIdx) { return MOUNTAINS[dir][dragonIdx]; }

  // Periodo (元运) de 20 años
  function periodOf(year) {
    if (year < 1864) return 1;
    var p = Math.floor((year - 1864) / 20) % 9 + 1;
    return p;
  }
  var PERIOD_RANGE = { 1: '1864-1883', 2: '1884-1903', 3: '1904-1923', 4: '1924-1943', 5: '1944-1963', 6: '1964-1983', 7: '1984-2003', 8: '2004-2023', 9: '2024-2043' };

  function norm9(n) { n = ((n - 1) % 9 + 9) % 9 + 1; return n; }

  // Vuela un número desde el centro por los 9 palacios
  function flyChart(center, forward) {
    var out = {};
    FLY.forEach(function (pal, i) { out[pal] = norm9(center + (forward ? i : -i)); });
    return out;
  }

  // Estrella anual (流年紫白): baja 1 cada año
  function annualStar(year) { var r = (11 - (year % 9)) % 9; return r === 0 ? 9 : r; }

  var STAR_EL = { 1: 'Agua', 2: 'Tierra', 3: 'Madera', 4: 'Madera', 5: 'Tierra', 6: 'Metal', 7: 'Metal', 8: 'Tierra', 9: 'Fuego' };
  var STAR = {
    1: { cn: '一白', es: 'Blanca · Carrera', en: 'White · Career', good: 1, color: '#5aaaf0', esD: 'Carrera, reconocimiento, inteligencia y buena fama. Activa con agua en movimiento.', enD: 'Career, recognition, intelligence and good name. Activate with moving water.' },
    2: { cn: '二黑', es: 'Negra · Enfermedad', en: 'Black · Illness', good: 0, color: '#8a7a5a', esD: 'Enfermedad, cansancio crónico y problemas de vientre. Calma con metal; nunca la actives con fuego o tierra.', enD: 'Illness, chronic fatigue and stomach trouble. Soothe with metal; never activate with fire or earth.' },
    3: { cn: '三碧', es: 'Jade · Conflicto', en: 'Jade · Conflict', good: 0, color: '#4b9d5e', esD: 'Pleitos, demandas, chismes y robos. Calma con fuego (luz roja); evita agua y madera aquí.', enD: 'Arguments, lawsuits, gossip and theft. Soothe with fire (red light); avoid water and wood here.' },
    4: { cn: '四绿', es: 'Verde · Romance', en: 'Green · Romance', good: 1, color: '#3fbfa8', esD: 'Romance, estudio, escritura y creatividad. Excelente para el escritorio de un estudiante o un escritor.', enD: 'Romance, study, writing and creativity. Excellent for a student or writer desk.' },
    5: { cn: '五黄', es: 'Amarilla · Desastre', en: 'Yellow · Disaster', good: -1, color: '#f05f6d', esD: 'La más peligrosa. Accidentes, pérdidas graves y enfermedad seria. NO remodeles ni excaves aquí. Calma con metal pesado y quietud.', enD: 'The most dangerous. Accidents, severe loss and serious illness. Do NOT renovate or dig here. Soothe with heavy metal and stillness.' },
    6: { cn: '六白', es: 'Blanca · Autoridad', en: 'White · Authority', good: 1, color: '#b9bec4', esD: 'Poder, mentores, ayuda del cielo y liderazgo. Buena para la oficina del que manda.', enD: 'Power, mentors, help from heaven and leadership. Good for the boss office.' },
    7: { cn: '七赤', es: 'Roja · Robo', en: 'Red · Robbery', good: 0, color: '#c85a9a', esD: 'Robos, traición, heridas y gasto. Fue próspera en el Periodo 7; hoy ya no. Calma con agua.', enD: 'Robbery, betrayal, injury and overspending. It prospered in Period 7; not anymore. Soothe with water.' },
    8: { cn: '八白', es: 'Blanca · Riqueza', en: 'White · Wealth', good: 1, color: '#d4b24a', esD: 'Riqueza, bienes raíces y acumulación. Fue LA estrella del Periodo 8; sigue siendo próspera.', enD: 'Wealth, real estate and accumulation. It was THE star of Period 8; still prosperous.' },
    9: { cn: '九紫', es: 'Púrpura · Prosperidad', en: 'Purple · Prosperity', good: 2, color: '#9c3fbf', esD: 'La estrella reinante del Periodo 9 (2024-2043). Fama, celebración, alegría y multiplicación. Actívala este periodo.', enD: 'The reigning star of Period 9 (2024-2043). Fame, celebration, joy and multiplication. Activate it this period.' }
  };

  // Combinaciones montaña+agua notables
  var COMBOS = {
    '1-4': { es: 'Combinación literaria 文昌: estudio, escritura y exámenes. Ideal para un despacho o cuarto de estudio.', en: 'Literary combination 文昌: study, writing and exams. Ideal for a home office or study.', good: 1 },
    '4-1': { es: 'Combinación literaria 文昌: estudio, escritura y exámenes. Cuidado con el romance fuera de lugar.', en: 'Literary combination 文昌: study, writing and exams. Watch out for misplaced romance.', good: 1 },
    '6-8': { es: 'Riqueza con respaldo de autoridad. Muy próspera.', en: 'Wealth backed by authority. Very prosperous.', good: 1 },
    '8-6': { es: 'Riqueza con respaldo de autoridad. Muy próspera.', en: 'Wealth backed by authority. Very prosperous.', good: 1 },
    '8-9': { es: 'Prosperidad presente y futura juntas. De las mejores del Periodo 9.', en: 'Present and future prosperity together. One of the best in Period 9.', good: 2 },
    '9-8': { es: 'Prosperidad presente y futura juntas. De las mejores del Periodo 9.', en: 'Present and future prosperity together. One of the best in Period 9.', good: 2 },
    '2-5': { es: '⚠ La combinación más peligrosa del Feng Shui: enfermedad grave. Mantén este sector quieto y con metal.', en: '⚠ The most dangerous combination in Feng Shui: serious illness. Keep this sector still and add metal.', good: -1 },
    '5-2': { es: '⚠ La combinación más peligrosa del Feng Shui: enfermedad grave. Mantén este sector quieto y con metal.', en: '⚠ The most dangerous combination in Feng Shui: serious illness. Keep this sector still and add metal.', good: -1 },
    '3-7': { es: '⚠ Robo y violencia. Refuerza la seguridad de este sector.', en: '⚠ Theft and violence. Reinforce security in this sector.', good: -1 },
    '7-3': { es: '⚠ Robo y violencia. Refuerza la seguridad de este sector.', en: '⚠ Theft and violence. Reinforce security in this sector.', good: -1 },
    '2-3': { es: '⚠ "Pleito de toros" 斗牛煞: discusiones constantes y demandas.', en: '⚠ "Bull fight" 斗牛煞: constant arguing and lawsuits.', good: -1 },
    '3-2': { es: '⚠ "Pleito de toros" 斗牛煞: discusiones constantes y demandas.', en: '⚠ "Bull fight" 斗牛煞: constant arguing and lawsuits.', good: -1 }
  };

  // Tarjeta de cada una de las 9 estrellas, generada desde STAR
  var STAR_EXTRA = {
    1: ['Se activa con agua en movimiento y tonos azules o negros. Buena para el escritorio de quien busca ascenso o reconocimiento.',
      'Activated with moving water and blue or black tones. Good for the desk of someone seeking promotion or recognition.'],
    2: ['Es Tierra, así que la calma el Metal. Nunca le pongas rojo, velas ni más tierra: eso la alimenta. Y no remodeles donde caiga.',
      'It is Earth, so Metal calms it. Never add red, candles or more earth: that feeds it. And do not renovate where it lands.'],
    3: ['Es Madera, así que la calma el Fuego: una lámpara roja encendida. Quita de ahí fuentes de agua y plantas, que la alimentan.',
      'It is Wood, so Fire calms it: a lit red lamp. Remove water features and plants from there, they feed it.'],
    4: ['Se activa con cuatro plantas verdes o bambú. Es la mejor para el escritorio de un estudiante, un escritor o quien busca pareja.',
      'Activated with four green plants or bamboo. The best for a student\'s desk, a writer\'s, or someone looking for a partner.'],
    5: ['La más severa de las nueve, y no tiene nada bueno. Se calma con metal pesado y con quietud absoluta: nada de obra, taladro ni ruido donde caiga.',
      'The most severe of the nine, with nothing good about it. It is calmed with heavy metal and absolute stillness: no construction, drilling or noise where it lands.'],
    6: ['Se activa con metal, blanco y dorado, y formas redondas. Es la indicada para la oficina de quien manda o de quien busca un mentor.',
      'Activated with metal, white and gold, and round shapes. Right for the office of whoever leads, or whoever needs a mentor.'],
    7: ['Fue la estrella próspera del Periodo 7 (1984-2003) y hoy ya no lo es. Se calma con agua quieta. Donde caiga, refuerza cerraduras.',
      'It was the prosperous star of Period 7 (1984-2003) and no longer is. Calmed with still water. Where it lands, reinforce locks.'],
    8: ['Reinó de 2004 a 2023 y sigue siendo próspera aunque ya se está retirando. Se activa con cristales, tonos tierra y presencia diaria.',
      'It reigned from 2004 to 2023 and remains prosperous although it is now retiring. Activated with crystals, earth tones and daily presence.'],
    9: ['Es la estrella reinante AHORA, de 2024 a 2043. Es la que más conviene activar en este periodo: luz brillante, rojo o púrpura, y vida diaria en ese sector.',
      'It is the reigning star RIGHT NOW, 2024 to 2043. The one most worth activating this period: bright light, red or purple, and daily life in that sector.']
  };

  function registerStarCards() {
    if (typeof window.baziRegisterCard !== 'function') return;
    var P = periodOf(new Date().getFullYear());
    for (var n = 1; n <= 9; n++) {
      // El elemento NO está en STAR: vive en el mapa STAR_EL.
      var s = STAR[n], x = STAR_EXTRA[n], sel = STAR_EL[n];
      var vig = (n === P) ? 'En su turno ahora (当运)' : (n === norm9(P - 1)) ? 'Recién retirada (退气)' : (n === norm9(P + 1)) ? 'La que viene (生气)' : 'Fuera de turno';
      var vigEn = (n === P) ? 'In its turn now (当运)' : (n === norm9(P - 1)) ? 'Just retired (退气)' : (n === norm9(P + 1)) ? 'The one coming (生气)' : 'Out of turn';
      window.baziRegisterCard('estrella-' + n,
        'Estrella ' + n + ' · ' + s.cn + ' ' + s.es.split(' · ')[1],
        '<strong>' + vig + ' · elemento ' + elName(sel) + '</strong><br><br>' + s.esD + '<br><br>' + x[0],
        'Star ' + n + ' · ' + s.cn + ' ' + s.en.split(' · ')[1],
        '<strong>' + vigEn + ' · ' + elName(sel) + ' element</strong><br><br>' + s.enD + '<br><br>' + x[1]);
    }

    window.baziRegisterCard('periodo-casa',
      '¿Por qué te pregunta la edad de la casa?',
      'Porque una casa "nace" cuando se termina de construir, igual que tú naciste un día concreto. Ese momento le fija sus estrellas natales de por vida.<br><br>Pero no hace falta el año exacto: el cálculo trabaja en <strong>bloques de 20 años</strong> (元运), y cualquier año dentro del mismo bloque da <em>la misma carta</em>. Por eso aquí se elige la época y no la fecha.<br><br>¿Y las remodelaciones? Solo cuentan las de raíz — quitar el techo, mover muros, meses de obra con la casa vacía. Pintar, cambiar la cocina o poner piso nuevo no le cambian la fecha de nacimiento a una casa.<br><br>Si vives en un edificio, la fecha es la del <strong>edificio entero</strong>, no la de tu departamento.',
      'Why does it ask how old the house is?',
      'Because a house is "born" when it is finished, the same way you were born on a specific day. That moment fixes its natal stars for life.<br><br>But the exact year is not needed: the calculation works in <strong>20-year blocks</strong> (元运), and any year inside the same block gives <em>the same chart</em>. Which is why you pick an era here, not a date.<br><br>What about renovations? Only gut ones count — roof off, walls moved, months of work with the house empty. Painting, a new kitchen or new floors do not change a house\'s birthday.<br><br>If you live in a block of flats, the date is the <strong>whole building\'s</strong>, not your unit\'s.');
  }

  // Épocas para elegir sin saber el año exacto. `y` es un año cualquiera
  // dentro del bloque: periodOf() lo devuelve al mismo periodo, así que la
  // carta sale idéntica se elija el año que se elija dentro del rango.
  var ERAS = [
    { p: 9, y: 2030, r: '2024 →', es: 'Nueva, de estreno', en: 'New build' },
    { p: 8, y: 2013, r: '2004 – 2023', es: 'De este siglo', en: 'This century' },
    { p: 7, y: 1993, r: '1984 – 2003', es: 'De los 80 o 90', en: 'The 80s or 90s' },
    { p: 6, y: 1973, r: '1964 – 1983', es: 'De los 60 o 70', en: 'The 60s or 70s' },
    { p: 5, y: 1953, r: '1944 – 1963', es: 'De mediados del siglo XX', en: 'Mid 20th century' },
    { p: 4, y: 1933, r: '← 1943', es: 'Más vieja que eso', en: 'Older than that' }
  ];

  var LS_HOUSE = 'bazi.house';
  function loadHouse() { try { return JSON.parse(localStorage.getItem(LS_HOUSE) || 'null'); } catch (e) { return null; } }
  function saveHouse(h) { try { localStorage.setItem(LS_HOUSE, JSON.stringify(h)); } catch (e) { } }

  /* Motor completo de la carta natal de la casa */
  function buildFlyingChart(yearBuilt, facingDeg) {
    var period = periodOf(yearBuilt);
    var face = degToMountain(facingDeg);
    var facingDir = face.dir, sittingDir = OPPOSITE[facingDir];
    var dragonIdx = face.dragonIdx;

    // 1 · Carta base del periodo
    var base = flyChart(period, true);

    // 2 · Estrella de agua (向星) = número base en el palacio de frente
    //     Estrella de montaña (山星) = número base en el palacio de asiento
    var waterCenter = base[facingDir];
    var mountainCenter = base[sittingDir];

    // 3 · Sentido de vuelo: se busca la montaña del MISMO dragón en el palacio
    //     original del número, y se lee su yin/yang.
    //     Caso 5: el centro no tiene montañas, así que se toma prestado el
    //     palacio donde se encontró el número (convención 借宫论阴阳).
    function flyDir(starNum, foundIn) {
      var h = HOME[starNum];
      var borrowed = false;
      if (h === 'centro') { h = foundIn; borrowed = true; }
      return { forward: isYang(h, dragonIdx), palace: h, borrowed: borrowed };
    }
    var wd = flyDir(waterCenter, facingDir);
    var md = flyDir(mountainCenter, sittingDir);

    var water = flyChart(waterCenter, wd.forward);
    var mountain = flyChart(mountainCenter, md.forward);

    return {
      period: period, yearBuilt: yearBuilt, facingDeg: facingDeg,
      facingDir: facingDir, sittingDir: sittingDir,
      facingMountain: mountainName(facingDir, dragonIdx),
      sittingMountain: mountainName(sittingDir, dragonIdx),
      dragon: DRAGON[dragonIdx],
      base: base, water: water, mountain: mountain,
      waterDir: wd, mountainDir: md,
      borrowed: wd.borrowed || md.borrowed
    };
  }

  var GRID = [['NO', 'N', 'NE'], ['O', 'centro', 'E'], ['SO', 'S', 'SE']];
  var DIRLABEL = {
    N: { es: 'Norte', en: 'North' }, NE: { es: 'Noreste', en: 'NE' }, E: { es: 'Este', en: 'East' },
    SE: { es: 'Sureste', en: 'SE' }, S: { es: 'Sur', en: 'South' }, SO: { es: 'Suroeste', en: 'SW' },
    O: { es: 'Oeste', en: 'West' }, NO: { es: 'Noroeste', en: 'NW' }, centro: { es: 'Centro', en: 'Center' }
  };

  function renderFlying() {
    var box = $('flyingContent'); if (!box) return;
    var en = EN();
    var h = loadHouse();

    // El año exacto NO hace falta: el motor solo usa periodOf(), que agrupa de
    // 20 en 20. Pedir "1998" cuando "los noventa" da idéntico resultado era el
    // filtro que más gente dejaba fuera de esta pantalla.
    var selP = h ? periodOf(h.y) : 0;

    var html = '<div class="card"><div class="ys-kicker">' + (en ? 'Flying Stars of your home' : 'Estrellas Voladoras de tu casa') + ' · 玄空飞星 ' + IB('feixing') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'This is the chart of your <em>house</em>, not of you. Two things and you are done: roughly <em>when</em> it was built and <em>where</em> its facade looks.'
        : 'Esta es la carta de tu <em>casa</em>, no la tuya. Con dos cosas basta: más o menos <em>de cuándo</em> es, y hacia dónde <em>mira</em> la fachada.') + ' ' + IB('casa-vs-kua') + '</div>' +

      '<div class="fx-q">' + (en ? 'Roughly how old is it?' : '¿De cuándo es, más o menos?') + ' ' + IB('periodo-casa') + '</div>' +
      '<div class="fx-eras">' +
      ERAS.map(function (e) {
        return '<button class="fx-era' + (selP === e.p ? ' fx-era-on' : '') + '" onclick="baziFxEra(' + e.p + ')">' +
          '<span class="fx-era-t">' + (en ? e.en : e.es) + '</span>' +
          '<span class="fx-era-y">' + e.r + '</span></button>';
      }).join('') +
      '</div>' +
      '<div class="fx-era-note">' + (en
        ? '<strong>The exact year does not matter.</strong> The calculation works in 20-year blocks, so anything inside the same block gives an identical chart — "the nineties" is as good as 1997.<br><br>It counts from when it was <em>built</em>, or from a <em>gut renovation</em> (roof off, walls moved, months of work). Painting, new kitchen or new floors do not re-date a house.'
        : '<strong>El año exacto da igual.</strong> El cálculo trabaja en bloques de 20 años, así que cualquier año del mismo bloque da la misma carta — "los noventa" sirve igual que 1997.<br><br>Cuenta desde que se <em>construyó</em>, o desde una <em>remodelación de raíz</em> (se quitó el techo, se movieron muros, meses de obra). Pintar, cambiar la cocina o poner piso nuevo no le cambian la fecha a una casa.') + '</div>' +
      '<div class="fx-dontknow" id="fxDontKnow">' +
      '<button class="fx-link" onclick="baziFxHelp()">' + (en ? 'I really have no idea →' : 'De verdad no tengo idea →') + '</button>' +
      '</div>' +
      '<input type="hidden" id="fxYear" value="' + (h ? h.y : '') + '">' +

      '<div class="fx-q">' + (en ? 'Which way does the facade look?' : '¿Hacia dónde mira la fachada?') + ' ' + IB('fachada') + '</div>' +
      '<div class="fx-fg fx-fg-solo">' +
      '<input type="number" id="fxDeg" min="0" max="359" placeholder="180" value="' + (h ? h.deg : '') + '"></div>' +
      '<div class="fx-help">' + (en
        ? 'The facing is the side with the main door or the biggest windows — where the house "looks". 0° = North, 90° = East, 180° = South, 270° = West. Or just press the compass, standing at the facade.'
        : 'La fachada es el lado de la puerta principal o los ventanales — hacia donde la casa "mira". 0° = Norte, 90° = Este, 180° = Sur, 270° = Oeste. O nada más dale a la brújula, parado en la fachada.') + '</div>' +
      '<div class="fx-actions">' +
      '<button class="fs-btn" onclick="baziReadFacing()">🧭 ' + (en ? 'Read with compass' : 'Leer con la brújula') + '</button>' +
      '<button class="fs-btn fx-primary" onclick="baziBuildHouse()">' + (en ? 'Build the chart' : 'Armar la carta') + '</button>' +
      '</div>' +
      '<div class="fx-compass-read" id="fxCompassRead"></div>' +
      '</div><div id="flyingResult"></div>';
    box.innerHTML = html;
    if (h) renderFlyingResult(h.y, h.deg);
  }

  window.baziReadFacing = function () {
    var en = EN(), read = $('fxCompassRead');

    function listo(hd, est) {
      if (hd == null) {
        if (read) read.textContent = est && est.relativo
          ? (en ? 'This phone is not reporting true north — move it in a figure 8 to calibrate, or type the degrees.'
                : 'Este teléfono no está dando el norte real — muévelo en forma de 8 para calibrarlo, o escribe los grados.')
          : (en ? 'Could not read the compass — type the degrees.' : 'No se pudo leer la brújula — escribe los grados.');
        return;
      }
      var d = Math.round(hd) % 360;
      var f = $('fxDeg'); if (f) f.value = d;
      var m = degToMountain(d);
      if (read) read.textContent = (en ? 'Reading: ' : 'Lectura: ') + d + '° · ' + (en ? DIRLABEL[m.dir].en : DIRLABEL[m.dir].es) + ' · ' + (en ? 'mountain ' : 'montaña ') + mountainName(m.dir, m.dragonIdx) + ' (' + DRAGON[m.dragonIdx] + ')' +
        (est && est.exacto === false
          ? (en ? ' — ⚠ calibrate the phone (figure 8) and move away from metal.'
                : ' — ⚠ calibra el teléfono (forma de 8) y aléjate del metal.')
          : '');
    }

    if (!window.BaziBrujula || !window.BaziBrujula.disponible()) {
      if (read) read.textContent = en ? 'No compass on this device — type the degrees.' : 'Sin brújula en este dispositivo — escribe los grados.';
      return;
    }
    window.BaziBrujula.permiso().then(function (s) {
      if (s !== 'granted') {
        if (read) read.textContent = en ? 'Permission denied.' : 'Permiso denegado.';
        return;
      }
      // Se descartan las primeras lecturas: la media móvil todavía viene
      // arrastrando el valor inicial y daría una fachada corrida.
      if (read) read.textContent = en ? 'Point your phone at the facade…' : 'Apunta el teléfono hacia la fachada…';
      window.BaziBrujula.leerUna(listo);
    });
  };

  // Elegir época: guarda un año representativo del bloque y marca el botón.
  window.baziFxEra = function (p) {
    var e = null;
    ERAS.forEach(function (x) { if (x.p === p) e = x; });
    if (!e) return;
    var f = $('fxYear'); if (f) f.value = e.y;
    var btns = document.querySelectorAll('.fx-era');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('fx-era-on', i === ERAS.indexOf(e));
    // Si la fachada ya está puesta, no tiene caso hacerlos apretar otro botón.
    var deg = parseFloat(($('fxDeg') || {}).value);
    if (!isNaN(deg) && deg >= 0 && deg <= 359) window.baziBuildHouse();
  };

  // «No tengo idea» — dónde buscarlo de verdad, y una salida si no aparece.
  window.baziFxHelp = function () {
    var box = $('fxDontKnow'); if (!box) return;
    var en = EN();
    box.innerHTML = '<div class="fx-help-box">' + (en
      ? '<strong>Where the year actually shows up:</strong><br>· The deed or the property tax bill — it is printed there.<br>· The landlord, the building manager or a neighbour who has been there forever.<br>· The lift plaque, the meter box, or the date stamped in the entrance concrete.<br><br>If it truly cannot be found, take the most likely block for your area and treat the reading as provisional — a wrong block gives a wrong chart, and it is more honest to know that than to be given a confident answer built on a guess.'
      : '<strong>Dónde sí aparece el año:</strong><br>· La escritura o el recibo del predial — viene impreso.<br>· El casero, el administrador del edificio o el vecino de toda la vida.<br>· La placa del elevador, la caja de medidores, o la fecha marcada en el concreto de la entrada.<br><br>Si de plano no aparece, escoge el bloque más probable de tu zona y toma la lectura como provisional — un bloque equivocado da una carta equivocada, y es más honesto saberlo que recibir una respuesta segura armada sobre una adivinanza.') +
      '</div>';
  };

  window.baziBuildHouse = function () {
    var en = EN();
    var y = parseInt(($('fxYear') || {}).value, 10);
    var deg = parseFloat(($('fxDeg') || {}).value);
    if (!y || y < 1864 || y > 2043) { if (typeof showToast === 'function') showToast(en ? 'Choose how old the house is.' : 'Elige de cuándo es la casa.'); return; }
    if (isNaN(deg) || deg < 0 || deg > 359) { if (typeof showToast === 'function') showToast(en ? 'Enter degrees between 0 and 359.' : 'Escribe grados entre 0 y 359.'); return; }
    saveHouse({ y: y, deg: deg });
    renderFlyingResult(y, deg);
  };

  function renderFlyingResult(y, deg) {
    var box = $('flyingResult'); if (!box) return;
    var en = EN();
    var f = buildFlyingChart(y, deg);
    var year = new Date().getFullYear();
    var ann = flyChart(annualStar(year), true);

    var html = '';
    html += '<div class="card fx-summary">' +
      '<div class="fx-sum-row"><span>' + (en ? 'Period' : 'Periodo') + ' ' + IB('periodo') + '</span><strong>' + f.period + ' · ' + PERIOD_RANGE[f.period] + '</strong></div>' +
      '<div class="fx-sum-row"><span>' + (en ? 'Facing' : 'Fachada') + '</span><strong>' + f.facingMountain + ' ' + (en ? DIRLABEL[f.facingDir].en : DIRLABEL[f.facingDir].es) + ' (' + Math.round(deg) + '°)</strong></div>' +
      '<div class="fx-sum-row"><span>' + (en ? 'Sitting' : 'Asiento') + '</span><strong>' + f.sittingMountain + ' ' + (en ? DIRLABEL[f.sittingDir].en : DIRLABEL[f.sittingDir].es) + '</strong></div>' +
      '<div class="fx-sum-row"><span>' + (en ? 'Dragon' : 'Dragón') + '</span><strong>' + f.dragon + '</strong></div>' +
      '<div class="fx-sum-row"><span>' + (en ? 'Annual star ' : 'Estrella anual ') + year + ' ' + IB('estrella-anual') + '</span><strong>' + annualStar(year) + ' ' + STAR[annualStar(year)].cn + '</strong></div>' +
      '</div>';

    // Veredicto estructural — el titular de la lectura
    var q = chartQuality(f);
    html += '<div class="card fx-verdict fx-' + q.cls + '">' +
      '<div class="ys-kicker">' + (en ? 'Structure of the house' : 'Estructura de la casa') + ' · 格局 ' + IB('geju') + '</div>' +
      '<div class="fx-verdict-cn">' + q.cn + '</div>' +
      '<div class="fx-verdict-txt">' + (en ? q.en : q.es) + '</div>' +
      (f.period !== currentPeriod() ? '<div class="fx-verdict-note">' + (en
        ? 'Your house belongs to Period ' + f.period + ', but we are now in Period ' + currentPeriod() + '. Its natal stars are aging: the sector readings below already account for that. A full renovation would re-date the house to the current period.'
        : 'Tu casa es del Periodo ' + f.period + ', pero ya estamos en el Periodo ' + currentPeriod() + '. Sus estrellas natales están envejeciendo: las lecturas de abajo ya lo toman en cuenta. Una remodelación completa la volvería a fechar al periodo actual.') + '</div>' : '') +
      '</div>';

    // Rejilla 3x3
    html += '<div class="card"><div class="sec-title">' + (en ? 'Your home, sector by sector' : 'Tu casa, sector por sector') + '</div>' +
      '<div class="fx-legend">' +
      '<span><i class="fx-k-m"></i>' + (en ? 'Mountain 山 (people, health)' : 'Montaña 山 (gente, salud)') + IB('estrella-montana') + '</span>' +
      '<span><i class="fx-k-w"></i>' + (en ? 'Water 向 (money, opportunity)' : 'Agua 向 (dinero, oportunidad)') + IB('estrella-agua') + '</span>' +
      '<span><i class="fx-k-p"></i>' + (en ? 'Period 运' : 'Periodo 运') + '</span>' +
      '<span><i class="fx-k-a"></i>' + (en ? 'Annual 流年' : 'Anual 流年') + '</span>' +
      '</div>' +
      '<div class="fx-grid">';
    GRID.forEach(function (row) {
      row.forEach(function (pal) {
        var m = f.mountain[pal], w = f.water[pal], p = f.base[pal], a = ann[pal];
        var score = sectorScore(m, w, a);
        html += '<div class="fx-cell ' + score.cls + '" onclick="baziSectorDetail(\'' + pal + '\')">' +
          '<div class="fx-cell-dir">' + (en ? DIRLABEL[pal].en : DIRLABEL[pal].es) + '</div>' +
          '<div class="fx-cell-stars">' +
          '<span class="fx-m" style="color:' + STAR[m].color + '">' + m + '</span>' +
          '<span class="fx-w" style="color:' + STAR[w].color + '">' + w + '</span>' +
          '</div>' +
          '<div class="fx-cell-sub">' +
          '<span class="fx-p">' + p + '</span><span class="fx-a" style="color:' + STAR[a].color + '">' + a + '</span>' +
          '</div>' +
          '<div class="fx-cell-flag">' + score.icon + '</div>' +
          '</div>';
      });
    });
    html += '</div><div class="fx-grid-note">' + IB('fx-rejilla') + ' ' + (en ? 'North is at the top. Tap a sector for the full reading.' : 'El Norte está arriba. Toca un sector para la lectura completa.') + '</div></div>';

    // Detalle por sector
    html += '<div class="card"><div class="sec-title">' + (en ? 'What to do in each sector' : 'Qué hacer en cada sector') + ' ' + IB('curas') + '</div><div id="fxSectors">';
    ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO', 'centro'].forEach(function (pal) {
      html += sectorHTML(pal, f, ann, en);
    });
    html += '</div></div>';

    // Avisos del año
    html += annualWarnings(ann, en);

    html += '<div class="fx-method">' + (en
      ? 'Method: San Yuan Xuan Kong Fei Xing. Period from the 20-year cycle, facing mountain from the 24 mountains, and flight direction from the yin/yang of the same dragon position in each star\'s home palace.'
      : 'Método: San Yuan Xuan Kong Fei Xing. Periodo del ciclo de 20 años, montaña de frente de las 24 montañas, y sentido de vuelo según el yin/yang del mismo dragón en el palacio original de cada estrella.') +
      (f.borrowed ? ' ' + (en
        ? 'The 5 landed in the center, where there are no mountains; its polarity was borrowed from the palace it was found in (借宫论阴阳) — schools differ on this detail.'
        : 'El 5 cayó en el centro, donde no hay montañas; su polaridad se tomó prestada del palacio donde se encontró (借宫论阴阳) — las escuelas difieren en este detalle.') : '') +
      '</div>';

    box.innerHTML = html;
  }

  // Vigencia de una estrella (当运/失运). Una estrella NO es buena o mala en
  // abstracto: depende del periodo en curso. El 8 reinaba en 2004-2023 y hoy
  // se está retirando; el 9 apenas empieza su turno. Por eso esto se calcula
  // contra el periodo actual y no con una tabla fija.
  function vitality(star, P) {
    var v;
    if (star === P) v = 2;                       // 旺 · en su momento
    else if (star === norm9(P + 1)) v = 1.5;     // 生 · la que viene
    else if (star === norm9(P + 2)) v = .8;      // futura lejana
    else if (star === norm9(P - 1)) v = -.35;    // 退 · recién retirada: débil, no dañina
    else v = -.3;                                // 死 · fuera de turno
    // Naturaleza intrínseca: hay estrellas que dañan aunque estén vigentes
    if (star === 5) v -= 2;
    else if (star === 2) v -= 1.2;
    else if (star === 3) v -= .6;
    else if (star === 7) v -= .5;
    return v;
  }

  function currentPeriod() { return periodOf(new Date().getFullYear()); }

  function sectorScore(m, w, a) {
    var P = currentPeriod();
    // La carta natal (montaña + agua) es la estructura permanente y pesa el
    // doble que la estrella anual, que es de paso.
    var s = vitality(m, P) + vitality(w, P) + vitality(a, P) * .5;
    var combo = COMBOS[m + '-' + w];
    if (combo) s += combo.good * 1.2;
    if (s >= 2.6) return { cls: 'great', icon: '★' };
    if (s >= 1) return { cls: 'good', icon: '✓' };
    if (s >= -.8) return { cls: 'neutral', icon: '·' };
    return { cls: 'bad', icon: '⚠' };
  }

  // Veredicto estructural de la casa (格局). Se juzga contra el periodo en que
  // se construyó, no contra el actual.
  function chartQuality(f) {
    var P = f.period;
    var mSit = f.mountain[f.sittingDir], wFace = f.water[f.facingDir];
    var mFace = f.mountain[f.facingDir], wSit = f.water[f.sittingDir];
    if (mSit === P && wFace === P) return {
      cn: '旺山旺向', cls: 'great',
      es: 'Montaña próspera y frente próspero — la mejor estructura posible. Buena para la gente Y para el dinero.',
      en: 'Prosperous mountain and prosperous facing — the best possible structure. Good for people AND money.'
    };
    if (mFace === P && wFace === P) return {
      cn: '双星到向', cls: 'good',
      es: 'Doble estrella al frente. Muy buena para el dinero; floja para la salud y las relaciones. Compensa poniendo agua al frente y algo alto y sólido atrás.',
      en: 'Double stars at the facing. Very good for money; weak for health and relationships. Balance it with water at the front and something tall and solid at the back.'
    };
    if (mSit === P && wSit === P) return {
      cn: '双星到坐', cls: 'good',
      es: 'Doble estrella al asiento. Muy buena para la salud y la familia; floja para el dinero. Compensa con una fuente o alberca en la parte trasera.',
      en: 'Double stars at the sitting. Very good for health and family; weak for money. Balance it with a fountain or pool at the back.'
    };
    if (mFace === P && wSit === P) return {
      cn: '上山下水', cls: 'bad',
      es: '⚠ Estructura invertida: la montaña quedó al frente y el agua atrás. Daña salud y dinero a la vez. Se corrige con paisaje (agua atrás, altura al frente), pero es la peor configuración.',
      en: '⚠ Reversed structure: the mountain landed at the front and the water at the back. It hurts health and money at once. It is fixed with landscape (water behind, height in front), but it is the worst configuration.'
    };
    return {
      cn: '普通格局', cls: 'neutral',
      es: 'Estructura mixta, sin los patrones clásicos. Se trabaja sector por sector.',
      en: 'Mixed structure, none of the classical patterns. Work it sector by sector.'
    };
  }

  function sectorHTML(pal, f, ann, en) {
    var m = f.mountain[pal], w = f.water[pal], a = ann[pal];
    var score = sectorScore(m, w, a);
    var combo = COMBOS[m + '-' + w];
    var out = '<div class="fx-sec fx-' + score.cls + '">' +
      '<div class="fx-sec-head"><span class="fx-sec-dir">' + (en ? DIRLABEL[pal].en : DIRLABEL[pal].es) + '</span>' +
      '<span class="fx-sec-nums">山' + m + ' · 向' + w + ' · 流年' + a + '</span>' +
      '<span class="fx-sec-flag">' + score.icon + '</span></div>';
    out += '<div class="fx-sec-line"><b style="color:' + STAR[m].color + '">' + (en ? 'Mountain ' : 'Montaña ') + m + ' ' + STAR[m].cn + '</b> ' + IB('estrella-' + m) + ' — ' + (en ? STAR[m].enD : STAR[m].esD) + '</div>';
    out += '<div class="fx-sec-line"><b style="color:' + STAR[w].color + '">' + (en ? 'Water ' : 'Agua ') + w + ' ' + STAR[w].cn + '</b> ' + IB('estrella-' + w) + ' — ' + (en ? STAR[w].enD : STAR[w].esD) + '</div>';
    if (combo) out += '<div class="fx-sec-combo ' + (combo.good > 0 ? 'good' : 'bad') + '">' + IB('combo-estrellas') + ' ' + (en ? combo.en : combo.es) + '</div>';
    out += '<div class="fx-sec-line fx-annual"><b style="color:' + STAR[a].color + '">' + (en ? 'This year: ' : 'Este año: ') + a + ' ' + STAR[a].cn + '</b> ' + IB('estrella-' + a) + ' — ' + (en ? STAR[a].enD : STAR[a].esD) + '</div>';
    out += '<div class="fx-sec-cure">' + IB('curas') + ' ' + cureFor(m, w, a, en) + '</div>';
    out += '</div>';
    return out;
  }

  function cureFor(m, w, a, en) {
    var bad = [m, w, a].filter(function (s) { return s === 5 || s === 2 || s === 3 || s === 7; });
    var good = [m, w, a].filter(function (s) { return s === 8 || s === 9 || s === 1 || s === 6 || s === 4; });
    if (bad.indexOf(5) > -1 || bad.indexOf(2) > -1) {
      return (en ? '💊 Cure: heavy metal (brass bowl, six metal coins, a metal wind chime). Keep this sector quiet — no renovation, no drilling, no loud activity. Never put red or earth tones here.'
        : '💊 Cura: metal pesado (cuenco de latón, seis monedas de metal, campana metálica). Mantén el sector quieto — nada de remodelar, taladrar ni actividad ruidosa. Nunca pongas rojo ni tonos tierra aquí.');
    }
    if (bad.indexOf(3) > -1) {
      return (en ? '💊 Cure: fire — a red lamp or red decor. Remove water features and plants from this sector.'
        : '💊 Cura: fuego — una lámpara roja o decoración roja. Quita fuentes de agua y plantas de este sector.');
    }
    if (bad.indexOf(7) > -1) {
      return (en ? '💊 Cure: still water (a bowl of water, blue tones). Reinforce locks and do not leave valuables here.'
        : '💊 Cura: agua quieta (un tazón con agua, tonos azules). Refuerza cerraduras y no dejes objetos de valor aquí.');
    }
    if (good.indexOf(9) > -1) {
      return (en ? '✨ Activate: this is the reigning star of the period. Bright light, red or purple, and daily activity. Put your main hangout or your desk here.'
        : '✨ Activa: es la estrella reinante del periodo. Luz brillante, rojo o púrpura, y actividad diaria. Pon aquí tu sala principal o tu escritorio.');
    }
    if (good.indexOf(8) > -1) {
      return (en ? '✨ Activate: wealth sector. Crystals, earth tones, a safe, or simply spend real time here every day.'
        : '✨ Activa: sector de riqueza. Cristales, tonos tierra, una caja fuerte, o simplemente pasa tiempo real aquí a diario.');
    }
    if (good.indexOf(1) > -1) {
      return (en ? '✨ Activate: career. Moving water (a small fountain) and blue or black tones.'
        : '✨ Activa: carrera. Agua en movimiento (una fuente pequeña) y tonos azules o negros.');
    }
    if (good.indexOf(4) > -1) {
      return (en ? '✨ Activate: study and romance. Four green plants or bamboo. Great spot for a desk.'
        : '✨ Activa: estudio y romance. Cuatro plantas verdes o bambú. Muy buen lugar para un escritorio.');
    }
    if (good.indexOf(6) > -1) {
      return (en ? '✨ Activate: authority and mentors. Metal, white and gold, round shapes.'
        : '✨ Activa: autoridad y mentores. Metal, blanco y dorado, formas redondas.');
    }
    return en ? 'Neutral sector — no cure needed.' : 'Sector neutro — no necesita cura.';
  }

  function annualWarnings(ann, en) {
    var year = new Date().getFullYear();
    var five = null, two = null, three = null;
    Object.keys(ann).forEach(function (p) {
      if (ann[p] === 5) five = p; if (ann[p] === 2) two = p; if (ann[p] === 3) three = p;
    });
    return '<div class="card fx-warn"><div class="sec-title">' + (en ? 'Warnings for ' : 'Avisos para ') + year + '</div>' +
      '<div class="fx-warn-row bad"><b>5 ' + (en ? 'Yellow Disaster is in ' : 'Amarilla Desastre está en ') + (en ? DIRLABEL[five].en : DIRLABEL[five].es) + '</b><br>' +
      (en ? 'Do not renovate, drill or dig in this sector this year. Add heavy metal and keep it still. If it is your bedroom, move if you can.'
        : 'No remodeles, taladres ni excaves en este sector este año. Pon metal pesado y déjalo quieto. Si es tu recámara, múdate si puedes.') + '</div>' +
      '<div class="fx-warn-row bad"><b>2 ' + (en ? 'Black Illness is in ' : 'Negra Enfermedad está en ') + (en ? DIRLABEL[two].en : DIRLABEL[two].es) + '</b><br>' +
      (en ? 'Health sector to protect. Metal cures. Avoid sleeping here if someone is already ill.'
        : 'Sector de salud a proteger. Cura con metal. Evita dormir aquí si alguien ya está enfermo.') + '</div>' +
      '<div class="fx-warn-row bad"><b>3 ' + (en ? 'Jade Conflict is in ' : 'Jade Conflicto está en ') + (en ? DIRLABEL[three].en : DIRLABEL[three].es) + '</b><br>' +
      (en ? 'Expect arguments and paperwork trouble from this sector. A red lamp calms it.'
        : 'Espera discusiones y broncas de papeleo desde este sector. Una lámpara roja lo calma.') + '</div>' +
      '</div>';
  }

  window.baziSectorDetail = function (pal) {
    var el = document.querySelector('#fxSectors .fx-sec');
    var all = document.querySelectorAll('#fxSectors .fx-sec');
    var order = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO', 'centro'];
    var idx = order.indexOf(pal);
    if (all[idx]) all[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenFlying = function () { renderFlying(); navPush('scr-flying', EN() ? 'Flying Stars' : 'Estrellas Voladoras'); };

  var CSS = [
    '.fx-form{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:12px 0 8px;}',
    '.fx-fg label{display:block;font-size:13.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:4px;}',
    '.fx-fg input{width:100%;background:var(--field-bg);border:1px solid var(--border);color:var(--cream);border-radius:9px;padding:9px 10px;font-family:inherit;font-size:15.5px;}',
    '.fx-help{font-size:14px;line-height:1.55;color:var(--dim);margin-bottom:10px;}',
    '.fx-q{font-size:13.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin:14px 0 8px;}',
    '.fx-eras{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
    '.fx-era{display:flex;flex-direction:column;gap:2px;text-align:left;padding:10px 11px;border-radius:11px;border:1px solid var(--border);background:var(--field-bg);color:inherit;font-family:inherit;cursor:pointer;}',
    '.fx-era-on{border-color:var(--gold);background:rgba(158,110,224,.16);}',
    '.fx-era-t{font-size:14.5px;line-height:1.3;}',
    '.fx-era-y{font-size:12.5px;color:var(--dim);}',
    '.fx-era-on .fx-era-y{color:var(--gold-lt);}',
    '.fx-era-note{font-size:13.5px;line-height:1.6;color:var(--dim);margin-top:10px;}',
    '.fx-dontknow{margin-top:8px;}',
    '.fx-link{background:none;border:none;padding:0;color:var(--gold);font-family:inherit;font-size:13.5px;cursor:pointer;text-decoration:underline;}',
    '.fx-help-box{font-size:13.5px;line-height:1.65;color:var(--dim);background:rgba(255,255,255,.04);border-radius:11px;padding:11px 12px;}',
    '.fx-fg-solo{margin-bottom:10px;}',
    '.fx-actions{display:flex;gap:8px;}',
    '.fx-actions .fs-btn{flex:1;}',
    '.fx-primary{background:var(--gold)!important;color:#2C1348!important;border-color:var(--gold)!important;font-weight:700;}',
    '.fx-compass-read{font-size:14px;color:var(--dim);margin-top:8px;text-align:center;}',
    '.fx-summary{padding:12px 14px;}',
    '.fx-sum-row{display:flex;justify-content:space-between;gap:10px;font-size:14.5px;padding:5px 0;border-bottom:1px solid var(--border);}',
    '.fx-sum-row:last-child{border-bottom:none;}',
    '.fx-sum-row span{color:var(--dim);}',
    '.fx-sum-row strong{color:var(--cream);text-align:right;}',
    '.fx-legend{display:flex;flex-wrap:wrap;gap:8px;font-size:13.5px;color:var(--dim);margin-bottom:9px;}',
    '.fx-legend span{display:flex;align-items:center;gap:3px;}',
    '.fx-legend i{width:8px;height:8px;border-radius:2px;display:inline-block;}',
    '.fx-k-m{background:#5aaaf0;}.fx-k-w{background:#5bcc8a;}.fx-k-p{background:var(--dim);}.fx-k-a{background:var(--gold);}',
    '.fx-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;}',
    '.fx-cell{position:relative;background:var(--soft-bg);border:1px solid var(--border);border-radius:10px;padding:8px 4px 6px;text-align:center;cursor:pointer;min-height:78px;}',
    '.fx-cell.great{border-color:#5bcc8a;background:rgba(91,204,138,.12);}',
    '.fx-cell.good{border-color:rgba(91,204,138,.4);}',
    '.fx-cell.bad{border-color:#f05f6d;background:rgba(240,95,109,.1);}',
    '.fx-cell-dir{font-size:13px;color:var(--dim);letter-spacing:.08em;}',
    '.fx-cell-stars{display:flex;justify-content:center;gap:7px;font-size:21px;font-weight:700;line-height:1.15;margin:2px 0;}',
    '.fx-cell-sub{display:flex;justify-content:center;gap:7px;font-size:14px;}',
    '.fx-p{color:var(--dim);}',
    '.fx-cell-flag{position:absolute;top:3px;right:5px;font-size:13.5px;}',
    '.fx-grid-note{font-size:13.5px;color:var(--dim);text-align:center;margin-top:8px;}',
    '.fx-sec{border-left:3px solid var(--border);padding:10px 0 10px 11px;margin-bottom:10px;background:var(--soft-bg);border-radius:0 10px 10px 0;}',
    '.fx-sec.fx-great{border-left-color:#5bcc8a;}.fx-sec.fx-good{border-left-color:#5aaaf0;}.fx-sec.fx-bad{border-left-color:#f05f6d;}',
    '.fx-sec-head{display:flex;align-items:center;gap:8px;margin-bottom:5px;}',
    '.fx-sec-dir{font-size:15px;font-weight:700;color:var(--cream);flex:1;}',
    '.fx-sec-nums{font-size:14px;color:var(--dim);}',
    '.fx-sec-line{font-size:14.5px;line-height:1.55;color:var(--cream);opacity:.9;margin-bottom:4px;padding-right:6px;}',
    '.fx-sec-combo{font-size:14px;line-height:1.5;padding:6px 8px;border-radius:7px;margin:5px 0;}',
    '.fx-sec-combo.good{background:rgba(91,204,138,.13);color:#5bcc8a;}',
    '.fx-sec-combo.bad{background:rgba(240,95,109,.13);color:#f0907a;}',
    '.fx-annual{opacity:.78;}',
    '.fx-sec-cure{font-size:14px;line-height:1.55;color:var(--gold);margin-top:6px;padding-right:6px;}',
    '.fx-warn-row{font-size:14.5px;line-height:1.55;padding:9px 10px;border-radius:9px;background:rgba(240,95,109,.1);border:1px solid rgba(240,95,109,.28);margin-bottom:8px;color:var(--cream);}',
    '.fx-method{font-size:13.5px;line-height:1.6;color:var(--dim);margin:12px 8px 6px;text-align:center;}',
    '.fx-verdict{text-align:center;border-width:1.5px;}',
    '.fx-verdict.fx-great{border-color:#5bcc8a;box-shadow:0 0 20px rgba(91,204,138,.13);}',
    '.fx-verdict.fx-good{border-color:#5aaaf0;}',
    '.fx-verdict.fx-bad{border-color:#f05f6d;box-shadow:0 0 20px rgba(240,95,109,.12);}',
    '.fx-verdict-cn{font-size:30px;font-family:"Noto Serif SC",serif;color:var(--cream);line-height:1.3;margin:2px 0 6px;}',
    '.fx-verdict-txt{font-size:14.5px;line-height:1.62;color:var(--cream);opacity:.92;text-align:left;}',
    '.fx-verdict-note{font-size:14px;line-height:1.55;color:var(--dim);margin-top:10px;padding-top:10px;border-top:1px solid var(--border);text-align:left;}',
    '@media(max-width:360px){.fx-form{grid-template-columns:1fr;}.fx-cell-stars{font-size:18px;}}'
  ].join('');

  function boot() {
    if (!$('bazi-modulos2-css')) {
      var s = document.createElement('style'); s.id = 'bazi-modulos2-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-flying')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-flying';
      d.innerHTML = '<div id="flyingContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-mod2="flying"]')) {
      var en = EN();
      var cell = document.createElement('div');
      cell.className = 'nav-cell';
      cell.setAttribute('data-bazi-mod2', 'flying');
      cell.setAttribute('onclick', 'baziOpenFlying()');
      cell.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:rgba(156,63,191,.13);">🏠</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? 'Flying Stars of your home' : 'Estrellas Voladoras de tu casa') + ' ' + IB('feixing') + '</div>' +
        '<div class="nav-cell-sub">' + (en ? 'Which sector to activate and which to leave alone' : 'Qué sector activar y cuál dejar en paz') + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(cell);
    }
    registerStarCards();
    // El tile no se traducía al cambiar de idioma; innerHTML para no perder el "?".
    if (!window._baziMod2LangHooked && typeof window.setLang === 'function') {
      window._baziMod2LangHooked = true;
      var origL = window.setLang;
      window.setLang = function () {
        var r = origL.apply(this, arguments);
        try {
          var e2 = EN();
          var t = document.querySelector('[data-bazi-mod2="flying"] .nav-cell-title');
          if (t) t.innerHTML = (e2 ? 'Flying Stars of your home' : 'Estrellas Voladoras de tu casa') + ' ' + IB('feixing');
          var s = document.querySelector('[data-bazi-mod2="flying"] .nav-cell-sub');
          if (s) s.textContent = e2 ? 'Which sector to activate and which to leave alone' : 'Qué sector activar y cuál dejar en paz';
          var scr = $('scr-flying');
          if (scr && scr.classList.contains('active')) renderFlying();
        } catch (e) { }
        return r;
      };
    }
    // Para el mazo: rejilla de vuelo suelta (la anual se pide con
    // baziFlyGrid(baziAnnualStar(año), true)) y los datos de cada estrella.
    window.baziFlyGrid = function (center, forward) { return flyChart(norm9(center), forward !== false); };
    window.baziStarInfo = function (n) { return STAR[norm9(n)]; };
    window.baziFlyingChart = buildFlyingChart;
    window.baziAnnualStar = annualStar;
    window.baziPeriodOf = periodOf;
    window.baziModules2Ready = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
