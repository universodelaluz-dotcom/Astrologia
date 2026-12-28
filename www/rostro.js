/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Lectura de Rostro 面相 (Mian Xiang)
   ───────────────────────────────────────────────────────────────────────
   La otra mitad del oficio chino. A diferencia de todo lo demás en la app,
   ESTO NO NECESITA FECHA NI HORA DE NACIMIENTO — funciona con quien no
   sabe a qué hora nació, que es la fricción número uno del BaZi.

   Se resuelve con cuestionario guiado, no con cámara. Razones:
     · no pide permisos ni sube fotos a ningún lado
     · una foto mal iluminada da lecturas peores que una pregunta clara
     · obliga al usuario a MIRARSE, que es la mitad del ejercicio

   Estructura clásica: 三停 (tres pisos) · 十二宫 (doce palacios) · 五官
   (cinco oficiales). Cada respuesta alimenta uno o varios de los tres.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  // v2: el cuestionario creció de 15 a 22 preguntas y cambió el orden, así que
  // las respuestas guardadas con la versión anterior ya no encajan.
  var STORE = 'bazi_mianxiang_v2';

  var EL_HEX_MX = { Madera: '#4b9d5e', Fuego: '#f05f6d', Tierra: '#d4b24a', Metal: '#b9bec4', Agua: '#5aaaf0' };

  // ═══════════════════════════════════════════════════════════════════
  //  五行面型 — LAS CINCO FORMAS DEL ROSTRO
  // ═══════════════════════════════════════════════════════════════════
  //  Antes de leer un solo palacio, el Mian Xiang clasifica la cara por su
  //  forma. Es lo primero que se mira y lo que menos cambia en la vida.

  var CARA5 = {
    Madera: { cn: '木形面', esN: 'Rostro de Madera', enN: 'Wood face',
      es: 'Cara larga y estrecha, frente alta, rasgos finos, cuerpo delgado. Mente que crece hacia arriba: piensas en grande y a largo plazo. Te cansa el detalle y la repetición. Rindes en lo que se diseña, se enseña o se escribe. El riesgo: planear tanto que no arrancas.',
      en: 'A long, narrow face, high forehead, fine features, slim build. A mind that grows upward: you think big and long-term. Detail and repetition tire you. You perform in what gets designed, taught or written. The risk: planning so much you never start.' },
    Fuego: { cn: '火形面', esN: 'Rostro de Fuego', enN: 'Fire face',
      es: 'Frente ancha que baja a un mentón puntiagudo, forma de triángulo invertido, rasgos vivos. Arrancas rápido y contagias. Te aburres antes de terminar y decides con el estómago. Excelente para vender, abrir y convencer; malo para sostener solo.',
      en: 'A wide forehead narrowing to a pointed chin, an inverted triangle, lively features. You start fast and you are contagious. You get bored before finishing and decide from the gut. Excellent at selling, opening and convincing; poor at sustaining alone.' },
    Tierra: { cn: '土形面', esN: 'Rostro de Tierra', enN: 'Earth face',
      es: 'Cara cuadrada y llena, mandíbula ancha, huesos gruesos, aspecto sólido. Confiable, paciente y con aguante. Lo que prometes, lo entregas. La contra: te cuesta cambiar de rumbo aunque el rumbo ya no sirva, y la gente abusa de tu paciencia.',
      en: 'A square, full face, wide jaw, thick bone, a solid look. Reliable, patient, enduring. What you promise, you deliver. The downside: you struggle to change course even when the course has stopped working, and people take advantage of your patience.' },
    Metal: { cn: '金形面', esN: 'Rostro de Metal', enN: 'Metal face',
      es: 'Cara cuadrada pero fina, ángulos limpios, piel clara, rasgos definidos. Precisión y estructura. Ves el error antes que nadie y te exiges de más. Muy bueno en lo técnico, lo legal y lo financiero; duro en lo afectivo si no bajas el filo.',
      en: 'A square but refined face, clean angles, fair skin, defined features. Precision and structure. You spot the error before anyone and overdemand of yourself. Very good at the technical, legal and financial; hard in affection unless you dull the edge.' },
    Agua: { cn: '水形面', esN: 'Rostro de Agua', enN: 'Water face',
      es: 'Cara redonda y carnosa, rasgos suaves, mejillas llenas. Lees a la gente sin esfuerzo y caes bien de entrada. Te adaptas a cualquier ambiente — y ese es el riesgo: acabas donde te llevó la corriente si no pones bordes.',
      en: 'A round, fleshy face, soft features, full cheeks. You read people effortlessly and are liked on sight. You adapt to any environment — and that is the risk: you end up wherever the current took you unless you set edges.' }
  };

  // ═══════════════════════════════════════════════════════════════════
  //  百岁流年图 — EL MAPA DE LAS EDADES
  // ═══════════════════════════════════════════════════════════════════
  //  Cada punto del rostro gobierna un año concreto de la vida. Es lo que
  //  convierte el Mian Xiang en algo con fecha, y lo que le faltaba a este
  //  módulo. Se usa la edad CHINA (虚岁), que cuenta el año de nacimiento
  //  como el primero — por eso va un año por delante de la occidental.
  //
  //  Mapa clásico resumido a tramos; `f` es la clave de la pregunta que lo
  //  cubre, para poder enlazar la edad con lo que la persona contestó.

  var LIUNIAN = [
    { a: 1, b: 14, f: 'orejas', cn: '耳', es: 'Las orejas', en: 'The ears' },
    { a: 15, b: 21, f: 'frente', cn: '天中', es: 'La frente alta', en: 'The high forehead' },
    { a: 22, b: 25, f: 'fortuna', cn: '司空', es: 'La frente media', en: 'The mid forehead' },
    { a: 26, b: 30, f: 'sienes', cn: '丘陵', es: 'Las sienes', en: 'The temples' },
    { a: 31, b: 34, f: 'cejas', cn: '眉', es: 'Las cejas', en: 'The eyebrows' },
    { a: 35, b: 40, f: 'ojos', cn: '目', es: 'Los ojos', en: 'The eyes' },
    { a: 41, b: 43, f: 'puente', cn: '山根', es: 'El puente de la nariz', en: 'The bridge of the nose' },
    { a: 44, b: 45, f: 'puente', cn: '年上', es: 'La caña de la nariz', en: 'The ridge of the nose' },
    { a: 46, b: 47, f: 'pomulos', cn: '颧骨', es: 'Los pómulos', en: 'The cheekbones' },
    { a: 48, b: 48, f: 'punta', cn: '准头', es: 'La punta de la nariz', en: 'The tip of the nose' },
    { a: 49, b: 50, f: 'aletas', cn: '兰台', es: 'Las aletas de la nariz', en: 'The wings of the nose' },
    { a: 51, b: 55, f: 'filtrum', cn: '人中', es: 'El filtrum', en: 'The philtrum' },
    { a: 56, b: 57, f: 'faling', cn: '法令', es: 'Las líneas de autoridad', en: 'The authority lines' },
    { a: 58, b: 60, f: 'boca', cn: '口', es: 'La boca', en: 'The mouth' },
    { a: 61, b: 70, f: 'menton', cn: '地阁', es: 'El mentón', en: 'The chin' },
    { a: 71, b: 99, f: 'mandibula', cn: '地库', es: 'La mandíbula', en: 'The jaw' }
  ];

  function tramoDeEdad(edad) {
    for (var i = 0; i < LIUNIAN.length; i++) {
      if (edad >= LIUNIAN[i].a && edad <= LIUNIAN[i].b) return LIUNIAN[i];
    }
    return null;
  }

  // Edad china 虚岁: se nace con 1 y se suma en Año Nuevo. Aproximación
  // honesta con el año calendario, que es como se usa en la práctica.
  function edadChina(c) {
    if (!c || !c.profile || !c.profile.y) return null;
    return (new Date().getFullYear() - c.profile.y) + 1;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  LOS DOCE PALACIOS — 十二宫
  // ═══════════════════════════════════════════════════════════════════
  //  zone: 1 superior · 2 media · 3 inferior (para los tres pisos)

  var PAL = {
    ming: { cn: '命宫', es: 'Palacio del Destino', en: 'Palace of Life', zone: 1,
      esW: 'El entrecejo, entre las dos cejas.', enW: 'The space between the eyebrows.',
      esD: 'El palacio que manda sobre todos los demás. Mide cuánto espacio tiene tu vida para moverse.',
      enD: 'The palace that governs all the others. It measures how much room your life has to move.' },
    cai: { cn: '财帛宫', es: 'Palacio del Dinero', en: 'Palace of Wealth', zone: 2,
      esW: 'La punta de la nariz y las dos aletas.', enW: 'The tip of the nose and both wings.',
      esD: 'La nariz es tu cuenta bancaria. La punta dice cuánto entra; las aletas, cuánto se queda.',
      enD: 'The nose is your bank account. The tip says how much comes in; the wings, how much stays.' },
    xiong: { cn: '兄弟宫', es: 'Palacio de los Hermanos', en: 'Palace of Siblings', zone: 1,
      esW: 'Las cejas.', enW: 'The eyebrows.',
      esD: 'Hermanos, amigos y aliados. También tu temperamento: la ceja es el termómetro del carácter.',
      enD: 'Siblings, friends and allies. Also your temperament: the eyebrow is the thermometer of character.' },
    tian: { cn: '田宅宫', es: 'Palacio de la Propiedad', en: 'Palace of Property', zone: 1,
      esW: 'El párpado superior, entre la ceja y el ojo.', enW: 'The upper eyelid, between brow and eye.',
      esD: 'Casa, tierra y herencia. Un espacio amplio ahí es patrimonio; uno estrecho, vida de renta y mudanzas.',
      enD: 'Home, land and inheritance. A wide space there is property; a narrow one, a life of renting and moving.' },
    nan: { cn: '男女宫', es: 'Palacio de los Hijos', en: 'Palace of Children', zone: 2,
      esW: 'La bolsita bajo el ojo (泪堂).', enW: 'The small pouch under the eye (泪堂).',
      esD: 'Hijos, fertilidad y capacidad creativa. También cuánta energía sexual y vital te queda disponible.',
      enD: 'Children, fertility and creative capacity. Also how much sexual and vital energy you have left available.' },
    nu: { cn: '奴仆宫', es: 'Palacio de los Subordinados', en: 'Palace of Subordinates', zone: 3,
      esW: 'Los lados de la mandíbula y el mentón bajo.', enW: 'The sides of the jaw and lower chin.',
      esD: 'Quién te sigue, quién trabaja contigo y qué tan bien envejeces. Es el palacio de la segunda mitad de la vida.',
      enD: 'Who follows you, who works with you and how well you age. It is the palace of the second half of life.' },
    qi: { cn: '妻妾宫', es: 'Palacio de la Pareja', en: 'Palace of Spouse', zone: 2,
      esW: 'La cola del ojo, hacia la sien (鱼尾).', enW: 'The corner of the eye, toward the temple (鱼尾).',
      esD: 'Matrimonio y vida íntima. Se lee liso y con color: las líneas y las manchas ahí son la historia de tu vida amorosa.',
      enD: 'Marriage and intimate life. Read for smoothness and colour: lines and marks there are the story of your love life.' },
    ji: { cn: '疾厄宫', es: 'Palacio de la Salud', en: 'Palace of Health', zone: 2,
      esW: 'El puente de la nariz entre los ojos (山根).', enW: 'The bridge of the nose between the eyes (山根).',
      esD: 'La raíz de la montaña. Mide tu constitución de fábrica y dónde se te rompe el cuerpo bajo presión.',
      enD: 'The root of the mountain. It measures your factory constitution and where your body breaks under pressure.' },
    qian: { cn: '迁移宫', es: 'Palacio del Movimiento', en: 'Palace of Travel', zone: 1,
      esW: 'Las sienes y el borde alto de la frente.', enW: 'The temples and the high edge of the forehead.',
      esD: 'Viajes, mudanzas y suerte lejos de casa. Dice si te va mejor quedándote o yéndote.',
      enD: 'Travel, relocation and luck far from home. It says whether you do better staying or leaving.' },
    guan: { cn: '官禄宫', es: 'Palacio de la Carrera', en: 'Palace of Career', zone: 1,
      esW: 'El centro de la frente.', enW: 'The centre of the forehead.',
      esD: 'Posición, autoridad y reconocimiento. En el retrato clásico es lo primero que se mira.',
      enD: 'Position, authority and recognition. In the classical reading it is the first thing looked at.' },
    fu: { cn: '福德宫', es: 'Palacio de la Fortuna', en: 'Palace of Fortune', zone: 1,
      esW: 'Las esquinas altas de la frente.', enW: 'The high corners of the forehead.',
      esD: 'Suerte heredada y paz mental. Menos sobre lo que consigues y más sobre si lo disfrutas.',
      enD: 'Inherited luck and peace of mind. Less about what you get and more about whether you enjoy it.' },
    quan: { cn: '颧骨', es: 'Los Pómulos', en: 'The Cheekbones', zone: 2,
      esW: 'El hueso bajo la cola del ojo.', enW: 'The bone below the outer corner of the eye.',
      esD: 'Autoridad y capacidad de mandar: cuánta gente te hace caso. No es lo mismo que la carrera — es el poder real que ejerces sobre otros.',
      enD: 'Authority and the ability to command: how many people follow you. Not the same as career — it is the real power you hold over others.' },
    fumu: { cn: '父母宫', es: 'Palacio de los Padres', en: 'Palace of Parents', zone: 1,
      esW: 'Los dos montes sobre las cejas (日月角).', enW: 'The two mounds above the brows (日月角).',
      esD: 'Padres y herencia temprana. El izquierdo es el padre, el derecho la madre (al revés en mujeres).',
      enD: 'Parents and early inheritance. The left is the father, the right the mother (reversed for women).' }
  };

  // ═══════════════════════════════════════════════════════════════════
  //  CUESTIONARIO
  // ═══════════════════════════════════════════════════════════════════
  //  s: puntaje 2 fuerte · 1 medio · 0 difícil (nunca "malo": difícil)

  var Q = [
    // 0 · La forma, antes que cualquier palacio. Es lo primero que mira el
    // Mian Xiang y lo que menos cambia en toda la vida.
    { pal: null, shape: true,
      esQ: 'Mírate de frente y quédate con la silueta de tu cara, ignorando los rasgos:',
      enQ: 'Look at yourself head-on and keep the outline of your face, ignoring the features:',
      opts: [
        { v: 'Madera', es: 'Larga y estrecha, más alta que ancha', en: 'Long and narrow, taller than wide' },
        { v: 'Fuego', es: 'Frente ancha que baja a un mentón puntiagudo', en: 'Wide forehead narrowing to a pointed chin' },
        { v: 'Tierra', es: 'Cuadrada y llena, mandíbula ancha', en: 'Square and full, wide jaw' },
        { v: 'Metal', es: 'Cuadrada pero fina, de ángulos limpios', en: 'Square but refined, with clean angles' },
        { v: 'Agua', es: 'Redonda y carnosa, de rasgos suaves', en: 'Round and fleshy, with soft features' }
      ] },

    { pal: 'guan', esQ: 'Tu frente, vista de frente y sin fleco:', enQ: 'Your forehead, seen head-on and without a fringe:',
      opts: [
        { s: 2, es: 'Alta, ancha y despejada', en: 'High, wide and clear',
          esR: 'Frente de mando. Piensas antes de moverte y la gente te concede autoridad sin que la pidas. Tu juventud (15 a 30) trae oportunidades tempranas; el riesgo es confiarte de ellas.',
          enR: 'A commanding forehead. You think before you move and people grant you authority without your asking. Your youth (15 to 30) brings early opportunities; the risk is coasting on them.' },
        { s: 1, es: 'De tamaño normal, ni alta ni baja', en: 'Average, neither high nor low',
          esR: 'Ni te regalan nada ni te bloquean. Tu carrera se construye en la parte media de la vida, no en la juventud. Es la frente más común y la que menos presión carga.',
          enR: 'Nothing is handed to you and nothing blocks you. Your career gets built in mid-life, not in youth. It is the most common forehead and the one carrying the least pressure.' },
        { s: 0, es: 'Baja, estrecha o con el nacimiento del pelo muy adelante', en: 'Low, narrow, or with the hairline far forward',
          esR: 'Juventud cuesta arriba: te tocó empezar antes y con menos respaldo. La compensación clásica es que aprendes con las manos y el cuerpo, no con la teoría, y tu buena racha llega tarde y dura más.',
          enR: 'An uphill youth: you had to start earlier and with less backing. The classical compensation is that you learn with your hands and body, not theory, and your good run arrives late and lasts longer.' }
      ] },

    { pal: 'ming', esQ: 'El espacio entre tus dos cejas (el entrecejo):', enQ: 'The space between your two eyebrows:',
      opts: [
        { s: 2, es: 'Ancho — caben dos dedos holgados', en: 'Wide — two fingers fit comfortably',
          esR: 'El palacio más importante, abierto. Tienes tolerancia, se te resbalan las ofensas y encuentras salida donde otros ven pared. Cuidado con el otro lado: te cuesta tomarte en serio los avisos.',
          enR: 'The most important palace, open. You have tolerance, offences slide off you and you find a way out where others see a wall. Watch the flip side: you struggle to take warnings seriously.' },
        { s: 1, es: 'Justo — cabe un dedo y medio', en: 'Just right — a finger and a half fits',
          esR: 'Equilibrio entre criterio y apertura. Te concentras bien sin volverte rígido. En la lectura clásica es el ancho ideal, no el máximo.',
          enR: 'A balance of judgement and openness. You focus well without turning rigid. In classical reading this is the ideal width, not the maximum.' },
        { s: 0, es: 'Estrecho, o las cejas casi se juntan', en: 'Narrow, or the brows nearly meet',
          esR: 'Vives con las revoluciones altas. Te clavas en los detalles, cargas las cosas más tiempo del necesario y te cuesta soltar. La fuerza: nada se te escapa. El costo: casi todo te importa demasiado.',
          enR: 'You live at high revs. You fixate on detail, carry things longer than needed and struggle to let go. The strength: nothing escapes you. The cost: almost everything matters too much.' }
      ] },

    { pal: 'xiong', esQ: 'Tus cejas, tal como crecen sin depilar:', enQ: 'Your eyebrows, as they grow undepilated:',
      opts: [
        { s: 2, es: 'Pobladas, ordenadas, más largas que el ojo', en: 'Full, tidy, longer than the eye',
          esR: 'Cejas de buen carácter. Hermanos y amigos que sí aparecen cuando hace falta, y un temperamento que aguanta la presión sin estallar. En Mian Xiang es de los mejores rasgos que se pueden tener.',
          enR: 'Eyebrows of good character. Siblings and friends who actually show up, and a temperament that takes pressure without blowing. In Mian Xiang it is one of the best features to have.' },
        { s: 1, es: 'Ralas, delgadas o cortas', en: 'Sparse, thin or short',
          esR: 'Caminas más solo de lo que te gustaría — no por conflicto, sino porque no acabas de pedir ayuda. Los apoyos te llegan de gente que no es tu familia.',
          enR: 'You walk more alone than you would like — not from conflict, but because you never quite ask for help. Your support arrives from people who are not family.' },
        { s: 0, es: 'Revueltas, en distintas direcciones o muy juntas al ojo', en: 'Unruly, growing in different directions, or very close to the eye',
          esR: 'Genio rápido y arranques que después lamentas. Las cejas pegadas al ojo aprietan el tiempo: quieres todo ya. Sirve en emergencias, cuesta caro en relaciones largas.',
          enR: 'A quick temper and outbursts you later regret. Brows close to the eye compress time: you want everything now. Useful in emergencies, expensive in long relationships.' }
      ] },

    { pal: 'tian', esQ: 'El párpado superior, entre la ceja y el ojo:', enQ: 'The upper eyelid, between brow and eye:',
      opts: [
        { s: 2, es: 'Amplio y despejado', en: 'Wide and clear',
          esR: 'Palacio de la propiedad generoso. Techo propio, o al menos estabilidad de vivienda toda la vida. También indica generosidad: quien tiene espacio ahí presta la casa sin pensarlo.',
          enR: 'A generous property palace. A home of your own, or at least housing stability for life. It also indicates generosity: whoever has space there lends out their home without thinking.' },
        { s: 1, es: 'Normal', en: 'Average',
          esR: 'Patrimonio construido a pulso y a plazos. Ni herencia ni carencia; lo que tengas será porque lo pagaste.',
          enR: 'Property built by hand and in instalments. No inheritance, no lack; whatever you own you will have paid for.' },
        { s: 0, es: 'Estrecho, casi sin espacio', en: 'Narrow, almost no space',
          esR: 'Mudanzas, rentas y una relación inquieta con el lugar donde vives. No significa pobreza: significa que la casa no es donde encuentras tu seguridad. Muchos viajeros y expatriados tienen este rasgo.',
          enR: 'Moves, rentals and a restless relationship with where you live. It does not mean poverty: it means home is not where you find your security. Many travellers and expats have this feature.' }
      ] },

    { pal: 'qian', esQ: 'Tus sienes, a los lados de la frente:', enQ: 'Your temples, at the sides of the forehead:',
      opts: [
        { s: 2, es: 'Llenas y redondeadas', en: 'Full and rounded',
          esR: 'Te mueves bien. Viajes que dejan algo, mudanzas que salen bien y suerte que mejora cuando sales de tu ciudad. Si estás dudando si irte, tu cara vota que sí.',
          enR: 'You travel well. Trips that leave something behind, relocations that work out and luck that improves when you leave your city. If you are deciding whether to go, your face votes yes.' },
        { s: 1, es: 'Normales', en: 'Average',
          esR: 'Ni arraigo ni desarraigo. Te mueves cuando conviene y vuelves cuando toca.',
          enR: 'Neither rooted nor uprooted. You move when it suits and return when it is time.' },
        { s: 0, es: 'Hundidas o muy planas', en: 'Sunken or very flat',
          esR: 'Rindes mejor construyendo en un solo sitio. Las mudanzas te cuestan más de lo que dan y los viajes largos te desgastan. No es una limitación: es saber dónde está tu fuerza.',
          enR: 'You perform better building in one place. Moves cost you more than they give and long trips wear you down. Not a limitation: it is knowing where your strength is.' }
      ] },

    { pal: 'ji', esQ: 'El puente de la nariz, justo entre los ojos:', enQ: 'The bridge of the nose, right between the eyes:',
      opts: [
        { s: 2, es: 'Alto, recto y sin hundimiento', en: 'High, straight and unbroken',
          esR: 'Constitución fuerte de fábrica. Te enfermas poco y te recuperas rápido. En la lectura clásica también es aguante: soportas rachas largas que a otros los tumban.',
          enR: 'A strong factory constitution. You get sick rarely and recover fast. In classical reading it is also endurance: you take long runs that flatten other people.' },
        { s: 1, es: 'Ligeramente hundido', en: 'Slightly sunken',
          esR: 'Hay un bache entre los 40 y los 45 que la tradición marca en este punto. No es enfermedad anunciada: es el aviso de que a esa edad tu cuerpo te va a pasar la factura de lo que hiciste antes.',
          enR: 'There is a dip between 40 and 45 that tradition marks at this point. It is not an announced illness: it is the warning that at that age your body bills you for what you did before.' },
        { s: 0, es: 'Marcadamente hundido o angosto', en: 'Markedly sunken or narrow',
          esR: 'Sistema sensible. Digestión, sueño y nervios se te desajustan antes que a otros, y el estrés te aterriza en el cuerpo rápido. La ventaja real: tu cuerpo te avisa temprano. Hazle caso.',
          enR: 'A sensitive system. Digestion, sleep and nerves go off before other people\'s, and stress lands in your body fast. The real advantage: your body warns you early. Listen to it.' }
      ] },

    { pal: 'cai', esQ: 'La punta de tu nariz:', enQ: 'The tip of your nose:',
      opts: [
        { s: 2, es: 'Carnosa y redondeada, como una gota', en: 'Fleshy and rounded, like a droplet',
          esR: 'La mejor nariz de dinero que existe en Mian Xiang. No significa que ganes mucho: significa que lo que entra se queda. Gente con esta punta suele acabar con más patrimonio que quien gana el doble.',
          enR: 'The best money nose there is in Mian Xiang. It does not mean you earn a lot: it means what comes in stays. People with this tip usually end up with more assets than those earning twice as much.' },
        { s: 1, es: 'Recta y de tamaño medio', en: 'Straight and medium-sized',
          esR: 'Relación sana con el dinero: entra por trabajo, sale por gasto razonable. Ni fortuna ni agujero.',
          enR: 'A healthy relationship with money: it comes in through work and leaves through reasonable spending. Neither fortune nor hole.' },
        { s: 0, es: 'Puntiaguda, afilada o muy huesuda', en: 'Pointed, sharp or very bony',
          esR: 'El dinero se te va tan rápido como llega. Suele venir con talento afilado — analítico, crítico, exacto — y con dificultad para quedarte con el fruto. Sistemas automáticos de ahorro, no fuerza de voluntad.',
          enR: 'Money leaves as fast as it arrives. It usually comes with a sharp talent — analytical, critical, exact — and with difficulty keeping the fruit. Use automatic savings systems, not willpower.' }
      ] },

    { pal: 'cai', esQ: 'Las aletas de la nariz (los lados de las fosas):', enQ: 'The wings of the nose (the sides of the nostrils):',
      opts: [
        { s: 2, es: 'Anchas y firmes, cubren bien los orificios', en: 'Wide and firm, covering the nostrils well',
          esR: 'Las aletas son la caja fuerte. Anchas: sabes guardar, sabes decir que no y no se te escapa el dinero por la puerta de atrás.',
          enR: 'The wings are the safe. Wide: you know how to keep, how to say no, and money does not slip out the back door.' },
        { s: 1, es: 'Medianas', en: 'Medium',
          esR: 'Ahorras cuando te propones y gastas cuando te descuidas. Normal.',
          enR: 'You save when you set your mind to it and spend when you drop your guard. Normal.' },
        { s: 0, es: 'Delgadas, o se ven los orificios de frente', en: 'Thin, or the nostrils show from the front',
          esR: 'Caja fuerte con la puerta entreabierta. Prestas de más, te da pena cobrar y la generosidad se te vuelve fuga. El remedio es aburrido y funciona: que el dinero salga de tu vista antes de que lo veas.',
          enR: 'A safe with the door ajar. You lend too much, you are embarrassed to collect and your generosity turns into leakage. The remedy is boring and it works: move money out of sight before you see it.' }
      ] },

    { pal: 'qi', esQ: 'La zona de la cola del ojo, hacia la sien:', enQ: 'The area at the outer corner of the eye, toward the temple:',
      opts: [
        { s: 2, es: 'Lisa, llena y de buen color', en: 'Smooth, full and of good colour',
          esR: 'Vida de pareja estable. No quiere decir sin problemas: quiere decir que los problemas no rompen la estructura. Es de los rasgos más buscados en la lectura tradicional de matrimonio.',
          enR: 'A stable partnered life. Not problem-free: it means the problems do not break the structure. It is one of the most sought-after features in traditional marriage reading.' },
        { s: 1, es: 'Con líneas finas', en: 'With fine lines',
          esR: 'Historia amorosa con capítulos. Has tenido que rehacer, y eso te dejó criterio. Las líneas finas no son ruptura; son experiencia.',
          enR: 'A love history with chapters. You have had to rebuild, and that left you with judgement. Fine lines are not rupture; they are experience.' },
        { s: 0, es: 'Hundida, oscura o con líneas cruzadas', en: 'Sunken, dark or with crossing lines',
          esR: 'Relaciones que piden mucho trabajo consciente. La tradición avisa de separaciones; la lectura útil es otra: eliges por intensidad y no por compatibilidad. Ir más lento es tu mejor remedio.',
          enR: 'Relationships that demand a lot of conscious work. Tradition warns of separations; the useful reading is different: you choose by intensity rather than compatibility. Going slower is your best remedy.' }
      ] },

    { pal: 'nan', esQ: 'La zona bajo tus ojos, sobre el pómulo:', enQ: 'The area under your eyes, above the cheekbone:',
      opts: [
        { s: 2, es: 'Llena y ligeramente abultada', en: 'Full and slightly plump',
          esR: 'Reserva vital alta. Fertilidad, creatividad y ganas. Es el palacio de los hijos, pero también de todo lo que pares: proyectos, obra, ideas que llegan a nacer.',
          enR: 'High vital reserve. Fertility, creativity and appetite. It is the palace of children, but also of everything you birth: projects, work, ideas that actually get born.' },
        { s: 1, es: 'Plana', en: 'Flat',
          esR: 'Energía justa. Rindes bien si administras; te vacías si te sobregiras. Nada dramático.',
          enR: 'Energy that just covers it. You perform well if you manage it; you empty out if you overdraw. Nothing dramatic.' },
        { s: 0, es: 'Hundida u oscura', en: 'Sunken or dark',
          esR: 'La reserva está baja ahora mismo. Esta es la zona que MÁS cambia con el descanso, así que léela como un medidor, no como un destino: duerme tres semanas bien y vuelve a mirarte.',
          enR: 'The reserve is low right now. This is the area that changes MOST with rest, so read it as a gauge, not a destiny: sleep well for three weeks and look again.' }
      ] },

    { pal: 'nu', esQ: 'Tu mandíbula y mentón, de perfil:', enQ: 'Your jaw and chin, in profile:',
      opts: [
        { s: 2, es: 'Ancha, firme y bien definida', en: 'Wide, firm and well defined',
          esR: 'La segunda mitad de tu vida es la buena. Aguante, gente que te sigue y una vejez con recursos. Quien tiene mandíbula sostiene lo que empieza: no eres del arranque, eres del final.',
          enR: 'The second half of your life is the good one. Endurance, people who follow you and an old age with resources. Whoever has jaw sustains what they start: you are not about the launch, you are about the finish.' },
        { s: 1, es: 'Normal, ni fuerte ni retraída', en: 'Average, neither strong nor receding',
          esR: 'Vejez tranquila y proporcional a lo que hayas sembrado. El palacio no decide; acompaña.',
          enR: 'A calm old age, proportional to what you sowed. The palace does not decide; it accompanies.' },
        { s: 0, es: 'Estrecha, puntiaguda o retraída', en: 'Narrow, pointed or receding',
          esR: 'Tu fuerza está arriba, no abajo: piensas mejor de lo que resistes. Construye cosas que no dependan de tu aguante físico, y no dejes la vejez a la improvisación — ahí es donde este rasgo se cobra.',
          enR: 'Your strength is up top, not down below: you think better than you endure. Build things that do not depend on your physical stamina, and do not leave old age to improvisation — that is where this feature collects.' }
      ] },

    { pal: 'ming', esQ: 'Tus ojos, en cómo miran:', enQ: 'Your eyes, in the way they look:',
      opts: [
        { s: 2, es: 'Con brillo, mirada firme y sostenida', en: 'Bright, with a steady, sustained gaze',
          esR: 'En Mian Xiang el ojo pesa el 50% de la lectura entera, y el brillo (神) pesa más que la forma. Ojo con brillo = espíritu disponible. Puedes tener todos los demás palacios flojos y salir adelante con esto.',
          enR: 'In Mian Xiang the eye carries 50% of the whole reading, and the shine (神) outweighs the shape. A shining eye = spirit available. You can have every other palace weak and still come through on this alone.' },
        { s: 1, es: 'Normales, mirada tranquila', en: 'Average, a calm gaze',
          esR: 'Espíritu estable. Ni te consumes ni te enciendes de más. La mayoría de las lecturas caen aquí.',
          enR: 'A stable spirit. You neither burn out nor overheat. Most readings land here.' },
        { s: 0, es: 'Cansados, apagados o con la mirada huidiza', en: 'Tired, dull or with a darting gaze',
          esR: 'Es el rasgo MÁS reversible de toda la lectura y por eso el más importante de los tres. Un ojo apagado no dice quién eres: dice cómo estás. Descanso, resolver lo que traes pendiente, y vuelve.',
          enR: 'It is the MOST reversible feature in the whole reading and therefore the most important of the three. A dull eye does not say who you are: it says how you are. Rest, resolve what is pending, and come back.' }
      ] },

    { pal: 'fumu', esQ: 'Los dos montes justo sobre las cejas:', enQ: 'The two mounds just above the eyebrows:',
      opts: [
        { s: 2, es: 'Notorios y parejos los dos', en: 'Noticeable and even on both sides',
          esR: 'Padres presentes y una base temprana sólida. Arrancaste con algo debajo de los pies, aunque no fuera dinero.',
          enR: 'Present parents and a solid early base. You started with something under your feet, even if it was not money.' },
        { s: 1, es: 'Suaves o poco marcados', en: 'Soft or barely marked',
          esR: 'Relación con los padres correcta pero no determinante. Te hiciste más solo de lo que reconoces.',
          enR: 'A decent but not defining relationship with your parents. You made yourself more alone than you admit.' },
        { s: 0, es: 'Uno más marcado que el otro, o ninguno', en: 'One more marked than the other, or neither',
          esR: 'Desbalance entre las dos figuras: uno pesó mucho y el otro faltó. Es el rasgo que más se repite en gente que construyó todo desde cero, y explica por qué te cuesta pedir.',
          enR: 'An imbalance between the two figures: one weighed heavily and the other was missing. It is the feature that repeats most in people who built everything from zero, and it explains why asking is hard for you.' }
      ] },

    { pal: 'fu', esQ: 'Tu boca, en reposo:', enQ: 'Your mouth, at rest:',
      opts: [
        { s: 2, es: 'Comisuras hacia arriba, labios de buen grosor', en: 'Corners turned up, lips of good thickness',
          esR: 'Boca de fortuna. Comes bien, hablas bien y la gente te cree. Las comisuras hacia arriba en reposo son de los rasgos más afortunados del rostro entero: es alegría de fábrica.',
          enR: 'A mouth of fortune. You eat well, speak well and people believe you. Corners turned up at rest are one of the luckiest features on the whole face: it is factory-installed cheer.' },
        { s: 1, es: 'Recta, de grosor medio', en: 'Straight, medium thickness',
          esR: 'Mides lo que dices. Ni encantador ni cortante — te ganas la credibilidad con hechos, no con la palabra.',
          enR: 'You measure what you say. Neither charming nor cutting — you earn credibility with facts, not with words.' },
        { s: 0, es: 'Comisuras caídas o labios muy delgados', en: 'Corners turned down, or very thin lips',
          esR: 'Cargas más de lo que dices. La comisura caída en reposo es cansancio acumulado, no amargura de carácter — y se mueve. Los labios delgados dan precisión al hablar y sequedad al querer: cuida cómo suenas con los tuyos.',
          enR: 'You carry more than you say. Corners turned down at rest are accumulated fatigue, not bitterness of character — and they move. Thin lips give precision in speech and dryness in affection: watch how you sound to your own people.' }
      ] },

    { pal: 'nu', esQ: 'Tus orejas, comparadas con la línea de ceja y nariz:', enQ: 'Your ears, compared with the brow and nose line:',
      opts: [
        { s: 2, es: 'Grandes, con lóbulo carnoso, pegadas a la cabeza', en: 'Large, with a fleshy lobe, close to the head',
          esR: 'Las orejas se leen de los 1 a los 14 años: hablan de tu infancia y de tu riñón. Grandes y con lóbulo: base fuerte, buena herencia física y longevidad. El lóbulo carnoso es el signo de fortuna más citado de todo el Mian Xiang.',
          enR: 'Ears are read from ages 1 to 14: they speak of your childhood and your kidneys. Large with a lobe: a strong base, good physical inheritance and longevity. The fleshy lobe is the most cited fortune sign in all of Mian Xiang.' },
        { s: 1, es: 'Normales', en: 'Average',
          esR: 'Infancia sin sobresaltos ni privilegios. Constitución media.',
          enR: 'A childhood without upheaval or privilege. An average constitution.' },
        { s: 0, es: 'Pequeñas, sin lóbulo o muy separadas', en: 'Small, lobeless or sticking out',
          esR: 'Infancia con más movimiento del debido, o poca protección temprana. Las orejas separadas dan independencia precoz: te fuiste antes, mental o físicamente. Cuida riñón, oído y descanso.',
          enR: 'A childhood with more movement than it should have had, or little early protection. Ears that stick out give precocious independence: you left early, mentally or physically. Look after kidneys, hearing and rest.' }
      ] },

    // ── Piezas que faltaban ──────────────────────────────────────────
    { pal: 'quan', esQ: 'Tus pómulos, tocándolos con los dedos:', enQ: 'Your cheekbones, feeling them with your fingers:',
      opts: [
        { s: 2, es: 'Altos, anchos y bien cubiertos de carne', en: 'High, wide and well covered with flesh',
          esR: 'El hueso del poder. Los pómulos miden <strong>autoridad y capacidad de mandar</strong>: cuánta gente te hace caso. Altos y carnosos es el ideal — mandas sin tener que imponerte, y aguantas la responsabilidad. En la lectura por edades gobiernan tus 46 y 47 años.',
          enR: 'The bone of power. Cheekbones measure <strong>authority and the ability to command</strong>: how many people follow you. High and fleshy is the ideal — you lead without having to impose, and you carry responsibility well. In the age map they govern your years 46 and 47.' },
        { s: 1, es: 'De relieve normal', en: 'Of normal relief',
          esR: 'Autoridad la justa: mandas sobre lo tuyo y no buscas mandar sobre más. Es lo más común y lo menos problemático.',
          enR: 'Just enough authority: you command what is yours and do not seek more. The most common and the least troublesome.' },
        { s: 0, es: 'Huesudos y salidos sin carne encima, o muy planos', en: 'Bony and protruding with no flesh, or very flat',
          esR: 'Los dos extremos cuestan. <strong>Huesudos sin carne</strong>: quieres mandar más de lo que puedes sostener, y la tradición avisa de choques con quien tiene poder — se suaviza escogiendo mejor las batallas. <strong>Planos</strong>: te cuesta que te hagan caso aunque tengas razón; tu vía es la influencia, no el mando.',
          enR: 'Both extremes cost. <strong>Bony with no flesh</strong>: you want to command more than you can sustain, and tradition warns of clashes with the powerful — it eases by picking your battles. <strong>Flat</strong>: getting people to listen is hard even when you are right; your route is influence, not command.' }
      ] },

    { pal: 'nan', esQ: 'El surco vertical entre tu nariz y tu labio (el filtrum):', enQ: 'The vertical groove between your nose and lip (the philtrum):',
      opts: [
        { s: 2, es: 'Largo, marcado y ancho abajo', en: 'Long, well defined and wider at the bottom',
          esR: 'El 人中 es de los rasgos más valorados del rostro: mide <strong>vitalidad, descendencia y longevidad</strong>. Largo y ancho hacia abajo es el ideal clásico — reservas profundas, fertilidad y una vejez con fuerza. Gobierna tus 51 a 55 años, que suelen ser buenos.',
          enR: 'The 人中 is one of the most valued features of the face: it measures <strong>vitality, descendants and longevity</strong>. Long and widening downward is the classical ideal — deep reserves, fertility and a strong old age. It governs your years 51 to 55, which tend to be good.' },
        { s: 1, es: 'De largo normal y bien visible', en: 'Of normal length and clearly visible',
          esR: 'Vitalidad correcta. Ni reserva extraordinaria ni carencia. Los años 51 a 55 pasan sin sobresaltos.',
          enR: 'Sound vitality. Neither extraordinary reserve nor lack. Your years 51 to 55 pass without upheaval.' },
        { s: 0, es: 'Corto, plano o casi invisible', en: 'Short, flat or almost invisible',
          esR: 'Reserva de fondo más corta: te agotas antes de lo que crees y recuperarte te lleva más. No es una sentencia sobre tener hijos — es un aviso sobre <em>administrar la energía</em>. El descanso, en tu caso, no es lujo: es mantenimiento.',
          enR: 'A shorter deep reserve: you run out sooner than you think and recovery takes longer. It is not a verdict on having children — it is a warning about <em>managing energy</em>. Rest, in your case, is not a luxury: it is maintenance.' }
      ] },

    { pal: 'nu', esQ: 'Las dos líneas que bajan desde las aletas de la nariz rodeando la boca (法令):', enQ: 'The two lines running from the nose wings around the mouth (法令):',
      opts: [
        { s: 2, es: 'Claras, largas y bien abiertas', en: 'Clear, long and well spread',
          esR: 'Las líneas de la autoridad. Se leen <strong>después de los 40</strong>: antes de esa edad no deberían estar marcadas. Claras y abiertas significan mando reconocido, oficio propio y una carrera que dura. Gobiernan tus 56 y 57.',
          enR: 'The lines of authority. They are read <strong>after 40</strong>: before that age they should not be marked. Clear and spread means recognised command, a trade of your own and a career that lasts. They govern your years 56 and 57.' },
        { s: 1, es: 'Apenas insinuadas, o no las tengo aún', en: 'Barely there, or I do not have them yet',
          esR: 'Si tienes menos de 40, es exactamente lo que debe ser. Si ya los pasaste, indica que todavía no has tomado del todo el mando de tu propio oficio — y es de las cosas que sí se pueden cambiar a esa edad.',
          enR: 'If you are under 40, this is exactly as it should be. If you are past it, it indicates you have not fully taken command of your own trade — and that is one of the things that can still be changed at that age.' },
        { s: 0, es: 'Muy cerradas, o una entra hacia la boca', en: 'Very narrow, or one runs into the mouth',
          esR: 'Cerradas aprietan: autoridad que se ejerce con rigidez y un oficio que encierra en vez de sostener. La que entra a la boca tiene nombre propio, 螣蛇入口, y la tradición la asocia con problemas de alimentación y con hablar de más en el trabajo. Se compensa abriendo campo: delegar y no hacerlo todo tú.',
          enR: 'Narrow lines squeeze: authority exercised with rigidity and a trade that confines rather than supports. The one running into the mouth has its own name, 螣蛇入口, and tradition links it to eating problems and to talking too much at work. It is offset by opening ground: delegating and not doing everything yourself.' }
      ] },

    { pal: 'nu', esQ: 'Tu mentón, visto de frente y de perfil:', enQ: 'Your chin, seen head-on and in profile:',
      opts: [
        { s: 2, es: 'Ancho, lleno y ligeramente redondeado', en: 'Wide, full and slightly rounded',
          esR: 'El 地阁 es la tierra del rostro: <strong>la cosecha</strong>. Ancho y lleno anuncia una vejez con casa, con recursos y con gente alrededor. Gobierna de los 61 a los 70, y en la lectura clásica un buen mentón vale más que una buena frente — porque llega al final, cuando ya no hay tiempo de corregir.',
          enR: 'The 地阁 is the earth of the face: <strong>the harvest</strong>. Wide and full announces an old age with a home, with resources and with people around. It governs ages 61 to 70, and in classical reading a good chin is worth more than a good forehead — because it arrives at the end, when there is no time left to correct.' },
        { s: 1, es: 'De tamaño proporcionado', en: 'Proportionate',
          esR: 'Vejez tranquila y a la medida de lo que hayas sembrado. El mentón no decide; acompaña.',
          enR: 'A calm old age, in proportion to what you sowed. The chin does not decide; it accompanies.' },
        { s: 0, es: 'Estrecho, puntiagudo o retraído', en: 'Narrow, pointed or receding',
          esR: 'La cosecha pide construirse a propósito. Un mentón corto no quita valor a la vida — quita <em>colchón</em> al final de ella. La lectura útil es de planificación: lo que montes que no dependa de tu presencia física es lo que te va a sostener después de los 60.',
          enR: 'The harvest has to be built deliberately. A short chin takes nothing from the value of a life — it takes away the <em>cushion</em> at the end of it. The useful reading is about planning: whatever you build that does not depend on your physical presence is what will hold you after 60.' }
      ] }
  ];

  // Clave de rasgo por índice de pregunta, en el mismo orden que Q. Sirve para
  // que el mapa de edades pueda enlazar el año que vives con lo que
  // contestaste de ese punto exacto de la cara.
  var FQ = ['forma', 'frente', 'entrecejo', 'cejas', 'parpado', 'sienes', 'puente',
    'punta', 'aletas', 'colaojo', 'bajoojo', 'mandibula', 'ojos', 'fortuna',
    'boca', 'orejas', 'pomulos', 'filtrum', 'faling', 'menton'];

  // ═══════════════════════════════════════════════════════════════════
  //  TRES PISOS — 三停
  // ═══════════════════════════════════════════════════════════════════

  var ZONE = {
    1: { cn: '上停', es: 'Piso superior', en: 'Upper level', age: '15 – 30',
      esD: 'Frente y cejas. La herencia, lo que te dieron y cómo arrancaste.', enD: 'Forehead and brows. Inheritance, what you were given and how you started.' },
    2: { cn: '中停', es: 'Piso medio', en: 'Middle level', age: '31 – 50',
      esD: 'Ojos, nariz y pómulos. Tu esfuerzo, tu dinero y tu poder de acción.', enD: 'Eyes, nose and cheekbones. Your effort, your money and your power to act.' },
    3: { cn: '下停', es: 'Piso inferior', en: 'Lower level', age: '51 +',
      esD: 'Boca, mandíbula y mentón. La cosecha, la vejez y la gente que te acompaña.', enD: 'Mouth, jaw and chin. The harvest, old age and the people around you.' }
  };

  function zoneVerdict(z, pct, en) {
    if (pct >= 0.7) return en
      ? 'This is your strongest stretch. Everything you plant here compounds — do not waste it waiting for a better moment.'
      : 'Es tu tramo más fuerte. Todo lo que siembres aquí compone — no lo desperdicies esperando un momento mejor.';
    if (pct >= 0.4) return en
      ? 'A workable stretch. Nothing is handed to you and nothing blocks you; the result matches what you put in.'
      : 'Un tramo trabajable. Ni te regalan nada ni te frenan; el resultado se parece a lo que le metas.';
    return en
      ? 'The demanding stretch. Not a bad life — a life where this period asks for more effort than the others. Plan around it instead of fighting it.'
      : 'El tramo exigente. No es una mala vida — es una vida donde este periodo pide más esfuerzo que los otros. Planea alrededor en vez de pelearte con él.';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  DIAGRAMA DEL ROSTRO — SVG
  // ═══════════════════════════════════════════════════════════════════
  //  Aquí NO se usa un PNG como en la mano: el rostro va dibujado en SVG.
  //  Una cara de frente es simétrica y sigue proporciones fijas (los tres
  //  pisos son tercios iguales), así que se puede construir, y eso da una
  //  ventaja que ninguna imagen importada tiene: como las cejas, los ojos y
  //  la nariz están puestos aquí, los palacios quedan anclados POR
  //  CONSTRUCCIÓN. No hay que medir dónde cae el puente de la nariz.
  //
  //  De paso pesa 7 KB en vez de 120, no pixela a ningún tamaño y hereda el
  //  color del tema sin el truco de la máscara.
  //
  //  Proporciones: nacimiento del pelo y=430 · cejas y=530 · base de la
  //  nariz y=800 · mentón y=996. Los tres pisos salen de ahí.

  var FW = 900, FH = 1200;

  var FACE = [
    // óvalo de la cabeza
    '<path d="M450 156 C 646 156 700 336 700 568 C 700 770 602 934 450 996 C 298 934 200 770 200 568 C 200 336 254 156 450 156 Z"/>',
    // nacimiento del pelo: arco alto, sienes descubiertas a propósito —
    // en la frente viven cinco de los doce palacios.
    '<path d="M268 430 C 316 322 584 322 632 430"/>',
    // orejas
    '<path d="M202 556 C 152 544 136 630 152 700 C 163 754 194 770 210 758"/>',
    '<path d="M698 556 C 748 544 764 630 748 700 C 737 754 706 770 690 758"/>',
    // cejas
    '<path d="M262 552 C 308 514 374 508 414 530"/>',
    '<path d="M638 552 C 592 514 526 508 486 530"/>',
    // ojos
    '<path d="M270 612 C 302 578 354 578 386 612 C 354 642 302 642 270 612 Z"/>',
    '<path d="M630 612 C 598 578 546 578 514 612 C 546 642 598 642 630 612 Z"/>',
    // nariz: puente, punta y las dos aletas
    '<path d="M424 606 C 416 668 408 714 400 750"/>',
    '<path d="M476 606 C 484 668 492 714 500 750"/>',
    '<path d="M400 750 C 392 782 420 796 450 796 C 480 796 508 782 500 750"/>',
    '<path d="M400 756 C 376 762 368 786 384 800"/>',
    '<path d="M500 756 C 524 762 532 786 516 800"/>',
    // boca
    '<path d="M372 874 C 404 850 426 864 450 864 C 474 864 496 850 528 874"/>',
    '<path d="M372 874 C 404 906 496 906 528 874"/>'
  ].join('');

  var IRIS = '<circle class="mx-iris" cx="328" cy="612" r="16"/><circle class="mx-iris" cx="572" cy="612" r="16"/>';

  // Marcadores del mapa final. Verificados con isPointInFill contra el óvalo:
  // los 13 caben dentro de la cara y ninguno se encima con otro.
  // 父母宫 va partido en dos (padre y madre) porque son los dos montes.
  var FGEO = {
    guan:   { x: 449, y: 397, r: 38, cn: '官' },
    fu:     { x: 325, y: 431, r: 32, cn: '福' },
    qian:   { x: 573, y: 431, r: 32, cn: '迁' },
    fumu_i: { x: 357, y: 497, r: 30, cn: '父' },
    fumu_d: { x: 541, y: 497, r: 30, cn: '母' },
    xiong:  { x: 292, y: 545, r: 26, cn: '兄' },
    ming:   { x: 449, y: 555, r: 32, cn: '命' },
    tian:   { x: 334, y: 584, r: 24, cn: '田' },
    // La cola del ojo va FUERA del ojo, hacia la sien: el ojo derecho termina
    // en x=630, así que el marcador va en 640. Antes estaba en 604 y caía
    // encima del ojo, señalando lo que no era.
    qi:     { x: 640, y: 604, r: 26, cn: '妻' },
    ji:     { x: 449, y: 645, r: 26, cn: '疾' },
    nan:    { x: 330, y: 684, r: 28, cn: '男' },
    cai:    { x: 449, y: 779, r: 34, cn: '财' },
    quan_i: { x: 278, y: 720, r: 30, cn: '颧' },
    quan_d: { x: 612, y: 712, r: 30, cn: '颧' },
    ren:    { x: 449, y: 838, r: 18, cn: '人' },
    nu:     { x: 558, y: 886, r: 28, cn: '奴' },
    di:     { x: 449, y: 944, r: 32, cn: '地' }
  };
  // El mapa usa 13 marcadores pero los palacios del cuestionario son 12:
  // 父母宫 se pinta en sus dos mitades con el mismo puntaje.
  var FGEO_OF = { fumu: ['fumu_i', 'fumu_d'] };

  // Qué se enciende en cada pregunta. Va por índice y NO coincide siempre con
  // el marcador del mapa: la pregunta de los ojos señala el ojo entero, la de
  // la boca señala la boca, y la de las orejas señala la oreja — ninguno de
  // los tres es un círculo del mapa.
  //  Las coordenadas están contrastadas con la geometría real de los rasgos
  //  dibujados arriba: ojo izquierdo x 270–386 (cola exterior en 270), ojo
  //  derecho 514–630 (cola en 630), ceja izquierda 262–414 (centro 338),
  //  ceja derecha 486–638 (centro 562), oreja izquierda 136–210 (centro 173),
  //  oreja derecha 690–764 (centro 727).
  var HL = [
    null,                             //  0 forma del rostro: no señala un punto
    [[449, 397, 40]],                 //  1 frente
    [[449, 555, 34]],                 //  2 entrecejo
    [[338, 536, 40], [562, 536, 40]], //  3 cejas — las dos
    [[334, 584, 26]],                 //  4 párpado superior
    [[573, 431, 34], [325, 431, 34]], //  5 sienes — las dos
    [[449, 645, 28]],                 //  6 puente de la nariz
    [[449, 779, 32]],                 //  7 punta de la nariz
    [[386, 784, 28], [514, 784, 28]], //  8 aletas — las dos
    [[640, 604, 26], [260, 604, 26]], //  9 cola del ojo — fuera del ojo
    [[328, 684, 30], [572, 684, 30]], // 10 bajo los ojos
    [[551, 886, 36], [349, 886, 36]], // 11 mandíbula
    [[328, 612, 46], [572, 612, 46]], // 12 los ojos
    [[357, 497, 32], [541, 497, 32]], // 13 montes sobre las cejas
    [[450, 874, 46]],                 // 14 boca
    [[173, 652, 44], [727, 652, 44]], // 15 orejas
    [[288, 706, 38], [612, 706, 38]], // 16 pómulos
    [[450, 834, 22]],                 // 17 filtrum
    [[378, 846, 30], [522, 846, 30]], // 18 法令
    [[450, 944, 36]]                  // 19 mentón
  ];

  var MX_COL = { 2: '#5bcc8a', 1: '#5aaaf0', 0: '#e0a04a' };

  // Los tres pisos, como líneas punteadas sobre el mapa.
  var PISOS = '<line class="mx-lvl" x1="248" y1="452" x2="652" y2="452"/>' +
    '<line class="mx-lvl" x1="212" y1="548" x2="688" y2="548"/>' +
    '<line class="mx-lvl" x1="252" y1="806" x2="648" y2="806"/>';

  // o = { hl: índice de pregunta | null, scores: {clave:0|1|2} | null,
  //       pisos: bool, clickable: bool }
  function faceSVG(o) {
    o = o || {};
    var s = '<svg class="mx-svg" viewBox="0 0 ' + FW + ' ' + FH + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    s += '<g class="mx-face">' + FACE + '</g>' + IRIS;
    if (o.pisos) s += PISOS;

    if (o.hl != null && HL[o.hl]) {
      // Durante la pregunta se dibuja SOLO lo que se pregunta. Con los doce
      // marcadores a la vez la zona del ojo se satura y deja de señalar nada.
      HL[o.hl].forEach(function (m) {
        s += '<circle class="mx-hl" cx="' + m[0] + '" cy="' + m[1] + '" r="' + m[2] + '"/>';
      });
    }

    if (o.scores) {
      Object.keys(FGEO).forEach(function (k) {
        var g = FGEO[k];
        // el marcador partido hereda el puntaje de su palacio
        var src = k;
        // Marcadores partidos en dos mitades, o con nombre distinto al palacio
        if (k === 'fumu_i' || k === 'fumu_d') src = 'fumu';
        else if (k === 'quan_i' || k === 'quan_d') src = 'quan';
        else if (k === 'ren') src = 'nan';        // el filtrum puntúa con 男女宫
        else if (k === 'di') src = 'nu';          // el mentón, con 奴仆宫
        var sc = o.scores[src];
        var col = (sc != null) ? MX_COL[sc] : null;
        var click = o.clickable ? ' onclick="baziRostroJump(\'' + src + '\')" role="button"' : '';
        s += '<g class="mx-gong' + (col ? ' scored' : '') + '"' + click + '>';
        s += '<circle cx="' + g.x + '" cy="' + g.y + '" r="' + g.r + '"' +
          (col ? ' style="stroke:' + col + ';fill:' + col + '22;"' : '') + '/>';
        s += '<text x="' + g.x + '" y="' + (g.y + 11) + '" text-anchor="middle"' +
          (col ? ' style="fill:' + col + ';"' : '') + '>' + g.cn + '</text></g>';
      });
    }
    s += '</svg>';
    return s;
  }

  window.baziRostroJump = function (k) {
    var el = document.querySelector('[data-pal="' + k + '"]');
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('flash');
    setTimeout(function () { el.classList.remove('flash'); }, 1400);
  };

  // ═══════════════════════════════════════════════════════════════════
  //  ESTADO
  // ═══════════════════════════════════════════════════════════════════

  var _ans = null, _step = 0;

  function load() {
    try { var r = localStorage.getItem(STORE); return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }
  function save(a) { try { localStorage.setItem(STORE, JSON.stringify(a)); } catch (e) { } }

  window.baziRostroAnswer = function (i) {
    if (!_ans) _ans = [];
    _ans[_step] = i;
    if (_step < Q.length - 1) { _step++; renderQ(); }
    else { save(_ans); renderResult(); }
  };
  window.baziRostroBack = function () { if (_step > 0) { _step--; renderQ(); } else renderIntro(); };
  window.baziRostroStart = function () { _ans = []; _step = 0; renderQ(); };
  window.baziRostroRedo = function () { _ans = []; _step = 0; renderQ(); };

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  function renderIntro() {
    var box = $('rostroContent'); if (!box) return;
    var en = EN(); var saved = load();
    var h = '';
    h += '<div class="card mx-intro">' +
      '<div class="mx-face">面</div>' +
      '<div class="ys-kicker" style="text-align:center;">面相 · Mian Xiang ' + IB('mianxiang') + '</div>' +
      '<div class="mx-lead">' + (en
        ? 'The face is the other half of the Chinese craft. It reads what the chart cannot: not what you were born with, but what you have done with it — and it changes as you do.'
        : 'El rostro es la otra mitad del oficio chino. Lee lo que la carta no puede: no con qué naciste, sino qué has hecho con ello — y cambia conforme tú cambias.') + '</div>' +
      '<div class="mx-note">' + (en
        ? 'You will need a mirror and good light, five minutes, and no makeup or fringe covering the forehead. Fifteen questions. Nothing is uploaded anywhere — the answers stay on this phone.'
        : 'Vas a necesitar un espejo con buena luz, cinco minutos, y ni maquillaje ni fleco tapando la frente. Quince preguntas. No se sube nada a ningún lado — las respuestas se quedan en este teléfono.') + '</div>' +
      '<button class="mx-btn" onclick="baziRostroStart()">' + (en ? 'Start the reading' : 'Empezar la lectura') + '</button>' +
      (saved ? '<button class="mx-btn ghost" onclick="baziRostroShowSaved()">' + (en ? 'See my last reading' : 'Ver mi última lectura') + '</button>' : '') +
      '</div>';

    h += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'What gets read' : 'Qué se lee') + ' · 十二宫 ' + IB('doce-palacios') + '</div>' +
      faceSVG({ scores: {} }) +
      '<div class="mx-cap">' + (en
        ? 'The twelve palaces. During the reading each one lights up on its own.'
        : 'Los doce palacios. Durante la lectura cada uno se enciende por separado.') + '</div>';
    Object.keys(PAL).forEach(function (k) {
      var p = PAL[k];
      h += '<div class="mx-pal-row"><span class="mx-pal-cn">' + p.cn + '</span>' +
        '<div><b>' + esc(en ? p.en : p.es) + '</b><i>' + esc(en ? p.enW : p.esW) + '</i></div></div>';
    });
    h += '</div>';
    box.innerHTML = h;
  }

  window.baziRostroShowSaved = function () { _ans = load() || []; renderResult(); };

  function renderQ() {
    var box = $('rostroContent'); if (!box) return;
    var en = EN(); var q = Q[_step]; var p = q.pal ? PAL[q.pal] : null;
    var pct = Math.round(((_step) / Q.length) * 100);
    // La pregunta de la forma no pertenece a ningún palacio: lleva su propio
    // rótulo en vez del nombre de uno.
    var rotulo = p ? (p.cn + ' ' + esc(en ? p.en : p.es))
      : ('五行面型 ' + (en ? 'Face shape' : 'Forma del rostro'));
    var h = '';
    h += '<div class="mx-prog"><i style="width:' + pct + '%;"></i></div>';
    h += '<div class="mx-count">' + (_step + 1) + ' / ' + Q.length + ' · ' + rotulo + '</div>';
    h += '<div class="card mx-qcard">';
    // Solo se enciende lo que esta pregunta pide mirar.
    h += faceSVG({ hl: _step });
    h += '<div class="mx-q">' + esc(en ? q.enQ : q.esQ) + '</div>';
    q.opts.forEach(function (o, i) {
      h += '<div class="mx-opt" onclick="baziRostroAnswer(' + i + ')">' +
        '<span class="mx-opt-t">' + esc(en ? o.en : o.es) + '</span>' +
        '<span class="mx-opt-a">›</span></div>';
    });
    h += '</div>';
    h += '<div class="mx-back" onclick="baziRostroBack()">‹ ' + (en ? 'Back' : 'Atrás') + '</div>';
    box.innerHTML = h;
    var scr = $('scr-rostro'); if (scr) scr.scrollTop = 0;
  }

  function renderResult() {
    var box = $('rostroContent'); if (!box) return;
    var en = EN();
    if (!_ans || _ans.length < Q.length) { renderIntro(); return; }

    // Puntajes por piso y por palacio
    var zs = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
    var palScore = {};
    Q.forEach(function (q, i) {
      var o = q.opts[_ans[i]]; if (!o) return;
      if (!q.pal || o.s == null) return;          // la forma del rostro no puntúa
      var z = PAL[q.pal].zone;
      zs[z][0] += o.s; zs[z][1] += 2;
      if (!palScore[q.pal]) palScore[q.pal] = [0, 0];
      palScore[q.pal][0] += o.s; palScore[q.pal][1] += 2;
    });

    var h = '';

    // ── La forma del rostro, antes que nada ────────────────────────
    var forma = Q[0].opts[_ans[0]];
    if (forma && forma.v && CARA5[forma.v]) {
      var cf = CARA5[forma.v], hex = EL_HEX_MX[forma.v];
      h += '<div class="card mx-shape" style="border-color:' + hex + '55;">' +
        '<div class="ys-kicker">' + (en ? 'The shape of your face' : 'La forma de tu rostro') + ' · 五行面型 ' + IB('cinco-rostros') + '</div>' +
        '<div class="mx-shape-n" style="color:' + hex + ';">' + esc(en ? cf.enN : cf.esN) +
        ' <span>' + cf.cn + '</span></div>' +
        '<div class="mx-shape-d">' + esc(en ? cf.en : cf.es) + '</div>' +
        '</div>';
    }

    // ── El ojo: pesa la mitad de la lectura ────────────────────────
    var eyeIdx = FQ.indexOf('ojos');
    var eye = Q[eyeIdx].opts[_ans[eyeIdx]];
    h += '<div class="card mx-eye">' +
      '<div class="ys-kicker">' + (en ? 'The spirit' : 'El espíritu') + ' · 神 ' + IB('mx-shen') + '</div>' +
      '<div class="mx-eye-txt">' + esc(en ? eye.enR : eye.esR) + '</div>' +
      '</div>';

    // ── Tres pisos ─────────────────────────────────────────────────
    h += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'The three levels' : 'Los tres pisos') + ' · 三停 ' + IB('tres-pisos') + '</div>' +
      '<div class="ys-sub" style="margin-bottom:11px;">' + (en
        ? 'The face divides into three floors and each governs a third of life. Yours are not equal — that is the point.'
        : 'El rostro se divide en tres pisos y cada uno gobierna un tercio de la vida. Los tuyos no son iguales — de eso se trata.') + '</div>';
    [1, 2, 3].forEach(function (z) {
      var pct = zs[z][1] ? zs[z][0] / zs[z][1] : 0;
      var cls = pct >= 0.7 ? 'strong' : pct >= 0.4 ? 'mid' : 'soft';
      h += '<div class="mx-zone ' + cls + '">' +
        '<div class="mx-zone-head"><b>' + esc(en ? ZONE[z].en : ZONE[z].es) + ' ' + ZONE[z].cn + '</b>' +
        '<span>' + ZONE[z].age + '</span></div>' +
        '<div class="mx-zone-bar"><i style="width:' + Math.round(pct * 100) + '%;"></i></div>' +
        '<div class="mx-zone-d">' + esc(en ? ZONE[z].enD : ZONE[z].esD) + '</div>' +
        '<div class="mx-zone-v">' + zoneVerdict(z, pct, en) + '</div>' +
        '</div>';
    });
    h += '</div>';

    // ── Mapa del rostro ────────────────────────────────────────────
    var scores = {};
    Object.keys(palScore).forEach(function (k) {
      var t = palScore[k];
      var pct = t[1] ? t[0] / t[1] : 0;
      scores[k] = pct >= 0.75 ? 2 : pct >= 0.4 ? 1 : 0;
    });
    h += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'Your face' : 'Tu rostro') + ' · 面图 ' + IB('mapa-rostro') + '</div>' +
      faceSVG({ scores: scores, pisos: true, clickable: true }) +
      '<div class="mx-legend">' +
      '<span><i style="background:#5bcc8a;"></i>' + (en ? 'Strong' : 'Fuerte') + '</span>' +
      '<span><i style="background:#5aaaf0;"></i>' + (en ? 'Even' : 'Normal') + '</span>' +
      '<span><i style="background:#e0a04a;"></i>' + (en ? 'Demanding' : 'Exigente') + '</span>' +
      '</div>' +
      '<div class="mx-cap">' + (en
        ? 'Tap a palace to jump to its reading. The dashed lines are the three levels.'
        : 'Toca un palacio para saltar a su lectura. Las punteadas son los tres pisos.') + '</div>' +
      '</div>';

    // ── El año que vives ───────────────────────────────────────────
    var cc = chart();
    var edad = edadChina(cc);
    if (edad && edad > 0 && edad < 100) {
      var tr = tramoDeEdad(edad);
      if (tr) {
        var qi = FQ.indexOf(tr.f);
        var resp = (qi >= 0 && Q[qi] && Q[qi].opts[_ans[qi]]) ? Q[qi].opts[_ans[qi]] : null;
        h += '<div class="card mx-year">' +
          '<div class="ys-kicker">' + (en ? 'The year you are living' : 'El año que vives') + ' · 百岁流年图 ' + IB('liunian') + '</div>' +
          '<div class="mx-year-age">' + edad + '</div>' +
          '<div class="mx-year-lbl">' + (en ? 'Chinese age 虚岁' : 'Edad china 虚岁') + '</div>' +
          '<div class="mx-year-pos">' + (en
            ? 'This year is governed by <b>' + tr.en.toLowerCase() + '</b> <span>' + tr.cn + '</span>'
            : 'Este año lo gobierna <b>' + tr.es.toLowerCase() + '</b> <span>' + tr.cn + '</span>') + '</div>';
        if (resp) {
          var cls2 = resp.s === 2 ? 'strong' : resp.s === 1 ? 'mid' : 'soft';
          h += '<div class="mx-year-you ' + cls2 + '">' +
            '<i>' + esc(en ? resp.en : resp.es) + '</i>' +
            esc(en ? resp.enR : resp.esR) + '</div>';
        }
        h += '<div class="mx-year-note">' + (en
          ? 'Each point of the face governs a specific year of life. That is what turns face reading into something with a date on it — and why the same face reads differently at 30 than at 50.'
          : 'Cada punto del rostro gobierna un año concreto de la vida. Es lo que convierte la lectura de rostro en algo con fecha — y por qué la misma cara se lee distinto a los 30 que a los 50.') + '</div>' +
          '</div>';
      }
    }

    // ── Palacio por palacio ────────────────────────────────────────
    h += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'Palace by palace' : 'Palacio por palacio') + ' · 十二宫 ' + IB('doce-palacios') + '</div></div>';

    Q.forEach(function (q, i) {
      if (i === eyeIdx) return;                       // ya salió arriba
      var o = q.opts[_ans[i]]; if (!o) return;
      if (!q.pal || o.s == null) return;           // la forma ya salió arriba
      var p = PAL[q.pal];
      var cls = o.s === 2 ? 'strong' : o.s === 1 ? 'mid' : 'soft';
      h += '<div class="mx-card ' + cls + '" data-pal="' + q.pal + '" data-f="' + FQ[i] + '">' +
        '<div class="mx-card-head"><span class="mx-cn">' + p.cn + '</span>' +
        '<b>' + esc(en ? p.en : p.es) + '</b></div>' +
        '<div class="mx-card-you">' + esc(en ? o.en : o.es) + '</div>' +
        '<div class="mx-card-r">' + esc(en ? o.enR : o.esR) + '</div>' +
        '</div>';
    });

    // ── Cruce con la carta BaZi, si existe ─────────────────────────
    var c = chart();
    if (c && typeof window.baziYongShen === 'function') {
      var y = window.baziYongShen(c);
      if (y) {
        var mid = zs[2][1] ? zs[2][0] / zs[2][1] : 0;
        var low = zs[3][1] ? zs[3][0] / zs[3][1] : 0;
        var up = zs[1][1] ? zs[1][0] / zs[1][1] : 0;
        var best = up >= mid && up >= low ? 1 : (mid >= low ? 2 : 3);
        h += '<div class="card">' +
          '<div class="ys-kicker">' + (en ? 'Face and chart together' : 'Rostro y carta juntos') + ' ' + IB('mx-cruce') + '</div>' +
          '<div class="mx-cross">' + (en
            ? 'Your chart says your medicine element is <b>' + y.primary + '</b>. Your face says your strongest stretch is the <b>' + ZONE[best].en.toLowerCase() + '</b> (' + ZONE[best].age + ').<br><br>Read together: the chart tells you <em>what</em> to lean on, the face tells you <em>when</em> it pays off most. If the two point at different periods, the face wins on timing — it records what has already happened to you, and the chart only records what you were handed.'
            : 'Tu carta dice que tu elemento medicina es <b>' + y.primary + '</b>. Tu rostro dice que tu tramo más fuerte es el <b>' + ZONE[best].es.toLowerCase() + '</b> (' + ZONE[best].age + ').<br><br>Leídos juntos: la carta te dice <em>en qué</em> apoyarte, el rostro te dice <em>cuándo</em> rinde más. Si los dos apuntan a periodos distintos, el rostro gana en cuestión de tiempos — él registra lo que ya te pasó, y la carta solo registra lo que te tocó de salida.') +
          '</div></div>';
      }
    }

    h += '<div class="card mx-warn">' + (en
      ? '<b>The face is not a sentence.</b> Half of what you just read moves: colour, shine, the corners of the mouth and the area under the eyes change with rest, with what you resolve and with how you live. The classics are explicit about this — 相由心生, the face is born of the heart. Come back in a year and answer again.'
      : '<b>El rostro no es una sentencia.</b> La mitad de lo que acabas de leer se mueve: el color, el brillo, las comisuras y la zona bajo los ojos cambian con el descanso, con lo que resuelvas y con cómo vivas. Los clásicos son explícitos: 相由心生, el rostro nace del corazón. Vuelve en un año y contesta de nuevo.') + '</div>';

    h += '<button class="mx-btn ghost" onclick="baziRostroRedo()">' + (en ? 'Answer again' : 'Contestar de nuevo') + '</button>';

    box.innerHTML = h;
    var scr = $('scr-rostro'); if (scr) scr.scrollTop = 0;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenRostro = function () {
    var saved = load();
    if (saved && saved.length === Q.length) { _ans = saved; renderResult(); }
    else renderIntro();
    navPush('scr-rostro', EN() ? 'Face Reading' : 'Lectura de Rostro');
  };

  var CELL = { fn: 'baziOpenRostro', icon: '👤', bg: 'rgba(226,110,150,.13)', info: 'mianxiang',
    es: 'Lectura de Rostro', en: 'Face Reading',
    sEs: 'Los doce palacios — sin hora de nacimiento', sEn: 'The twelve palaces — no birth time needed' };

  var CSS = [
    '#scr-rostro{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '#scr-rostro>div>*:last-child{margin-bottom:14px;}',
    /* Diagrama del rostro */
    '.mx-svg{display:block;width:100%;max-width:236px;height:auto;margin:6px auto 4px;}',
    '.mx-face{fill:none;stroke:var(--dim);stroke-width:9;stroke-linecap:round;stroke-linejoin:round;opacity:.72;}',
    '.mx-iris{fill:var(--dim);stroke:none;opacity:.72;}',
    '.mx-lvl{stroke:var(--gold);stroke-width:5;stroke-dasharray:14 12;opacity:.35;}',
    '.mx-hl{fill:rgba(190,140,255,.16);stroke:var(--gold);stroke-width:9;}',
    '.mx-gong circle{fill:transparent;stroke:var(--dim);stroke-width:5;stroke-dasharray:9 9;opacity:.75;}',
    '.mx-gong text{font-family:"Noto Serif SC",serif;font-size:32px;fill:var(--dim);opacity:.85;}',
    '.mx-gong.scored circle{stroke-dasharray:none;stroke-width:8;opacity:1;}',
    '.mx-gong.scored text{opacity:1;}',
    '[role="button"].mx-gong{cursor:pointer;}',
    '.mx-legend{display:flex;justify-content:center;flex-wrap:wrap;gap:13px;margin-top:8px;}',
    '.mx-legend span{display:flex;align-items:center;gap:5px;font-size:12.8px;color:var(--dim);}',
    '.mx-legend i{display:block;width:9px;height:9px;border-radius:50%;}',
    '.mx-cap{font-size:12.8px;line-height:1.5;color:var(--dim);text-align:center;margin-top:7px;}',
    '.mx-card.flash{box-shadow:0 0 0 2px var(--gold);}',
    /* Forma del rostro */
    '.mx-shape{text-align:center;}',
    '.mx-shape-n{font-size:21px;font-weight:700;line-height:1.25;margin-top:4px;}',
    '.mx-shape-n span{font-family:"Noto Serif SC",serif;font-size:17px;opacity:.75;font-weight:400;}',
    '.mx-shape-d{font-size:14.8px;line-height:1.62;color:var(--cream);opacity:.92;margin-top:7px;text-align:left;}',
    /* El año que vives */
    '.mx-year{text-align:center;border-color:var(--gold);}',
    '.mx-year-age{font-size:46px;font-weight:700;color:var(--gold);line-height:1;}',
    '.mx-year-lbl{font-size:12.4px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);margin-top:2px;}',
    '.mx-year-pos{font-size:15.2px;line-height:1.5;color:var(--cream);margin-top:10px;}',
    '.mx-year-pos b{color:var(--gold);}',
    '.mx-year-pos span{font-family:"Noto Serif SC",serif;color:var(--dim);}',
    '.mx-year-you{text-align:left;font-size:14.4px;line-height:1.6;color:var(--cream);opacity:.93;',
    'margin-top:12px;padding:10px 0 0 11px;border-top:1px solid var(--border);border-left:3px solid var(--border);}',
    '.mx-year-you.strong{border-left-color:#5bcc8a;}.mx-year-you.mid{border-left-color:#5aaaf0;}.mx-year-you.soft{border-left-color:#e0a04a;}',
    '.mx-year-you i{display:block;font-style:italic;font-size:13.2px;color:var(--dim);margin-bottom:4px;}',
    '.mx-year-note{font-size:13px;line-height:1.55;color:var(--dim);margin-top:11px;text-align:left;}',
    '.mx-intro{text-align:center;}',
    '.mx-face{font-family:"Noto Serif SC",serif;font-size:58px;line-height:1;color:var(--gold);opacity:.9;margin-bottom:6px;}',
    '.mx-lead{font-size:15px;line-height:1.62;color:var(--cream);opacity:.92;margin:10px 0;}',
    '.mx-note{font-size:13.6px;line-height:1.55;color:var(--dim);margin-bottom:14px;}',
    '.mx-btn{display:block;width:100%;background:var(--gold);color:var(--bg);border:none;border-radius:12px;padding:13px;font-size:15.5px;font-weight:700;cursor:pointer;font-family:inherit;}',
    '.mx-btn.ghost{background:transparent;color:var(--gold);border:1.5px solid var(--border);margin-top:9px;}',
    '.mx-btn:active{opacity:.75;}',
    '.mx-pal-row{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--border);}',
    '.mx-pal-row:last-child{border-bottom:none;}',
    '.mx-pal-cn{flex:0 0 42px;font-family:"Noto Serif SC",serif;font-size:16px;color:var(--gold);}',
    '.mx-pal-row b{display:block;font-size:14.6px;color:var(--cream);font-weight:700;}',
    '.mx-pal-row i{display:block;font-style:normal;font-size:13.4px;color:var(--dim);margin-top:2px;line-height:1.45;}',
    '.mx-prog{height:3px;background:var(--subtle-track,rgba(255,255,255,.08));border-radius:3px;overflow:hidden;margin:2px 0 9px;}',
    '.mx-prog i{display:block;height:100%;background:var(--gold);transition:width .28s;}',
    '.mx-count{font-size:12.8px;letter-spacing:.1em;color:var(--dim);text-transform:uppercase;margin-bottom:9px;}',
    '.mx-qcard{padding:15px 14px;}',
    '.mx-q{font-size:17px;line-height:1.45;color:var(--cream);font-weight:700;margin-bottom:13px;}',
    '.mx-opt{display:flex;align-items:center;gap:9px;border:1.5px solid var(--border);border-radius:12px;padding:12px 13px;margin-bottom:8px;cursor:pointer;background:var(--soft-bg);}',
    '.mx-opt:active{border-color:var(--gold);}',
    '.mx-opt-t{flex:1;font-size:14.8px;line-height:1.45;color:var(--cream);}',
    '.mx-opt-a{flex:0 0 auto;color:var(--gold);font-size:19px;}',
    '.mx-back{text-align:center;font-size:14px;color:var(--dim);padding:6px;cursor:pointer;}',
    '.mx-eye{border-color:var(--gold);}',
    '.mx-eye-txt{font-size:15.2px;line-height:1.62;color:var(--cream);opacity:.95;}',
    '.mx-zone{border-left:3px solid var(--border);padding:9px 0 10px 11px;margin-bottom:10px;}',
    '.mx-zone.strong{border-left-color:#5bcc8a;}.mx-zone.mid{border-left-color:#5aaaf0;}.mx-zone.soft{border-left-color:#e0a04a;}',
    '.mx-zone-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;}',
    '.mx-zone-head b{font-size:15.2px;color:var(--cream);}',
    '.mx-zone-head span{font-size:13px;color:var(--dim);white-space:nowrap;}',
    '.mx-zone-bar{height:4px;border-radius:3px;background:var(--subtle-track,rgba(255,255,255,.08));overflow:hidden;margin:7px 0 6px;}',
    '.mx-zone-bar i{display:block;height:100%;background:var(--gold);}',
    '.mx-zone-d{font-size:13.4px;color:var(--dim);line-height:1.5;}',
    '.mx-zone-v{font-size:14.2px;color:var(--cream);opacity:.9;line-height:1.55;margin-top:5px;padding-right:4px;}',
    '.mx-card{background:var(--card);border:1.5px solid var(--border);border-left-width:3px;border-radius:12px;padding:12px 13px;margin-bottom:9px;}',
    '.mx-card.strong{border-left-color:#5bcc8a;}.mx-card.mid{border-left-color:#5aaaf0;}.mx-card.soft{border-left-color:#e0a04a;}',
    '.mx-card-head{display:flex;align-items:baseline;gap:8px;}',
    '.mx-cn{font-family:"Noto Serif SC",serif;font-size:15.5px;color:var(--gold);}',
    '.mx-card-head b{font-size:15.2px;color:var(--cream);}',
    '.mx-card-you{font-size:13.4px;color:var(--dim);margin:4px 0 6px;font-style:italic;}',
    '.mx-card-r{font-size:14.5px;line-height:1.6;color:var(--cream);opacity:.92;}',
    '.mx-cross{font-size:14.6px;line-height:1.62;color:var(--cream);opacity:.92;}',
    '.mx-cross b{color:var(--gold);}',
    '.mx-warn{font-size:14.2px;line-height:1.62;color:var(--cream);opacity:.9;}',
    '.mx-warn b{color:var(--gold);}'
  ].join('');

  function boot() {
    if (!$('bazi-rostro-css')) {
      var s = document.createElement('style'); s.id = 'bazi-rostro-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-rostro')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-rostro';
      d.innerHTML = '<div id="rostroContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-rostro]')) {
      var en = EN();
      var d2 = document.createElement('div');
      d2.className = 'nav-cell';
      d2.setAttribute('data-bazi-rostro', '1');
      d2.setAttribute('onclick', 'baziOpenRostro()');
      d2.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + CELL.bg + ';">' + CELL.icon + '</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info) + '</div>' +
        '<div class="nav-cell-sub">' + (en ? CELL.sEn : CELL.sEs) + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(d2);
    }
    hookLang();
    window.baziRostroData = { Q: Q, PAL: PAL };
    window.baziRostroReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  function hookLang() {
    if (window._baziRostroLangHooked || typeof window.setLang !== 'function') return;
    window._baziRostroLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var en = EN();
        var t = document.querySelector('[data-bazi-rostro] .nav-cell-title');
        if (t) t.innerHTML = (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info);
        var s = document.querySelector('[data-bazi-rostro] .nav-cell-sub');
        if (s) s.textContent = en ? CELL.sEn : CELL.sEs;
        var scr = $('scr-rostro');
        if (scr && scr.classList.contains('active')) {
          if (_ans && _ans.length === Q.length) renderResult();
          else if (_ans) renderQ();
          else renderIntro();
        }
      } catch (e) { }
      return r;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
