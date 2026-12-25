/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Estrellas de tu Año (流年神煞)
   ───────────────────────────────────────────────────────────────────────
   Esta es la capa POPULAR del año, la del almanaque: qué estrella del
   Tai Sui le toca a TU SIGNO este año, y cómo se lleva tu rama de año con
   la rama del año en curso.

   No confundir con dos cosas que ya existen en la app:
     · «Panorama anual BaZi» (index.html) — técnica de pilares y meses.
     · «Estrellas Voladoras» (modulos2.js) — las nueve estrellas de la CASA.
   Aquí las estrellas son de la PERSONA y giran con el animal del año.

   Depende de los globales de index.html (_currentChart, yearPillar, navPush,
   ib) pero cae con elegancia si alguno falta.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang === 'en'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }

  // ═══════════════════════════════════════════════════════════════════
  //  TABLAS BASE
  // ═══════════════════════════════════════════════════════════════════
  // Se declaran locales a propósito: index.html ya las tiene, pero este
  // módulo se carga con `defer` y no debe depender del orden de scripts.

  var BR = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ST = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var ACN = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
  var ANI_ES = ['Rata', 'Buey', 'Tigre', 'Conejo', 'Dragón', 'Serpiente', 'Caballo', 'Cabra', 'Mono', 'Gallo', 'Perro', 'Cerdo'];
  var ANI_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var EMOJI = ['🐀', '🐂', '🐅', '🐇', '🐉', '🐍', '🐎', '🐐', '🐒', '🐓', '🐕', '🐖'];

  // Dirección de cada rama (para 太岁方 / 岁破方)
  var DIR_ES = ['Norte', 'Noreste', 'Noreste', 'Este', 'Sureste', 'Sureste', 'Sur', 'Suroeste', 'Suroeste', 'Oeste', 'Noroeste', 'Noroeste'];
  var DIR_EN = ['North', 'Northeast', 'Northeast', 'East', 'Southeast', 'Southeast', 'South', 'Southwest', 'Southwest', 'West', 'Northwest', 'Northwest'];

  // ═══════════════════════════════════════════════════════════════════
  //  LOS DOCE DIOSES DEL TAI SUI — 太岁十二神
  // ═══════════════════════════════════════════════════════════════════
  //  Giran juntos cada año: el primero cae SIEMPRE sobre la rama del año
  //  en curso y el resto sigue en orden por las doce ramas. Por eso el
  //  desfase entre tu signo y el signo del año es lo único que hace falta
  //  para saber qué estrella te toca.
  //
  //  tono: 2 muy buena · 1 buena · 0 neutral · -1 delicada · -2 pesada

  var GODS = [
    { cn: '值太岁', py: 'Zhí Tài Suì', tono: -1, color: '#e0a24a',
      es: 'Sobre el Tai Sui', en: 'On the Tai Sui',
      esD: 'Es tu año: el año lleva tu mismo animal. En el almanaque esto no significa "buena suerte", significa <strong>exposición</strong>. Todo lo tuyo se vuelve visible, y lo que estaba flojo se cae solo.<br><br>Es el año clásico de los cambios grandes que no elegiste del todo: mudanza, trabajo, salud, forma de vivir. La tradición dice que el que se mueve por decisión propia atraviesa bien el año; el que se aferra, lo atraviesa a la fuerza.',
      enD: 'It is your year: the year carries your own animal. In the almanac this does not mean "good luck", it means <strong>exposure</strong>. Everything of yours becomes visible, and whatever was loose falls on its own.<br><br>It is the classic year of big changes you did not entirely choose: moving, work, health, way of living. Tradition says whoever moves by their own decision crosses the year well; whoever clings, crosses it by force.',
      esA: ['Mover algo tú, antes de que te lo muevan.', 'Chequeo médico de rutina, aunque te sientas bien.', 'Rojo puesto encima el día de tu cumpleaños chino.'],
      enA: ['Move something yourself, before it gets moved for you.', 'A routine medical check-up, even feeling fine.', 'Wear red on your Chinese birthday.'],
      esE: ['Firmar sociedades largas sin leer la letra chica.', 'Apostar todo a una sola carta este año.'],
      enE: ['Signing long partnerships without reading the fine print.', 'Betting everything on one card this year.'] },

    { cn: '太阳', py: 'Tài Yáng', tono: 2, color: '#f0c04a',
      es: 'El Sol', en: 'The Sun',
      esD: 'La estrella más luminosa del ciclo. Trae <strong>visibilidad, reconocimiento y ayuda de hombres</strong> — jefes, socios, figuras con autoridad.<br><br>Es un año para dejarse ver: pedir el ascenso, publicar, presentarse, cobrar lo que vales. La tradición la considera especialmente fuerte para los hombres, y para las mujeres la vuelve un año de puertas que se abren desde afuera.',
      enD: 'The brightest star of the cycle. It brings <strong>visibility, recognition and help from men</strong> — bosses, partners, figures with authority.<br><br>It is a year to be seen: ask for the promotion, publish, show up, charge what you are worth. Tradition holds it especially strong for men, and for women it turns into a year of doors opened from outside.',
      esA: ['Pedir lo que llevas tiempo posponiendo.', 'Aceptar la exposición pública: entrevistas, escenario, presentaciones.'],
      enA: ['Ask for what you have been postponing.', 'Accept public exposure: interviews, stage, presentations.'],
      esE: ['Esconderte. Esta estrella no sirve de nada apagada.'],
      enE: ['Hiding. This star is useless switched off.'] },

    { cn: '丧门', py: 'Sāng Mén', tono: -1, color: '#8e8e9a',
      es: 'Puerta del Luto', en: 'Mourning Gate',
      esD: 'La estrella de las <strong>despedidas</strong>. En su lectura literal habla de funerales y enfermedad en la familia mayor; en la lectura práctica, de cierres, duelos y energía baja.<br><br>No es una estrella de desgracia: es una estrella de <em>peso</em>. Las cosas se sienten más lentas y más serias de lo normal, y la gente mayor de tu casa pide más atención.',
      enD: 'The star of <strong>farewells</strong>. Read literally it speaks of funerals and illness among the elders; read practically, of endings, grief and low energy.<br><br>It is not a star of disaster: it is a star of <em>weight</em>. Things feel slower and more serious than usual, and the older people in your home ask for more attention.',
      esA: ['Acompañar a los mayores de tu familia sin esperar la urgencia.', 'Cerrar bien lo que ya terminó, en vez de arrastrarlo.'],
      enA: ['Be present for the elders in your family before an emergency forces it.', 'Close properly what already ended, instead of dragging it.'],
      esE: ['Ir a velorios y hospitales sin necesidad real.', 'Empezar un negocio de puro entusiasmo, sin números.'],
      enE: ['Attending wakes and hospitals without real need.', 'Starting a business on enthusiasm alone, without numbers.'] },

    { cn: '太阴', py: 'Tài Yīn', tono: 2, color: '#9fb8e8',
      es: 'La Luna', en: 'The Moon',
      esD: 'La contraparte del Sol: la misma buena fortuna, pero <strong>callada</strong>. Ayuda que llega de mujeres, ganancias discretas, apoyos que no se anuncian.<br><br>Tradicionalmente es más fuerte para las mujeres. Para todos es un buen año de casa, de propiedad y de ahorro: lo que se construye este año no se ve mucho, pero se queda.',
      enD: 'The counterpart of the Sun: the same good fortune, but <strong>quiet</strong>. Help arriving from women, discreet gains, support that is not announced.<br><br>Traditionally stronger for women. For everyone it is a good year of home, property and saving: what you build this year is not very visible, but it stays.',
      esA: ['Comprar, arreglar o asegurar la casa.', 'Aceptar la ayuda de las mujeres de tu círculo — este año llega por ahí.'],
      enA: ['Buy, fix or secure the home.', 'Accept help from the women in your circle — this year it arrives through them.'],
      esE: ['Buscar aplausos: esta estrella premia lo discreto.'],
      enE: ['Chasing applause: this star rewards the discreet.'] },

    { cn: '官符', py: 'Guān Fú', tono: -2, color: '#d97070',
      es: 'Sello del Oficial', en: 'Official Seal',
      esD: 'La estrella del <strong>papeleo que se complica</strong>: contratos, multas, demandas, trámites, chismes que llegan a oídos que no debían.<br><br>Casi nunca aparece como una desgracia repentina. Aparece como una firma hecha rápido, un impuesto que nadie revisó o una conversación mal citada. Es la estrella que más se desactiva leyendo con calma.',
      enD: 'The star of <strong>paperwork gone wrong</strong>: contracts, fines, lawsuits, red tape, gossip reaching ears it should not have.<br><br>It almost never shows up as a sudden disaster. It shows up as a signature made in a hurry, a tax nobody checked, or a conversation badly quoted. It is the star most easily defused by reading slowly.',
      esA: ['Leer entero lo que firmes, aunque sea largo.', 'Poner al día impuestos, permisos y multas pendientes.', 'Guardar por escrito los acuerdos que hoy son de palabra.'],
      enA: ['Read in full whatever you sign, however long.', 'Bring taxes, permits and pending fines up to date.', 'Put in writing the agreements that today are verbal.'],
      esE: ['Prestar tu nombre, tu firma o tu aval.', 'Discusiones públicas, redes incluidas.'],
      enE: ['Lending your name, your signature or your guarantee.', 'Public arguments, social media included.'] },

    { cn: '死符', py: 'Sǐ Fú', tono: -1, color: '#a08ab0',
      es: 'Sello del Final · Pequeña Pérdida', en: 'Ending Seal · Small Loss',
      esD: 'También llamada 小耗, la <strong>fuga pequeña</strong>. No es la pérdida grande del año — es el goteo: gastos que no cuadran, cosas que se rompen, dinero prestado que no vuelve.<br><br>En salud habla de lo crónico y de los mayores de la casa. Nada dramático, pero constante, y por eso cansa.',
      enD: 'Also called 小耗, the <strong>small leak</strong>. It is not the year\'s big loss — it is the drip: expenses that do not add up, things that break, money lent that does not come back.<br><br>In health it speaks of the chronic and of the elders at home. Nothing dramatic, but constant, and therefore tiring.',
      esA: ['Revisar suscripciones, fugas y gastos automáticos.', 'Mantenimiento preventivo: coche, casa, dientes.'],
      enA: ['Review subscriptions, leaks and automatic charges.', 'Preventive maintenance: car, home, teeth.'],
      esE: ['Prestar dinero que necesitas de vuelta.', 'Dejar pendiente lo que ya sabes que se va a romper.'],
      enE: ['Lending money you need back.', 'Postponing what you already know is about to break.'] },

    { cn: '岁破', py: 'Suì Pò', tono: -2, color: '#e05a6a',
      es: 'Ruptura del Año · Gran Pérdida', en: 'Year Breaker · Great Loss',
      esD: 'Tu signo está <strong>exactamente enfrente</strong> del signo del año: es el choque 冲 más directo que existe. De todas las posiciones, la más movida.<br><br>Se siente como un año que empuja: mudanzas, cambios de trabajo, viajes largos, relaciones que se definen en un sentido o en el otro, gastos grandes. La tradición no lo llama "mal año", lo llama año de <em>ruptura</em>: lo que sobrevive queda más firme, y lo que estaba sostenido con alfileres se suelta.<br><br>Regla práctica: <strong>mover tú antes de que te muevan</strong>. El movimiento elegido cuesta mucho menos que el impuesto.',
      enD: 'Your sign sits <strong>directly opposite</strong> the year\'s sign: the most direct 冲 clash there is. Of every position, the most turbulent.<br><br>It feels like a year that pushes: moving house, changing jobs, long travel, relationships that resolve one way or the other, large expenses. Tradition does not call it a "bad year", it calls it a year of <em>breaking</em>: what survives comes out firmer, and what was held together with pins comes apart.<br><br>Practical rule: <strong>move before you are moved</strong>. Chosen movement costs far less than imposed movement.',
      esA: ['Canalizar el choque en un movimiento tuyo: viaje, mudanza, cambio de puesto.', 'Revisar seguros y documentos antes de necesitarlos.', 'Manejar con más margen del habitual.'],
      enA: ['Channel the clash into a move of your own: travel, relocation, change of role.', 'Check insurance and documents before you need them.', 'Drive with more margin than usual.'],
      esE: ['Inversiones grandes e irreversibles.', 'Obra mayor en tu casa este año.', 'Decidir una ruptura en caliente: el año ya empuja solo.'],
      enE: ['Large irreversible investments.', 'Major building work at home this year.', 'Deciding a breakup in the heat of the moment: the year already pushes on its own.'] },

    { cn: '龙德', py: 'Lóng Dé', tono: 2, color: '#4bbf9a',
      es: 'Virtud del Dragón', en: 'Dragon Virtue',
      esD: 'La estrella <strong>protectora</strong> por excelencia. No trae dinero ni fama: trae que las cosas malas se queden a medio camino.<br><br>Es la posición del año en que aparece ayuda justo cuando hacía falta, los problemas se resuelven con una llamada y lo que pudo ser grave se queda en susto. Vale más de lo que parece.',
      enD: 'The <strong>protective</strong> star par excellence. It brings neither money nor fame: it brings bad things stopping halfway.<br><br>It is the year position where help shows up exactly when needed, problems get solved with one phone call, and what could have been serious stays a scare. Worth more than it looks.',
      esA: ['Es buen año para lo arriesgado que llevas tiempo posponiendo.', 'Pedir ayuda: este año sí llega.'],
      enA: ['A good year for the risky thing you keep postponing.', 'Ask for help: this year it does arrive.'],
      esE: ['Confiarte del todo — protección no es impunidad.'],
      enE: ['Getting complacent — protection is not impunity.'] },

    { cn: '白虎', py: 'Bái Hǔ', tono: -2, color: '#cfd4da',
      es: 'Tigre Blanco', en: 'White Tiger',
      esD: 'La estrella de lo <strong>filoso y lo repentino</strong>: accidentes, cortes, cirugías, caídas, peleas que escalan de la nada.<br><br>También trae carácter: da fuerza y valor para pelear lo que hay que pelear. Es la estrella más física del ciclo, y la que más se calma bajando la velocidad — literalmente.',
      enD: 'The star of the <strong>sharp and the sudden</strong>: accidents, cuts, surgery, falls, fights that escalate out of nowhere.<br><br>It also brings character: it lends strength and nerve to fight what needs fighting. It is the most physical star of the cycle, and the one most easily calmed by slowing down — literally.',
      esA: ['Cuidado extra con lo que corta, quema o va rápido.', 'Deporte con calentamiento y sin heroísmos.', 'Si hay cirugía programada, mejor con fecha elegida.'],
      enA: ['Extra care with anything sharp, hot or fast.', 'Sport with a warm-up and no heroics.', 'If surgery is scheduled, choose the date deliberately.'],
      esE: ['Discusiones que suben de tono — este año escalan.', 'Deportes extremos improvisados.'],
      enE: ['Arguments that raise their voice — this year they escalate.', 'Improvised extreme sports.'] },

    { cn: '福德', py: 'Fú Dé', tono: 2, color: '#d4b24a',
      es: 'Virtud de la Fortuna', en: 'Blessing Virtue',
      esD: 'La estrella de la <strong>abundancia tranquila</strong>: dinero que llega sin drama, apoyo de los mayores, salud estable y buen ánimo.<br><br>Es la posición más cómoda del ciclo. No es espectacular — no da el golpe de suerte — pero es el año donde las cosas sencillamente funcionan y da gusto vivir.',
      enD: 'The star of <strong>quiet abundance</strong>: money arriving without drama, support from elders, stable health and good spirits.<br><br>It is the most comfortable position of the cycle. Not spectacular — it does not deliver the lucky strike — but it is the year where things simply work and living feels good.',
      esA: ['Aprovecharlo para construir base: ahorro, salud, vínculos.', 'Dar: la tradición dice que esta estrella crece compartida.'],
      enA: ['Use it to build a base: savings, health, relationships.', 'Give: tradition says this star grows when shared.'],
      esE: ['Dejarlo pasar en piloto automático. Es un año que se desperdicia fácil.'],
      enE: ['Coasting through it on autopilot. It is an easy year to waste.'] },

    { cn: '天狗', py: 'Tiān Gǒu', tono: -1, color: '#b08a6a',
      es: 'Perro Celeste', en: 'Heavenly Dog',
      esD: 'La estrella que "muerde": <strong>golpes en la cara y la cabeza</strong>, mordidas de animal, y dinero que se va de un mordisco.<br><br>Lecturas modernas la asocian con la imagen personal — no es buen año para cirugías estéticas ni cambios drásticos de aspecto — y con perder cosas de valor por descuido.',
      enD: 'The star that "bites": <strong>blows to the face and head</strong>, animal bites, and money that goes in one bite.<br><br>Modern readings link it to personal image — not a good year for cosmetic surgery or drastic changes of look — and to losing valuables through carelessness.',
      esA: ['Cuidar cabeza y cara: casco, cinturón, precaución con animales.', 'Guardar bien lo de valor cuando viajes.'],
      enA: ['Protect head and face: helmet, seatbelt, care around animals.', 'Keep valuables safe when travelling.'],
      esE: ['Cirugía estética o cambios de imagen irreversibles.', 'Confiar en el "no pasa nada" con el dinero en efectivo.'],
      enE: ['Cosmetic surgery or irreversible image changes.', 'Trusting "nothing will happen" with cash on you.'] },

    { cn: '病符', py: 'Bìng Fú', tono: -1, color: '#8a9a7a',
      es: 'Sello de la Enfermedad', en: 'Illness Seal',
      esD: 'La estrella de la <strong>energía baja</strong>. Rara vez trae la enfermedad grande; trae la lista larga: cansancio, digestión, defensas flojas, lo crónico que vuelve.<br><br>Es la estrella más manejable de todas las delicadas, porque responde directamente a lo aburrido: dormir, comer, moverse y no dejar pasar el chequeo.',
      enD: 'The star of <strong>low energy</strong>. It rarely brings the big illness; it brings the long list: fatigue, digestion, weak defences, the chronic thing coming back.<br><br>It is the most manageable of the delicate stars, because it responds directly to the boring stuff: sleep, food, movement, and not skipping the check-up.',
      esA: ['Chequeo general y análisis, temprano en el año.', 'Dormir en serio. Es el remedio principal.', 'Cuidar estómago e intestino.'],
      enA: ['A general check-up and blood work, early in the year.', 'Sleep seriously. It is the main remedy.', 'Look after stomach and gut.'],
      esE: ['Visitar hospitales y velorios de más.', 'Aguantarse los síntomas "hasta que pase".'],
      enE: ['Extra visits to hospitals and wakes.', 'Sitting on symptoms "until they pass".'] }
  ];

  // ═══════════════════════════════════════════════════════════════════
  //  RELACIONES DE TU RAMA CON LA RAMA DEL AÑO
  // ═══════════════════════════════════════════════════════════════════

  var LIU_HE = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];              // 六合
  var SAN_HE = [[8, 0, 4], [2, 6, 10], [11, 3, 7], [5, 9, 1]];                  // 三合
  var LIU_HAI = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];             // 六害
  var LIU_PO = [[0, 9], [6, 3], [8, 5], [2, 11], [4, 1], [10, 7]];              // 六破
  var XING_TRI = [[2, 5, 8], [1, 10, 7], [0, 3]];                               // 三刑 y 相刑
  var XING_SELF = [4, 6, 9, 11];                                                // 自刑

  function pairIn(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      if ((list[i][0] === a && list[i][1] === b) || (list[i][1] === a && list[i][0] === b)) return true;
    }
    return false;
  }

  // Todas las relaciones que aplican entre tu rama y la del año. El orden
  // importa: se muestran de más determinante a menos.
  function relations(mine, yr) {
    var out = [];
    var en = EN();
    if (mine === yr) out.push({ k: 'zhi', cn: '值太岁', good: 0,
      es: 'Tu animal es el del año', en: 'Your animal is the year\'s animal',
      esD: 'Es tu año. Máxima exposición: lo bueno y lo flojo se ven igual de claro.',
      enD: 'It is your year. Maximum exposure: the good and the loose show up equally clearly.' });
    if ((mine + 6) % 12 === yr) out.push({ k: 'chong', cn: '冲太岁', good: -1,
      es: 'Choque frontal con el año', en: 'Head-on clash with the year',
      esD: 'La relación más movida de las doce. El año empuja movimiento: elígelo tú.',
      enD: 'The most turbulent of the twelve relations. The year pushes movement: choose it yourself.' });
    if (pairIn(LIU_HE, mine, yr)) out.push({ k: 'he', cn: '合太岁', good: 1,
      es: 'Combinación con el año', en: 'Combination with the year',
      esD: 'Seis armonías 六合: el año colabora contigo. Alianzas, sociedades y acuerdos salen bien.',
      enD: 'Six harmonies 六合: the year cooperates with you. Alliances, partnerships and agreements go well.' });
    for (var i = 0; i < SAN_HE.length; i++) {
      var t = SAN_HE[i];
      if (t.indexOf(mine) >= 0 && t.indexOf(yr) >= 0 && mine !== yr) {
        out.push({ k: 'sanhe', cn: '三合太岁', good: 1,
          es: 'Afinidad de trino con el año', en: 'Trine affinity with the year',
          esD: 'Tres armonías 三合: tu signo y el del año tiran del mismo elemento. Es el respaldo de fondo del año.',
          enD: 'Three harmonies 三合: your sign and the year\'s pull the same element. It is the year\'s background support.' });
        break;
      }
    }
    var xing = false;
    for (var j = 0; j < XING_TRI.length; j++) {
      var g = XING_TRI[j];
      if (g.indexOf(mine) >= 0 && g.indexOf(yr) >= 0 && mine !== yr) { xing = true; break; }
    }
    if (!xing && mine === yr && XING_SELF.indexOf(mine) >= 0) xing = true;
    if (xing) out.push({ k: 'xing', cn: '刑太岁', good: -1,
      es: 'Castigo con el año', en: 'Punishment with the year',
      esD: 'Fricción que se repite: los mismos problemas volviendo, roces con autoridad y desgaste por dentro. Pide límites claros y papeles en orden.',
      enD: 'Friction that repeats: the same problems coming back, brushes with authority and wear from within. It calls for clear boundaries and papers in order.' });
    if (pairIn(LIU_HAI, mine, yr)) out.push({ k: 'hai', cn: '害太岁', good: -1,
      es: 'Daño con el año', en: 'Harm with the year',
      esD: 'La fricción indirecta: malentendidos, favores que salen caros, gente cercana que resta sin querer.',
      enD: 'Indirect friction: misunderstandings, favours that turn expensive, close people who subtract without meaning to.' });
    if (pairIn(LIU_PO, mine, yr)) out.push({ k: 'po', cn: '破太岁', good: -1,
      es: 'Ruptura menor con el año', en: 'Minor break with the year',
      esD: 'Planes que se descosen a medio camino. No rompe el año, pero obliga a rehacer cosas.',
      enD: 'Plans that come unstitched halfway. It does not break the year, but it forces you to redo things.' });
    if (!out.length) out.push({ k: 'ping', cn: '平', good: 0,
      es: 'Sin conflicto con el año', en: 'No conflict with the year',
      esD: 'Tu signo no choca ni se combina con el del año. Año neutro por este lado: manda lo demás de tu carta.',
      enD: 'Your sign neither clashes nor combines with the year\'s. A neutral year on this front: the rest of your chart decides.' });
    return out;
  }

  // 红鸾 / 天喜 — las dos estrellas del romance que giran cada año
  function romance(yr) { return { hongluan: ((3 - yr) % 12 + 12) % 12, tianxi: ((9 - yr) % 12 + 12) % 12 }; }

  // 三煞 — los Tres Asesinos, por el trino del año
  function sanSha(yr) {
    if ([8, 0, 4].indexOf(yr) >= 0) return { es: 'Sur', en: 'South', cn: '巳午未' };
    if ([2, 6, 10].indexOf(yr) >= 0) return { es: 'Norte', en: 'North', cn: '亥子丑' };
    if ([11, 3, 7].indexOf(yr) >= 0) return { es: 'Oeste', en: 'West', cn: '申酉戌' };
    return { es: 'Este', en: 'East', cn: '寅卯辰' };
  }

  function yearBranch(y) {
    if (typeof yearPillar === 'function') return yearPillar(y, 6, 1);
    var yr = ((y - 4) % 12 + 12) % 12;
    return { si: ((y - 4) % 10 + 10) % 10, bi: yr };
  }

  // El signo de la persona: la rama de su pilar de año, tal como ya la
  // calculó index.html (con el límite del Año Nuevo chino, no el 1 de enero).
  function mySign() {
    var c = chart();
    if (c && c.sp && typeof c.sp.bi === 'number') return c.sp.bi;
    if (c && c.yp && typeof c.yp.bi === 'number') return c.yp.bi;
    return null;
  }

  var _year = new Date().getFullYear();

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  function godFor(sign, yr) { return GODS[((sign - yr) % 12 + 12) % 12]; }

  function toneCls(t) { return t >= 2 ? 'ts-great' : t === 1 ? 'ts-good' : t === 0 ? 'ts-mid' : t === -1 ? 'ts-soft' : 'ts-hard'; }

  function animal(bi, en) { return (en ? ANI_EN : ANI_ES)[bi]; }

  function render() {
    var box = $('taisuiContent'); if (!box) return;
    var en = EN();
    var sign = mySign();

    if (sign === null) {
      box.innerHTML = '<div class="card"><div class="ts-empty">' +
        (en ? 'Calculate a chart first: this screen needs your birth year to know your sign.'
            : 'Calcula primero una carta: esta pantalla necesita tu año de nacimiento para saber tu signo.') +
        '</div></div>';
      return;
    }

    var yp = yearBranch(_year), yr = yp.bi;
    var g = godFor(sign, yr);
    var rels = relations(sign, yr);
    var rom = romance(yr);
    var ss = sanSha(yr);
    var c = chart();
    var thisYear = new Date().getFullYear();

    var html = '';

    // ── Cabecera: tu signo, el año y su pilar ────────────────────────
    html += '<div class="card ts-head">' +
      '<div class="ys-kicker">' + (en ? 'Stars of your year' : 'Estrellas de tu año') + ' · 流年神煞 ' + IB('taisui') + '</div>' +
      '<div class="ts-year-nav">' +
      '<button class="ts-arrow" onclick="baziTaiSuiYear(-1)" aria-label="' + (en ? 'Previous year' : 'Año anterior') + '">‹</button>' +
      '<div class="ts-year-box"><div class="ts-year-num">' + _year + '</div>' +
      '<div class="ts-year-sub">' + ST[yp.si] + BR[yr] + ' · ' + (en ? 'Year of the ' + animal(yr, 1) : 'Año del ' + animal(yr, 0)) + ' ' + EMOJI[yr] + '</div></div>' +
      '<button class="ts-arrow" onclick="baziTaiSuiYear(1)" aria-label="' + (en ? 'Next year' : 'Año siguiente') + '">›</button>' +
      '</div>' +
      '<div class="ts-me">' + EMOJI[sign] + ' ' + (en ? 'You are ' : 'Tú eres ') + '<strong>' + animal(sign, en) + '</strong> ' + BR[sign] + ACN[sign] + '</div>' +
      '<div class="ts-note">' + (en
        ? 'The year changes at Chinese New Year, not on 1 January. Everything on this screen belongs to the animal year, not the calendar year.'
        : 'El año cambia en el Año Nuevo chino, no el 1 de enero. Todo lo de esta pantalla es del año animal, no del año del calendario.') + '</div>' +
      '</div>';

    // ── La estrella que te toca — el titular ─────────────────────────
    html += '<div class="card ts-star ' + toneCls(g.tono) + '" style="--ts-c:' + g.color + ';">' +
      '<div class="ts-star-kick">' + (en ? 'Your star this year' : 'Tu estrella este año') + ' ' + IB('taisui-doce') + '</div>' +
      '<div class="ts-star-cn">' + g.cn + '</div>' +
      '<div class="ts-star-name">' + (en ? g.en : g.es) + '</div>' +
      '<div class="ts-star-py">' + g.py + '</div>' +
      '<div class="ts-star-txt">' + (en ? g.enD : g.esD) + '</div>' +
      '</div>';

    // ── Qué hacer / qué evitar ───────────────────────────────────────
    html += '<div class="card ts-do"><div class="sec-title">' + (en ? 'What this star asks for' : 'Lo que pide esta estrella') + '</div>' +
      '<div class="ts-do-block ts-do-yes"><div class="ts-do-h">' + (en ? 'Do' : 'Sí') + '</div><ul>' +
      (en ? g.enA : g.esA).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="ts-do-block ts-do-no"><div class="ts-do-h">' + (en ? 'Avoid' : 'Evita') + '</div><ul>' +
      (en ? g.enE : g.esE).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '</div>';

    // ── Cómo se lleva tu signo con el año ────────────────────────────
    html += '<div class="card"><div class="sec-title">' + (en ? 'You and the Tai Sui' : 'Tú y el Tai Sui') + ' ' + IB('taisui-relacion') + '</div>' +
      '<div class="ts-sub">' + (en
        ? 'Beyond the star, what matters is how your branch sits with the year\'s branch. These are the classic relations that apply to you in ' + _year + '.'
        : 'Más allá de la estrella, lo que pesa es cómo se sienta tu rama con la rama del año. Estas son las relaciones clásicas que te aplican en ' + _year + '.') + '</div>';
    rels.forEach(function (r) {
      html += '<div class="ts-rel ' + (r.good > 0 ? 'ts-rel-good' : r.good < 0 ? 'ts-rel-bad' : 'ts-rel-mid') + '">' +
        '<div class="ts-rel-cn">' + r.cn + '</div>' +
        '<div class="ts-rel-body"><div class="ts-rel-t">' + (en ? r.en : r.es) + '</div>' +
        '<div class="ts-rel-d">' + (en ? r.enD : r.esD) + '</div></div></div>';
    });
    html += '</div>';

    // ── Romance del año: 红鸾 / 天喜 ──────────────────────────────────
    var hitHL = rom.hongluan === sign, hitTX = rom.tianxi === sign;
    html += '<div class="card"><div class="sec-title">' + (en ? 'The year\'s romance stars' : 'Las estrellas de romance del año') + ' ' + IB('taisui-romance') + '</div>' +
      '<div class="ts-sub">' + (en
        ? 'Two stars turn backwards through the twelve signs each year. Where they land, tradition expects a wedding, a birth or a meeting that matters. This is the <em>annual</em> position — not the natal 红鸾 shown in Stars &amp; Signals, which never moves.'
        : 'Dos estrellas giran al revés por los doce signos cada año. Donde caen, la tradición espera boda, nacimiento o un encuentro que cuenta. Esta es la posición <em>anual</em> — no la 红鸾 natal de Estrellas &amp; Señales, que no se mueve nunca.') + '</div>' +
      '<div class="ts-rom">' +
      '<div class="ts-rom-item' + (hitHL ? ' ts-rom-hit' : '') + '"><div class="ts-rom-cn">红鸾</div>' +
      '<div class="ts-rom-n">' + (en ? 'Red Phoenix' : 'Fénix Roja') + '</div>' +
      '<div class="ts-rom-s">' + EMOJI[rom.hongluan] + ' ' + animal(rom.hongluan, en) + '</div></div>' +
      '<div class="ts-rom-item' + (hitTX ? ' ts-rom-hit' : '') + '"><div class="ts-rom-cn">天喜</div>' +
      '<div class="ts-rom-n">' + (en ? 'Heavenly Joy' : 'Alegría Celeste') + '</div>' +
      '<div class="ts-rom-s">' + EMOJI[rom.tianxi] + ' ' + animal(rom.tianxi, en) + '</div></div>' +
      '</div>' +
      '<div class="ts-rom-msg">' + (hitHL || hitTX
        ? (en ? '✦ One of them lands on <strong>your sign</strong> this year: the classic reading is marriage, a child, or a meeting that changes the shape of your life. If you are already partnered, it points to the relationship taking a step.'
              : '✦ Una de ellas cae en <strong>tu signo</strong> este año: la lectura clásica es matrimonio, un hijo, o un encuentro que cambia la forma de tu vida. Si ya tienes pareja, apunta a que la relación da un paso.')
        : (en ? 'Neither lands on your sign this year. It does not close the door — it only means the year is not pushing from this side.'
              : 'Ninguna cae en tu signo este año. No cierra la puerta — solo significa que el año no empuja por este lado.')) + '</div>' +
      '</div>';

    // ── Las direcciones prohibidas del año ───────────────────────────
    // Es lo único de esta pantalla que es de la casa, y es donde se cruza
    // con Estrellas Voladoras: el 五黄 y el 太岁 se cuidan en el mismo lugar.
    html += '<div class="card"><div class="sec-title">' + (en ? 'Where not to dig this year' : 'Dónde no excavar este año') + ' ' + IB('taisui-direcciones') + '</div>' +
      '<div class="ts-sub">' + (en
        ? 'The Tai Sui also occupies a direction. Traditionally you do not break ground, demolish or make noise against it — you may sit with your back to it, but not face it down.'
        : 'El Tai Sui también ocupa una dirección. Tradicionalmente no se rompe piso, no se demuele ni se hace obra en su contra — puedes darle la espalda, pero no enfrentarlo.') + '</div>' +
      '<div class="ts-dir"><span>' + (en ? 'Tai Sui 太岁方' : 'Tai Sui 太岁方') + '</span><strong>' + (en ? DIR_EN[yr] : DIR_ES[yr]) + ' ' + BR[yr] + '</strong></div>' +
      '<div class="ts-dir"><span>' + (en ? 'Year Breaker 岁破方' : 'Ruptura del año 岁破方') + '</span><strong>' + (en ? DIR_EN[(yr + 6) % 12] : DIR_ES[(yr + 6) % 12]) + ' ' + BR[(yr + 6) % 12] + '</strong></div>' +
      '<div class="ts-dir"><span>' + (en ? 'Three Killings 三煞方' : 'Tres Asesinos 三煞方') + '</span><strong>' + (en ? ss.en : ss.es) + ' ' + ss.cn + '</strong></div>' +
      '<div class="ts-dir-note">' + (en
        ? 'Renovation, drilling and demolition in these three sectors is what the almanac actually warns about — not furniture. Cross-check them with the annual 5 Yellow in <em>Flying Stars of your home</em>.'
        : 'Remodelar, taladrar y demoler en estos tres sectores es lo que de verdad advierte el almanaque — no los muebles. Crúzalos con el 5 amarillo anual en <em>Estrellas Voladoras de tu casa</em>.') + '</div>' +
      '</div>';

    // ── La rueda completa: los doce signos este año ──────────────────
    html += '<div class="card"><div class="sec-title">' + (en ? 'The twelve signs in ' + _year : 'Los doce signos en ' + _year) + '</div>' +
      '<div class="ts-sub">' + (en ? 'For looking up your family in one glance.' : 'Para ver de un vistazo a los de tu casa.') + '</div>' +
      '<div class="ts-wheel">';
    for (var b = 0; b < 12; b++) {
      var gb = godFor(b, yr);
      html += '<div class="ts-w-item ' + toneCls(gb.tono) + (b === sign ? ' ts-w-me' : '') + '" style="--ts-c:' + gb.color + ';">' +
        '<div class="ts-w-a">' + EMOJI[b] + '</div>' +
        '<div class="ts-w-n">' + animal(b, en) + '</div>' +
        '<div class="ts-w-g">' + gb.cn + '</div>' +
        '<div class="ts-w-t">' + (en ? gb.en : gb.es) + '</div>' +
        '</div>';
    }
    html += '</div></div>';

    // ── Nota de método y jerarquía ───────────────────────────────────
    html += '<div class="card ts-method">' +
      '<div class="sec-title">' + (en ? 'How much weight this carries' : 'Cuánto pesa esto') + '</div>' +
      '<div class="ts-method-txt">' + (en
        ? 'This is the <strong>almanac layer</strong> (神煞): it reads your year branch against the year\'s branch, so everyone born in the same animal year shares it. It is popular, old and useful as a calendar of caution — but it is not a personal reading.<br><br>Your personal year lives in <em>Annual BaZi Overview</em>, which crosses the whole chart, the Ten Gods and your Luck Pillar. When the two disagree, the chart wins.'
        : 'Esta es la <strong>capa del almanaque</strong> (神煞): lee tu rama de año contra la rama del año, así que todos los nacidos en el mismo año animal la comparten. Es popular, antigua y útil como calendario de precaución — pero no es una lectura personal.<br><br>Tu año personal está en <em>Panorama anual BaZi</em>, que cruza la carta entera, los Diez Dioses y tu Pilar de Suerte. Cuando los dos no coinciden, manda la carta.') +
      (c && c.dp && typeof c.dp.bi === 'number' && c.dp.bi !== sign
        ? '<div class="ts-method-extra">' + (en
            ? 'Note for the curious: your <strong>day branch</strong> is ' + BR[c.dp.bi] + ' ' + animal(c.dp.bi, 1) + ', and against ' + _year + ' it forms <em>' + relations(c.dp.bi, yr)[0].en + '</em>. Strict BaZi weighs that more than the year branch, because the day pillar is you.'
            : 'Nota para curiosos: tu <strong>rama del día</strong> es ' + BR[c.dp.bi] + ' ' + animal(c.dp.bi, 0) + ', y contra ' + _year + ' forma <em>' + relations(c.dp.bi, yr)[0].es + '</em>. El BaZi estricto le da más peso que a la rama del año, porque el pilar del día eres tú.') + '</div>'
        : '') +
      (_year !== thisYear ? '<div class="ts-method-extra">' + (en
        ? 'You are looking at ' + _year + ', not the current year.'
        : 'Estás viendo ' + _year + ', no el año en curso.') + '</div>' : '') +
      '</div></div>';

    box.innerHTML = html;
  }

  window.baziTaiSuiYear = function (d) {
    var n = _year + d;
    if (n < 1900 || n > 2100) return;
    _year = n;
    render();
    var box = $('scr-taisui'); if (box) box.scrollTop = 0;
  };

  // ═══════════════════════════════════════════════════════════════════
  //  TARJETAS "?"
  // ═══════════════════════════════════════════════════════════════════

  var CARDS = [
    ['taisui',
      'Estrellas del año 流年神煞',
      'El <strong>Tai Sui 太岁</strong> es el "Gran Duque del Año": el general celeste que gobierna cada año y cambia de animal cada 4 de febrero. Alrededor de él giran doce estrellas que caen sobre los doce signos, una para cada uno, y se recorren completas cada doce años.<br><br>Esto es astrología <em>popular</em>, la del almanaque que se vende en el mercado — no es BaZi. Su valor no está en predecir, está en el calendario de precaución: qué revisar, qué firmar despacio y dónde no hacer obra este año.<br><br>Todos los nacidos en tu mismo año animal comparten esta lectura. Tu año <em>personal</em> está en Panorama anual BaZi.',
      'Stars of the year 流年神煞',
      'The <strong>Tai Sui 太岁</strong> is the "Grand Duke of the Year": the celestial general who governs each year and changes animal every 4 February. Twelve stars turn around him, landing one on each of the twelve signs, and they complete the round every twelve years.<br><br>This is <em>popular</em> astrology, the almanac sold at the market — it is not BaZi. Its value is not prediction, it is the calendar of caution: what to check, what to sign slowly, and where not to build this year.<br><br>Everyone born in your same animal year shares this reading. Your <em>personal</em> year lives in the Annual BaZi Overview.'],

    ['taisui-doce',
      'Los doce dioses del Tai Sui 太岁十二神',
      'Las doce estrellas giran <strong>juntas</strong>. La primera, 值太岁, cae siempre sobre el animal del año en curso, y las otras once siguen en orden por las ramas. Por eso basta la distancia entre tu signo y el del año para saber cuál te toca.<br><br>Cuatro son claramente buenas — 太阳 el Sol, 太阴 la Luna, 龙德 la protección y 福德 la abundancia. Cuatro son claramente pesadas — 岁破 la ruptura, 官符 los papeles, 白虎 lo filoso y 病符 la salud. Las otras cuatro están en medio.<br><br>Lo importante: ninguna decide un año. Marcan <em>dónde mirar</em>, no lo que va a pasar.',
      'The twelve Tai Sui gods 太岁十二神',
      'The twelve stars turn <strong>together</strong>. The first, 值太岁, always lands on the current year\'s animal, and the other eleven follow in order through the branches. Which is why the distance between your sign and the year\'s is all you need to know which one is yours.<br><br>Four are clearly good — 太阳 the Sun, 太阴 the Moon, 龙德 protection and 福德 abundance. Four are clearly heavy — 岁破 the break, 官符 paperwork, 白虎 the sharp, and 病符 health. The other four sit in between.<br><br>The important part: none of them decides a year. They mark <em>where to look</em>, not what will happen.'],

    ['taisui-relacion',
      'Ofender al Tai Sui 犯太岁',
      'La frase que se oye cada año: "este signo ofende al Tai Sui". Son <strong>cinco maneras</strong> distintas, no una.<br><br><strong>值</strong> es tu propio año. <strong>冲</strong> es estar justo enfrente — la más movida. <strong>刑</strong> es castigo: lo mismo que vuelve una y otra vez. <strong>害</strong> es daño indirecto, casi siempre por gente cercana. <strong>破</strong> es lo que se descose a medio camino.<br><br>Y hay dos que son lo contrario: <strong>合</strong> y <strong>三合</strong>, cuando tu signo combina con el del año. Ahí el año colabora en vez de empujar.<br><br>Ofender al Tai Sui no es una condena. En la práctica china es una señal de <em>año de cambio</em>, y el consejo siempre es el mismo: muévete tú primero.',
      'Offending the Tai Sui 犯太岁',
      'The phrase heard every year: "this sign offends the Tai Sui". There are <strong>five different ways</strong>, not one.<br><br><strong>值</strong> is your own year. <strong>冲</strong> is sitting directly opposite — the most turbulent. <strong>刑</strong> is punishment: the same thing coming back again and again. <strong>害</strong> is indirect harm, nearly always through close people. <strong>破</strong> is what comes unstitched halfway.<br><br>And two are the opposite: <strong>合</strong> and <strong>三合</strong>, when your sign combines with the year\'s. There the year cooperates instead of pushing.<br><br>Offending the Tai Sui is not a sentence. In Chinese practice it signals a <em>year of change</em>, and the advice is always the same: move first yourself.'],

    ['taisui-romance',
      'Fénix Rojo y Alegría Celeste 红鸾天喜',
      'Las dos estrellas del romance del almanaque. Giran <strong>al revés</strong> que el Tai Sui: retroceden una rama por año, y siempre están a seis signos de distancia una de la otra.<br><br>红鸾 es la boda y el encuentro; 天喜 es la alegría y, clásicamente, el nacimiento. Donde caen, la tradición espera una noticia buena en el terreno afectivo o familiar.<br><br>Ojo con el nombre repetido: en «Estrellas &amp; Señales» hay una 红鸾 <strong>natal</strong>, calculada desde tu carta, que no se mueve nunca. Esta de aquí es la <strong>anual</strong>, que cambia de signo cada año. Es la misma estrella leída en dos capas distintas.<br><br>Advertencia honesta: son estrellas de signo, no de carta. Le tocan a una doceava parte del planeta el mismo año. Sirven como pronóstico del clima, no como predicción de tu vida.',
      'Red Phoenix and Heavenly Joy 红鸾天喜',
      'The almanac\'s two romance stars. They turn <strong>backwards</strong> compared to the Tai Sui: one branch back per year, and always six signs apart from each other.<br><br>红鸾 is marriage and the meeting; 天喜 is joy and, classically, birth. Where they land, tradition expects good news in the affective or family field.<br><br>Careful with the repeated name: "Stars &amp; Signals" carries a <strong>natal</strong> 红鸾, computed from your chart, which never moves. The one here is the <strong>annual</strong> position, changing sign every year. Same star, read on two different layers.<br><br>Honest warning: these are sign stars, not chart stars. They touch a twelfth of the planet in the same year. Useful as a weather forecast, not as a prediction of your life.'],

    ['taisui-direcciones',
      'Las direcciones del año 太岁方',
      'El Tai Sui ocupa la dirección de su propio animal, y esa dirección tiene una regla de oro: <strong>no se le hace obra en contra</strong>. No remodelar, no demoler, no excavar y no hacer ruido fuerte y sostenido ahí durante el año.<br><br>La <strong>ruptura del año 岁破</strong> es la dirección opuesta, y vale la misma regla. Los <strong>tres asesinos 三煞</strong> son tres ramas seguidas que se calculan con el trino del año: es el sector que más advierten los maestros para obra.<br><br>Detalle que casi nadie explica: sentarse dando la <em>espalda</em> al Tai Sui es favorable — es tenerlo de respaldo. Lo que se evita es quedar de frente a él.<br><br>Los muebles y los adornos no cuentan. Esto es para la obra.',
      'The year\'s directions 太岁方',
      'The Tai Sui occupies the direction of its own animal, and that direction has a golden rule: <strong>no building work against it</strong>. No renovating, no demolishing, no digging and no loud sustained noise there during the year.<br><br>The <strong>year breaker 岁破</strong> is the opposite direction, and the same rule applies. The <strong>three killings 三煞</strong> are three consecutive branches derived from the year\'s trine: the sector masters warn about most for construction.<br><br>A detail almost nobody explains: sitting with your <em>back</em> to the Tai Sui is favourable — it means having it behind you. What you avoid is facing it head-on.<br><br>Furniture and ornaments do not count. This is about building work.']
  ];

  function registerCards() {
    if (typeof window.baziRegisterCard !== 'function') return;
    CARDS.forEach(function (c) { window.baziRegisterCard(c[0], c[1], c[2], c[3], c[4]); });
  }

  // ═══════════════════════════════════════════════════════════════════
  //  ESTILO
  // ═══════════════════════════════════════════════════════════════════

  var CSS = [
    '#scr-taisui{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '#scr-taisui>div>*:last-child{margin-bottom:14px;}',
    '.ts-empty{text-align:center;color:var(--dim);font-size:14.5px;line-height:1.6;padding:10px 4px;}',
    '.ts-sub{font-size:14px;line-height:1.6;color:var(--dim);margin:-2px 0 12px;}',

    // Cabecera
    '.ts-head{text-align:center;}',
    '.ts-year-nav{display:flex;align-items:center;justify-content:center;gap:10px;margin:8px 0 6px;}',
    '.ts-arrow{width:36px;height:36px;border-radius:50%;border:1px solid rgba(158,110,224,.28);background:rgba(158,110,224,.10);color:var(--gold);font-size:20px;line-height:1;cursor:pointer;flex-shrink:0;}',
    '.ts-year-box{min-width:170px;}',
    '.ts-year-num{font:700 30px/1.1 Georgia,serif;color:var(--gold-lt);}',
    '.ts-year-sub{font-size:13.5px;color:var(--dim);margin-top:3px;}',
    '.ts-me{font-size:16px;margin-top:10px;}',
    '.ts-note{font-size:12.5px;line-height:1.55;color:var(--dim);opacity:.85;margin-top:8px;}',

    // La estrella
    '.ts-star{text-align:center;border-left:3px solid var(--ts-c);}',
    '.ts-star-kick{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--dim);}',
    '.ts-star-cn{font:700 40px/1.15 Georgia,serif;color:var(--ts-c);margin-top:6px;}',
    '.ts-star-name{font-size:19px;font-weight:600;margin-top:2px;}',
    '.ts-star-py{font-size:13px;color:var(--dim);font-style:italic;margin-top:1px;}',
    '.ts-star-txt{font-size:15px;line-height:1.68;text-align:left;margin-top:14px;}',

    // Sí / evita
    '.ts-do-block{margin-top:10px;}',
    '.ts-do-h{font-size:12.5px;letter-spacing:.16em;text-transform:uppercase;margin-bottom:5px;}',
    '.ts-do-yes .ts-do-h{color:#5fc9a0;}',
    '.ts-do-no .ts-do-h{color:#f0907a;}',
    '.ts-do ul{margin:0;padding-left:18px;}',
    '.ts-do li{font-size:14.5px;line-height:1.6;margin-bottom:4px;}',

    // Relaciones
    '.ts-rel{display:flex;gap:11px;align-items:flex-start;padding:11px 0;border-top:1px solid rgba(255,255,255,.07);}',
    '.ts-rel:first-of-type{border-top:none;}',
    '.ts-rel-cn{font:700 17px/1.2 Georgia,serif;flex-shrink:0;width:62px;text-align:center;padding-top:2px;}',
    '.ts-rel-good .ts-rel-cn{color:#5fc9a0;}',
    '.ts-rel-bad .ts-rel-cn{color:#f0907a;}',
    '.ts-rel-mid .ts-rel-cn{color:var(--dim);}',
    '.ts-rel-t{font-size:15px;font-weight:600;}',
    '.ts-rel-d{font-size:13.8px;line-height:1.6;color:var(--dim);margin-top:3px;}',

    // Romance
    '.ts-rom{display:flex;gap:10px;}',
    '.ts-rom-item{flex:1;text-align:center;padding:12px 6px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid transparent;}',
    '.ts-rom-hit{border-color:rgba(224,110,160,.55);background:rgba(224,110,160,.12);}',
    '.ts-rom-cn{font:700 22px/1.2 Georgia,serif;color:#e07aa8;}',
    '.ts-rom-n{font-size:13px;margin-top:2px;}',
    '.ts-rom-s{font-size:14px;color:var(--dim);margin-top:5px;}',
    '.ts-rom-msg{font-size:14px;line-height:1.62;margin-top:12px;}',

    // Direcciones
    '.ts-dir{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 0;border-top:1px solid rgba(255,255,255,.07);font-size:14.5px;}',
    '.ts-dir:first-of-type{border-top:none;}',
    '.ts-dir span{color:var(--dim);}',
    '.ts-dir strong{color:#f0907a;text-align:right;}',
    '.ts-dir-note{font-size:13px;line-height:1.6;color:var(--dim);margin-top:10px;}',

    // Rueda de los doce
    '.ts-wheel{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}',
    '.ts-w-item{text-align:center;padding:10px 4px;border-radius:13px;background:rgba(255,255,255,.04);border:1px solid transparent;border-top:2px solid var(--ts-c);}',
    '.ts-w-me{background:rgba(158,110,224,.15);border-color:rgba(158,110,224,.45);}',
    '.ts-w-a{font-size:21px;line-height:1.1;}',
    '.ts-w-n{font-size:12.5px;margin-top:2px;}',
    '.ts-w-g{font:700 14px/1.2 Georgia,serif;color:var(--ts-c);margin-top:4px;}',
    '.ts-w-t{font-size:10.5px;line-height:1.35;color:var(--dim);margin-top:2px;}',

    '.ts-method-txt{font-size:14px;line-height:1.65;color:var(--dim);}',
    '.ts-method-extra{margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,.07);}'
  ].join('');

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenTaiSui = function () {
    _year = new Date().getFullYear();   // al entrar siempre se ve el año en curso
    render();
    navPush('scr-taisui', EN() ? 'Stars of your Year' : 'Estrellas de tu Año');
  };

  var CELL = { fn: 'baziOpenTaiSui', icon: '🎋', bg: 'rgba(224,162,74,.14)', info: 'taisui',
    es: 'Estrellas de tu Año', en: 'Stars of your Year',
    sEs: 'Qué le toca a tu signo este año — y qué evitar',
    sEn: 'What your sign gets this year — and what to avoid' };

  function boot() {
    if (!$('bazi-taisui-css')) {
      var s = document.createElement('style'); s.id = 'bazi-taisui-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-taisui')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-taisui';
      d.innerHTML = '<div id="taisuiContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-ts]')) {
      var en = EN();
      var d2 = document.createElement('div');
      d2.className = 'nav-cell';
      d2.setAttribute('data-bazi-ts', '1');
      d2.setAttribute('onclick', 'baziOpenTaiSui()');
      d2.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + CELL.bg + ';">' + CELL.icon + '</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info) + '</div>' +
        '<div class="nav-cell-sub">' + (en ? CELL.sEn : CELL.sEs) + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(d2);
    }
    registerCards();
    hookLang();
    window.baziTaiSuiGod = function (sign, y) { return godFor(sign, yearBranch(y).bi); };
    window.baziTaiSuiRelations = function (sign, y) { return relations(sign, yearBranch(y).bi); };
    window.baziTaiSuiReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  function hookLang() {
    if (window._baziTsLangHooked || typeof window.setLang !== 'function') return;
    window._baziTsLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var en = EN();
        var t = document.querySelector('[data-bazi-ts] .nav-cell-title');
        if (t) t.innerHTML = (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info);
        var s = document.querySelector('[data-bazi-ts] .nav-cell-sub');
        if (s) s.textContent = en ? CELL.sEn : CELL.sEs;
        var scr = $('scr-taisui');
        if (scr && scr.classList.contains('active')) render();
      } catch (e) { }
      return r;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
