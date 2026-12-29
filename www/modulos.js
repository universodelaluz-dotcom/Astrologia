/* ═══════════════════════════════════════════════════════════════════════
   DragonShen — Módulos avanzados
   Se auto-inyecta sobre la app principal sin modificar index.html.
   Depende de los globales del script principal (STEM_EL, EC, _currentChart…)
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function elName(el) { return (typeof elementName === 'function') ? elementName(el) : el; }
  // Botón "?" con tarjeta explicativa, igual que en el resto de la app
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var ELS5 = ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'];

  // ═══════════════════════════════════════════════════════════════════
  //  1 · YONG SHEN (用神) — El Dios Útil y tu receta personal
  // ═══════════════════════════════════════════════════════════════════

  // Recetas accionables por elemento favorable
  var RECIPE = {
    Madera: {
      colors: ['Verde', 'Verde jade', 'Turquesa', 'Menta'],
      colorsEn: ['Green', 'Jade green', 'Turquoise', 'Mint'],
      hex: ['#4b9d5e', '#2f8f6a', '#3fbfa8', '#8fd6a8'],
      dirs: ['Este', 'Sureste'], dirsEn: ['East', 'Southeast'],
      materials: 'Madera natural, bambú, plantas vivas, fibras vegetales, papel.',
      materialsEn: 'Natural wood, bamboo, live plants, plant fibers, paper.',
      flavor: 'Ácido · cítricos, vinagre, encurtidos, hojas verdes.',
      flavorEn: 'Sour · citrus, vinegar, pickles, leafy greens.',
      careers: 'Educación, diseño, escritura, salud natural, medio ambiente, arquitectura, textil, agricultura, coaching.',
      careersEn: 'Education, design, writing, natural health, environment, architecture, textiles, agriculture, coaching.',
      numbers: [3, 4], season: 'Primavera', seasonEn: 'Spring',
      habit: 'Camina entre árboles. Ten una planta viva en tu escritorio. Empieza proyectos nuevos: la Madera es expansión.',
      habitEn: 'Walk among trees. Keep a live plant on your desk. Start new projects: Wood is expansion.',
      organ: 'Hígado y vesícula · flexibilidad, visión de futuro.',
      organEn: 'Liver and gallbladder · flexibility, long-range vision.'
    },
    Fuego: {
      colors: ['Rojo', 'Naranja', 'Púrpura intenso', 'Rosa fuerte'],
      colorsEn: ['Red', 'Orange', 'Deep purple', 'Hot pink'],
      hex: ['#d64545', '#e07a30', '#9c3fbf', '#e0518f'],
      dirs: ['Sur'], dirsEn: ['South'],
      materials: 'Velas, luz cálida, cuero, lana, formas triangulares, arte con figuras humanas.',
      materialsEn: 'Candles, warm light, leather, wool, triangular shapes, figurative art.',
      flavor: 'Amargo · café, cacao, té oscuro, arúgula, especias picantes.',
      flavorEn: 'Bitter · coffee, cacao, dark tea, arugula, hot spices.',
      careers: 'Marketing, espectáculo, ventas, restaurantes, belleza, tecnología, energía, oratoria, liderazgo visible.',
      careersEn: 'Marketing, entertainment, sales, restaurants, beauty, tech, energy, public speaking, visible leadership.',
      numbers: [9], season: 'Verano', seasonEn: 'Summer',
      habit: 'Busca luz natural al mediodía. Socializa. Muéstrate: el Fuego necesita ser visto para encenderse.',
      habitEn: 'Get midday sunlight. Socialize. Be seen: Fire needs visibility to ignite.',
      organ: 'Corazón e intestino delgado · alegría, circulación, claridad mental.',
      organEn: 'Heart and small intestine · joy, circulation, mental clarity.'
    },
    Tierra: {
      colors: ['Amarillo', 'Ocre', 'Beige', 'Café terroso'],
      colorsEn: ['Yellow', 'Ochre', 'Beige', 'Earth brown'],
      hex: ['#d9b447', '#c08a3e', '#cbb894', '#8a6a45'],
      dirs: ['Suroeste', 'Noreste', 'Centro'], dirsEn: ['Southwest', 'Northeast', 'Center'],
      materials: 'Cerámica, barro, piedra, cristales, ladrillo, superficies cuadradas y bajas.',
      materialsEn: 'Ceramics, clay, stone, crystals, brick, low square surfaces.',
      flavor: 'Dulce natural · calabaza, camote, arroz, miel, raíces.',
      flavorEn: 'Naturally sweet · squash, sweet potato, rice, honey, root vegetables.',
      careers: 'Bienes raíces, construcción, agricultura, seguros, recursos humanos, consultoría, cuidados, logística.',
      careersEn: 'Real estate, construction, agriculture, insurance, HR, consulting, caregiving, logistics.',
      numbers: [2, 5, 8], season: 'Fin de estación', seasonEn: 'Season transitions',
      habit: 'Pisa tierra descalzo. Come a horas fijas. Ordena tu casa: la Tierra se fortalece con rutina y raíz.',
      habitEn: 'Walk barefoot on soil. Eat at fixed times. Tidy your home: Earth grows with routine and roots.',
      organ: 'Bazo y estómago · digestión, sostén, capacidad de nutrir.',
      organEn: 'Spleen and stomach · digestion, support, capacity to nourish.'
    },
    Metal: {
      colors: ['Blanco', 'Plata', 'Dorado', 'Gris perla'],
      colorsEn: ['White', 'Silver', 'Gold', 'Pearl grey'],
      hex: ['#e8e4dc', '#b9bec4', '#d4b24a', '#9aa0a6'],
      dirs: ['Oeste', 'Noroeste'], dirsEn: ['West', 'Northwest'],
      materials: 'Metal, acero, joyería, campanas y cuencos, relojes, formas redondas y arcos.',
      materialsEn: 'Metal, steel, jewelry, bells and bowls, clocks, round shapes and arches.',
      flavor: 'Picante suave · jengibre, ajo, cebolla, rábano, menta.',
      flavorEn: 'Mildly pungent · ginger, garlic, onion, radish, mint.',
      careers: 'Finanzas, derecho, ingeniería, cirugía, joyería, auditoría, minería, militar, precisión técnica.',
      careersEn: 'Finance, law, engineering, surgery, jewelry, auditing, mining, military, technical precision.',
      numbers: [6, 7], season: 'Otoño', seasonEn: 'Autumn',
      habit: 'Depura: tira lo que no usas. Respira profundo. Usa sonidos metálicos (cuencos, campanas) para cortar estancamiento.',
      habitEn: 'Declutter: discard what you do not use. Breathe deeply. Use metallic sounds (bowls, bells) to cut stagnation.',
      organ: 'Pulmón e intestino grueso · respiración, límites, capacidad de soltar.',
      organEn: 'Lung and large intestine · breath, boundaries, letting go.'
    },
    Agua: {
      colors: ['Negro', 'Azul marino', 'Azul profundo', 'Gris oscuro'],
      colorsEn: ['Black', 'Navy', 'Deep blue', 'Charcoal'],
      hex: ['#1c1c28', '#20407a', '#2f6bb0', '#4a4a55'],
      dirs: ['Norte'], dirsEn: ['North'],
      materials: 'Espejos, vidrio, fuentes de agua, acuarios, formas ondulantes, superficies reflejantes.',
      materialsEn: 'Mirrors, glass, water features, aquariums, wavy shapes, reflective surfaces.',
      flavor: 'Salado · algas, pescado, mariscos, sopas, sal marina, frijol negro.',
      flavorEn: 'Salty · seaweed, fish, seafood, soups, sea salt, black beans.',
      careers: 'Comercio, transporte, comunicación, turismo, investigación, terapia, filosofía, importación/exportación, medios.',
      careersEn: 'Trade, transport, communication, tourism, research, therapy, philosophy, import/export, media.',
      numbers: [1], season: 'Invierno', seasonEn: 'Winter',
      habit: 'Nada, báñate largo, bebe más agua. Muévete y viaja: el Agua se pudre quieta y prospera fluyendo.',
      habitEn: 'Swim, take long baths, drink more water. Move and travel: Water rots when still and thrives when it flows.',
      organ: 'Riñón y vejiga · voluntad, reservas, sabiduría profunda.',
      organEn: 'Kidney and bladder · willpower, reserves, deep wisdom.'
    }
  };

  /* Cada rol: una línea corta siempre visible + un detalle que se despliega al tocar.
     Todos los roles llevan lo mismo, para que ninguna fila quede más gorda que las otras. */
  var GOD_ROLE = {
    resource: {
      es: 'Recurso', en: 'Resource', cn: '印',
      desc: 'apoyo, estudio, madre, protección', descEn: 'support, study, mother, protection',
      more: 'Lo que te sostiene: la madre, los maestros, los estudios, el techo, quien te respalda.',
      moreEn: 'What holds you up: mother, teachers, studies, a roof, whoever backs you.',
      much: 'Te acomodas y esperas a que otros te empujen; estudias mucho y decides poco.',
      muchEn: 'You settle in and wait for others to push you; much studying, little deciding.',
      few: 'Avanzas sin red y aprendes a golpes; te cuesta pedir ayuda.',
      fewEn: 'You move without a safety net and learn the hard way; asking for help is hard.',
      mid: 'Tienes respaldo cuando lo necesitas, sin depender de él.',
      midEn: 'You have backing when you need it, without depending on it.'
    },
    peer: {
      es: 'Compañero', en: 'Companion', cn: '比劫',
      desc: 'hermanos, socios, amigos, competencia', descEn: 'siblings, partners, friends, competition',
      more: 'Tu propio bando: hermanos, amigos, socios, colegas — y también los rivales.',
      moreEn: 'Your own side: siblings, friends, business partners, colleagues — and rivals too.',
      much: 'Se te va el dinero y la energía en los demás; terco para dejarte ayudar.',
      muchEn: 'Money and energy drain into other people; too stubborn to be helped.',
      few: 'Cargas solo con todo y te falta gente que te respalde.',
      fewEn: 'You carry everything alone and lack people who back you.',
      mid: 'Trabajas en equipo sin perderte en el grupo.',
      midEn: 'You work with others without dissolving into the group.'
    },
    output: {
      es: 'Expresión', en: 'Output', cn: '食伤',
      desc: 'creatividad, hijos, talento, comunicación', descEn: 'creativity, children, talent, communication',
      more: 'Lo que sale de ti: ideas, talento, obra, hijos, tu forma de expresarte.',
      moreEn: 'What comes out of you: ideas, talent, work, children, the way you express yourself.',
      much: 'Empiezas mil cosas y te dispersas; hablas de más y te saltas las reglas.',
      muchEn: 'You start a thousand things and scatter; you talk too much and skip the rules.',
      few: 'Sientes mucho y no logras sacarlo; te guardas el talento.',
      fewEn: 'You feel a lot and cannot get it out; you keep your talent to yourself.',
      mid: 'Se te ocurre y lo sacas: la expresión te fluye.',
      midEn: 'You get the idea and you put it out: expression flows.'
    },
    wealth: {
      es: 'Riqueza', en: 'Wealth', cn: '财',
      desc: 'dinero, bienes, el padre, lo que administras', descEn: 'money, assets, the father, what you manage',
      more: 'Lo que controlas y administras: dinero, bienes, resultados concretos, el padre.',
      moreEn: 'What you control and manage: money, assets, concrete results, the father.',
      much: 'Mucho trabajo para poca ganancia; el dinero te maneja a ti.',
      muchEn: 'Much work for little gain; money runs you instead.',
      few: 'El dinero llega a goteo y se va rápido; te cuesta cobrar lo que vales.',
      fewEn: 'Money arrives in drips and leaves fast; charging your worth is hard.',
      mid: 'Entra y sale a un ritmo que puedes sostener.',
      midEn: 'It comes in and goes out at a pace you can sustain.'
    },
    power: {
      es: 'Autoridad', en: 'Authority', cn: '官杀',
      desc: 'trabajo, jefes, estatus, disciplina', descEn: 'work, bosses, status, discipline',
      more: 'Lo que te ordena desde fuera: trabajo, jefes, reglas, reputación, presión.',
      moreEn: 'What orders you from outside: work, bosses, rules, reputation, pressure.',
      much: 'Vives exigido y tenso; obedeces de más y te cuesta decir que no.',
      muchEn: 'You live under demand and tension; you obey too much and struggle to say no.',
      few: 'Te falta estructura: sin jefe ni horario te dispersas y no te tomas en serio.',
      fewEn: 'You lack structure: with no boss or schedule you drift and skip your own rules.',
      mid: 'Respondes y cumples sin vivir bajo presión.',
      midEn: 'You deliver and comply without living under pressure.'
    }
  };

  /* La "estrella de la pareja" no tiene elemento propio: cambia de rol según el género
     de la carta — hombre la lee en la Riqueza, mujer en la Autoridad. */
  function partnerRole(isFem) { return isFem ? 'power' : 'wealth'; }

  function partnerNote(isFem, en) {
    if (en) {
      return '<strong>Your partner is read here.</strong> In a man\'s chart the partner is Wealth; in a woman\'s chart, Authority. ' +
        'So this element also speaks about your relationship.';
    }
    return '<strong>Tu pareja se lee aquí.</strong> En carta de hombre la pareja es la Riqueza; en carta de mujer, la Autoridad. ' +
      'Por eso este elemento también habla de tu relación.';
  }

  function roleOf(el, dmEl) {
    if (el === dmEl) return 'peer';
    if (EL_GENERATES[el] === dmEl) return 'resource';
    if (EL_GENERATES[dmEl] === el) return 'output';
    if (EL_CONTROLS[dmEl] === el) return 'wealth';
    return 'power';
  }

  // Ajuste climático (调候) — la carta nace en un extremo térmico y pide contrapeso
  function climateNeed(monthBi) {
    // Ramas: 0 Zi(dic-ene) 1 Chou 2 Yin 3 Mao 4 Chen 5 Si 6 Wu 7 Wei 8 Shen 9 You 10 Xu 11 Hai
    if (monthBi === 11 || monthBi === 0 || monthBi === 1) return { el: 'Fuego', why: 'invierno profundo', whyEn: 'deep winter' };
    if (monthBi === 5 || monthBi === 6 || monthBi === 7) return { el: 'Agua', why: 'verano intenso', whyEn: 'peak summer' };
    return null;
  }

  /* Motor principal: devuelve elemento útil, desfavorable y detalle */
  function computeYongShen(c) {
    if (!c) return null;
    var dmEl = STEM_EL[c.dp.si];
    var strong = getDMStrength(c);
    var pct = c.counts || {};

    // Grupos según fuerza del Maestro del Día
    var favorable, unfavorable;
    if (strong) {
      // 身旺 — sobra fuerza: hay que drenarla, usarla y contenerla
      favorable = [EL_GENERATES[dmEl], EL_CONTROLS[dmEl]];      // output + riqueza
      unfavorable = [dmEl, invGenerates(dmEl)];                   // compañero + recurso
      var controller = invControls(dmEl);                          // autoridad
      favorable.push(controller);
    } else {
      // 身弱 — falta fuerza: hay que nutrirla y acompañarla
      favorable = [invGenerates(dmEl), dmEl];                     // recurso + compañero
      unfavorable = [EL_CONTROLS[dmEl], invControls(dmEl), EL_GENERATES[dmEl]];
    }

    // El Dios Útil primario: el favorable que esté MÁS escaso en la carta
    var primary = favorable.slice().sort(function (a, b) { return (pct[a] || 0) - (pct[b] || 0); })[0];
    // El más dañino: el desfavorable que esté MÁS abundante
    var worst = unfavorable.slice().sort(function (a, b) { return (pct[b] || 0) - (pct[a] || 0); })[0];

    var climate = climateNeed(c.mp.bi);
    var climateApplies = climate && favorable.indexOf(climate.el) === -1 && (pct[climate.el] || 0) < 12;

    return {
      dmEl: dmEl, strong: strong,
      favorable: favorable, unfavorable: unfavorable,
      primary: primary, secondary: favorable.filter(function (e) { return e !== primary; })[0],
      worst: worst, climate: climateApplies ? climate : null,
      pct: pct
    };
  }
  function invGenerates(el) { for (var k in EL_GENERATES) if (EL_GENERATES[k] === el) return k; }
  function invControls(el) { for (var k in EL_CONTROLS) if (EL_CONTROLS[k] === el) return k; }

  function renderYongShen() {
    var c = chart(); var box = $('yongShenContent'); if (!box) return;
    if (!c) { box.innerHTML = ''; return; }
    var ys = computeYongShen(c); var en = EN();
    var r = RECIPE[ys.primary]; var r2 = RECIPE[ys.secondary];
    var cP = EC[ys.primary], cW = EC[ys.worst], cDM = EC[ys.dmEl];

    var html = '';

    // — Veredicto
    html += '<div class="card ys-verdict">' +
      '<div class="ys-kicker">' + (en ? 'Your Useful God' : 'Tu Dios Útil') + ' · 用神 ' + IB('yongshen') + '</div>' +
      '<div class="ys-dm">' + (en ? 'Day Master' : 'Maestro del Día') + ': <strong style="color:' + cDM.txt + '">' +
      STEMS[c.dp.si] + ' ' + elName(ys.dmEl) + '</strong> · ' +
      '<span class="ys-strength ' + (ys.strong ? 'is-strong' : 'is-weak') + '">' +
      (ys.strong ? (en ? 'Strong (身旺)' : 'Fuerte (身旺)') : (en ? 'Weak (身弱)' : 'Débil (身弱)')) + '</span>' + IB('dm-fuerza') + '</div>' +
      '<div class="ys-hero">' +
      '<div class="ys-hero-box ys-good" style="border-color:' + cP.brd + ';">' +
      '<img class="ys-hero-img" src="assets/' + ys.primary.toLowerCase() + '.png" alt="">' +
      '<div class="ys-hero-label">' + (en ? 'FEEDS YOU' : 'TE ALIMENTA') + '</div>' +
      '<div class="ys-hero-el" style="color:' + cP.txt + '">' + elName(ys.primary) + ' ' + ECHR[ys.primary] + '</div>' +
      '<div class="ys-hero-pct">' + (ys.pct[ys.primary] || 0) + '% ' + (en ? 'in your chart' : 'en tu carta') + '</div>' +
      '</div>' +
      '<div class="ys-hero-box ys-bad" style="border-color:' + cW.brd + ';">' +
      '<img class="ys-hero-img ys-dim" src="assets/' + ys.worst.toLowerCase() + '.png" alt="">' +
      '<div class="ys-hero-label">' + (en ? 'DRAINS YOU' : 'TE DRENA') + '</div>' +
      '<div class="ys-hero-el" style="color:' + cW.txt + '">' + elName(ys.worst) + ' ' + ECHR[ys.worst] + '</div>' +
      '<div class="ys-hero-pct">' + (ys.pct[ys.worst] || 0) + '% ' + (en ? 'in your chart' : 'en tu carta') + '</div>' +
      '</div></div>' +
      '<div class="ys-explain">' + yongShenExplain(ys, en) + '</div>' +
      (ys.climate ? '<div class="ys-climate">❄☀ ' + IB('clima') + ' ' + (en
        ? 'Climatic adjustment: you were born in ' + ys.climate.whyEn + ', so <strong>' + elName(ys.climate.el) + '</strong> also acts as a rebalancer even though it is not your main Useful God.'
        : 'Ajuste climático: naciste en ' + ys.climate.why + ', así que <strong>' + elName(ys.climate.el) + '</strong> también funciona como reequilibrador aunque no sea tu Dios Útil principal.') + '</div>' : '') +
      '</div>';

    // — Receta accionable
    html += '<div class="card"><div class="sec-title">' + (en ? 'Your Personal Prescription' : 'Tu Receta Personal') + ' · 开运法 ' + IB('yongshen-receta') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'Everything below strengthens <strong style="color:' + cP.txt + '">' + elName(ys.primary) + '</strong>, your primary Useful God. Use it daily.'
        : 'Todo lo de abajo fortalece <strong style="color:' + cP.txt + '">' + elName(ys.primary) + '</strong>, tu Dios Útil principal. Úsalo a diario.') + '</div>';

    html += recipeRow('🎨', en ? 'Colors' : 'Colores',
      '<div class="ys-swatches">' + r.hex.map(function (h, i) {
        return '<span class="ys-swatch" style="background:' + h + '"></span><span class="ys-swatch-name">' + (en ? r.colorsEn[i] : r.colors[i]) + '</span>';
      }).join('') + '</div>', 'receta-colores');
    html += recipeRow('🧭', en ? 'Directions' : 'Direcciones',
      (en ? r.dirsEn : r.dirs).join(' · ') + '<div class="ys-hint">' + (en ? 'Face this way when you work. Sleep with your head toward it.' : 'Ve hacia allá cuando trabajes. Duerme con la cabeza hacia ese punto.') + '</div>', 'receta-direcciones');
    html += recipeRow('🪵', en ? 'Materials & objects' : 'Materiales y objetos', en ? r.materialsEn : r.materials, 'receta-materiales');
    html += recipeRow('🍵', en ? 'Flavor' : 'Sabor', en ? r.flavorEn : r.flavor, 'receta-sabor');
    html += recipeRow('💼', en ? 'Careers that suit you' : 'Carreras que te favorecen', en ? r.careersEn : r.careers, 'receta-carreras');
    html += recipeRow('🔢', en ? 'Lucky numbers' : 'Números de la suerte', r.numbers.join(' · ') + (r2 ? ' · ' + r2.numbers.join(' · ') : ''), 'receta-numeros');
    html += recipeRow('🌱', en ? 'Daily habit' : 'Hábito diario', en ? r.habitEn : r.habit, 'receta-habito');
    html += recipeRow('🫀', en ? 'Body focus' : 'Foco corporal', en ? r.organEn : r.organ, 'receta-organo');
    html += '</div>';

    // — Qué evitar
    var w = RECIPE[ys.worst];
    html += '<div class="card ys-avoid"><div class="sec-title">' + (en ? 'What to reduce' : 'Qué reducir') + ' · 忌神 ' + IB('yongshen-evitar') + '</div>' +
      '<div class="ys-sub">' + (en
        ? '<strong style="color:' + cW.txt + '">' + elName(ys.worst) + '</strong> unbalances you. You do not need to eliminate it — just stop over-feeding it.'
        : '<strong style="color:' + cW.txt + '">' + elName(ys.worst) + '</strong> te desequilibra. No hay que eliminarlo — solo deja de sobrealimentarlo.') + '</div>' +
      recipeRow('🚫', en ? 'Colors to use less' : 'Colores a usar menos', (en ? w.colorsEn : w.colors).join(' · '), 'receta-colores') +
      recipeRow('🧭', en ? 'Less favorable directions' : 'Direcciones menos favorables', (en ? w.dirsEn : w.dirs).join(' · '), 'receta-direcciones') +
      recipeRow('⚠️', en ? 'Watch out for' : 'Cuídate de', (en ? w.materialsEn : w.materials), 'receta-materiales') +
      '</div>';

    // — Los 5 elementos con rol
    html += '<div class="card"><div class="sec-title">' + (en ? 'The five elements in your life' : 'Los cinco elementos en tu vida') + ' ' + IB('roles-elementos') + '</div>' +
      '<div class="ys-sub">' + (en ? 'Tap any element to see the detail.' : 'Toca cualquier elemento para ver el detalle.') + '</div>' +
      '<div class="ys-roles">';
    var isFem = (c.profile && c.profile.gender) ? c.profile.gender === 'f'
      : (typeof _isMale !== 'undefined' ? !_isMale : false);
    var pRole = partnerRole(isFem);
    ELS5.forEach(function (el) {
      var role = roleOf(el, ys.dmEl); var gr = GOD_ROLE[role];
      var good = ys.favorable.indexOf(el) > -1;
      var ce = EC[el]; var pc = ys.pct[el] || 0;
      // Misma regla para los cinco: mucho = 30%+, poco = menos de 10%, en medio equilibrado.
      // Los dos casos se muestran siempre; se marca el que te toca.
      var mine = pc >= 30 ? 'much' : (pc < 10 ? 'few' : 'mid');
      var yours = en ? ' <span class="ys-tag-you">your case</span>' : ' <span class="ys-tag-you">tu caso</span>';
      html += '<div class="ys-role-item ' + (good ? 'good' : 'bad') + '" onclick="baziToggleRole(this)">' +
        '<div class="ys-role-row">' +
        '<span class="ys-role-el" style="color:' + ce.txt + '">' + ECHR[el] + ' ' + elName(el) + '</span>' +
        '<span class="ys-role-name">' + (en ? gr.en : gr.es) + ' ' + gr.cn +
        (role === pRole ? '<span class="ys-role-tag">💞 ' + (en ? 'partner' : 'pareja') + '</span>' : '') + '</span>' +
        '<span class="ys-role-pct">' + pc + '%</span>' +
        '<span class="ys-role-flag">' + (good ? '✓' : '·') + '</span>' +
        '<span class="ys-role-caret">⌄</span>' +
        '</div>' +
        '<div class="ys-role-desc">' + (en ? gr.descEn : gr.desc) + '</div>' +
        '<div class="ys-role-more">' +
        '<p>' + (en ? gr.moreEn : gr.more) + '</p>' +
        '<p class="ys-lvl' + (mine === 'much' ? ' on' : '') + '"><strong>' +
        (en ? 'If you have a lot' : 'Si tienes mucho') + ' (30%+)' + (mine === 'much' ? yours : '') + ':</strong> ' +
        (en ? gr.muchEn : gr.much) + '</p>' +
        '<p class="ys-lvl' + (mine === 'few' ? ' on' : '') + '"><strong>' +
        (en ? 'If you have little' : 'Si tienes poco') + ' (&lt;10%)' + (mine === 'few' ? yours : '') + ':</strong> ' +
        (en ? gr.fewEn : gr.few) + '</p>' +
        (mine === 'mid' ? '<p class="ys-lvl on"><strong>' + (en ? 'Balanced' : 'Equilibrado') + yours + ':</strong> ' +
          (en ? gr.midEn : gr.mid) + '</p>' : '') +
        (role === pRole ? '<p class="ys-role-partner">💞 ' + partnerNote(isFem, en) + '</p>' : '') +
        '</div></div>';
    });
    html += '</div></div>';

    box.innerHTML = html;
  }

  function recipeRow(icon, label, val, key) {
    return '<div class="ys-row"><div class="ys-row-icon">' + icon + '</div><div class="ys-row-body">' +
      '<div class="ys-row-label">' + label + (key ? ' ' + IB(key) : '') + '</div>' +
      '<div class="ys-row-val">' + val + '</div></div></div>';
  }

  function yongShenExplain(ys, en) {
    var dm = elName(ys.dmEl), p = elName(ys.primary), w = elName(ys.worst);
    if (ys.strong) {
      return en
        ? 'Your Day Master ' + dm + ' is <strong>strong</strong>: it has plenty of support in the chart. Excess strength with nowhere to go turns into stubbornness, frustration and wasted effort. What you need is not more power — it is <strong>outlets</strong>. ' + p + ' gives your energy somewhere to flow: it turns raw force into results.'
        : 'Tu Maestro del Día ' + dm + ' está <strong>fuerte</strong>: tiene apoyo de sobra en la carta. La fuerza excesiva sin salida se vuelve terquedad, frustración y esfuerzo desperdiciado. Lo que necesitas no es más poder — son <strong>salidas</strong>. ' + p + ' le da a tu energía por dónde fluir: convierte la fuerza cruda en resultados.';
    }
    return en
      ? 'Your Day Master ' + dm + ' is <strong>weak</strong>: the chart demands more from it than it can supply. That shows up as exhaustion, over-commitment and feeling that everything depends on you. You do not need more challenges — you need <strong>fuel and allies</strong>. ' + p + ' is what refills you, and ' + w + ' is what quietly empties you.'
      : 'Tu Maestro del Día ' + dm + ' está <strong>débil</strong>: la carta le exige más de lo que puede dar. Eso se siente como agotamiento, sobrecompromiso y la sensación de que todo depende de ti. No necesitas más retos — necesitas <strong>combustible y aliados</strong>. ' + p + ' es lo que te recarga, y ' + w + ' es lo que te vacía en silencio.';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  2 · FENG SHUI PERSONAL — Número Kua (命卦) + Ba Zhai (八宅)
  // ═══════════════════════════════════════════════════════════════════

  var DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  var DIR_NAME = {
    N: { es: 'Norte', en: 'North', deg: 0 }, NE: { es: 'Noreste', en: 'Northeast', deg: 45 },
    E: { es: 'Este', en: 'East', deg: 90 }, SE: { es: 'Sureste', en: 'Southeast', deg: 135 },
    S: { es: 'Sur', en: 'South', deg: 180 }, SO: { es: 'Suroeste', en: 'Southwest', deg: 225 },
    O: { es: 'Oeste', en: 'West', deg: 270 }, NO: { es: 'Noroeste', en: 'Northwest', deg: 315 }
  };

  // Las 8 casas del Ba Zhai por número Kua
  var BAZHAI = {
    1: { sq: 'SE', ty: 'E', yn: 'S', fw: 'N', hh: 'O', wg: 'NE', ls: 'NO', jm: 'SO', trigram: '坎 Kan', group: 'E' },
    2: { sq: 'NE', ty: 'O', yn: 'NO', fw: 'SO', hh: 'E', wg: 'SE', ls: 'S', jm: 'N', trigram: '坤 Kun', group: 'O' },
    3: { sq: 'S', ty: 'N', yn: 'SE', fw: 'E', hh: 'SO', wg: 'NO', ls: 'NE', jm: 'O', trigram: '震 Zhen', group: 'E' },
    4: { sq: 'N', ty: 'S', yn: 'E', fw: 'SE', hh: 'NO', wg: 'SO', ls: 'O', jm: 'NE', trigram: '巽 Xun', group: 'E' },
    6: { sq: 'O', ty: 'NE', yn: 'SO', fw: 'NO', hh: 'SE', wg: 'S', ls: 'N', jm: 'E', trigram: '乾 Qian', group: 'O' },
    7: { sq: 'NO', ty: 'SO', yn: 'NE', fw: 'O', hh: 'N', wg: 'E', ls: 'SE', jm: 'S', trigram: '兑 Dui', group: 'O' },
    8: { sq: 'SO', ty: 'NO', yn: 'O', fw: 'NE', hh: 'S', wg: 'N', ls: 'E', jm: 'SE', trigram: '艮 Gen', group: 'O' },
    9: { sq: 'E', ty: 'SE', yn: 'N', fw: 'S', hh: 'NE', wg: 'O', ls: 'SO', jm: 'NO', trigram: '离 Li', group: 'E' }
  };

  var HOUSE_INFO = {
    sq: {
      key: 'sq', cn: '生气', es: 'Sheng Qi · Aliento Vital', en: 'Sheng Qi · Life Generating', good: true, color: '#5bcc8a',
      esD: 'Tu dirección más poderosa. Prosperidad, reputación, ascensos y vitalidad. Aquí pon tu escritorio, la puerta principal y la estufa mirando hacia acá.',
      enD: 'Your most powerful direction. Prosperity, reputation, promotions and vitality. Put your desk, front door and stove facing this way.'
    },
    ty: {
      key: 'ty', cn: '天医', es: 'Tian Yi · Médico Celestial', en: 'Tian Yi · Heavenly Doctor', good: true, color: '#5aaaf0',
      esD: 'Salud, recuperación y buenos mentores. Duerme con la cabeza hacia acá si estás enfermo, cansado o en recuperación.',
      enD: 'Health, recovery and good mentors. Sleep with your head this way when ill, exhausted or recovering.'
    },
    yn: {
      key: 'yn', cn: '延年', es: 'Yan Nian · Longevidad', en: 'Yan Nian · Longevity', good: true, color: '#c08ae0',
      esD: 'Relaciones, matrimonio, armonía familiar y vida larga. Ideal para la recámara de pareja y la mesa del comedor.',
      enD: 'Relationships, marriage, family harmony and long life. Ideal for the couple bedroom and dining table.'
    },
    fw: {
      key: 'fw', cn: '伏位', es: 'Fu Wei · Estabilidad', en: 'Fu Wei · Stability', good: true, color: '#bd8cff',
      esD: 'Claridad mental, estudio, meditación y paz. Perfecta para leer, estudiar, planear y para el escritorio de un estudiante.',
      enD: 'Mental clarity, study, meditation and peace. Perfect for reading, studying, planning and a student desk.'
    },
    hh: {
      key: 'hh', cn: '祸害', es: 'Huo Hai · Percances', en: 'Huo Hai · Mishaps', good: false, color: '#d9a34a',
      esD: 'La menos dañina de las cuatro malas. Contratiempos menores, chismes, discusiones y retrasos. Buena para el baño o la bodega.',
      enD: 'The mildest of the four bad ones. Minor setbacks, gossip, arguments and delays. Fine for a bathroom or storage.'
    },
    ls: {
      key: 'ls', cn: '六煞', es: 'Liu Sha · Seis Muertes', en: 'Liu Sha · Six Killings', good: false, color: '#e0784a',
      esD: 'Conflictos legales, pleitos, pérdida de oportunidades y problemas de pareja. Evita dormir o trabajar mirando hacia acá.',
      enD: 'Legal conflict, disputes, lost opportunities and relationship trouble. Avoid sleeping or working facing this way.'
    },
    wg: {
      key: 'wg', cn: '五鬼', es: 'Wu Gui · Cinco Fantasmas', en: 'Wu Gui · Five Ghosts', good: false, color: '#c85a9a',
      esD: 'Traiciones, robos, incendios, gente falsa y gastos que aparecen de la nada. Excelente ubicación para el baño (encierra la energía).',
      enD: 'Betrayal, theft, fire, false friends and expenses out of nowhere. Excellent spot for a bathroom (it traps the energy).'
    },
    jm: {
      key: 'jm', cn: '绝命', es: 'Jue Ming · Vida Cortada', en: 'Jue Ming · Total Loss', good: false, color: '#f05f6d',
      esD: 'La peor dirección. Pérdidas graves, salud quebrantada, bancarrota y aislamiento. Nunca duermas con la cabeza hacia acá.',
      enD: 'The worst direction. Serious loss, broken health, bankruptcy and isolation. Never sleep with your head this way.'
    }
  };
  var HOUSE_ORDER = ['sq', 'ty', 'yn', 'fw', 'hh', 'ls', 'wg', 'jm'];

  // Tarjeta "?" de cada una de las 8 casas, generada desde HOUSE_INFO para que
  // el texto de la pantalla y el de la tarjeta salgan de la misma fuente.
  var HOUSE_EXTRA = {
    sq: ['La más potente de tus cuatro buenas. Si solo puedes acomodar una cosa en tu casa, que sea el escritorio mirando hacia acá.',
      'The strongest of your four good ones. If you can only arrange one thing in your home, make it your desk facing this way.'],
    ty: ['La dirección de la recuperación. Es la que más importa cuando alguien está enfermo, agotado o convaleciente: la cabecera de la cama hacia acá.',
      'The direction of recovery. It matters most when someone is ill, exhausted or convalescing: point the head of the bed this way.'],
    yn: ['La de los vínculos. Se usa para la recámara de pareja, la mesa donde comen juntos y las conversaciones que quieres que salgan bien.',
      'The one for bonds. Use it for the couple bedroom, the table where you eat together, and conversations you want to go well.'],
    fw: ['La más tranquila de las buenas. No trae dinero ni fama: trae cabeza clara. Es la ideal para estudiar, planear y meditar.',
      'The quietest of the good ones. It brings no money or fame: it brings a clear head. Ideal for studying, planning and meditating.'],
    hh: ['La más leve de las cuatro malas. No hace daño grave, solo desgasta: retrasos, chismes, discusiones tontas. Se tolera bien en un baño o una bodega.',
      'The mildest of the four bad ones. It does no serious harm, it just wears you down: delays, gossip, silly arguments. It is fine for a bathroom or storage.'],
    ls: ['Trae conflicto con otros: pleitos legales, malentendidos con la pareja, oportunidades que se caen. Evita dormir o trabajar mirando hacia acá.',
      'It brings conflict with others: legal disputes, misunderstandings with your partner, opportunities that fall through. Avoid sleeping or working facing this way.'],
    wg: ['La de la gente falsa y los gastos que aparecen de la nada. Truco clásico: es una ubicación excelente para el baño, porque encierra esa energía.',
      'The one for false friends and expenses out of nowhere. Classic trick: it is an excellent spot for a bathroom, because it traps that energy.'],
    jm: ['La peor de las ocho, y la única que conviene tratar en serio. Nunca duermas con la cabeza hacia acá, y no pongas aquí tu lugar de trabajo.',
      'The worst of the eight, and the only one worth treating seriously. Never sleep with your head this way, and do not put your workspace here.']
  };

  function registerHouseCards() {
    if (typeof window.baziRegisterCard !== 'function') return;
    HOUSE_ORDER.forEach(function (k) {
      var h = HOUSE_INFO[k], x = HOUSE_EXTRA[k];
      var tag = h.good ? '✓ Favorable' : '✕ Desfavorable';
      var tagEn = h.good ? '✓ Favorable' : '✕ Unfavorable';
      window.baziRegisterCard('casa-' + k,
        h.es + ' ' + h.cn,
        '<strong>' + tag + '</strong><br><br>' + h.esD + '<br><br>' + x[0],
        h.en + ' ' + h.cn,
        '<strong>' + tagEn + '</strong><br><br>' + h.enD + '<br><br>' + x[1]);
    });
  }

  function digitReduce(n) { while (n > 9) { n = String(n).split('').reduce(function (a, b) { return a + (+b); }, 0); } return n; }

  function kuaNumber(lunarYear, isMale) {
    var last2 = digitReduce(lunarYear % 100);
    var k;
    if (isMale) { k = (lunarYear >= 2000 ? 9 : 10) - last2; }
    else { k = last2 + (lunarYear >= 2000 ? 6 : 5); }
    k = ((k - 1) % 9 + 9) % 9 + 1;
    if (k === 5) k = isMale ? 2 : 8;
    return k;
  }

  function currentKua() {
    var c = chart(); if (!c) return null;
    var p = c.profile || {};
    var ly = (typeof lunarAdjustedYear === 'function' && p.y) ? lunarAdjustedYear(p.y, p.m || 7, p.d || 1) : (p.y || 0);
    if (!ly) return null;
    var male = p.gender ? p.gender === 'm' : (typeof _isMale !== 'undefined' ? _isMale : true);
    var k = kuaNumber(ly, male);
    return { k: k, male: male, lunarYear: ly, data: BAZHAI[k] };
  }

  var _compassDeg = null, _compassOn = false;

  function renderFengShui() {
    var box = $('fengShuiContent'); if (!box) return;
    var info = currentKua(); var en = EN();
    if (!info) { box.innerHTML = '<div class="card"><div class="ys-sub">' + (en ? 'Calculate a chart first.' : 'Calcula una carta primero.') + '</div></div>'; return; }
    var b = info.data;
    var groupName = b.group === 'E' ? (en ? 'East Group 东四命' : 'Grupo Este 东四命') : (en ? 'West Group 西四命' : 'Grupo Oeste 西四命');

    var html = '';
    html += '<div class="card fs-hero">' +
      '<div class="ys-kicker">' + (en ? 'Your Kua Number' : 'Tu Número Kua') + ' · 命卦 ' + IB('kua') + '</div>' +
      '<div class="fs-kua">' + info.k + '</div>' +
      '<div class="fs-trigram">' + b.trigram + '</div>' +
      '<div class="fs-group">' + groupName + ' ' + IB('grupo-kua') + '</div>' +
      '<div class="ys-sub" style="margin-top:10px;">' + (en
        ? 'Your Kua comes from your lunar birth year (' + info.lunarYear + ') and your gender. It splits the compass into four directions that feed you and four that drain you — in your home, your office and even the way you sleep.'
        : 'Tu Kua sale de tu año lunar de nacimiento (' + info.lunarYear + ') y tu género. Divide la brújula en cuatro direcciones que te alimentan y cuatro que te drenan — en tu casa, tu oficina y hasta en cómo duermes.') + '</div>' +
      '</div>';

    // Rosa de los vientos
    html += '<div class="card"><div class="sec-title">' + (en ? 'Your compass rose' : 'Tu rosa de los vientos') + ' · 八宅 ' + IB('bazhai') + '</div>' +
      compassSVG(b) +
      '<div class="fs-compass-actions">' +
      '<button class="fs-btn" id="fsCompassBtn" onclick="baziToggleCompass()">🧭 ' + (en ? 'Use live compass' : 'Usar brújula en vivo') + '</button> ' + IB('brujula') +
      '<div class="fs-compass-read" id="fsCompassRead"></div>' +
      '</div></div>';

    // Las 8 casas
    html += '<div class="card"><div class="sec-title">' + (en ? 'Your 8 directions' : 'Tus 8 direcciones') + ' ' + IB('bazhai') + '</div>';
    HOUSE_ORDER.forEach(function (key) {
      var h = HOUSE_INFO[key], dir = b[key];
      html += '<div class="fs-house ' + (h.good ? 'good' : 'bad') + '" style="border-left-color:' + h.color + '">' +
        '<div class="fs-house-head">' +
        '<span class="fs-house-dir" style="background:' + h.color + '22;color:' + h.color + ';border-color:' + h.color + '55;">' + dir + '</span>' +
        '<span class="fs-house-name" style="color:' + h.color + '">' + (en ? h.en : h.es) + '</span>' +
        '<span class="fs-house-cn">' + h.cn + ' ' + IB('casa-' + key) + '</span>' +
        '</div>' +
        '<div class="fs-house-desc">' + (en ? h.enD : h.esD) + '</div>' +
        '<div class="fs-house-deg">' + (en ? DIR_NAME[dir].en : DIR_NAME[dir].es) + ' · ' + (DIR_NAME[dir].deg - 22.5 + 360) % 360 + '° – ' + (DIR_NAME[dir].deg + 22.5) % 360 + '°</div>' +
        '</div>';
    });
    html += '</div>';

    // Guía práctica
    html += '<div class="card"><div class="sec-title">' + (en ? 'How to actually use this' : 'Cómo usarlo de verdad') + '</div>' +
      recipeRow('🛏️', en ? 'Bed' : 'Cama', en
        ? 'Head pointing to <strong>' + b.ty + '</strong> (health) or <strong>' + b.fw + '</strong> (rest). Never toward <strong>' + b.jm + '</strong>.'
        : 'Cabeza apuntando a <strong>' + b.ty + '</strong> (salud) o <strong>' + b.fw + '</strong> (descanso). Nunca hacia <strong>' + b.jm + '</strong>.') +
      recipeRow('🪑', en ? 'Desk' : 'Escritorio', en
        ? 'Sit facing <strong>' + b.sq + '</strong> for money and career. <strong>' + b.fw + '</strong> if you need focus and study.'
        : 'Siéntate mirando hacia <strong>' + b.sq + '</strong> para dinero y carrera. <strong>' + b.fw + '</strong> si necesitas concentración y estudio.') +
      recipeRow('🚪', en ? 'Front door' : 'Puerta principal', en
        ? 'Best when it opens toward <strong>' + b.sq + '</strong> or <strong>' + b.yn + '</strong>.'
        : 'Mejor si abre hacia <strong>' + b.sq + '</strong> o <strong>' + b.yn + '</strong>.') +
      recipeRow('🍳', en ? 'Stove' : 'Estufa', en
        ? 'The cook should stand facing <strong>' + b.sq + '</strong>. The stove itself is best sitting in a bad sector (' + b.wg + ') — fire burns off the negative energy.'
        : 'Quien cocina debe mirar hacia <strong>' + b.sq + '</strong>. La estufa misma va mejor en un sector malo (' + b.wg + ') — el fuego quema la energía negativa.') +
      recipeRow('🚻', en ? 'Bathroom' : 'Baño', en
        ? 'Ideally located in <strong>' + b.wg + '</strong> or <strong>' + b.hh + '</strong> — it flushes those sectors away.'
        : 'Idealmente ubicado en <strong>' + b.wg + '</strong> o <strong>' + b.hh + '</strong> — se lleva esos sectores por el drenaje.') +
      recipeRow('💬', en ? 'Talking to someone important' : 'Hablar con alguien importante', en
        ? 'Negotiations, interviews and hard conversations: sit facing <strong>' + b.sq + '</strong> or <strong>' + b.yn + '</strong>.'
        : 'Negociaciones, entrevistas y conversaciones difíciles: siéntate mirando hacia <strong>' + b.sq + '</strong> o <strong>' + b.yn + '</strong>.') +
      recipeRow('🏠', en ? 'If your house says otherwise' : 'Si tu casa dice otra cosa', en
        ? 'The house decides <strong>which room</strong>; your Kua decides <strong>which way you face</strong> inside it. The spot matters more than the angle.'
        : 'La casa decide <strong>en qué cuarto</strong>; tu Kua decide <strong>hacia dónde miras</strong> dentro de él. El sitio pesa más que el ángulo.', 'casa-vs-kua') +
      '</div>';

    box.innerHTML = html;
  }

  // Trigramas de cada dirección, para el anillo exterior
  var DIR_TRIGRAM = { N: '☵', NE: '☶', E: '☳', SE: '☴', S: '☲', SO: '☷', O: '☱', NO: '☰' };

  function compassSVG(b) {
    var size = 320, cx = size / 2, cy = size / 2;
    var rTick = 152, rOut = 138, rIn = 66, rMed = 52;
    var map = {}; HOUSE_ORDER.forEach(function (k) { map[b[k]] = HOUSE_INFO[k]; });
    var P = Math.PI / 180;
    var svg = '<div class="fs-compass-wrap"><svg viewBox="0 0 ' + size + ' ' + size + '" class="fs-compass" id="fsCompassSvg">';

    // ── defs: degradados por casa, brillo y destello ──
    svg += '<defs>';
    HOUSE_ORDER.forEach(function (k) {
      var h = HOUSE_INFO[k];
      svg += '<radialGradient id="fsg-' + k + '" cx="50%" cy="50%" r="70%">' +
        '<stop offset="35%" stop-color="' + h.color + '" stop-opacity="' + (h.good ? .07 : .04) + '"/>' +
        '<stop offset="100%" stop-color="' + h.color + '" stop-opacity="' + (h.good ? .34 : .13) + '"/>' +
        '</radialGradient>';
    });
    svg += '<radialGradient id="fsMedal" cx="42%" cy="35%" r="75%">' +
      '<stop offset="0%" stop-color="var(--gold)" stop-opacity=".16"/>' +
      '<stop offset="100%" stop-color="var(--card)" stop-opacity="1"/></radialGradient>';
    svg += '<filter id="fsGlow" x="-60%" y="-60%" width="220%" height="220%">' +
      '<feGaussianBlur stdDeviation="5" result="bl"/><feMerge><feMergeNode in="bl"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    svg += '</defs>';

    // ── anillo exterior giratorio (24 montañas + sectores) ──
    svg += '<g id="fsCompassRotor">';

    // Aro decorativo de fondo
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rTick + '" fill="none" stroke="var(--border)" stroke-width="1"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rTick - 11) + '" fill="none" stroke="var(--border)" stroke-width=".6" opacity=".7"/>';

    // Marcas de las 24 montañas: una cada 15°, más largas cada 45°
    for (var t = 0; t < 24; t++) {
      var td = t * 15, ta = (td - 90) * P;
      var main = (td % 45 === 0);
      var r1 = rTick - (main ? 11 : 6), r2 = rTick;
      svg += '<line x1="' + (cx + r1 * Math.cos(ta)) + '" y1="' + (cy + r1 * Math.sin(ta)) +
        '" x2="' + (cx + r2 * Math.cos(ta)) + '" y2="' + (cy + r2 * Math.sin(ta)) +
        '" stroke="' + (main ? 'var(--gold)' : 'var(--dim)') + '" stroke-width="' + (main ? 1.6 : .8) + '" opacity="' + (main ? .95 : .45) + '"/>';
    }

    // Sectores
    DIRS.forEach(function (d) {
      var key = null;
      HOUSE_ORDER.forEach(function (k) { if (b[k] === d) key = k; });
      var h = map[d], deg = DIR_NAME[d].deg;
      var a0 = (deg - 22.5 - 90) * P, a1 = (deg + 22.5 - 90) * P;
      var p = [
        cx + rIn * Math.cos(a0), cy + rIn * Math.sin(a0),
        cx + rOut * Math.cos(a0), cy + rOut * Math.sin(a0),
        cx + rOut * Math.cos(a1), cy + rOut * Math.sin(a1),
        cx + rIn * Math.cos(a1), cy + rIn * Math.sin(a1)
      ];
      svg += '<g class="fs-sector' + (h.good ? ' good' : ' bad') + '" id="fsSec-' + d + '" data-color="' + h.color + '">';
      svg += '<path class="fs-sec-fill" d="M' + p[0] + ',' + p[1] + ' L' + p[2] + ',' + p[3] +
        ' A' + rOut + ',' + rOut + ' 0 0 1 ' + p[4] + ',' + p[5] +
        ' L' + p[6] + ',' + p[7] + ' A' + rIn + ',' + rIn + ' 0 0 0 ' + p[0] + ',' + p[1] + ' Z" ' +
        'fill="url(#fsg-' + key + ')" stroke="' + h.color + '" stroke-width="1.1" opacity="' + (h.good ? 1 : .55) + '"/>';

      var am = (deg - 90) * P, rm = (rIn + rOut) / 2;
      var mx = cx + rm * Math.cos(am), my = cy + rm * Math.sin(am);
      svg += '<text x="' + mx + '" y="' + (my - 12) + '" text-anchor="middle" class="fs-c-tri" fill="' + h.color + '">' + DIR_TRIGRAM[d] + '</text>';
      svg += '<text x="' + mx + '" y="' + (my + 4) + '" text-anchor="middle" class="fs-c-dir" fill="' + h.color + '">' + d + '</text>';
      svg += '<text x="' + mx + '" y="' + (my + 17) + '" text-anchor="middle" class="fs-c-cn" fill="' + h.color + '">' + h.cn + '</text>';
      svg += '<text x="' + mx + '" y="' + (my + 29) + '" text-anchor="middle" class="fs-c-flag" fill="' + h.color + '">' + (h.good ? '✦' : '·') + '</text>';
      svg += '</g>';
    });
    svg += '</g>';

    // ── medallón central (fijo) ──
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rIn + '" fill="var(--bg)" opacity=".92"/>';
    svg += '<circle class="fs-medal-ring" cx="' + cx + '" cy="' + cy + '" r="' + (rMed + 7) + '" fill="none" stroke="var(--gold)" stroke-width=".8" opacity=".45" stroke-dasharray="3 6"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rMed + '" fill="url(#fsMedal)" stroke="var(--gold)" stroke-width="1.2" opacity=".9"/>';
    svg += '<text x="' + cx + '" y="' + (cy - 12) + '" text-anchor="middle" class="fs-c-center">' + (EN() ? 'YOU' : 'TÚ') + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 12) + '" text-anchor="middle" class="fs-c-center2">' + b.trigram + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 30) + '" text-anchor="middle" class="fs-c-center3" id="fsCenterDeg"></text>';

    // ── aguja (fija arriba, la rosa gira debajo) ──
    svg += '<g id="fsNeedle" opacity="0">';
    svg += '<polygon points="' + cx + ',' + (cy - rTick - 12) + ' ' + (cx - 9) + ',' + (cy - rTick + 10) + ' ' + (cx + 9) + ',' + (cy - rTick + 10) + '" fill="var(--gold)" filter="url(#fsGlow)"/>';
    svg += '<circle cx="' + cx + '" cy="' + (cy - rTick + 16) + '" r="2.6" fill="var(--gold)" opacity=".8"/>';
    svg += '</g>';

    // ── destellos decorativos: solo se encienden en dirección favorable ──
    svg += '<g id="fsSparks" opacity="0">';
    for (var s = 0; s < 10; s++) {
      var ang = (-90 + (s - 4.5) * 9) * P;
      var rr = rTick - 26 - (s % 3) * 13;
      svg += '<circle class="fs-spark" cx="' + (cx + rr * Math.cos(ang)) + '" cy="' + (cy + rr * Math.sin(ang)) +
        '" r="' + (1.6 + (s % 3) * .7) + '" fill="var(--gold)" style="animation-delay:' + (s * .17).toFixed(2) + 's"/>';
    }
    svg += '</g>';

    svg += '</svg></div>';
    return svg;
  }

  var _compassOff = null;   // función para cancelar la suscripción

  window.baziToggleRole = function (item) {
    if (!item) return;
    var open = item.classList.contains('open');
    var all = item.parentNode ? item.parentNode.querySelectorAll('.ys-role-item') : [];
    for (var i = 0; i < all.length; i++) all[i].classList.remove('open');
    if (!open) item.classList.add('open');
  };

  window.baziToggleCompass = function () {
    var btn = $('fsCompassBtn'), read = $('fsCompassRead'), en = EN();
    if (_compassOn) { stopCompass(); return; }
    function start() {
      _compassOn = true;
      if (btn) btn.textContent = '🧭 ' + (en ? 'Stop compass' : 'Detener brújula');
      var needle = $('fsNeedle'); if (needle) needle.setAttribute('opacity', '1');
      _compassOff = window.BaziBrujula.suscribir(onOrient);
      if (read) read.textContent = en ? 'Reading…' : 'Leyendo…';
    }
    if (!window.BaziBrujula || !window.BaziBrujula.disponible()) {
      if (read) read.textContent = en ? 'This device has no compass.' : 'Este dispositivo no tiene brújula.';
      return;
    }
    window.BaziBrujula.permiso().then(function (s) {
      if (s === 'granted') start();
      else if (read) read.textContent = s === 'denied'
        ? (en ? 'Compass permission denied.' : 'Permiso de brújula denegado.')
        : (en ? 'Compass not available on this device.' : 'Brújula no disponible en este dispositivo.');
    });
  };

  function stopCompass() {
    _compassOn = false;
    _lastDir = null;
    if (_compassOff) { _compassOff(); _compassOff = null; }
    var btn = $('fsCompassBtn'); if (btn) btn.textContent = '🧭 ' + (EN() ? 'Use live compass' : 'Usar brújula en vivo');
    _rotorDeg = 0;
    var rotor = $('fsCompassRotor'); if (rotor) { rotor.style.transform = ''; rotor.removeAttribute('transform'); }
    var needle = $('fsNeedle'); if (needle) needle.setAttribute('opacity', '0');
    var read = $('fsCompassRead'); if (read) read.textContent = '';
    // Dejar la rosa como estaba: sin sector activo, sin destellos, sin grados
    var sp = $('fsSparks'); if (sp) sp.setAttribute('opacity', '0');
    var degEl = $('fsCenterDeg'); if (degEl) degEl.textContent = '';
    DIRS.forEach(function (dd) { var g = $('fsSec-' + dd); if (g) g.classList.remove('active'); });
    var svgEl = $('fsCompassSvg');
    if (svgEl) svgEl.classList.remove('is-good', 'is-bad', 'pulse');
  }

  var _lastDir = null;

  var _rotorDeg = 0;   // giro acumulado, sin saltos al cruzar el 0

  function onOrient(heading, est) {
    if (heading == null) {
      // El sensor solo entrega orientación relativa: no sabe dónde está
      // el norte, así que se dice en vez de dibujar un norte falso.
      var av = $('fsCompassRead');
      if (av && est && est.relativo) {
        av.textContent = EN()
          ? 'This phone is not reporting true north. Move it in a figure 8 to calibrate, or type the degrees by hand.'
          : 'Este teléfono no está dando el norte real. Muévelo en forma de 8 para calibrarlo, o escribe los grados a mano.';
      }
      return;
    }
    _compassDeg = heading;
    var rotor = $('fsCompassRotor');
    // Se rota SOLO por CSS. Antes se ponía el atributo SVG transform mientras el
    // CSS declaraba transform-origin y transition sobre el mismo elemento: cada
    // motor resuelve esa mezcla distinto — aquí anulaba el giro y en Android
    // mandaba la rosa fuera de la pantalla. El centro lo fija el CSS con
    // transform-box:view-box + transform-origin:50% 50%.
    // El giro se acumula: si se saltara de -359° a 0° la rosa daría una
    // vuelta completa hacia atrás cada vez que se cruza el norte.
    var delta = (-heading) - (_rotorDeg % 360);
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    _rotorDeg += delta;
    if (rotor) rotor.style.transform = 'rotate(' + _rotorDeg.toFixed(1) + 'deg)';
    var info = currentKua(); if (!info) return;
    var d = degToDir(heading);
    var map = {}; HOUSE_ORDER.forEach(function (k) { map[info.data[k]] = HOUSE_INFO[k]; });
    var h = map[d]; var en = EN();

    var degEl = $('fsCenterDeg');
    if (degEl) degEl.textContent = Math.round(heading) + '°';

    // Resaltar el sector al que apunta la aguja
    if (d !== _lastDir) {
      _lastDir = d;
      DIRS.forEach(function (dd) {
        var g = $('fsSec-' + dd);
        if (g) g.classList.toggle('active', dd === d);
      });
      // Los destellos son solo decorativos: se encienden al apuntar a una
      // dirección favorable y se apagan en el resto.
      var sp = $('fsSparks');
      if (sp) sp.setAttribute('opacity', h.good ? '1' : '0');
      var svgEl = $('fsCompassSvg');
      if (svgEl) {
        svgEl.classList.toggle('is-good', !!h.good);
        svgEl.classList.toggle('is-bad', !h.good);
        svgEl.classList.remove('pulse');
        if (h.good) {
          void svgEl.offsetWidth;      // reinicia la animación
          svgEl.classList.add('pulse');
        }
      }
    }

    var read = $('fsCompassRead');
    if (read) {
      read.innerHTML = '<div class="fs-live' + (h.good ? ' good' : '') + '" style="border-color:' + h.color + '55;background:' + h.color + '14;">' +
        '<div class="fs-live-deg">' + Math.round(heading) + '° · ' + d + '</div>' +
        '<div class="fs-live-name" style="color:' + h.color + '">' + (en ? h.en : h.es) + ' ' + h.cn + '</div>' +
        '<div class="fs-live-verdict">' + (h.good ? (en ? '✦ Favorable — face this way' : '✦ Favorable — mira hacia acá') : (en ? '· Avoid facing this way' : '· Evita mirar hacia acá')) + '</div>' +
        '</div>' +
        (est && est.exacto === false
          ? '<div class="fs-live-warn">' + (en
              ? '⚠ The magnetometer is off. Move the phone in a figure 8 and keep it away from metal.'
              : '⚠ El magnetómetro está desviado. Mueve el teléfono en forma de 8 y aléjalo del metal.') + '</div>'
          : '');
    }
  }

  function degToDir(deg) {
    deg = ((deg % 360) + 360) % 360;
    var i = Math.round(deg / 45) % 8;
    return ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][i];
  }

  // ═══════════════════════════════════════════════════════════════════
  //  3 · NA YIN (纳音) — Los 60 sonidos del ciclo Jia Zi
  // ═══════════════════════════════════════════════════════════════════

  // Cada entrada cubre DOS posiciones consecutivas del ciclo de 60
  var NAYIN = [
    ['海中金', 'Oro en el Mar', 'Gold in the Sea', 'Metal', 'Un tesoro aún sumergido: talento enorme que necesita tiempo y una oportunidad para salir a la superficie. Fuerza latente, no obvia.', 'A treasure still submerged: enormous talent that needs time and an opening to surface. Latent, not obvious, strength.'],
    ['炉中火', 'Fuego del Horno', 'Fire in the Furnace', 'Fuego', 'Fuego contenido y dirigido. Transformas todo lo que tocas, pero necesitas estructura: sin horno, este fuego solo quema.', 'Contained, directed fire. You transform everything you touch, but you need structure: without a furnace this fire only burns.'],
    ['大林木', 'Madera del Gran Bosque', 'Great Forest Wood', 'Madera', 'Crecimiento imponente y generoso. Das sombra y refugio a mucha gente. Cuidado con crecer tanto que ya no veas el suelo.', 'Imposing, generous growth. You shelter many people. Careful not to grow so tall you lose sight of the ground.'],
    ['路旁土', 'Tierra del Camino', 'Roadside Earth', 'Tierra', 'Sostienes el paso de los demás. Confiable, servicial, siempre disponible — y a veces olvidado. Aprende a pedir.', 'You hold up other people\'s journeys. Reliable, helpful, always available — and sometimes overlooked. Learn to ask.'],
    ['剑锋金', 'Oro del Filo de la Espada', 'Sword Edge Metal', 'Metal', 'Precisión letal. Cortas al grano, decides rápido y no toleras la ambigüedad. Tu don y tu problema son el mismo filo.', 'Lethal precision. You cut to the point, decide fast and cannot stand ambiguity. Your gift and your problem are the same edge.'],
    ['山头火', 'Fuego en la Cima', 'Hilltop Fire', 'Fuego', 'Una hoguera visible desde lejos. Inspiras y guías, pero estás expuesto al viento: cuida tu energía y tu reputación.', 'A bonfire visible from far away. You inspire and guide, but you are exposed to the wind: guard your energy and your name.'],
    ['涧下水', 'Agua bajo el Barranco', 'Water Under the Ravine', 'Agua', 'Corriente escondida y persistente. Trabajas en silencio y la gente subestima tu profundidad hasta que ya es tarde.', 'A hidden, persistent current. You work in silence and people underestimate your depth until it is too late.'],
    ['城头土', 'Tierra de la Muralla', 'City Wall Earth', 'Tierra', 'Proteges lo que amas con límites firmes. Gran defensor, mal negociador: recuerda que las murallas también encierran.', 'You protect what you love with firm boundaries. Great defender, poor negotiator: walls also lock you in.'],
    ['白蜡金', 'Oro de Cera Blanca', 'White Wax Metal', 'Metal', 'Metal en formación, aún moldeable. Refinamiento, elegancia y potencial sin terminar de endurecer. Rodéate de buenos maestros.', 'Metal still forming, still malleable. Refinement, elegance and potential not yet hardened. Surround yourself with good teachers.'],
    ['杨柳木', 'Madera de Sauce', 'Willow Wood', 'Madera', 'Flexible y grácil. Te doblas con el viento sin romperte — esa es tu supervivencia. Pero no confundas ceder con desaparecer.', 'Flexible and graceful. You bend with the wind without breaking — that is your survival. Do not confuse yielding with vanishing.'],
    ['泉中水', 'Agua del Manantial', 'Spring Water', 'Agua', 'Fuente pura y constante. Nutres a otros sin darte cuenta. Cuida el nacimiento: si se contamina el origen, todo el río lo resiente.', 'A pure, constant source. You nourish others without noticing. Guard the source: if the origin is fouled, the whole river suffers.'],
    ['屋上土', 'Tierra del Tejado', 'Rooftop Earth', 'Tierra', 'Protección elevada. Cubres a tu familia y tu equipo. Estás arriba de todos, lo cual también significa que nadie te cubre a ti.', 'Elevated protection. You cover your family and your team. You are above everyone, which also means nobody covers you.'],
    ['霹雳火', 'Fuego del Rayo', 'Thunderbolt Fire', 'Fuego', 'Explosión súbita de brillo. Cambios drásticos, revelaciones y golpes de suerte. Nada en tu vida pasa despacio.', 'A sudden burst of brilliance. Drastic change, revelations and lightning luck. Nothing in your life happens slowly.'],
    ['松柏木', 'Madera de Pino y Ciprés', 'Pine and Cypress Wood', 'Madera', 'Resistes el invierno. Principios inquebrantables y longevidad. Donde otros se rinden, tú apenas estás empezando.', 'You survive winter. Unbreakable principles and longevity. Where others quit, you are only getting started.'],
    ['长流水', 'Agua de Corriente Larga', 'Long Flowing Water', 'Agua', 'Río que no se detiene. Viajes, comercio y conexiones lejanas. Tu destino está lejos de donde naciste.', 'A river that never stops. Travel, trade and distant connections. Your destiny lies far from where you were born.'],
    ['沙中金', 'Oro en la Arena', 'Gold in the Sand', 'Metal', 'Valor disperso que hay que cribar. Tienes mucho, pero mezclado: tu tarea de vida es separar lo esencial del ruido.', 'Scattered value that must be sifted. You have a lot, but mixed: your life task is separating the essential from the noise.'],
    ['山下火', 'Fuego al Pie de la Montaña', 'Fire at the Foot of the Mountain', 'Fuego', 'Calor cercano y acogedor. No buscas los reflectores; construyes calidez alrededor tuyo. La gente se queda cerca de ti.', 'Close, welcoming warmth. You do not chase the spotlight; you build warmth around you. People stay near you.'],
    ['平地木', 'Madera de la Llanura', 'Plain Wood', 'Madera', 'Creces sin obstáculos ni competencia. Camino despejado — el riesgo es la falta de presión: sin reto, no echas raíz profunda.', 'You grow with no obstacles and no competition. A clear path — the risk is lack of pressure: without challenge you root shallow.'],
    ['壁上土', 'Tierra del Muro', 'Wall Earth', 'Tierra', 'Separas y organizas espacios. Excelente para poner orden y estructura. Ojo con levantar muros donde hacían falta puertas.', 'You separate and organize space. Excellent at bringing order and structure. Beware of raising walls where doors were needed.'],
    ['金箔金', 'Oro de Pan de Oro', 'Gold Foil Metal', 'Metal', 'Brillo fino y decorativo. Belleza, imagen y presencia. Delgado pero cubre mucho: cuida no volverte solo superficie.', 'A fine decorative shine. Beauty, image and presence. Thin but it covers a lot: be careful not to become only surface.'],
    ['覆灯火', 'Fuego de la Lámpara Cubierta', 'Covered Lamp Fire', 'Fuego', 'Luz íntima y constante. Iluminas en lo privado: consejero, terapeuta, confidente. Tu impacto no se ve en público, se siente.', 'An intimate, steady light. You illuminate in private: advisor, therapist, confidant. Your impact is not seen in public, it is felt.'],
    ['天河水', 'Agua del Río Celeste', 'Heavenly River Water', 'Agua', 'La Vía Láctea. Visión elevada, espiritualidad y ambición sin techo. Vives un poco arriba de la realidad de los demás.', 'The Milky Way. Elevated vision, spirituality and ceilingless ambition. You live slightly above everyone else\'s reality.'],
    ['大驿土', 'Tierra del Gran Camino', 'Great Post Road Earth', 'Tierra', 'Cruce de caminos. Movimiento, mudanzas, gente que va y viene. Tu vida es una estación: aprovecha lo que pasa por ella.', 'A crossroads. Movement, relocation, people coming and going. Your life is a station: use what passes through it.'],
    ['钗钏金', 'Oro del Broche', 'Hairpin Metal', 'Metal', 'Joya delicada y valiosa. Refinamiento, buen gusto y atractivo. Necesitas ser apreciado — el desprecio te hiere más que a otros.', 'A delicate, valuable jewel. Refinement, taste and allure. You need to be appreciated — being dismissed wounds you more than most.'],
    ['桑柘木', 'Madera de Morera', 'Mulberry Wood', 'Madera', 'Árbol que alimenta al gusano de seda. Das de ti para que otros produzcan. Generosidad productiva — no la dejes volverse sacrificio.', 'The tree that feeds the silkworm. You give of yourself so others can produce. Productive generosity — do not let it turn into sacrifice.'],
    ['大溪水', 'Agua del Gran Arroyo', 'Great Stream Water', 'Agua', 'Corriente clara y veloz. Inteligencia rápida y adaptable. Te aburres del estancamiento antes que nadie.', 'A clear, fast current. Quick, adaptable intelligence. You get bored of stagnation before anyone else does.'],
    ['沙中土', 'Tierra en la Arena', 'Sand Earth', 'Tierra', 'Base que se mueve. Aprendes a construir sobre lo incierto. Otros necesitan garantías; tú aprendiste a caminar sin ellas.', 'A shifting foundation. You learn to build on the uncertain. Others need guarantees; you learned to walk without them.'],
    ['天上火', 'Fuego Celestial', 'Heavenly Fire', 'Fuego', 'El Sol. Imposible de ignorar. Autoridad natural, generosidad y ego grande. Iluminas a todos — recuerda que también quemas.', 'The Sun. Impossible to ignore. Natural authority, generosity and a large ego. You light everyone up — remember you also burn.'],
    ['石榴木', 'Madera del Granado', 'Pomegranate Wood', 'Madera', 'Fruto de mil semillas. Fertilidad de ideas, proyectos y descendencia. Empiezas mucho: aprende a terminar.', 'The thousand-seed fruit. Fertility of ideas, projects and offspring. You start a lot: learn to finish.'],
    ['大海水', 'Agua del Gran Mar', 'Great Ocean Water', 'Agua', 'Inmensidad insondable. Capacidad emocional enorme, sabiduría y misterio. Nadie te termina de conocer, ni siquiera tú.', 'Unfathomable immensity. Enormous emotional capacity, wisdom and mystery. Nobody fully knows you — not even you.']
  ];

  function nayinFor(si, bi) {
    // posición en el ciclo de 60 a partir de tallo y rama
    var pos = -1;
    for (var i = 0; i < 60; i++) { if (i % 10 === si && i % 12 === bi) { pos = i; break; } }
    if (pos < 0) return null;
    var e = NAYIN[Math.floor(pos / 2)];
    return { cn: e[0], es: e[1], en: e[2], el: e[3], descEs: e[4], descEn: e[5], pos: pos + 1 };
  }

  function renderNaYin() {
    var c = chart(); var box = $('naYinContent'); if (!box) return;
    if (!c) { box.innerHTML = ''; return; }
    var en = EN();
    // Se reutilizan las tarjetas de pilares que ya trae la app (pilar-año, etc.)
    var rows = [
      { label: en ? 'Year' : 'Año', sub: en ? 'ancestry, childhood, the world you were handed' : 'ancestros, infancia, el mundo que te tocó', p: c.yp, ik: 'pilar-año' },
      { label: en ? 'Month' : 'Mes', sub: en ? 'parents, career, your 16-32 years' : 'padres, carrera, tus años 16-32', p: c.mp, ik: 'pilar-mes' },
      { label: en ? 'Day' : 'Día', sub: en ? 'YOU and your partner — the most important one' : 'TÚ y tu pareja — el más importante', p: c.dp, main: true, ik: 'pilar-dia' },
      { label: en ? 'Hour' : 'Hora', sub: en ? 'children, legacy, your later years' : 'hijos, legado, tus últimos años', p: c.hp, skip: !c.hourKnown, ik: 'pilar-hora' }
    ];

    var html = '<div class="card"><div class="ys-kicker">' + (en ? 'The Sixty Sounds' : 'Los Sesenta Sonidos') + ' · 纳音 ' + IB('nayin') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'Na Yin gives each of the 60 stem-branch pairs a poetic image — a "sound". It is the oldest and most literary layer of BaZi: it does not tell you what you do, it tells you what you <em>are like</em>.'
        : 'El Na Yin le da a cada uno de los 60 pares tallo-rama una imagen poética — un "sonido". Es la capa más antigua y literaria del BaZi: no te dice qué haces, te dice a qué te <em>pareces</em>.') + '</div></div>';

    rows.forEach(function (row) {
      if (row.skip) return;
      var n = nayinFor(row.p.si, row.p.bi); if (!n) return;
      var ce = EC[n.el];
      html += '<div class="card ny-card ' + (row.main ? 'ny-main' : '') + '" style="border-color:' + ce.brd + ';">' +
        '<div class="ny-head"><span class="ny-pillar">' + row.label + ' ' + IB(row.ik) + '</span>' +
        '<span class="ny-gz">' + STEMS[row.p.si] + BRANCHES[row.p.bi] + '</span>' +
        '<span class="ny-pos">' + n.pos + '/60</span></div>' +
        '<div class="ny-cn" style="color:' + ce.txt + '">' + n.cn + '</div>' +
        '<div class="ny-name">' + (en ? n.en : n.es) + '</div>' +
        '<div class="ny-el" style="color:' + ce.txt + '">' + ECHR[n.el] + ' ' + elName(n.el) + ' ' + IB('nayin-elemento') + '</div>' +
        '<div class="ny-sub">' + row.sub + '</div>' +
        '<div class="ny-desc">' + (en ? n.descEn : n.descEs) + '</div>' +
        (row.main ? '<div class="ny-badge">' + (en ? 'YOUR SOUND' : 'TU SONIDO') + '</div>' : '') +
        '</div>';
    });

    box.innerHTML = html;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  4 · ZE RI (择日) — Selector de fechas
  // ═══════════════════════════════════════════════════════════════════

  // 12 Oficiales del Día (建除十二神) — índice = (ramaDía - ramaMes + 12) % 12
  var JIANCHU = [
    ['建', 'Jian · Establecer', 'Establish', 'Empezar, fundar, arrancar. Malo para viajar, mudarse o abrir una tumba.', 'Begin, found, launch. Bad for travel, moving or groundbreaking.', 60],
    ['除', 'Chu · Remover', 'Remove', 'Limpiar, curar, terminar, cortar lazos, sacar lo viejo. Excelente para tratamientos médicos.', 'Cleanse, heal, end things, cut ties, clear the old. Excellent for medical treatment.', 72],
    ['满', 'Man · Llenar', 'Full', 'Abundancia, bodas, banquetes, cobrar. Malo para medicina y para pleitos.', 'Abundance, weddings, banquets, collecting money. Bad for medicine and lawsuits.', 78],
    ['平', 'Ping · Equilibrar', 'Balance', 'Día neutro y estable. Bueno para acuerdos, pavimentar, nivelar y rutina.', 'A neutral, stable day. Good for agreements, paving, leveling and routine.', 58],
    ['定', 'Ding · Fijar', 'Stable', 'Firmar, contratar, comprometerse, sembrar. Malo para litigios y cirugías.', 'Sign, hire, commit, plant. Bad for litigation and surgery.', 80],
    ['执', 'Zhi · Sostener', 'Initiate', 'Capturar, atrapar, arrestar, guardar. Bueno para asegurar y proteger. Malo para mudanzas.', 'Capture, seize, secure, store. Good for locking things down. Bad for moving.', 62],
    ['破', 'Po · Romper', 'Destruction', 'Día de choque. Solo sirve para demoler, cancelar y romper con algo. Evítalo para todo lo demás.', 'A clash day. Only useful to demolish, cancel and break away. Avoid for everything else.', 18],
    ['危', 'Wei · Peligro', 'Danger', 'Precaución. Evita alturas, agua profunda y riesgos. Bueno para meditación y retiro.', 'Caution. Avoid heights, deep water and risk. Good for meditation and retreat.', 34],
    ['成', 'Cheng · Lograr', 'Success', 'El mejor día en general. Todo lo que empiezas se completa. Bodas, negocios, mudanzas, viajes.', 'The best all-purpose day. What you start completes. Weddings, business, moving, travel.', 92],
    ['收', 'Shou · Recoger', 'Receive', 'Cobrar, recibir, guardar, cerrar tratos, cosechar. Malo para funerales y para empezar de cero.', 'Collect, receive, store, close deals, harvest. Bad for funerals and for starting from zero.', 74],
    ['开', 'Kai · Abrir', 'Open', 'Inauguraciones, estrenos, entrevistas, estudios, apertura de negocio. Malo para funerales.', 'Openings, launches, interviews, study, opening a business. Bad for funerals.', 88],
    ['闭', 'Bi · Cerrar', 'Close', 'Cerrar, sellar, terminar, tapar. Bueno para acabar pendientes. Malo para todo lo que sea empezar.', 'Close, seal, finish, cover. Good for wrapping up. Bad for anything that means starting.', 40]
  ];

  var INTENTS = [
    { id: 'contract', es: 'Firmar contrato / cerrar trato', en: 'Sign a contract / close a deal', icon: '📝', w: { overall: .3, money: .55, health: 0, love: .15 }, jc: { 4: 18, 8: 15, 9: 12, 6: -40, 7: -15, 11: -12 } },
    { id: 'business', es: 'Abrir negocio / lanzar proyecto', en: 'Open a business / launch a project', icon: '🚀', w: { overall: .35, money: .5, health: .05, love: .1 }, jc: { 10: 20, 8: 16, 0: 12, 6: -40, 11: -25, 7: -15 } },
    { id: 'wedding', es: 'Boda / pedir matrimonio', en: 'Wedding / proposal', icon: '💍', w: { overall: .3, money: .1, health: .1, love: .5 }, jc: { 8: 18, 2: 15, 4: 12, 6: -45, 7: -20, 11: -15 } },
    { id: 'date', es: 'Cita romántica / reconciliación', en: 'Romantic date / making up', icon: '💗', w: { overall: .25, money: 0, health: .1, love: .65 }, jc: { 8: 12, 2: 10, 10: 8, 6: -30, 7: -15 } },
    { id: 'interview', es: 'Entrevista / negociar sueldo', en: 'Job interview / salary talk', icon: '🎯', w: { overall: .4, money: .4, health: .05, love: .15 }, jc: { 10: 20, 8: 15, 0: 10, 6: -40, 11: -20 } },
    { id: 'move', es: 'Mudanza / firmar renta', en: 'Moving house / signing a lease', icon: '📦', w: { overall: .45, money: .25, health: .2, love: .1 }, jc: { 8: 18, 10: 12, 0: -25, 5: -20, 6: -40 } },
    { id: 'travel', es: 'Viaje importante', en: 'Important trip', icon: '✈️', w: { overall: .5, money: .15, health: .25, love: .1 }, jc: { 8: 15, 10: 12, 1: 8, 0: -20, 6: -40, 7: -25 } },
    { id: 'surgery', es: 'Cirugía / tratamiento médico', en: 'Surgery / medical treatment', icon: '🏥', w: { overall: .3, money: 0, health: .7, love: 0 }, jc: { 1: 25, 6: -20, 2: -25, 4: -20, 7: -30 } },
    { id: 'invest', es: 'Invertir / pedir préstamo', en: 'Invest / take a loan', icon: '💰', w: { overall: .3, money: .65, health: 0, love: .05 }, jc: { 9: 20, 8: 15, 4: 12, 6: -40, 7: -20 } },
    { id: 'launch', es: 'Publicar / presentarte en público', en: 'Publish / go public', icon: '📣', w: { overall: .45, money: .25, health: .05, love: .25 }, jc: { 10: 22, 8: 15, 6: -35, 11: -25 } },
    { id: 'end', es: 'Terminar algo / cortar lazos', en: 'End something / cut ties', icon: '✂️', w: { overall: .5, money: .1, health: .25, love: .15 }, jc: { 1: 22, 11: 18, 6: 10, 0: -20, 2: -15 } },
    { id: 'rest', es: 'Descanso / retiro / meditación', en: 'Rest / retreat / meditation', icon: '🧘', w: { overall: .35, money: 0, health: .55, love: .1 }, jc: { 7: 18, 11: 12, 3: 10, 0: -10 } }
  ];

  // Tarjeta de cada uno de los 12 Oficiales, desde la tabla JIANCHU
  function registerOfficerCards() {
    if (typeof window.baziRegisterCard !== 'function') return;
    JIANCHU.forEach(function (j, i) {
      var q = j[5];
      var calidad = q >= 80 ? 'Uno de los mejores días del ciclo.' : q >= 60 ? 'Día útil, con su especialidad.' : q >= 40 ? 'Día limitado: sirve para poco.' : 'Día a evitar salvo para lo suyo.';
      var calEn = q >= 80 ? 'One of the best days in the cycle.' : q >= 60 ? 'A useful day, with its specialty.' : q >= 40 ? 'A limited day: good for little.' : 'A day to avoid except for its own purpose.';
      window.baziRegisterCard('oficial-' + i,
        j[0] + ' · ' + j[1].split(' · ')[1],
        '<strong>' + calidad + '</strong><br><br>' + j[3] +
        '<br><br>Los Doce Oficiales (建除十二神) rotan día con día y le dan a cada jornada un oficio. Es una capa anterior al BaZi moderno y la base de los calendarios chinos de pared. Este es el número ' + (i + 1) + ' de los doce.',
        j[0] + ' · ' + j[2],
        '<strong>' + calEn + '</strong><br><br>' + j[4] +
        '<br><br>The Twelve Day Officers (建除十二神) rotate day by day and give each one a job. It is a layer older than modern BaZi and the backbone of Chinese wall calendars. This is number ' + (i + 1) + ' of twelve.');
    });
  }

  var _zeriIntent = 'contract';
  var _zeriRange = 30;

  function branchClash(a, b) { return (a + 6) % 12 === b % 12; }

  function zeriScore(c, day, intent, monthBi) {
    var w = intent.w;
    var base = day.overall * w.overall + day.money * w.money + day.health * w.health + day.love * w.love;
    var totalW = w.overall + w.money + w.health + w.love;
    base = base / (totalW || 1);

    // Oficial del día (建除)
    var jcIdx = ((day.dp.bi - monthBi) % 12 + 12) % 12;
    var jc = JIANCHU[jcIdx];
    var jcBase = (jc[5] - 60) * .28;                    // aporte genérico del oficial
    var jcIntent = intent.jc[jcIdx] || 0;               // aporte específico de la intención

    // Choques con la carta personal
    var penalty = 0, warnings = [];
    var en = EN();
    if (branchClash(day.dp.bi, c.dp.bi)) { penalty -= 22; warnings.push(en ? 'Clashes your Day Branch (自刑冲) — personal friction' : 'Choca tu Rama del Día (冲) — fricción personal'); }
    if (branchClash(day.dp.bi, (c.sp || c.yp).bi)) { penalty -= 10; warnings.push(en ? 'Clashes your zodiac sign' : 'Choca tu signo del zodíaco'); }
    if (c.hourKnown && branchClash(day.dp.bi, c.hp.bi)) { penalty -= 6; warnings.push(en ? 'Clashes your Hour Branch' : 'Choca tu Rama de la Hora'); }
    if (c.kongWang && c.kongWang.indexOf(day.dp.bi) > -1) { penalty -= 8; warnings.push(en ? 'Void day for you (空亡) — effort may not stick' : 'Día vacío para ti (空亡) — el esfuerzo puede no cuajar'); }

    // Bono si el tallo del día es tu Dios Útil
    var ys = computeYongShen(c);
    var bonus = 0, boosts = [];
    if (ys) {
      if (STEM_EL[day.dp.si] === ys.primary) { bonus += 12; boosts.push(en ? 'Day stem carries your Useful God (' + elName(ys.primary) + ')' : 'El tallo del día trae tu Dios Útil (' + elName(ys.primary) + ')'); }
      else if (ys.favorable.indexOf(STEM_EL[day.dp.si]) > -1) { bonus += 6; boosts.push(en ? 'Day stem is a favorable element' : 'El tallo del día es un elemento favorable'); }
      if (STEM_EL[day.dp.si] === ys.worst) { penalty -= 8; warnings.push(en ? 'Day stem feeds your draining element' : 'El tallo del día alimenta tu elemento drenante'); }
    }
    // Combinaciones armónicas con tu rama del día.
    // El LIU_HE de index.html es un arreglo de PARES, no un mapa rama→rama:
    // indexarlo por rama devuelve un arreglo y compararlo con un número
    // siempre daba falso, así que este bono nunca se aplicó. Se calcula
    // directo con la pareja de Armonía de Seis.
    var partner = day.dp.bi <= 1 ? (1 - day.dp.bi) : (13 - day.dp.bi);
    if (partner === c.dp.bi) {
      bonus += 10;
      boosts.push(en ? 'Six Harmony with your Day Branch (六合)' : 'Armonía de Seis con tu Rama del Día (六合)');
    }

    // Puntaje crudo sin techo. Ojo: NO se puede recortar con clamp directo —
    // la base ya viene en 0-100 y los aportes del oficial + la carta la empujan
    // arriba de 100, así que un clamp aplanaba los mejores días en un empate a
    // 99 y destruía justamente el ranking. Se comprime con tanh, que es
    // monótona (conserva el orden) y deja el resultado dentro de 4-96 con
    // dispersión real entre días e intenciones.
    var raw = base + jcBase + jcIntent + penalty + bonus;
    var score = Math.round(50 + 46 * Math.tanh((raw - 62) / 26));
    score = Math.max(4, Math.min(96, score));
    return { score: score, raw: raw, jc: jc, jcIdx: jcIdx, warnings: warnings, boosts: boosts, day: day };
  }

  function runZeRi() {
    var c = chart(); var box = $('zeriResults'); if (!box) return;
    var en = EN();
    if (!c) { box.innerHTML = '<div class="ys-sub">' + (en ? 'Calculate a chart first.' : 'Calcula una carta primero.') + '</div>'; return; }
    var intent = INTENTS.filter(function (i) { return i.id === _zeriIntent; })[0] || INTENTS[0];

    var out = [];
    var start = new Date(); start.setHours(0, 0, 0, 0);
    for (var i = 0; i < _zeriRange; i++) {
      var dt = new Date(start.getTime() + i * 86400000);
      var y = dt.getFullYear(), m = dt.getMonth() + 1, d = dt.getDate();
      var day = buildEnergyDay(c, y, m, d);
      var mBi = (typeof monthPillar === 'function') ? monthPillar(m, d, yearPillar(y, m, d).si, y).bi : c.mp.bi;
      var r = zeriScore(c, day, intent, mBi);
      r.date = dt;
      out.push(r);
    }
    // Ordenar por el crudo, no por el comprimido: dos días distintos pueden
    // redondear al mismo entero y aun así tener un orden real entre ellos.
    out.sort(function (a, b) { return b.raw - a.raw; });
    var best = out.slice(0, 6);
    var worst = out.slice(-3).reverse();

    var MESES = en ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    var DIAS = en ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    function card(r, rank) {
      var col = energyScoreColor(r.score);
      var dt = r.date;
      return '<div class="zr-card" style="border-left-color:' + col + '">' +
        '<div class="zr-rank">' + (rank ? '#' + rank : '⚠') + '</div>' +
        '<div class="zr-body">' +
        '<div class="zr-date">' + DIAS[dt.getDay()] + ' ' + dt.getDate() + ' ' + MESES[dt.getMonth()] +
        '<span class="zr-gz">' + STEMS[r.day.dp.si] + BRANCHES[r.day.dp.bi] + ' · ' + animalName(r.day.animal) + '</span></div>' +
        '<div class="zr-officer" title="' + esc(en ? r.jc[4] : r.jc[3]) + '">' + r.jc[0] + ' ' + (en ? r.jc[2] : r.jc[1].split(' · ')[1]) + ' ' + IB('oficial-' + r.jcIdx) + '</div>' +
        '<div class="zr-officer-desc">' + (en ? r.jc[4] : r.jc[3]) + '</div>' +
        ((r.boosts.length || r.warnings.length) ? '<div class="zr-tags-head">' + (en ? 'Why this score' : 'Por qué este puntaje') + ' ' + IB('zeri-choques') + '</div>' : '') +
        (r.boosts.length ? '<div class="zr-tags good">' + r.boosts.map(function (b) { return '<span>✓ ' + b + '</span>'; }).join('') + '</div>' : '') +
        (r.warnings.length ? '<div class="zr-tags bad">' + r.warnings.map(function (b) { return '<span>✕ ' + b + '</span>'; }).join('') + '</div>' : '') +
        '</div>' +
        '<div class="zr-score" style="color:' + col + '">' + r.score + '</div>' +
        '</div>';
    }

    var html = '<div class="zr-section-title">' + (en ? 'Your best days for' : 'Tus mejores días para') + ' ' + intent.icon + ' <strong>' + (en ? intent.en : intent.es) + '</strong> ' + IB('jianchu') + '</div>';
    html += best.map(function (r, i) { return card(r, i + 1); }).join('');
    html += '<div class="zr-section-title bad">' + (en ? 'Days to avoid' : 'Días a evitar') + '</div>';
    html += worst.map(function (r) { return card(r, 0); }).join('');
    html += '<div class="zr-note">' + IB('zeri-puntaje') + ' ' + (en
      ? 'Scores blend your personal BaZi energy, the Twelve Day Officers (建除十二神), branch clashes against your own chart, and whether the day carries your Useful God. A high score is a tailwind, not a guarantee.'
      : 'El puntaje combina tu energía personal BaZi, los Doce Oficiales del Día (建除十二神), los choques de rama contra tu propia carta y si el día trae tu Dios Útil. Un puntaje alto es viento a favor, no una garantía.') + '</div>';

    box.innerHTML = html;
  }

  window.baziSetZeRiIntent = function (id) {
    _zeriIntent = id;
    document.querySelectorAll('.zr-intent').forEach(function (b) { b.classList.toggle('active', b.dataset.intent === id); });
    runZeRi();
  };
  window.baziSetZeRiRange = function (n) {
    _zeriRange = n;
    document.querySelectorAll('.zr-range').forEach(function (b) { b.classList.toggle('active', +b.dataset.range === n); });
    runZeRi();
  };

  function renderZeRi() {
    var box = $('zeriContent'); if (!box) return;
    var en = EN();
    var html = '<div class="card"><div class="ys-kicker">' + (en ? 'Date Selection' : 'Selector de Fechas') + ' · 择日 ' + IB('zeri') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'Pick what you are about to do. We rank every upcoming day against <em>your</em> chart — not a generic calendar.'
        : 'Elige qué vas a hacer. Rankeamos cada día que viene contra <em>tu</em> carta — no contra un calendario genérico.') + '</div>' +
      '<div class="zr-intents">' +
      INTENTS.map(function (i) {
        return '<button class="zr-intent' + (i.id === _zeriIntent ? ' active' : '') + '" data-intent="' + i.id + '" onclick="baziSetZeRiIntent(\'' + i.id + '\')">' +
          '<span class="zr-intent-icon">' + i.icon + '</span><span>' + (en ? i.en : i.es) + '</span></button>';
      }).join('') +
      '</div>' +
      '<div class="zr-ranges">' + [15, 30, 60, 90].map(function (n) {
        return '<button class="zr-range' + (n === _zeriRange ? ' active' : '') + '" data-range="' + n + '" onclick="baziSetZeRiRange(' + n + ')">' + n + ' ' + (en ? 'days' : 'días') + '</button>';
      }).join('') + '</div>' +
      '</div><div id="zeriResults"></div>';
    box.innerHTML = html;
    runZeRi();
  }

  // ═══════════════════════════════════════════════════════════════════
  //  5 · PULSO DE HOY — el número por el que se abre la app
  // ═══════════════════════════════════════════════════════════════════

  function todayScore() {
    var c = chart(); if (!c || typeof buildEnergyDay !== 'function') return null;
    var n = new Date();
    return buildEnergyDay(c, n.getFullYear(), n.getMonth() + 1, n.getDate());
  }

  function pulseHeadline(day, en) {
    var ys = computeYongShen(chart());
    var stemEl = day.stemEl;
    if (ys && stemEl === ys.primary) return en ? 'Your Useful God is active today — push.' : 'Tu Dios Útil está activo hoy — empuja.';
    if (ys && stemEl === ys.worst) return en ? 'A draining day. Protect your energy, do not overcommit.' : 'Día que drena. Cuida tu energía, no te sobrecomprometas.';
    if (day.overall >= 80) return en ? 'Rare tailwind. Ask for what you want today.' : 'Viento a favor poco común. Hoy pide lo que quieres.';
    if (day.overall >= 66) return en ? 'Solid day. Good for moving things forward.' : 'Día sólido. Bueno para hacer avanzar las cosas.';
    if (day.overall >= 52) return en ? 'Neutral day. Routine over risk.' : 'Día neutro. Rutina antes que riesgo.';
    return en ? 'Low day. Rest, tidy up, postpone big calls.' : 'Día bajo. Descansa, ordena, pospón decisiones grandes.';
  }

  function renderPulse() {
    var host = $('baziPulse'); if (!host) return;
    var day = todayScore();
    if (!day) { host.innerHTML = ''; return; }
    var en = EN();
    var col = energyScoreColor(day.overall);
    var cats = [
      { k: 'money', es: 'Dinero', en: 'Money', icon: '💰' },
      { k: 'health', es: 'Salud', en: 'Health', icon: '🌿' },
      { k: 'love', es: 'Amor', en: 'Love', icon: '💗' }
    ];
    host.innerHTML =
      '<div class="pulse-card" onclick="openDaily()" role="button" tabindex="0">' +
      '<div class="pulse-ring">' + energyGaugeRing(day.overall, col, 92, 8) +
      '<div class="pulse-num" style="color:' + col + '">' + day.overall + '</div></div>' +
      '<div class="pulse-body">' +
      '<div class="pulse-kicker">' + (en ? 'YOUR PULSE TODAY' : 'TU PULSO DE HOY') + ' ' + IB('pulso') + '</div>' +
      '<div class="pulse-word" style="color:' + col + '">' + energyScoreWord(day.overall) + '</div>' +
      '<div class="pulse-head">' + pulseHeadline(day, en) + '</div>' +
      '<div class="pulse-cats">' + cats.map(function (c2) {
        var v = day[c2.k], cc = energyScoreColor(v);
        return '<span class="pulse-cat"><span>' + c2.icon + '</span><span class="pulse-cat-bar"><i style="width:' + v + '%;background:' + cc + '"></i></span><span class="pulse-cat-v" style="color:' + cc + '">' + v + '</span></span>';
      }).join('') + '</div>' +
      '</div><div class="pulse-arrow">›</div></div>';
  }

  function injectPulse() {
    if ($('baziPulse')) return;
    var hero = $('resultHero'); if (!hero || !hero.parentNode) return;
    var host = document.createElement('div');
    host.id = 'baziPulse';
    hero.parentNode.insertBefore(host, hero.nextSibling);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  6 · RECORDATORIO DIARIO
  // ═══════════════════════════════════════════════════════════════════
  //  Honestidad técnica: una PWA no puede despertarse sola a una hora fija
  //  sin un servidor de push. Aquí se usan, en orden, los tres caminos que
  //  sí funcionan de verdad:
  //    1. Capacitor LocalNotifications  → APK nativo, alarma real programada.
  //    2. Periodic Background Sync      → Android/Chrome instalado como PWA.
  //    3. Aviso al abrir la app         → respaldo universal.
  //  Nunca se promete al usuario más de lo que su plataforma puede cumplir.

  var LS_NOTIF = 'bazi.notif', LS_NOTIF_HOUR = 'bazi.notif.hour', LS_NOTIF_LAST = 'bazi.notif.last';

  function notifOn() { try { return localStorage.getItem(LS_NOTIF) === '1'; } catch (e) { return false; } }
  function notifHour() { try { return parseInt(localStorage.getItem(LS_NOTIF_HOUR), 10) || 8; } catch (e) { return 8; } }

  function capacitorNotifications() {
    var C = window.Capacitor;
    if (!C || !C.Plugins || !C.Plugins.LocalNotifications) return null;
    if (typeof C.isNativePlatform === 'function' && !C.isNativePlatform()) return null;
    return C.Plugins.LocalNotifications;
  }

  // La carta más fuerte del mazo de hoy, si el módulo de Cartas está cargado.
  // Un consejo concreto ("Agenda lo difícil de 09:00 a 11:00") se abre mucho
  // más que un número, así que tiene prioridad sobre el pulso.
  function topCard() {
    if (typeof window.baziTopCard !== 'function') return null;
    try { return window.baziTopCard(); } catch (e) { return null; }
  }

  function notifBody() {
    var t = topCard();
    if (t && t.title) return t.title;
    var day = todayScore(); var en = EN();
    if (!day) return en ? 'Open to see today\'s energy.' : 'Abre para ver la energía de hoy.';
    return (en ? 'Your pulse today: ' : 'Tu pulso de hoy: ') + day.overall + '/100 · ' + pulseHeadline(day, en);
  }

  function notifTitle() {
    var day = todayScore(); var en = EN();
    if (!day) return 'DragonShen';
    // Con carta del mazo, el título lleva el pulso y el cuerpo el consejo.
    if (topCard()) return (en ? 'Your pulse today: ' : 'Tu pulso de hoy: ') + day.overall + '/100';
    return (en ? 'Today is ' : 'Hoy es ') + STEMS[day.dp.si] + BRANCHES[day.dp.bi] + ' · ' + animalName(day.animal);
  }

  // Una alarma que se repite lleva siempre el mismo texto. Se programan los
  // próximos 14 días, cada uno con su lectura, y se renuevan al abrir la app.
  var NOTIF_IDS = [];
  for (var nid = 0; nid < 14; nid++) NOTIF_IDS.push({ id: 8801 + nid });

  async function scheduleNative(hour, ask) {
    var LN = capacitorNotifications(); if (!LN) return false;
    try {
      var perm = ask ? await LN.requestPermissions() : await LN.checkPermissions();
      if (!perm || perm.display !== 'granted') return false;
      try { await LN.cancel({ notifications: NOTIF_IDS }); } catch (e) { }
      if (window.baziTrReady) await window.baziTrReady();
      var c = chart(), en = EN(), list = [];
      for (var i = 0; list.length < 14; i++) {
        var at = new Date(); at.setDate(at.getDate() + i); at.setHours(hour, 0, 0, 0);
        if (at.getTime() <= Date.now()) continue;
        var title = 'DragonShen', body = en ? 'Open to see today\'s energy.' : 'Abre para ver la energía de hoy.';
        if (c) {
          var day = buildEnergyDay(c, at.getFullYear(), at.getMonth() + 1, at.getDate());
          title = (en ? 'Your pulse today: ' : 'Tu pulso de hoy: ') + day.overall + '/100';
          body = typeof window.baziDayTip === 'function' ? window.baziDayTip(c, day, at) : pulseHeadline(day, en);
        }
        list.push({ id: 8801 + list.length, title: (window.baziTr ? window.baziTr(title) : title), body: (window.baziTr ? window.baziTr(body) : body), schedule: { at: at, allowWhileIdle: true }, isExactNotification: false, smallIcon: 'ic_stat_dragonshen', iconColor: '#701005' });
      }
      await LN.schedule({ notifications: list });
      return true;
    } catch (e) { return false; }
  }
  // ── Widget de la pantalla de inicio ────────────────────────────────
  // Se le dejan 30 días calculados; el widget solo elige el de hoy.
  async function pintarWidget() {
    var C = window.Capacitor, W = C && C.Plugins && C.Plugins.Widget;
    if (!W || !(C.isNativePlatform && C.isNativePlatform())) return;
    try {
      if (window.baziTrReady) await window.baziTrReady();
      var tr = function (s) { return window.baziTr ? window.baziTr(s) : s; };
      var c = chart(), en = EN(), dias = {};
      var dos = function (n) { return (n < 10 ? '0' : '') + n; };
      for (var i = 0; i < 30; i++) {
        var at = new Date(); at.setHours(12, 0, 0, 0); at.setDate(at.getDate() + i);
        var y = at.getFullYear(), m = at.getMonth() + 1, d = at.getDate();
        var di = dayIndex(y, m, d), si = di % 10, bi = di % 12;
        var dia = { signo: tr(STEMS[si] + BRANCHES[bi] + ' · ' + animalName(BRANCH_ANIMAL[bi])), puntos: '', texto: '' };
        if (c) {
          var e = buildEnergyDay(c, y, m, d);
          dia.puntos = String(e.overall); dia.nivel = tr(energyScoreWord(e.overall)); dia.dinero = e.money; dia.salud = e.health; dia.amor = e.love;
          dia.texto = tr(typeof window.baziDayTip === 'function' ? window.baziDayTip(c, e, at) : pulseHeadline(e, en));
        }
        dias[y + '-' + dos(m) + '-' + dos(d)] = dia;
      }
      await W.guardar({ dias: dias });
    } catch (e) { }
  }
  window.baziPintarWidget = pintarWidget;

  window.baziRefreshReminders = function () {
    if (notifOn()) scheduleNative(notifHour(), false);
  };

  async function enableNotifications(hour) {
    var en = EN();
    // 1 · Nativo
    if (capacitorNotifications()) {
      return (await scheduleNative(hour, true))
        ? { ok: true, mode: 'native' }
        : { ok: false, msg: en ? 'Notification permission denied.' : 'Permiso de notificaciones denegado.' };
    }
    // 2 / 3 · Web
    if (!('Notification' in window)) return { ok: false, msg: en ? 'This browser has no notifications.' : 'Este navegador no tiene notificaciones.' };
    var p = Notification.permission;
    if (p !== 'granted') { try { p = await Notification.requestPermission(); } catch (e) { } }
    if (p !== 'granted') return { ok: false, msg: en ? 'Notification permission denied.' : 'Permiso de notificaciones denegado.' };
    var mode = 'open';
    try {
      var reg = await navigator.serviceWorker.ready;
      if (reg && reg.periodicSync && navigator.permissions) {
        var st = await navigator.permissions.query({ name: 'periodic-background-sync' });
        if (st.state === 'granted') {
          await reg.periodicSync.register('bazi-daily', { minInterval: 12 * 60 * 60 * 1000 });
          mode = 'periodic';
        }
      }
    } catch (e) { }
    return { ok: true, mode: mode };
  }

  async function disableNotifications() {
    var LN = capacitorNotifications();
    if (LN) { try { await LN.cancel({ notifications: NOTIF_IDS }); } catch (e) { } }
    try {
      var reg = await navigator.serviceWorker.ready;
      if (reg && reg.periodicSync) await reg.periodicSync.unregister('bazi-daily');
    } catch (e) { }
  }

  // Deja el texto de hoy donde el service worker pueda leerlo sin recalcular
  // la carta (el SW no tiene acceso al motor BaZi).
  async function stashDailyText() {
    if (!('caches' in window) || !chart()) return;
    if (window.baziTrReady) await window.baziTrReady();
    try {
      var payload = JSON.stringify({ title: (window.baziTr ? window.baziTr(notifTitle()) : notifTitle()), body: (window.baziTr ? window.baziTr(notifBody()) : notifBody()), day: new Date().toDateString() });
      caches.open('bazi-data').then(function (c) {
        c.put('bazi-daily-text', new Response(payload, { headers: { 'Content-Type': 'application/json' } }));
      }).catch(function () { });
    } catch (e) { }
  }

  // Respaldo universal: si hoy ya pasó la hora y no se ha avisado, avisa al abrir.
  async function catchUpNotification() {
    if (window.baziTrReady) await window.baziTrReady();
    if (!notifOn() || !('Notification' in window) || Notification.permission !== 'granted') return;
    if (capacitorNotifications()) return;               // el nativo ya lo maneja
    var today = new Date().toDateString();
    var last; try { last = localStorage.getItem(LS_NOTIF_LAST); } catch (e) { }
    if (last === today) return;
    if (new Date().getHours() < notifHour()) return;
    if (!chart()) return;
    try {
      new Notification((window.baziTr ? window.baziTr(notifTitle()) : notifTitle()), { body: (window.baziTr ? window.baziTr(notifBody()) : notifBody()), icon: '/iconos/icon-192.png', badge: '/iconos/icon-192.png', tag: 'bazi-daily' });
      localStorage.setItem(LS_NOTIF_LAST, today);
    } catch (e) { }
  }

  window.baziToggleNotif = async function (on) {
    var en = EN();
    var statusEl = $('baziNotifStatus');
    if (on) {
      var r = await enableNotifications(notifHour());
      if (!r.ok) {
        try { localStorage.setItem(LS_NOTIF, '0'); } catch (e) { }
        var cb = $('baziNotifToggle'); if (cb) cb.checked = false;
        if (statusEl) statusEl.textContent = r.msg;
        return;
      }
      try { localStorage.setItem(LS_NOTIF, '1'); } catch (e) { }
      if (statusEl) statusEl.textContent = notifModeText(r.mode, en);
    } else {
      try { localStorage.setItem(LS_NOTIF, '0'); } catch (e) { }
      await disableNotifications();
      if (statusEl) statusEl.textContent = '';
    }
  };

  function notifModeText(mode, en) {
    if (mode === 'native') return en ? '✓ Scheduled for the next 14 days. Open the app now and then to renew it.' : '✓ Programado para los próximos 14 días. Abre la app de vez en cuando para renovarlo.';
    if (mode === 'periodic') return en ? '✓ Active in the background (app installed).' : '✓ Activo en segundo plano (app instalada).';
    return en
      ? '✓ Active. Your browser cannot wake the app on its own, so the reminder appears the first time you open it after your chosen hour. Install the app to the home screen for real background alerts.'
      : '✓ Activo. Tu navegador no puede despertar la app solo, así que el aviso aparece la primera vez que la abras después de tu hora. Instala la app en la pantalla de inicio para alertas reales en segundo plano.';
  }

  window.baziSetNotifHour = function (h) {
    try { localStorage.setItem(LS_NOTIF_HOUR, String(h)); } catch (e) { }
    if (notifOn()) window.baziToggleNotif(true);
  };

  function injectNotifSettings() {
    if ($('baziNotifCard')) return;
    // Sin el plugin de alarmas, la app instalada no puede avisar: no se ofrece.
    var C = window.Capacitor;
    if (C && C.isNativePlatform && C.isNativePlatform() && !capacitorNotifications()) return;
    var settings = $('scr-settings'); if (!settings) return;
    var en = EN();
    var card = document.createElement('div');
    card.className = 'card';
    card.id = 'baziNotifCard';
    var hours = [];
    for (var h = 5; h <= 22; h++) hours.push('<option value="' + h + '"' + (h === notifHour() ? ' selected' : '') + '>' + String(h).padStart(2, '0') + ':00</option>');
    card.innerHTML =
      '<div class="sec-title">' + (en ? 'Daily reminder' : 'Recordatorio diario') + ' · 每日提醒 ' + IB('recordatorio') + '</div>' +
      '<div class="ys-sub" style="text-align:left;">' + (en
        ? 'A short daily read of your energy, your Useful God and what the day is good for.'
        : 'Una lectura corta de tu energía del día, tu Dios Útil y para qué sirve la fecha.') + '</div>' +
      '<div class="bn-row">' +
      '<label class="bn-label">' + (en ? 'Send me a daily reading' : 'Mándame la lectura diaria') + '</label>' +
      '<input type="checkbox" id="baziNotifToggle"' + (notifOn() ? ' checked' : '') + ' onchange="baziToggleNotif(this.checked)">' +
      '</div>' +
      '<div class="bn-row">' +
      '<label class="bn-label">' + (en ? 'At what time' : 'A qué hora') + '</label>' +
      '<select id="baziNotifHour" onchange="baziSetNotifHour(+this.value)">' + hours.join('') + '</select>' +
      '</div>' +
      '<div class="bn-status" id="baziNotifStatus"></div>';
    var first = settings.querySelector('.card');
    if (first) settings.insertBefore(card, first.nextSibling); else settings.appendChild(card);
    if (notifOn()) { var s = $('baziNotifStatus'); if (s) s.textContent = notifModeText(capacitorNotifications() ? 'native' : 'open', en); }
  }

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN EN LA APP
  // ═══════════════════════════════════════════════════════════════════

  var SCREENS = [
    { id: 'scr-yongshen', content: '<div id="yongShenContent"></div>' },
    { id: 'scr-fengshui', content: '<div id="fengShuiContent"></div>' },
    { id: 'scr-nayin', content: '<div id="naYinContent"></div>' },
    { id: 'scr-zeri', content: '<div id="zeriContent"></div>' }
  ];

  var CELLS = [
    {
      screen: 'scr-yongshen', fn: 'baziOpenYongShen', bg: 'rgba(91,204,138,.12)', icon: '☯', info: 'yongshen',
      es: 'Tu Dios Útil', en: 'Your Useful God',
      subEs: 'El elemento que te alimenta y el que te drena', subEn: 'The element that feeds you and the one that drains you',
      subId: 'yongShenSub'
    },
    {
      screen: 'scr-fengshui', fn: 'baziOpenFengShui', bg: 'rgba(90,170,240,.12)', icon: '🧭', info: 'kua',
      es: 'Tu Feng Shui personal', en: 'Your personal Feng Shui',
      subEs: 'Número Kua · tus 4 direcciones buenas y 4 malas', subEn: 'Kua number · your 4 good and 4 bad directions',
      subId: 'fengShuiSub'
    },
    {
      screen: 'scr-zeri', fn: 'baziOpenZeRi', bg: 'rgba(190,140,255,.12)', icon: '📅', info: 'zeri',
      es: 'Selector de Fechas', en: 'Date Selection',
      subEs: '¿Cuándo firmo, me caso, abro el negocio?', subEn: 'When do I sign, marry, open the business?',
      subId: 'zeriSub'
    },
    {
      screen: 'scr-nayin', fn: 'baziOpenNaYin', bg: 'rgba(200,90,154,.12)', icon: '🎐', info: 'nayin',
      es: 'Los Sesenta Sonidos', en: 'The Sixty Sounds',
      subEs: 'Na Yin · la imagen poética de tus cuatro pilares', subEn: 'Na Yin · the poetic image of your four pillars',
      subId: 'naYinSub'
    }
  ];

  window.baziOpenYongShen = function () { renderYongShen(); navPush('scr-yongshen', EN() ? 'Useful God' : 'Tu Dios Útil'); };
  window.baziOpenFengShui = function () { renderFengShui(); navPush('scr-fengshui', EN() ? 'Feng Shui' : 'Feng Shui'); };
  window.baziOpenNaYin = function () { renderNaYin(); navPush('scr-nayin', EN() ? 'Sixty Sounds' : 'Sesenta Sonidos'); };
  window.baziOpenZeRi = function () { renderZeRi(); navPush('scr-zeri', EN() ? 'Date Selection' : 'Selector de Fechas'); };

  function injectScreens() {
    var results = $('scr-results'); if (!results || !results.parentNode) return false;
    SCREENS.forEach(function (s) {
      if ($(s.id)) return;
      var div = document.createElement('div');
      div.className = 'screen detail';
      div.id = s.id;
      div.innerHTML = s.content;
      results.parentNode.appendChild(div);
    });
    return true;
  }

  function injectCells() {
    var results = $('scr-results'); if (!results) return;
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1]; if (!list) return;
    if (list.querySelector('[data-bazi-mod]')) return;
    var en = EN();
    CELLS.forEach(function (cell) {
      var div = document.createElement('div');
      div.className = 'nav-cell';
      div.setAttribute('data-bazi-mod', cell.screen);
      div.setAttribute('onclick', cell.fn + '()');
      div.innerHTML =
        '<div class="nav-cell-icon mod-icon" style="background:' + cell.bg + ';">' + cell.icon + '</div>' +
        '<div class="nav-cell-text">' +
        '<div class="nav-cell-title">' + (en ? cell.en : cell.es) + ' ' + IB(cell.info) + '</div>' +
        '<div class="nav-cell-sub" id="' + cell.subId + '">' + (en ? cell.subEn : cell.subEs) + '</div>' +
        '</div><div class="nav-cell-arrow">›</div>';
      list.appendChild(div);
    });
  }

  function refreshSubs() {
    var c = chart(); if (!c) return; var en = EN();
    var ys = computeYongShen(c);
    var s1 = $('yongShenSub');
    if (s1 && ys) s1.textContent = (en ? 'Feeds you: ' : 'Te alimenta: ') + elName(ys.primary) + ' · ' + (en ? 'Drains you: ' : 'Te drena: ') + elName(ys.worst);
    var info = currentKua();
    var s2 = $('fengShuiSub');
    if (s2 && info) s2.textContent = (en ? 'Kua ' : 'Kua ') + info.k + ' · ' + (en ? 'Best direction: ' : 'Mejor dirección: ') + info.data.sq;
    var s4 = $('naYinSub');
    var n = nayinFor(c.dp.si, c.dp.bi);
    if (s4 && n) s4.textContent = n.cn + ' · ' + (en ? n.en : n.es);
  }

  // Estilos
  var CSS = [
    // Aire inferior. La regla base .screen solo da 20px y NO suma
    // safe-area-inset-bottom; las pantallas originales lo compensan una por una.
    // Las nuevas chocaban con la barra de gestos del teléfono. Se usa 72px,
    // que es el valor que ya usan #scr-results, #scr-elements y #scr-ten-gods.
    '#scr-yongshen,#scr-fengshui,#scr-nayin,#scr-zeri,#scr-flying,#scr-iching,' +
    '#scr-hourclock,#scr-composite,#scr-team,#scr-ziwei' +
    '{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    // Y un respiro extra tras la última tarjeta de cada pantalla
    '#scr-yongshen>div>*:last-child,#scr-fengshui>div>*:last-child,#scr-nayin>div>*:last-child,' +
    '#scr-zeri>div>*:last-child,#scr-flying>div>*:last-child,#scr-iching>div>*:last-child,' +
    '#scr-hourclock>div>*:last-child,#scr-composite>div>*:last-child,' +
    '#scr-team>div>*:last-child,#scr-ziwei>div>*:last-child{margin-bottom:14px;}',
    '.mod-icon{display:flex;align-items:center;justify-content:center;font-size:20px;}',
    /* Yong Shen */
    '.ys-kicker{font-size:13.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold);text-align:center;margin-bottom:8px;}',
    '.ys-sub{font-size:14.5px;line-height:1.62;color:var(--dim);text-align:center;margin-bottom:12px;}',
    '.ys-dm{font-size:15px;text-align:center;color:var(--cream);margin-bottom:14px;}',
    '.ys-strength{display:inline-block;padding:2px 9px;border-radius:20px;font-size:14px;margin-left:4px;}',
    '.ys-strength.is-strong{background:rgba(91,204,138,.16);color:#5bcc8a;border:1px solid rgba(91,204,138,.35);}',
    '.ys-strength.is-weak{background:rgba(90,170,240,.16);color:#5aaaf0;border:1px solid rgba(90,170,240,.35);}',
    '.ys-hero{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0;}',
    '.ys-hero-box{border:1.5px solid var(--border);border-radius:14px;padding:14px 8px;text-align:center;background:var(--soft-bg);}',
    '.ys-hero-img{width:52px;height:52px;object-fit:contain;margin-bottom:6px;}',
    '.ys-hero-img.ys-dim{opacity:.4;filter:grayscale(.6);}',
    '.ys-hero-label{font-size:12.5px;letter-spacing:.16em;color:var(--dim);margin-bottom:3px;}',
    '.ys-hero-el{font-size:16px;font-weight:700;}',
    '.ys-hero-pct{font-size:13.5px;color:var(--dim);margin-top:3px;}',
    '.ys-explain{font-size:15px;line-height:1.68;color:var(--cream);opacity:.92;text-align:left;margin-top:6px;}',
    '.ys-climate{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--soft-bg);border:1px solid var(--border);font-size:14.5px;line-height:1.6;color:var(--dim);}',
    '.ys-row{display:flex;gap:11px;padding:11px 0;border-bottom:1px solid var(--border);}',
    '.ys-row:last-child{border-bottom:none;}',
    '.ys-row-icon{font-size:19px;flex:0 0 26px;text-align:center;line-height:1.3;}',
    '.ys-row-body{flex:1;min-width:0;}',
    '.ys-row-label{font-size:13.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin-bottom:4px;}',
    '.ys-row-val{font-size:15px;line-height:1.6;color:var(--cream);opacity:.94;}',
    '.ys-hint{font-size:14px;color:var(--dim);margin-top:4px;font-style:italic;}',
    '.ys-swatches{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}',
    '.ys-swatch{width:17px;height:17px;border-radius:5px;border:1px solid var(--border);flex:0 0 auto;}',
    '.ys-swatch-name{font-size:14.5px;margin-right:8px;color:var(--cream);}',
    '.ys-avoid .sec-title{color:#f0907a;}',
    '.ys-roles{margin-top:4px;}',
    '.ys-role-item{border-bottom:1px solid var(--border);cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '.ys-role-item:last-child{border-bottom:none;}',
    '.ys-role-item.bad{opacity:.5;}',
    '.ys-role-item.open{opacity:1;}',
    '.ys-role-row{display:flex;align-items:center;gap:8px;padding:9px 0 2px;}',
    '.ys-role-el{font-size:15px;font-weight:700;flex:0 0 96px;}',
    '.ys-role-name{font-size:14.5px;color:var(--cream);flex:1;min-width:0;}',
    '.ys-role-tag{font-size:11.5px;color:var(--gold);border:1px solid var(--border);border-radius:20px;padding:1px 7px;margin-left:6px;white-space:nowrap;}',
    '.ys-role-pct{font-size:14.5px;color:var(--dim);flex:0 0 38px;text-align:right;}',
    '.ys-role-flag{flex:0 0 16px;text-align:center;color:#5bcc8a;font-size:15px;}',
    '.ys-role-item.bad .ys-role-flag{color:var(--dim);}',
    '.ys-role-caret{flex:0 0 14px;text-align:center;color:var(--dim);font-size:13px;line-height:1;transition:transform .18s ease;}',
    '.ys-role-item.open .ys-role-caret{transform:rotate(180deg);}',
    '.ys-role-desc{font-size:14px;color:var(--dim);padding-bottom:9px;margin-left:96px;}',
    '.ys-role-more{display:none;margin-left:96px;padding:10px 12px 11px;margin-bottom:10px;border-radius:10px;background:var(--soft-bg);border:1px solid var(--border);}',
    '.ys-role-item.open .ys-role-more{display:block;}',
    '.ys-role-more p{font-size:13.5px;line-height:1.55;color:var(--cream);opacity:.94;margin:0 0 7px;}',
    '.ys-role-more p:last-child{margin-bottom:0;}',
    '.ys-role-more strong{color:var(--gold);}',
    '.ys-lvl{opacity:.62;}',
    '.ys-lvl.on{opacity:1;background:rgba(189,140,255,.10);border-radius:8px;padding:6px 8px;margin-left:-8px;margin-right:-8px;}',
    '.ys-tag-you{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--bg);background:var(--gold);border-radius:20px;padding:1px 7px;margin-left:5px;vertical-align:1px;}',
    '.ys-role-partner{border-top:1px solid var(--border);padding-top:7px;}',
    '@media (max-width:400px){.ys-role-el{flex:0 0 84px;}.ys-role-desc,.ys-role-more{margin-left:0;}}',
    /* Feng Shui */
    '.fs-hero{text-align:center;}',
    '.fs-kua{font-size:64px;font-weight:900;color:var(--gold);line-height:1;font-family:"Noto Serif SC",serif;}',
    '.fs-trigram{font-size:20px;color:var(--cream);margin-top:2px;}',
    '.fs-group{font-size:14.5px;letter-spacing:.1em;color:var(--dim);margin-top:5px;}',
    '.fs-compass-wrap{display:flex;justify-content:center;margin:6px 0 10px;}',
    '.fs-compass{width:100%;max-width:330px;height:auto;overflow:visible;}',
    '.fs-c-tri{font-size:15px;opacity:.75;}',
    '.fs-c-dir{font-size:15px;font-weight:700;}',
    '.fs-c-cn{font-size:13px;opacity:.9;}',
    '.fs-c-flag{font-size:12.5px;opacity:.85;}',
    '.fs-c-center{font-size:15px;font-weight:700;fill:var(--gold);letter-spacing:.14em;}',
    '.fs-c-center2{font-size:15.5px;fill:var(--cream);}',
    '.fs-c-center3{font-size:14px;fill:var(--gold);letter-spacing:.08em;}',
    // Rosa: se rota por CSS con el origen en el centro del viewBox (160,160).
    // transform-box:view-box es lo que hace que 50% 50% signifique eso; sin ello
    // el origen cae en (0,0) y el giro manda la rosa fuera de la pantalla.
    // OJO: aquí NO va "transition:transform". Medido en Chrome/WebView, declarar
    // la transición sobre este <g> anula el transform por completo — la rosa se
    // queda quieta. La brújula refresca muchas veces por segundo, así que el
    // movimiento se ve continuo sin necesidad de interpolar.
    // La transición corta se come el temblor que queda del magnetómetro
    // sin que la rosa se sienta pesada al girar.
    '#fsCompassRotor{transform-box:view-box;transform-origin:50% 50%;transition:transform .12s linear;}',
    // Anillo punteado del medallón, girando lento siempre (ambiente)
    '.fs-medal-ring{transform-box:view-box;transform-origin:50% 50%;animation:fsSpin 26s linear infinite;}',
    '@keyframes fsSpin{to{transform:rotate(360deg)}}',
    // Sector activo bajo la aguja
    '.fs-sector{transition:opacity .25s;}',
    '.fs-sector .fs-sec-fill{transition:opacity .25s,filter .25s;}',
    '.fs-sector.active .fs-sec-fill{opacity:1;filter:url(#fsGlow) brightness(1.25);}',
    '.fs-sector.good.active .fs-sec-fill{animation:fsBreathe 1.9s ease-in-out infinite;}',
    '@keyframes fsBreathe{0%,100%{opacity:.85}50%{opacity:1}}',
    // Destellos: puramente decorativos, solo en dirección favorable
    // fill-box: cada destello escala sobre SU centro. Con view-box escalarían
    // todos respecto al centro de la brújula y saldrían disparados hacia fuera.
    '.fs-spark{animation:fsSparkle 1.9s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%;}',
    '@keyframes fsSparkle{0%,100%{opacity:0;transform:scale(.4)}45%{opacity:.95;transform:scale(1.25)}70%{opacity:.3;transform:scale(.8)}}',
    '#fsSparks{transition:opacity .35s;}',
    // Latido del aro exterior al entrar en una dirección buena
    '.fs-compass.pulse .fs-medal-ring{animation:fsSpin 26s linear infinite,fsPop .7s ease-out;}',
    '@keyframes fsPop{0%{stroke-opacity:.45}35%{stroke-opacity:1;stroke-width:2}100%{stroke-opacity:.45}}',
    // El rotor ya no lleva transition, así que aquí solo se apagan animaciones.
    '@media(prefers-reduced-motion:reduce){.fs-medal-ring,.fs-spark,.fs-sector.good.active .fs-sec-fill{animation:none!important;}}',
    '.fs-compass-actions{text-align:center;}',
    '.fs-btn{background:var(--soft-bg);border:1px solid var(--border);color:var(--cream);border-radius:22px;padding:9px 18px;font-size:14.5px;font-family:inherit;cursor:pointer;}',
    '.fs-btn:active{transform:scale(.97);}',
    '.fs-compass-read{margin-top:10px;font-size:14.5px;color:var(--dim);}',
    '.fs-live{border:1.5px solid;border-radius:12px;padding:10px;transition:box-shadow .3s;}',
    '.fs-live.good{box-shadow:0 0 18px rgba(91,204,138,.18);}',
    '.fs-live-deg{font-size:14px;letter-spacing:.12em;color:var(--dim);}',
    '.fs-live-name{font-size:15.5px;font-weight:700;margin:3px 0;}',
    '.fs-live-verdict{font-size:14.5px;color:var(--cream);}',
    '.fs-live-warn{margin-top:8px;font-size:13.5px;line-height:1.5;color:#e0a04a;}',
    '.fs-house{border-left:3px solid;padding:10px 0 10px 11px;margin-bottom:9px;background:var(--soft-bg);border-radius:0 10px 10px 0;}',
    '.fs-house-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.fs-house-dir{font-size:14.5px;font-weight:700;padding:2px 9px;border-radius:6px;border:1px solid;}',
    '.fs-house-name{font-size:15px;font-weight:700;flex:1;min-width:120px;}',
    '.fs-house-cn{font-size:15px;color:var(--dim);}',
    '.fs-house-desc{font-size:14.5px;line-height:1.6;color:var(--cream);opacity:.9;margin-top:5px;padding-right:6px;}',
    '.fs-house-deg{font-size:13.5px;color:var(--dim);margin-top:4px;}',
    /* Na Yin */
    '.ny-card{position:relative;text-align:center;border-width:1.5px;}',
    '.ny-card.ny-main{box-shadow:0 0 22px rgba(190,140,255,.14);}',
    '.ny-head{display:flex;align-items:center;justify-content:space-between;font-size:13.5px;color:var(--dim);letter-spacing:.1em;text-transform:uppercase;margin-bottom:8px;}',
    '.ny-gz{font-size:15.5px;color:var(--cream);letter-spacing:0;text-transform:none;}',
    '.ny-cn{font-size:30px;font-family:"Noto Serif SC",serif;line-height:1.25;}',
    '.ny-name{font-size:16px;color:var(--cream);margin-top:3px;}',
    '.ny-el{font-size:14.5px;margin-top:3px;}',
    '.ny-sub{font-size:14px;color:var(--dim);font-style:italic;margin-top:6px;}',
    '.ny-desc{font-size:14.5px;line-height:1.65;color:var(--cream);opacity:.9;margin-top:9px;text-align:left;}',
    '.ny-badge{position:absolute;top:-1px;right:-1px;background:var(--gold);color:#2C1348;font-size:12.5px;letter-spacing:.12em;padding:4px 9px;border-radius:0 12px 0 10px;font-weight:700;}',
    /* Ze Ri */
    '.zr-intents{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:12px 0;}',
    '.zr-intent{display:flex;align-items:center;gap:7px;text-align:left;background:var(--soft-bg);border:1px solid var(--border);color:var(--dim);border-radius:10px;padding:9px 9px;font-size:14px;font-family:inherit;cursor:pointer;line-height:1.35;}',
    '.zr-intent.active{border-color:var(--gold);color:var(--cream);background:rgba(190,140,255,.12);}',
    '.zr-intent-icon{font-size:16px;flex:0 0 auto;}',
    '.zr-ranges{display:flex;gap:7px;justify-content:center;}',
    '.zr-range{background:var(--soft-bg);border:1px solid var(--border);color:var(--dim);border-radius:18px;padding:6px 14px;font-size:14px;font-family:inherit;cursor:pointer;}',
    '.zr-range.active{border-color:var(--gold);color:var(--gold);}',
    '.zr-section-title{font-size:15px;color:var(--gold);margin:16px 4px 9px;letter-spacing:.03em;}',
    '.zr-section-title.bad{color:#f0907a;}',
    '.zr-card{display:flex;gap:10px;align-items:flex-start;background:var(--card);border:1px solid var(--border);border-left-width:3px;border-radius:0 12px 12px 0;padding:11px 12px;margin-bottom:8px;}',
    '.zr-rank{font-size:14.5px;color:var(--gold);flex:0 0 24px;font-weight:700;padding-top:2px;}',
    '.zr-body{flex:1;min-width:0;}',
    '.zr-date{font-size:15.5px;color:var(--cream);display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;}',
    '.zr-gz{font-size:14px;color:var(--dim);}',
    '.zr-officer{font-size:14.5px;color:var(--gold);margin-top:3px;}',
    '.zr-officer-desc{font-size:14px;color:var(--dim);line-height:1.5;margin-top:2px;}',
    '.zr-tags-head{font-size:12.5px;letter-spacing:.13em;text-transform:uppercase;color:var(--dim);margin-top:6px;}',
    '.zr-tags{display:flex;flex-direction:column;gap:2px;margin-top:3px;}',
    '.zr-tags span{font-size:13.5px;line-height:1.45;}',
    '.zr-tags.good span{color:#5bcc8a;}',
    '.zr-tags.bad span{color:#f0907a;}',
    '.zr-score{font-size:24px;font-weight:700;flex:0 0 42px;text-align:right;line-height:1;padding-top:2px;}',
    '.zr-note{font-size:14px;line-height:1.6;color:var(--dim);margin:14px 6px 4px;text-align:center;}',
    /* Pulso de hoy */
    '.pulse-card{display:flex;align-items:center;gap:13px;background:var(--card);border:1px solid var(--border);border-radius:16px;padding:14px 13px;margin:0 0 14px;cursor:pointer;box-shadow:0 3px 16px var(--shadow);}',
    '.pulse-card:active{transform:scale(.99);}',
    '.pulse-ring{position:relative;flex:0 0 92px;width:92px;height:92px;}',
    '.pulse-ring svg{width:92px;height:92px;display:block;}',
    '.pulse-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:29px;font-weight:700;}',
    '.pulse-body{flex:1;min-width:0;}',
    '.pulse-kicker{font-size:12.5px;letter-spacing:.18em;color:var(--dim);}',
    '.pulse-word{font-size:17px;font-weight:700;margin:1px 0 3px;}',
    '.pulse-head{font-size:14px;line-height:1.45;color:var(--cream);opacity:.9;}',
    '.pulse-cats{display:flex;gap:9px;margin-top:8px;}',
    '.pulse-cat{display:flex;align-items:center;gap:3px;font-size:13.5px;flex:1;min-width:0;}',
    '.pulse-cat-bar{flex:1;height:4px;border-radius:3px;background:var(--subtle-track);overflow:hidden;min-width:10px;}',
    '.pulse-cat-bar i{display:block;height:100%;border-radius:3px;}',
    '.pulse-cat-v{font-size:13px;flex:0 0 auto;}',
    '.pulse-arrow{color:var(--dim);font-size:22px;flex:0 0 auto;}',
    /* Recordatorio */
    '.bn-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--border);}',
    '.bn-row:last-of-type{border-bottom:none;}',
    '.bn-label{font-size:15px;color:var(--cream);}',
    '.bn-row select{background:var(--field-bg);border:1px solid var(--border);color:var(--cream);border-radius:8px;padding:6px 10px;font-family:inherit;font-size:15px;}',
    '.bn-row input[type=checkbox]{width:20px;height:20px;accent-color:var(--gold);}',
    '.bn-status{font-size:14px;line-height:1.55;color:var(--dim);margin-top:8px;}',
    '@media(max-width:360px){.zr-intents{grid-template-columns:1fr;}.ys-hero{grid-template-columns:1fr;}.pulse-ring{flex:0 0 74px;width:74px;height:74px;}.pulse-ring svg{width:74px;height:74px;}.pulse-num{font-size:23px;}}'
  ].join('');

  function injectCSS() {
    if ($('bazi-modulos-css')) return;
    var s = document.createElement('style');
    s.id = 'bazi-modulos-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // Enganchar al recálculo de la carta
  function hook() {
    if (typeof window.calculate === 'function' && !window._baziModHooked) {
      window._baziModHooked = true;
      var orig = window.calculate;
      window.calculate = function () {
        var r = orig.apply(this, arguments);
        try { refreshSubs(); renderPulse(); stashDailyText(); catchUpNotification(); window.baziRefreshReminders(); pintarWidget(); } catch (e) { }
        return r;
      };
    }
    // Re-render al cambiar idioma
    if (typeof window.setLang === 'function' && !window._baziModLangHooked) {
      window._baziModLangHooked = true;
      var origL = window.setLang;
      window.setLang = function () {
        var r = origL.apply(this, arguments);
        try {
          injectCellLabels();
          refreshSubs();
          pintarWidget();
          var notifCard = $('baziNotifCard');
          if (notifCard) { notifCard.remove(); injectNotifSettings(); }
          if ($('scr-yongshen') && $('scr-yongshen').classList.contains('active')) renderYongShen();
          if ($('scr-fengshui') && $('scr-fengshui').classList.contains('active')) renderFengShui();
          if ($('scr-nayin') && $('scr-nayin').classList.contains('active')) renderNaYin();
          if ($('scr-zeri') && $('scr-zeri').classList.contains('active')) renderZeRi();
        } catch (e) { }
        return r;
      };
    }
  }

  function injectCellLabels() {
    var en = EN();
    CELLS.forEach(function (cell) {
      var el = document.querySelector('[data-bazi-mod="' + cell.screen + '"] .nav-cell-title');
      // innerHTML, no textContent: textContent borraría el botón "?" del tile.
      if (el) el.innerHTML = (en ? cell.en : cell.es) + ' ' + IB(cell.info);
      var sub = document.querySelector('[data-bazi-mod="' + cell.screen + '"] .nav-cell-sub');
      if (sub && !sub.id) sub.textContent = en ? cell.subEn : cell.subEs;
    });
  }

  function boot() {
    injectCSS();
    if (!injectScreens()) { setTimeout(boot, 120); return; }
    injectCells();
    injectPulse();
    injectNotifSettings();
    hook();
    refreshSubs();
    renderPulse();
    catchUpNotification();
    window.baziRefreshReminders();
    pintarWidget();
    // Que premium.js vuelva a pintar los candados sobre los tiles recién creados
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
    else setTimeout(function () { if (typeof window.baziApplyGates === 'function') window.baziApplyGates(); }, 400);
    registerHouseCards();
    registerOfficerCards();
    // API pública para otros módulos / PDF
    window.baziYongShen = computeYongShen;
    window.baziKua = currentKua;
    window.baziNaYin = nayinFor;
    window.baziJianChu = JIANCHU;
    window.baziRecipe = RECIPE;
    window.baziModulesReady = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
