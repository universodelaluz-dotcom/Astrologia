/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Zi Wei Dou Shu 紫微斗数
   Los 12 palacios y las 14 estrellas mayores, sobre el calendario lunar
   real (lunar.js). Requiere mes y día LUNAR, no la fecha solar.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }

  var BR = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ST = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  // Nombre legible de cada rama: el carácter chino solo no le dice nada a nadie.
  var BR_ES = ['Rata', 'Buey', 'Tigre', 'Conejo', 'Dragón', 'Serpiente', 'Caballo', 'Cabra', 'Mono', 'Gallo', 'Perro', 'Cerdo'];
  var BR_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  function brName(i, en) { return en ? BR_EN[i] : BR_ES[i]; }

  // Los 12 palacios, en orden desde 命宫 y girando en contra del reloj
  var PALACES = [
    { cn: '命宮', es: 'Destino', en: 'Life', d: 'Quién eres y cómo te ve el mundo', dEn: 'Who you are and how the world sees you' },
    { cn: '兄弟', es: 'Hermanos', en: 'Siblings', d: 'Hermanos, socios y pares', dEn: 'Siblings, partners and peers' },
    { cn: '夫妻', es: 'Pareja', en: 'Spouse', d: 'Matrimonio y relaciones de fondo', dEn: 'Marriage and deep relationships' },
    { cn: '子女', es: 'Hijos', en: 'Children', d: 'Hijos, creatividad y lo que engendras', dEn: 'Children, creativity and what you father' },
    { cn: '財帛', es: 'Riqueza', en: 'Wealth', d: 'Dinero que entra y cómo lo manejas', dEn: 'Money coming in and how you handle it' },
    { cn: '疾厄', es: 'Salud', en: 'Health', d: 'Cuerpo, achaques y puntos débiles', dEn: 'Body, ailments and weak points' },
    { cn: '遷移', es: 'Viajes', en: 'Travel', d: 'Mudanzas, extranjero y vida fuera de casa', dEn: 'Relocation, abroad and life away from home' },
    { cn: '交友', es: 'Amistades', en: 'Friends', d: 'Amigos, empleados y tu círculo', dEn: 'Friends, employees and your circle' },
    { cn: '官祿', es: 'Carrera', en: 'Career', d: 'Trabajo, estatus y logro público', dEn: 'Work, status and public achievement' },
    { cn: '田宅', es: 'Propiedad', en: 'Property', d: 'Casa, tierras y patrimonio', dEn: 'Home, land and estate' },
    { cn: '福德', es: 'Fortuna', en: 'Fortune', d: 'Paz mental, placer y suerte espiritual', dEn: 'Peace of mind, pleasure and spiritual luck' },
    { cn: '父母', es: 'Padres', en: 'Parents', d: 'Padres, jefes y figuras de autoridad', dEn: 'Parents, bosses and authority figures' }
  ];

  // Las 14 estrellas mayores
  var STARS = {
    ziwei: { cn: '紫微', es: 'Emperador', en: 'Emperor', el: 'Tierra', good: 2, d: 'La estrella imperial. Dignidad, mando natural y necesidad de respeto. Donde cae, ahí gobiernas — pero también ahí te vuelves inflexible.', dEn: 'The imperial star. Dignity, natural command and a need for respect. Where it lands you rule — and there you also turn inflexible.' },
    tianji: { cn: '天機', es: 'Estratega', en: 'Strategist', el: 'Madera', good: 1, d: 'Inteligencia veloz, cálculo y movimiento. Pensamiento brillante que se dispersa: piensa mucho y a veces por eso no actúa.', dEn: 'Quick intelligence, calculation and movement. Brilliant thinking that scatters: it thinks so much it sometimes fails to act.' },
    taiyang: { cn: '太陽', es: 'Sol', en: 'Sun', el: 'Fuego', good: 2, d: 'Generosidad, exposición pública y entrega. Ilumina a todos y se agota. Fuerte para hombres y para figuras paternas.', dEn: 'Generosity, public exposure and giving. It lights everyone and burns out. Strong for men and father figures.' },
    wuqu: { cn: '武曲', es: 'General', en: 'General', el: 'Metal', good: 1, d: 'Determinación férrea y talento financiero. Directo hasta lo brusco: resuelve, pero no negocia sentimientos.', dEn: 'Iron determination and financial talent. Direct to the point of blunt: it solves, but does not negotiate feelings.' },
    tiantong: { cn: '天同', es: 'Bendecido', en: 'Blessed', el: 'Agua', good: 1, d: 'Suerte fácil, buen humor y capacidad de disfrutar. La trampa es la comodidad: puede no crecer porque no le duele nada.', dEn: 'Easy luck, good humor and capacity to enjoy. The trap is comfort: it may not grow because nothing hurts.' },
    lianzhen: { cn: '廉貞', es: 'Justiciero', en: 'Enforcer', el: 'Fuego', good: 0, d: 'Intensidad, principios rígidos y magnetismo oscuro. Puede ser el más íntegro o el más obsesivo, sin punto medio.', dEn: 'Intensity, rigid principles and dark magnetism. It can be the most upright or the most obsessive, with no middle ground.' },
    tianfu: { cn: '天府', es: 'Tesorero', en: 'Treasurer', el: 'Tierra', good: 2, d: 'Reserva, acumulación y prudencia. La bóveda: guarda, administra y protege. Estable, algo conservador.', dEn: 'Reserve, accumulation and prudence. The vault: it saves, administers and protects. Stable, somewhat conservative.' },
    taiyin: { cn: '太陰', es: 'Luna', en: 'Moon', el: 'Agua', good: 1, d: 'Sensibilidad, intuición y riqueza discreta. Trabaja de noche y por dentro. Fuerte para mujeres y figuras maternas.', dEn: 'Sensitivity, intuition and quiet wealth. It works at night and inwardly. Strong for women and mother figures.' },
    tanlang: { cn: '貪狼', es: 'Lobo', en: 'Wolf', el: 'Agua', good: 0, d: 'Deseo, carisma y apetito por todo: amor, dinero, experiencias. Encanta a cualquiera y rara vez se sacia.', dEn: 'Desire, charisma and appetite for everything: love, money, experience. It charms anyone and is rarely satisfied.' },
    jumen: { cn: '巨門', es: 'Portal', en: 'Great Gate', el: 'Agua', good: 0, d: 'La palabra: debate, análisis y sospecha. Gana discusiones y genera malentendidos. Excelente para hablar, vender y enseñar.', dEn: 'The word: debate, analysis and suspicion. It wins arguments and breeds misunderstanding. Excellent for speaking, selling and teaching.' },
    tianxiang: { cn: '天相', es: 'Ministro', en: 'Minister', el: 'Agua', good: 1, d: 'Servicio, diplomacia y buen gusto. El segundo al mando ideal: sostiene a otros y le cuesta reclamar lo suyo.', dEn: 'Service, diplomacy and good taste. The ideal second-in-command: it holds others up and struggles to claim its own.' },
    tianliang: { cn: '天梁', es: 'Guardián', en: 'Guardian', el: 'Tierra', good: 1, d: 'Protección, mayores y resolución de crisis. Aparece cuando hay problema y lo arregla. Puede volverse paternalista.', dEn: 'Protection, elders and crisis resolution. It shows up when there is trouble and fixes it. It can turn paternalistic.' },
    qisha: { cn: '七殺', es: 'Siete Muertes', en: 'Seven Killings', el: 'Metal', good: -1, d: 'Ruptura, valentía y acción sin freno. Cambia de vida de golpe. Gran ejecutor, pésimo para la calma.', dEn: 'Rupture, courage and unbraked action. It changes life abruptly. A great executor, terrible at calm.' },
    pojun: { cn: '破軍', es: 'Destructor', en: 'Breaker', el: 'Agua', good: -1, d: 'Demolición y reinvención. Rompe lo viejo para construir. Vida de altibajos fuertes; nada le dura igual.', dEn: 'Demolition and reinvention. It breaks the old to build. A life of sharp ups and downs; nothing stays the same.' }
  };

  // Buró de los Cinco Elementos (五行局) según el Na Yin del palacio del Destino
  // Esencia de cada estrella en pocas palabras, para poder componer frases
  // legibles del tipo "tu palacio de X está regido por Y: Z".
  var TRAIT = {
    ziwei: ['mando, dignidad y necesidad de respeto', 'command, dignity and a need for respect'],
    tianji: ['cálculo veloz y cambio constante', 'quick calculation and constant change'],
    taiyang: ['entrega, exposición y generosidad', 'giving, exposure and generosity'],
    wuqu: ['determinación dura y buen ojo para el dinero', 'hard determination and a good eye for money'],
    tiantong: ['suerte fácil y disfrute, con riesgo de comodidad', 'easy luck and enjoyment, with a risk of complacency'],
    lianzhen: ['intensidad y principios rígidos', 'intensity and rigid principles'],
    tianfu: ['reserva, prudencia y acumulación', 'reserve, prudence and accumulation'],
    taiyin: ['sensibilidad, intuición y riqueza discreta', 'sensitivity, intuition and quiet wealth'],
    tanlang: ['deseo, carisma y apetito sin fondo', 'desire, charisma and bottomless appetite'],
    jumen: ['la palabra: debate, análisis y sospecha', 'the word: debate, analysis and suspicion'],
    tianxiang: ['servicio, diplomacia y buen gusto', 'service, diplomacy and good taste'],
    tianliang: ['protección y resolución de crisis', 'protection and crisis resolution'],
    qisha: ['ruptura y acción sin freno', 'rupture and unbraked action'],
    pojun: ['demolición y reinvención constante', 'demolition and constant reinvention']
  };

  // Los cuatro palacios que más se consultan, por índice
  var KEY_PALACES = [0, 2, 4, 8];

  var BUREAU = {
    2: { cn: '水二局', es: 'Agua 2', en: 'Water 2', el: 'Agua' },
    3: { cn: '木三局', es: 'Madera 3', en: 'Wood 3', el: 'Madera' },
    4: { cn: '金四局', es: 'Metal 4', en: 'Metal 4', el: 'Metal' },
    5: { cn: '土五局', es: 'Tierra 5', en: 'Earth 5', el: 'Tierra' },
    6: { cn: '火六局', es: 'Fuego 6', en: 'Fire 6', el: 'Fuego' }
  };

  // Na Yin de los 60 pares → número de buró
  var NAYIN_BUREAU = [4, 6, 3, 5, 4, 6, 2, 5, 4, 3, 2, 5, 6, 3, 2, 4, 6, 3, 5, 4, 6, 2, 5, 4, 3, 2, 5, 6, 3, 2];
  function bureauFor(si, bi) {
    var pos = -1;
    for (var i = 0; i < 60; i++) { if (i % 10 === si && i % 12 === bi) { pos = i; break; } }
    if (pos < 0) return 5;
    return NAYIN_BUREAU[Math.floor(pos / 2)];
  }

  // 五虎遁: tallo del palacio 寅 según el tallo del año
  var YIN_STEM = [2, 4, 6, 8, 0, 2, 4, 6, 8, 0]; // 甲己→丙, 乙庚→戊, 丙辛→庚, 丁壬→壬, 戊癸→甲

  function mod12(n) { return ((n % 12) + 12) % 12; }

  // Tarjetas de las 14 estrellas y los 12 palacios, desde sus propias tablas
  function registerZiWeiCards() {
    if (typeof window.baziRegisterCard !== 'function') return;
    var ZSERIE = { ziwei: 1, tianji: 1, taiyang: 1, wuqu: 1, tiantong: 1, lianzhen: 1 };
    Object.keys(STARS).forEach(function (k) {
      var s = STARS[k];
      var serie = ZSERIE[k] ? 'Serie del Emperador 紫微系' : 'Serie del Tesorero 天府系';
      var serieEn = ZSERIE[k] ? 'Emperor series 紫微系' : 'Treasurer series 天府系';
      var cal = s.good > 1 ? 'Estrella muy favorable' : s.good === 1 ? 'Estrella favorable' : s.good === 0 ? 'Estrella neutra, depende del palacio' : 'Estrella difícil';
      var calEn = s.good > 1 ? 'Very favorable star' : s.good === 1 ? 'Favorable star' : s.good === 0 ? 'Neutral star, depends on the palace' : 'Difficult star';
      window.baziRegisterCard('zw-' + k,
        s.cn + ' · ' + s.es,
        '<strong>' + cal + ' · elemento ' + s.el + '</strong><br><br>' + s.d +
        '<br><br>' + serie + '. Lo que más importa de una estrella es <strong>en qué palacio cayó</strong>: la misma estrella significa cosas distintas en Pareja que en Riqueza.',
        s.cn + ' · ' + s.en,
        '<strong>' + calEn + ' · ' + s.el + ' element</strong><br><br>' + s.dEn +
        '<br><br>' + serieEn + '. What matters most about a star is <strong>which palace it landed in</strong>: the same star means different things in Spouse than in Wealth.');
    });
    PALACES.forEach(function (p, i) {
      window.baziRegisterCard('zwp-' + i,
        'Palacio ' + p.cn + ' · ' + p.es,
        '<strong>' + p.d + '.</strong><br><br>' +
        (i === 0 ? 'Es el palacio más importante de la carta: aquí se lee quién eres y cómo te ve el mundo. Todo lo demás se ordena a partir de él.'
          : 'Se ubica contando desde el Palacio del Destino en contra del reloj; es el número ' + (i + 1) + ' de los doce.') +
        '<br><br>Las estrellas que caigan aquí le dan su carácter. Si no cae ninguna, lo gobierna el palacio de enfrente y las circunstancias.',
        p.cn + ' Palace · ' + p.en,
        '<strong>' + p.dEn + '.</strong><br><br>' +
        (i === 0 ? 'It is the most important palace in the chart: here you read who you are and how the world sees you. Everything else is ordered from it.'
          : 'It is located counting counter-clockwise from the Life Palace; it is number ' + (i + 1) + ' of twelve.') +
        '<br><br>The stars that land here give it its character. If none land, it is governed by the palace opposite and by circumstances.');
    });
  }

  /* Motor: construye la carta Zi Wei */
  function buildZiWei(lunarMonth, lunarDay, hourIdx, yearSi, yearBi, isMale) {
    // 1 · Palacio del Destino y del Cuerpo
    var ming = mod12(2 + (lunarMonth - 1) - hourIdx);
    var shen = mod12(2 + (lunarMonth - 1) + hourIdx);

    // 2 · Tallo del palacio del Destino (desde 寅 con 五虎遁)
    var yinStem = YIN_STEM[yearSi];
    var mingStem = (yinStem + mod12(ming - 2)) % 10;

    // 3 · Buró de los Cinco Elementos, del Na Yin del palacio del Destino
    var bureau = bureauFor(mingStem, ming);

    // 4 · Posición de 紫微 según buró y día lunar
    var q = Math.floor(lunarDay / bureau), r = lunarDay % bureau, ziwei;
    if (r === 0) {
      ziwei = mod12(2 + q - 1);
    } else {
      var add = bureau - r;
      q = q + 1;
      ziwei = mod12(2 + q - 1 + (add % 2 === 0 ? add : -add));
    }

    // 5 · Serie de 紫微 (hacia atrás) y serie de 天府 (hacia adelante)
    var tianfu = mod12(4 - ziwei);
    var pos = {
      ziwei: ziwei,
      tianji: mod12(ziwei - 1),
      taiyang: mod12(ziwei - 3),
      wuqu: mod12(ziwei - 4),
      tiantong: mod12(ziwei - 5),
      lianzhen: mod12(ziwei - 8),
      tianfu: tianfu,
      taiyin: mod12(tianfu + 1),
      tanlang: mod12(tianfu + 2),
      jumen: mod12(tianfu + 3),
      tianxiang: mod12(tianfu + 4),
      tianliang: mod12(tianfu + 5),
      qisha: mod12(tianfu + 6),
      pojun: mod12(tianfu + 10)
    };

    // 6 · Estrellas por palacio
    var byBranch = {};
    for (var b = 0; b < 12; b++) byBranch[b] = [];
    Object.keys(pos).forEach(function (k) { byBranch[pos[k]].push(k); });

    // 7 · Los 12 palacios desde 命宮, en contra del reloj
    var palaces = PALACES.map(function (p, i) {
      var branch = mod12(ming - i);
      return {
        idx: i, name: p, branch: branch,
        stem: (yinStem + mod12(branch - 2)) % 10,
        stars: byBranch[branch],
        isShen: branch === shen
      };
    });

    return {
      ming: ming, shen: shen, bureau: bureau, mingStem: mingStem,
      ziwei: ziwei, tianfu: tianfu, pos: pos, byBranch: byBranch,
      palaces: palaces, lunarMonth: lunarMonth, lunarDay: lunarDay,
      hourIdx: hourIdx, isMale: isMale
    };
  }

  function traitOf(k, en) { return TRAIT[k] ? TRAIT[k][en ? 1 : 0] : ''; }

  function starList(stars, en) {
    return stars.map(function (s) { return STARS[s].cn + ' ' + (en ? STARS[s].en : STARS[s].es); }).join(en ? ' and ' : ' y ');
  }

  // Lectura compuesta del Palacio del Destino
  function mingReading(z, pal, en) {
    var opp = z.palaces.filter(function (p) { return p.branch === mod12(z.ming + 6); })[0];
    if (!pal.stars.length) {
      var oppTxt = (opp && opp.stars.length)
        ? (en ? 'Your opposite palace (' + opp.name.en + ') holds ' + starList(opp.stars, en) + ', and that is what ends up defining you: ' + traitOf(opp.stars[0], en) + '.'
          : 'Tu palacio opuesto (' + opp.name.es + ') tiene ' + starList(opp.stars, en) + ', y eso es lo que acaba definiéndote: ' + traitOf(opp.stars[0], en) + '.')
        : '';
      return (en
        ? 'Your Life Palace is <strong>empty</strong>. Far from being a defect, it is common and it means something specific: you are <strong>adaptable</strong>. You do not arrive with a fixed character imposed on you — you take shape from your environment, your era and the people around you. ' + oppTxt + ' The upside is range; the risk is drifting without your own direction.'
        : 'Tu Palacio del Destino está <strong>vacío</strong>. Lejos de ser un defecto, es común y significa algo concreto: eres <strong>adaptable</strong>. No llegas con un carácter fijo impuesto — te vas formando desde tu entorno, tu época y la gente alrededor. ' + oppTxt + ' La ventaja es el registro amplio; el riesgo es ir a la deriva sin rumbo propio.');
    }
    var main = pal.stars[0];
    var s = STARS[main];
    var extra = pal.stars.length > 1
      ? (en ? ' It shares the palace with ' + starList(pal.stars.slice(1), en) + ', which layers a second nature on top and makes you harder to read at first glance.'
        : ' Comparte palacio con ' + starList(pal.stars.slice(1), en) + ', que le encima una segunda naturaleza y te vuelve más difícil de leer a primera vista.')
      : '';
    // Sin repetir la esencia: aquí va la descripción completa, y la esencia
    // corta se reserva para la lista compacta de palacios clave.
    return (en
      ? 'Your Life Palace is ruled by <strong>' + s.cn + ' ' + s.en + '</strong>. ' + s.dEn + extra
      : 'Tu Palacio del Destino lo rige <strong>' + s.cn + ' ' + s.es + '</strong>. ' + s.d + extra);
  }

  // Lectura corta de un palacio cualquiera
  function palaceReading(pal, en) {
    if (!pal.stars.length) {
      return en
        ? 'No major star landed here. This area of your life runs more on circumstances and on the people around you than on your own push. It is not empty of content — it is empty of <em>agenda</em>.'
        : 'Aquí no cayó ninguna estrella mayor. Esta área de tu vida corre más por circunstancias y por la gente alrededor que por tu propio empuje. No está vacía de contenido — está vacía de <em>agenda</em>.';
    }
    var main = pal.stars[0];
    var txt = (en ? 'Ruled by <b>' : 'Regido por <b>') + STARS[main].cn + ' ' + (en ? STARS[main].en : STARS[main].es) + '</b>: ' + traitOf(main, en) + '.';
    if (pal.stars.length > 1) {
      txt += (en ? ' With ' : ' Con ') + starList(pal.stars.slice(1), en) + (en ? ' alongside.' : ' al lado.');
    }
    return txt;
  }

  function lunarOf(p) {
    if (!window.baziLunar || !p || !p.y) return null;
    return window.baziLunar.toLunar(p.y, p.m || 1, p.d || 1);
  }

  function renderZiWei() {
    var box = $('ziweiContent'); if (!box) return;
    var c = chart(); var en = EN();
    if (!c) { box.innerHTML = ''; return; }
    var p = c.profile || {};
    var lun = lunarOf(p);
    if (!lun) {
      box.innerHTML = '<div class="card"><div class="fx-help">' + (en ? 'Could not resolve the lunar date for this chart.' : 'No se pudo resolver la fecha lunar de esta carta.') + '</div></div>';
      return;
    }
    var hourIdx = c.hourKnown ? c.hp.bi : 0;
    var z = buildZiWei(lun.month, lun.day, hourIdx, (c.sp || c.yp).si, (c.sp || c.yp).bi, p.gender !== 'f');

    var html = '';
    html += '<div class="card zw-head">' +
      '<div class="ys-kicker">' + (en ? 'Purple Star Astrology' : 'Astrología de la Estrella Púrpura') + ' · 紫微斗数 ' + IB('ziwei') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'A different system from BaZi: instead of five elements it maps 12 life palaces and places 14 major stars in them. It reads circumstances where BaZi reads character.'
        : 'Un sistema distinto al BaZi: en vez de cinco elementos, mapea 12 palacios de vida y coloca 14 estrellas mayores en ellos. Lee circunstancias donde el BaZi lee carácter.') + '</div>' +
      '<div class="zw-facts">' +
      '<div class="zw-fact"><span>' + (en ? 'Lunar date' : 'Fecha lunar') + ' ' + IB('fecha-lunar') + '</span><b>' + (lun.isLeap ? (en ? 'leap ' : 'bisiesto ') : '') + (en ? 'month ' : 'mes ') + lun.month + ', ' + (en ? 'day ' : 'día ') + lun.day + '</b></div>' +
      '<div class="zw-fact"><span>' + (en ? 'Bureau' : 'Buró') + ' ' + IB('buro') + '</span><b>' + (en ? BUREAU[z.bureau].en : BUREAU[z.bureau].es) + ' <i>' + BUREAU[z.bureau].cn + '</i></b></div>' +
      '<div class="zw-fact"><span>' + (en ? 'Life Palace' : 'Palacio Destino') + '</span><b>' + brName(z.ming, en) + ' <i>' + ST[z.mingStem] + BR[z.ming] + '</i></b></div>' +
      '<div class="zw-fact"><span>' + (en ? 'Emperor in' : 'Emperador en') + '</span><b>' + brName(z.ziwei, en) + ' <i>' + BR[z.ziwei] + '</i></b></div>' +
      '</div>' +
      (!c.hourKnown ? '<div class="zw-warn">' + (en
        ? '⚠ Without a birth hour, the Life Palace cannot be located correctly. This chart assumes the 子 hour and is only indicative — Zi Wei depends on the hour far more than BaZi does.'
        : '⚠ Sin hora de nacimiento, el Palacio del Destino no se puede ubicar bien. Esta carta asume la hora 子 y es solo indicativa — el Zi Wei depende de la hora mucho más que el BaZi.') + '</div>' : '') +
      '</div>';

    // ── Guía de lectura: qué estoy viendo ────────────────────────────────
    html += '<div class="card zw-guide">' +
      '<div class="sec-title">' + (en ? 'How to read this' : 'Cómo leer esto') + ' ' + IB('doce-palacios') + '</div>' +
      '<ol class="zw-steps">' +
      '<li><b>' + (en ? 'Start with your Life Palace.' : 'Empieza por tu Palacio del Destino.') + '</b> ' + (en
        ? 'It is the gold cell in the grid, and it is read right below. It describes who you are and how the world sees you — everything else hangs off it.'
        : 'Es la casilla dorada de la rejilla, y viene leída aquí abajo. Describe quién eres y cómo te ve el mundo — todo lo demás cuelga de ahí.') + '</li>' +
      '<li><b>' + (en ? 'Then look at the palace of whatever you came to ask about.' : 'Luego busca el palacio de lo que viniste a preguntar.') + '</b> ' + (en
        ? 'Money? Wealth palace. Relationship? Spouse palace. Work? Career palace. The stars there describe that area of your life.'
        : '¿Dinero? Palacio de Riqueza. ¿Pareja? Palacio de Pareja. ¿Trabajo? Palacio de Carrera. Las estrellas de ahí describen esa área de tu vida.') + '</li>' +
      '<li><b>' + (en ? 'An empty palace is not bad.' : 'Un palacio vacío no es malo.') + '</b> ' + (en
        ? 'With 14 stars for 12 palaces, several end up empty. It just means that area is governed more by circumstances than by your own drive.'
        : 'Con 14 estrellas para 12 palacios, varios quedan vacíos. Solo significa que esa área la gobiernan más las circunstancias que tu propio empuje.') + '</li>' +
      '</ol>' +
      '<div class="zw-vs">' + (en
        ? '<b>Zi Wei vs BaZi:</b> your BaZi says how you <em>are</em>. Zi Wei says which <em>areas of life</em> get the action. They are two different lenses on the same person, and they do not have to agree.'
        : '<b>Zi Wei vs BaZi:</b> tu BaZi dice cómo <em>eres</em>. El Zi Wei dice en qué <em>áreas de la vida</em> se te mueve todo. Son dos lentes distintos sobre la misma persona, y no tienen por qué coincidir.') + '</div>' +
      '</div>';

    // ── Lectura del Palacio del Destino: el titular ──────────────────────
    var mingPal = z.palaces[0];
    html += '<div class="card zw-ming">' +
      '<div class="ys-kicker">' + (en ? 'Your Life Palace' : 'Tu Palacio del Destino') + ' · 命宮 ' + IB('zwp-0') + '</div>' +
      '<div class="zw-ming-branch">' + brName(z.ming, en) + ' <i>' + ST[z.mingStem] + BR[z.ming] + '</i></div>' +
      '<div class="zw-ming-stars">' + (mingPal.stars.length
        ? mingPal.stars.map(function (s) { return '<span class="zw-ming-star">' + (en ? STARS[s].en : STARS[s].es) + ' <i>' + STARS[s].cn + '</i> ' + IB('zw-' + s) + '</span>'; }).join('')
        : '<span class="zw-ming-empty">' + (en ? 'Empty palace 空宮' : 'Palacio vacío 空宮') + ' ' + IB('palacio-vacio') + '</span>') + '</div>' +
      '<div class="zw-ming-read">' + mingReading(z, mingPal, en) + '</div>' +
      '</div>';

    // ── Los cuatro palacios que más se consultan ─────────────────────────
    html += '<div class="card"><div class="sec-title">' + (en ? 'The four palaces people ask about most' : 'Los cuatro palacios que más se consultan') + '</div>';
    KEY_PALACES.forEach(function (idx) {
      var pal = z.palaces[idx];
      html += '<div class="zw-key">' +
        '<div class="zw-key-head"><span class="zw-key-name">' + (en ? pal.name.en : pal.name.es) + ' ' + IB('zwp-' + idx) + '</span>' +
        '<span class="zw-key-cn">' + pal.name.cn + '</span>' +
        '<span class="zw-key-br">' + brName(pal.branch, en) + ' ' + BR[pal.branch] + '</span></div>' +
        '<div class="zw-key-read">' + palaceReading(pal, en) + '</div>' +
        '</div>';
    });
    html += '</div>';

    // Rejilla tradicional 4×4: las 12 ramas alrededor, centro informativo
    var LAYOUT = [
      [5, 6, 7, 8],
      [4, null, null, 9],
      [3, null, null, 10],
      [2, 1, 0, 11]
    ];
    html += '<div class="card"><div class="sec-title">' + (en ? 'Your 12 palaces' : 'Tus 12 palacios') + ' ' + IB('doce-palacios') + '</div><div class="zw-grid">';
    LAYOUT.forEach(function (row, ri) {
      row.forEach(function (br, ci) {
        if (br === null) {
          if (ri === 1 && ci === 1) {
            html += '<div class="zw-center" style="grid-area:2/2/4/4;">' +
              '<div class="zw-c-name">' + (p.name ? String(p.name).replace(/[<>&]/g, '') : '') + '</div>' +
              '<div class="zw-c-bureau">' + (en ? BUREAU[z.bureau].en : BUREAU[z.bureau].es) + '</div>' +
              '<div class="zw-c-lunar">' + (en ? 'Lunar ' : 'Lunar ') + lun.month + '/' + lun.day + '</div>' +
              '<div class="zw-c-hour">' + (c.hourKnown ? (en ? 'hour ' : 'hora ') + brName(c.hp.bi, en) : (en ? 'no hour' : 'sin hora')) + '</div>' +
              '</div>';
          }
          return;
        }
        var pal = z.palaces.filter(function (x) { return x.branch === br; })[0];
        var isMing = br === z.ming;
        html += '<div class="zw-cell' + (isMing ? ' ming' : '') + (pal.isShen ? ' shen' : '') + '">' +
          '<div class="zw-stars">' + (pal.stars.length
            ? pal.stars.map(function (s) {
              return '<span class="zw-star ' + (STARS[s].good > 1 ? 'hi' : STARS[s].good < 0 ? 'lo' : '') + '">' +
                (en ? STARS[s].en : STARS[s].es) + '<i>' + STARS[s].cn + '</i></span>';
            }).join('')
            : '<span class="zw-empty">' + (en ? 'empty' : 'vacío') + '</span>') + '</div>' +
          '<div class="zw-foot">' +
          '<span class="zw-pal">' + (en ? pal.name.en : pal.name.es) + '<i>' + pal.name.cn + '</i></span>' +
          '<span class="zw-br">' + brName(br, en) + '<i>' + ST[pal.stem] + BR[br] + '</i></span>' +
          '</div>' +
          (isMing ? '<div class="zw-badge">' + (en ? 'LIFE' : 'DESTINO') + '</div>' : (pal.isShen ? '<div class="zw-badge shen">' + (en ? 'BODY' : 'CUERPO') + '</div>' : '')) +
          '</div>';
      });
    });
    html += '</div><div class="fx-grid-note">' + IB('zw-rejilla') + ' ' + (en
      ? 'Traditional layout: branches run counter-clockwise from the Rat (子) at the bottom right. In each cell: the stars on top, and at the foot the palace and its branch — the Chinese characters are the traditional name of what is written above them.'
      : 'Disposición tradicional: las ramas van en contra del reloj desde la Rata (子) abajo a la derecha. En cada casilla: arriba las estrellas, y al pie el palacio y su rama — los caracteres chinos son el nombre tradicional de lo que está escrito encima.') + '</div></div>';

    // Lectura palacio por palacio
    html += '<div class="card"><div class="sec-title">' + (en ? 'Palace by palace' : 'Palacio por palacio') + ' ' + IB('estrellas-mayores') + '</div>';
    z.palaces.forEach(function (pal) {
      var isMing = pal.branch === z.ming;
      html += '<div class="zw-sec' + (isMing ? ' ming' : '') + '">' +
        '<div class="zw-sec-head">' +
        '<span class="zw-sec-name">' + (en ? pal.name.en : pal.name.es) + ' ' + IB('zwp-' + pal.idx) + '</span>' +
        '<span class="zw-sec-cn">' + pal.name.cn + '</span>' +
        '<span class="zw-sec-br">' + brName(pal.branch, en) + ' ' + ST[pal.stem] + BR[pal.branch] + '</span>' +
        '</div>' +
        '<div class="zw-sec-sub">' + (en ? pal.name.dEn : pal.name.d) + '</div>' +
        (pal.stars.length
          ? pal.stars.map(function (s) {
            var st = STARS[s];
            return '<div class="zw-sec-star"><b>' + st.cn + ' ' + (en ? st.en : st.es) + '</b> ' + IB('zw-' + s) + ' · ' + (en ? st.dEn : st.d) + '</div>';
          }).join('')
          : '<div class="zw-sec-empty">' + IB('palacio-vacio') + ' ' + (en
            ? 'Empty palace (空宮). It is not a bad sign — it means this area is governed by the palace opposite and by circumstances more than by your own drive.'
            : 'Palacio vacío (空宮). No es mala señal — significa que esta área la gobierna el palacio opuesto y las circunstancias, más que tu propio empuje.') + '</div>') +
        '</div>';
    });
    html += '</div>';

    html += '<div class="fx-method">' + (en
      ? 'Method: San He Zi Wei Dou Shu. Life Palace from lunar month and birth hour, Five Element Bureau from the Na Yin of the Life Palace, Emperor placed by bureau and lunar day, and the 14 major stars derived from the Emperor and Treasurer series. Lunar dates computed astronomically (Meeus).'
      : 'Método: Zi Wei Dou Shu San He. Palacio del Destino desde el mes lunar y la hora, Buró de los Cinco Elementos desde el Na Yin del Palacio del Destino, Emperador ubicado por buró y día lunar, y las 14 estrellas mayores derivadas de las series del Emperador y del Tesorero. Fechas lunares calculadas astronómicamente (Meeus).') +
      '</div>';

    box.innerHTML = html;
  }

  window.baziOpenZiWei = function () { renderZiWei(); navPush('scr-ziwei', 'Zi Wei 紫微'); };

  var CSS = [
    '.zw-facts{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.zw-fact{background:var(--soft-bg);border:1px solid var(--border);border-radius:9px;padding:7px 9px;}',
    '.zw-fact span{display:block;font-size:12.5px;letter-spacing:.12em;color:var(--dim);text-transform:uppercase;}',
    '.zw-fact b{font-size:15px;color:var(--cream);}',
    '.zw-fact b i{font-style:normal;font-size:13.5px;color:var(--dim);font-family:"Noto Serif SC",serif;}',
    '.zw-warn{margin-top:10px;padding:9px 11px;border-radius:9px;background:rgba(240,95,109,.1);border:1px solid rgba(240,95,109,.3);font-size:14px;line-height:1.55;color:var(--cream);}',
    // minmax(0,1fr): con los nombres en español, un `1fr` normal deja que la
    // palabra más larga ensanche su columna y la rejilla sale torcida.
    '.zw-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,auto);gap:4px;overflow-wrap:anywhere;}',
    '.zw-cell{position:relative;background:var(--soft-bg);border:1px solid var(--border);border-radius:8px;padding:6px 4px 4px;min-height:96px;display:flex;flex-direction:column;justify-content:space-between;}',
    '.zw-cell.ming{border-color:var(--gold);background:rgba(190,140,255,.1);}',
    '.zw-cell.shen{border-color:#5aaaf0;}',
    '.zw-stars{display:flex;flex-wrap:wrap;gap:2px 5px;justify-content:center;align-content:flex-start;flex:1;}',
    // El nombre traducido manda y el carácter chino queda como apoyo: la rejilla
    // en puro chino no se podía leer.
    '.zw-star{font-size:11.5px;color:var(--cream);line-height:1.2;text-align:center;}',
    '.zw-star i{display:block;font-style:normal;font-size:11px;opacity:.55;font-family:"Noto Serif SC",serif;}',
    '.zw-star.hi{color:var(--gold);}',
    '.zw-star.lo{color:#f0907a;}',
    '.zw-empty{font-size:11.5px;color:var(--dim);opacity:.6;font-style:italic;}',
    '.zw-foot{display:flex;justify-content:space-between;align-items:flex-end;gap:3px;margin-top:4px;padding-top:3px;border-top:1px solid var(--border);}',
    '.zw-pal{font-size:11.5px;line-height:1.15;color:var(--gold);min-width:0;}',
    '.zw-pal i{display:block;font-style:normal;font-size:11px;opacity:.6;font-family:"Noto Serif SC",serif;}',
    '.zw-br{font-size:11px;line-height:1.15;color:var(--dim);text-align:right;}',
    '.zw-br i{display:block;font-style:normal;font-size:11px;opacity:.75;font-family:"Noto Serif SC",serif;}',
    '.zw-badge{position:absolute;top:-1px;right:-1px;background:var(--gold);color:#2C1348;font-size:11.5px;letter-spacing:.08em;padding:2px 5px;border-radius:0 7px 0 6px;font-weight:700;}',
    '.zw-badge.shen{background:#5aaaf0;color:#150a2e;}',
    '.zw-center{background:var(--card);border:1px solid var(--border);border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6px;}',
    '.zw-c-name{font-size:14.5px;color:var(--cream);}',
    '.zw-c-bureau{font-size:15px;color:var(--gold);margin:3px 0;}',
    '.zw-c-lunar,.zw-c-hour{font-size:13px;color:var(--dim);}',
    '.zw-sec{border-left:3px solid var(--border);padding:9px 0 9px 11px;margin-bottom:9px;background:var(--soft-bg);border-radius:0 10px 10px 0;}',
    '.zw-sec.ming{border-left-color:var(--gold);}',
    '.zw-sec-head{display:flex;align-items:baseline;gap:7px;flex-wrap:wrap;}',
    '.zw-sec-cn{font-size:14px;color:var(--dim);font-family:"Noto Serif SC",serif;}',
    '.zw-sec-name{font-size:15px;color:var(--gold);font-weight:700;}',
    '.zw-sec-br{font-size:13.5px;color:var(--dim);margin-left:auto;}',
    '.zw-sec-sub{font-size:14px;color:var(--dim);font-style:italic;margin:2px 0 5px;}',
    '.zw-sec-star{font-size:14.5px;line-height:1.58;color:var(--cream);opacity:.92;margin-bottom:4px;padding-right:6px;}',
    '.zw-sec-star b{color:var(--gold);}',
    '.zw-sec-empty{font-size:14px;line-height:1.55;color:var(--dim);padding-right:6px;}',
    /* Guía de lectura */
    '.zw-steps{margin:6px 0 0;padding-left:20px;}',
    '.zw-steps li{font-size:14.5px;line-height:1.6;color:var(--cream);opacity:.92;margin-bottom:9px;padding-left:2px;}',
    '.zw-steps li b{color:var(--gold);}',
    '.zw-steps li::marker{color:var(--gold);font-weight:700;}',
    '.zw-vs{font-size:14.5px;line-height:1.6;color:var(--dim);margin-top:6px;padding-top:11px;border-top:1px solid var(--border);}',
    '.zw-vs b{color:var(--cream);}',
    /* Palacio del Destino destacado */
    '.zw-ming{text-align:center;border-color:var(--gold);box-shadow:0 0 22px rgba(190,140,255,.13);}',
    '.zw-ming-branch{font-size:26px;color:var(--gold);line-height:1.25;}',
    '.zw-ming-branch i{font-style:normal;font-size:24px;font-family:"Noto Serif SC",serif;opacity:.6;}',
    '.zw-ming-star i{font-style:normal;color:var(--dim);font-family:"Noto Serif SC",serif;font-size:13.5px;}',
    '.zw-ming-stars{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin:8px 0 4px;}',
    '.zw-ming-star{font-size:14.5px;color:var(--cream);background:var(--soft-bg);border:1px solid var(--border);border-radius:20px;padding:4px 11px;}',
    '.zw-ming-empty{font-size:14.5px;color:var(--dim);font-style:italic;}',
    '.zw-ming-read{font-size:15px;line-height:1.68;color:var(--cream);opacity:.93;text-align:left;margin-top:10px;padding-top:11px;border-top:1px solid var(--border);}',
    /* Palacios clave */
    '.zw-key{border-left:3px solid var(--gold);padding:9px 0 9px 11px;margin-bottom:9px;background:var(--soft-bg);border-radius:0 10px 10px 0;}',
    '.zw-key-head{display:flex;align-items:baseline;gap:7px;flex-wrap:wrap;}',
    '.zw-key-cn{font-size:14px;color:var(--dim);font-family:"Noto Serif SC",serif;}',
    '.zw-key-name{font-size:15px;color:var(--gold);font-weight:700;}',
    '.zw-key-br{font-size:13.5px;color:var(--dim);margin-left:auto;}',
    '.zw-key-read{font-size:14.5px;line-height:1.6;color:var(--cream);opacity:.9;margin-top:4px;padding-right:6px;}',
    '.zw-key-read b{color:var(--gold);}',
    '@media(max-width:360px){.zw-star{font-size:11px;}.zw-star i,.zw-pal i,.zw-br i{font-size:10px;}.zw-cell{min-height:88px;padding:5px 3px 3px;}.zw-facts{grid-template-columns:1fr;}}'
  ].join('');

  function boot() {
    if (!$('bazi-ziwei-css')) {
      var s = document.createElement('style'); s.id = 'bazi-ziwei-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-ziwei')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-ziwei';
      d.innerHTML = '<div id="ziweiContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-ziwei]')) {
      var en = EN();
      var cell = document.createElement('div');
      cell.className = 'nav-cell';
      cell.setAttribute('data-bazi-ziwei', '1');
      cell.setAttribute('onclick', 'baziOpenZiWei()');
      cell.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:rgba(140,50,200,.16);">🟣</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">Zi Wei Dou Shu 紫微斗数 ' + IB('ziwei') + '</div>' +
        '<div class="nav-cell-sub">' + (en ? 'Your 12 life palaces and 14 major stars' : 'Tus 12 palacios de vida y 14 estrellas mayores') + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(cell);
    }
    registerZiWeiCards();
    if (!window._baziZiWeiLangHooked && typeof window.setLang === 'function') {
      window._baziZiWeiLangHooked = true;
      var origL = window.setLang;
      window.setLang = function () {
        var r = origL.apply(this, arguments);
        try {
          var s = document.querySelector('[data-bazi-ziwei] .nav-cell-sub');
          if (s) s.textContent = EN() ? 'Your 12 life palaces and 14 major stars' : 'Tus 12 palacios de vida y 14 estrellas mayores';
          var scr = $('scr-ziwei');
          if (scr && scr.classList.contains('active')) renderZiWei();
        } catch (e) { }
        return r;
      };
    }
    window.baziBuildZiWei = buildZiWei;
    window.baziZiWeiReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
