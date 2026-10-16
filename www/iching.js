/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — I Ching 易经
   Oráculo de 64 hexagramas: tirada de monedas, líneas mutantes,
   hexagrama resultante y oráculo diario fijo por fecha.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang === 'en'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }

  // Trigramas por bits (de abajo hacia arriba, 1 = yang)
  var TRI = {
    '111': { i: 0, cn: '乾', sym: '☰', es: 'Cielo', en: 'Heaven' },
    '100': { i: 1, cn: '震', sym: '☳', es: 'Trueno', en: 'Thunder' },
    '010': { i: 2, cn: '坎', sym: '☵', es: 'Agua', en: 'Water' },
    '001': { i: 3, cn: '艮', sym: '☶', es: 'Montaña', en: 'Mountain' },
    '000': { i: 4, cn: '坤', sym: '☷', es: 'Tierra', en: 'Earth' },
    '011': { i: 5, cn: '巽', sym: '☴', es: 'Viento', en: 'Wind' },
    '101': { i: 6, cn: '離', sym: '☲', es: 'Fuego', en: 'Fire' },
    '110': { i: 7, cn: '兌', sym: '☱', es: 'Lago', en: 'Lake' }
  };

  // Tabla del Rey Wen: [trigrama inferior][trigrama superior]
  // Orden de índices: 0 Qian, 1 Zhen, 2 Kan, 3 Gen, 4 Kun, 5 Xun, 6 Li, 7 Dui
  var KINGWEN = [
    [1, 34, 5, 26, 11, 9, 14, 43],
    [25, 51, 3, 27, 24, 42, 21, 17],
    [6, 40, 29, 4, 7, 59, 64, 47],
    [33, 62, 39, 52, 15, 53, 56, 31],
    [12, 16, 8, 23, 2, 20, 35, 45],
    [44, 32, 48, 18, 46, 57, 50, 28],
    [13, 55, 63, 22, 36, 37, 30, 49],
    [10, 54, 60, 41, 19, 61, 38, 58]
  ];

  // [núm, chino, pinyin, español, inglés, consejo es, consejo en]
  var HEX = {
    1: ['乾', 'Qián', 'La Fuerza Creativa', 'The Creative', 'Momento de iniciativa pura. Tienes el poder; úsalo con rectitud y sin descanso. No esperes permiso.', 'A moment of pure initiative. You have the power; use it uprightly and tirelessly. Do not wait for permission.'],
    2: ['坤', 'Kūn', 'Lo Receptivo', 'The Receptive', 'No fuerces. Este es tiempo de sostener, recibir y seguir, no de liderar. La tierra gana por paciencia, no por empuje.', 'Do not force. This is a time to hold, receive and follow, not to lead. Earth wins by patience, not by push.'],
    3: ['屯', 'Zhūn', 'La Dificultad Inicial', 'Difficulty at the Beginning', 'El caos del arranque. Es normal que nada cuadre todavía. Consigue ayuda y avanza poco a poco; no abandones.', 'The chaos of the start. It is normal that nothing fits yet. Get help and advance in small steps; do not quit.'],
    4: ['蒙', 'Méng', 'La Inexperiencia', 'Youthful Folly', 'Te falta información. Busca un maestro y pregunta una sola vez, con humildad. Insistir sin escuchar te va a costar.', 'You lack information. Find a teacher and ask once, humbly. Insisting without listening will cost you.'],
    5: ['需', 'Xū', 'La Espera', 'Waiting', 'Todo está listo menos el momento. Espera con confianza y come bien mientras tanto. Adelantarte arruina lo que ya ganaste.', 'Everything is ready except the timing. Wait with confidence and take care of yourself meanwhile. Rushing ruins what you already earned.'],
    6: ['訟', 'Sòng', 'El Conflicto', 'Conflict', 'Tienes razón, pero pelear hasta el final te va a salir más caro que ceder. Busca un mediador. No lleves esto a juicio.', 'You are right, but fighting to the end will cost more than yielding. Find a mediator. Do not take this to court.'],
    7: ['師', 'Shī', 'El Ejército', 'The Army', 'Necesitas disciplina y un mando claro. Organiza a tu gente con reglas justas. Sin orden interno no ganas nada afuera.', 'You need discipline and clear command. Organize your people with fair rules. Without internal order you win nothing outside.'],
    8: ['比', 'Bǐ', 'La Unión', 'Holding Together', 'Momento de aliarte. Acércate a quien comparte tu rumbo y hazlo pronto — el que llega tarde a la alianza se queda fuera.', 'Time to ally. Move toward whoever shares your direction, and do it soon — whoever joins late is left out.'],
    9: ['小畜', 'Xiǎo Chù', 'La Fuerza Pequeña', 'Small Taming', 'Solo puedes influir un poquito por ahora. Acumula con suavidad y detalles. Nubes sin lluvia todavía: falta poco.', 'You can only influence a little for now. Accumulate gently, through details. Clouds without rain yet: it is close.'],
    10: ['履', 'Lǚ', 'El Andar', 'Treading', 'Caminas sobre terreno delicado, quizá frente a alguien poderoso. Cortesía y calma te salvan. No pises fuerte.', 'You walk on delicate ground, perhaps before someone powerful. Courtesy and calm save you. Do not stomp.'],
    11: ['泰', 'Tài', 'La Paz', 'Peace', 'Cielo y tierra en armonía: uno de los mejores momentos posibles. Todo fluye. Aprovéchalo, porque no dura para siempre.', 'Heaven and earth in harmony: one of the best possible moments. Everything flows. Use it, because it does not last forever.'],
    12: ['否', 'Pǐ', 'El Estancamiento', 'Standstill', 'Nada se comunica, nada avanza. No gastes fuerza empujando. Retírate, guarda tus recursos y espera el cambio.', 'Nothing communicates, nothing advances. Do not waste strength pushing. Withdraw, save resources and wait for the turn.'],
    13: ['同人', 'Tóng Rén', 'Comunidad', 'Fellowship', 'Se logra con gente, no solo. Une por una causa clara y abierta, no por complicidad privada.', 'This is achieved with people, not alone. Unite around a clear, open cause, not private complicity.'],
    14: ['大有', 'Dà Yǒu', 'La Gran Posesión', 'Great Possession', 'Abundancia real. Tienes de más — ahora la prueba es la generosidad y la humildad, no la acumulación.', 'Real abundance. You have plenty — now the test is generosity and humility, not accumulation.'],
    15: ['謙', 'Qiān', 'La Modestia', 'Modesty', 'El único hexagrama con las seis líneas favorables. Bájale al ego y todo se te abre. Presume y lo pierdes.', 'The only hexagram with all six lines favorable. Lower your ego and everything opens. Boast and you lose it.'],
    16: ['豫', 'Yù', 'El Entusiasmo', 'Enthusiasm', 'Contagia tu energía y la gente te sigue. Prepara con anticipación y usa música, ritmo, celebración. Cuidado con la ilusión vacía.', 'Spread your energy and people follow. Prepare ahead and use music, rhythm, celebration. Beware of empty hype.'],
    17: ['隨', 'Suí', 'El Seguimiento', 'Following', 'Adáptate a la corriente en vez de imponerte. Seguir a la persona correcta ahora vale más que liderar mal.', 'Adapt to the current instead of imposing. Following the right person now is worth more than leading badly.'],
    18: ['蠱', 'Gǔ', 'La Reparación', 'Work on the Decayed', 'Hay algo podrido que lleva tiempo ignorado — heredado o viejo. Toca repararlo desde la raíz. Es trabajo, pero se puede.', 'Something rotten has been ignored for a long time — inherited or old. It must be repaired at the root. It is work, but it can be done.'],
    19: ['臨', 'Lín', 'El Acercamiento', 'Approach', 'Una buena etapa se acerca. Avanza ahora con generosidad, pero ponle fecha: esta ventana se cierra en unos meses.', 'A good stage is approaching. Advance now with generosity, but set a date: this window closes in a few months.'],
    20: ['觀', 'Guān', 'La Contemplación', 'Contemplation', 'Observa antes de actuar. Te están mirando más de lo que crees: tu ejemplo enseña más que tus palabras.', 'Observe before acting. You are being watched more than you think: your example teaches more than your words.'],
    21: ['噬嗑', 'Shì Kè', 'La Mordedura', 'Biting Through', 'Hay un obstáculo entre tú y tu meta, y hay que morderlo. Aplica la regla con firmeza y justicia. No lo evadas.', 'There is an obstacle between you and your goal, and it must be bitten through. Apply the rule firmly and fairly. Do not dodge it.'],
    22: ['賁', 'Bì', 'La Gracia', 'Grace', 'La forma importa, pero no sustituye al fondo. Arregla la presentación — sin creer que eso resuelve lo esencial.', 'Form matters, but it does not replace substance. Fix the presentation — without believing it solves the essential.'],
    23: ['剝', 'Bō', 'La Desintegración', 'Splitting Apart', 'Algo se está cayendo y no lo puedes sostener. No inviertas más ahí. Protege lo básico y déjalo colapsar.', 'Something is falling apart and you cannot hold it. Do not invest more there. Protect the basics and let it collapse.'],
    24: ['復', 'Fù', 'El Retorno', 'Return', 'El punto más oscuro ya pasó y la luz regresa. Reinicia con calma, sin prisa. Los ciclos vuelven: este viene a favor.', 'The darkest point has passed and the light returns. Restart calmly, without rush. Cycles come back: this one comes in your favor.'],
    25: ['無妄', 'Wú Wàng', 'La Inocencia', 'Innocence', 'Actúa por lo correcto, no por cálculo. Si tu intención es limpia, sale bien. Si hay segunda intención, se te cae.', 'Act from what is right, not from calculation. If your intention is clean, it works. If there is a hidden agenda, it collapses.'],
    26: ['大畜', 'Dà Chù', 'La Gran Contención', 'Great Taming', 'Acumula fuerza y conocimiento antes de soltarlo. Contenerte ahora multiplica tu impacto después. Aliméntate de lo aprendido.', 'Accumulate strength and knowledge before releasing it. Restraining now multiplies your impact later. Feed on what you have learned.'],
    27: ['頤', 'Yí', 'La Nutrición', 'Nourishment', 'Cuida qué comes, qué lees y con quién hablas — todo eso te está formando. Y cuida cómo alimentas a otros.', 'Watch what you eat, read and who you talk to — all of it is shaping you. And watch how you feed others.'],
    28: ['大過', 'Dà Guò', 'El Exceso', 'Great Preponderance', 'La viga está a punto de quebrarse: cargas demasiado. Actúa de forma extraordinaria o suelta peso, pero no sigas igual.', 'The beam is about to break: you carry too much. Act extraordinarily or drop weight, but do not continue as you are.'],
    29: ['坎', 'Kǎn', 'Lo Abismal', 'The Abysmal', 'Peligro repetido, como agua en un barranco. La salida es la sinceridad y la constancia: fluye, no te congeles.', 'Repeated danger, like water in a ravine. The way out is sincerity and constancy: flow, do not freeze.'],
    30: ['離', 'Lí', 'Lo Adherente', 'The Clinging', 'La claridad depende de a qué te aferras, como el fuego a su leña. Depende de lo correcto y brillarás.', 'Clarity depends on what you cling to, like fire to its fuel. Depend on the right thing and you will shine.'],
    31: ['咸', 'Xián', 'El Influjo', 'Influence', 'Atracción mutua, muchas veces amorosa. Deja que pase sin manipular. Corazón vacío de agenda = influencia real.', 'Mutual attraction, often romantic. Let it happen without manipulating. A heart empty of agenda means real influence.'],
    32: ['恆', 'Héng', 'La Duración', 'Duration', 'Lo que sostiene no es la intensidad sino la constancia. Mantén el rumbo y la rutina. No cambies de plan ahorita.', 'What sustains is not intensity but constancy. Hold your course and your routine. Do not change plans right now.'],
    33: ['遯', 'Dùn', 'La Retirada', 'Retreat', 'Retirarse a tiempo no es cobardía, es estrategia. Sal con dignidad antes de que te obliguen. Guarda distancia.', 'Retreating in time is not cowardice, it is strategy. Leave with dignity before you are forced to. Keep your distance.'],
    34: ['大壯', 'Dà Zhuàng', 'El Gran Poder', 'Great Power', 'Tienes mucha fuerza ahorita — y ese es justo el riesgo. Poder sin corrección se vuelve necedad. Mídete.', 'You have great strength right now — and that is exactly the risk. Power without correctness becomes brute stubbornness. Measure yourself.'],
    35: ['晉', 'Jìn', 'El Progreso', 'Progress', 'Ascenso claro y reconocido, como el sol subiendo. Avanza con transparencia y te van a respaldar.', 'Clear, recognized advancement, like the rising sun. Move forward transparently and you will be backed.'],
    36: ['明夷', 'Míng Yí', 'La Luz Oscurecida', 'Darkening of the Light', 'Estás en un entorno hostil o injusto. Guarda tu luz, no la presumas. Sé discreto y sobrevive; ya cambiará.', 'You are in a hostile or unfair environment. Guard your light, do not display it. Be discreet and survive; it will change.'],
    37: ['家人', 'Jiā Rén', 'La Familia', 'The Family', 'Ordena tu casa y tus roles. Cada quien en su lugar, con límites claros y afecto. Lo de afuera se arregla desde adentro.', 'Put your house and roles in order. Everyone in their place, with clear boundaries and affection. What is outside is fixed from within.'],
    38: ['睽', 'Kuí', 'El Antagonismo', 'Opposition', 'Malentendidos y visiones opuestas. No busques unidad total: en asuntos chicos, la diferencia todavía sirve.', 'Misunderstandings and opposing views. Do not seek total unity: in small matters, the difference still works.'],
    39: ['蹇', 'Jiǎn', 'El Impedimento', 'Obstruction', 'Obstáculo de frente. No lo embistas: rodéalo, pide ayuda y voltea a verte a ti mismo. La salida está de lado.', 'An obstacle head-on. Do not ram it: go around, ask for help and look at yourself. The way out is to the side.'],
    40: ['解', 'Xiè', 'La Liberación', 'Deliverance', 'La tensión se rompe y el nudo se suelta. Perdona rápido, cierra pendientes y regresa a la normalidad sin revancha.', 'The tension breaks and the knot loosens. Forgive quickly, close loose ends and return to normal without revenge.'],
    41: ['損', 'Sǔn', 'La Merma', 'Decrease', 'Toca quitar, no poner. Reduce gastos, ego y compromisos. Menos, hecho con sinceridad, alcanza perfectamente.', 'It is time to remove, not add. Cut spending, ego and commitments. Less, done sincerely, is entirely enough.'],
    42: ['益', 'Yì', 'El Aumento', 'Increase', 'Tiempo de dar y de crecer al mismo tiempo. Invierte en otros y en proyectos grandes: el retorno viene. Muévete ya.', 'A time to give and grow at once. Invest in others and in big projects: the return is coming. Move now.'],
    43: ['夬', 'Guài', 'El Desbordamiento', 'Breakthrough', 'Hay que denunciar algo abiertamente y cortar por lo sano. Hazlo con la verdad de frente, sin violencia ni chisme.', 'Something must be named openly and cut cleanly. Do it with the truth up front, without violence or gossip.'],
    44: ['姤', 'Gòu', 'El Encuentro', 'Coming to Meet', 'Aparece algo o alguien tentador que parece chiquito y no lo es. No le des espacio ni poder. Ojo con esa alianza.', 'Something or someone tempting appears, looking small when it is not. Do not give it room or power. Watch that alliance.'],
    45: ['萃', 'Cuì', 'La Reunión', 'Gathering Together', 'Junta a la gente alrededor de un centro claro. Funciona, pero donde hay multitud hay que prever fricción.', 'Gather people around a clear center. It works, but where there is a crowd you must anticipate friction.'],
    46: ['升', 'Shēng', 'La Subida', 'Pushing Upward', 'Crecimiento gradual y seguro, como un brote empujando tierra. Avanza paso a paso y busca a los de arriba. Sí se puede.', 'Gradual, sure growth, like a sprout pushing through soil. Advance step by step and seek those above. It can be done.'],
    47: ['困', 'Kùn', 'La Desazón', 'Oppression', 'Agotamiento y falta de recursos. Nadie te va a creer ahorita, así que habla poco y aguanta. Esto es una etapa, no tu identidad.', 'Exhaustion and lack of resources. Nobody will believe you right now, so speak little and endure. This is a stage, not your identity.'],
    48: ['井', 'Jǐng', 'El Pozo', 'The Well', 'La fuente está pero el acceso está roto. Repara lo estructural — lo que nutre a todos — en vez de parchar la superficie.', 'The source is there but the access is broken. Repair the structural thing — what feeds everyone — instead of patching the surface.'],
    49: ['革', 'Gé', 'La Revolución', 'Revolution', 'Toca cambiar en serio, mudar de piel. Hazlo cuando ya no haya duda y explícalo bien, o te lo van a rechazar.', 'It is time for real change, to shed the skin. Do it when there is no doubt left and explain it well, or it will be rejected.'],
    50: ['鼎', 'Dǐng', 'El Caldero', 'The Cauldron', 'Transformación y cultura: se cocina algo nuevo y refinado. Rodéate de gente capaz y nutre el proyecto. Muy favorable.', 'Transformation and culture: something new and refined is cooking. Surround yourself with capable people and feed the project. Very favorable.'],
    51: ['震', 'Zhèn', 'La Conmoción', 'The Arousing', 'Un sacudón, un susto o una noticia fuerte. Asusta pero no destruye. Mantén la calma y sigue con lo tuyo.', 'A shock, a scare or heavy news. It frightens but does not destroy. Stay calm and carry on with your work.'],
    52: ['艮', 'Gèn', 'El Aquietamiento', 'Keeping Still', 'Detente de verdad. Quieto el cuerpo y quieta la cabeza. Es el momento de no hacer nada, y eso también es acción.', 'Truly stop. Still body and still mind. This is the moment to do nothing, and that too is action.'],
    53: ['漸', 'Jiàn', 'El Desarrollo', 'Development', 'Progreso lento y correcto, como el árbol en la montaña. Respeta las etapas y no te saltes pasos. Bueno para bodas.', 'Slow, correct progress, like a tree on the mountain. Respect the stages and do not skip steps. Good for marriage.'],
    54: ['歸妹', 'Guī Mèi', 'La Muchacha que se Casa', 'The Marrying Maiden', 'Entras en una posición secundaria o irregular. Sin claridad sobre tu lugar, esto termina mal. Define condiciones.', 'You are entering a secondary or irregular position. Without clarity about your place, this ends badly. Set the terms.'],
    55: ['豐', 'Fēng', 'La Plenitud', 'Abundance', 'Cumbre luminosa — y el sol al mediodía empieza a bajar. Disfruta y actúa rápido: esta cima es breve.', 'A luminous peak — and the noon sun starts to descend. Enjoy it and act fast: this summit is brief.'],
    56: ['旅', 'Lǚ', 'El Andariego', 'The Wanderer', 'Estás de paso, sin raíz. Sé discreto, trata bien a quien te recibe y no te metas en pleitos ajenos.', 'You are passing through, without roots. Be discreet, treat your hosts well and stay out of other people\'s fights.'],
    57: ['巽', 'Xùn', 'Lo Suave', 'The Gentle', 'La penetración suave y repetida gana donde la fuerza falla. Insiste con delicadeza, como el viento.', 'Gentle, repeated penetration wins where force fails. Insist delicately, like the wind.'],
    58: ['兌', 'Duì', 'Lo Sereno', 'The Joyous', 'Alegría, conversación y buen ánimo. Compartir palabra abre puertas. Cuidado con la complacencia y la adulación.', 'Joy, conversation and good spirits. Sharing words opens doors. Beware of complacency and flattery.'],
    59: ['渙', 'Huàn', 'La Disolución', 'Dispersion', 'Disuelve rigideces, rencores y bloqueos. Es momento de reconciliar y de abrir lo que estaba cerrado.', 'Dissolve rigidity, resentment and blockages. It is time to reconcile and open what was closed.'],
    60: ['節', 'Jié', 'La Restricción', 'Limitation', 'Ponte límites claros — de dinero, tiempo y energía. Limitar libera. Pero no te aprietes tanto que te ahogues.', 'Set clear limits — on money, time and energy. Limiting liberates. But do not squeeze so hard that you choke.'],
    61: ['中孚', 'Zhōng Fú', 'La Verdad Interior', 'Inner Truth', 'La sinceridad profunda convence hasta a los difíciles. Habla desde el centro, sin estrategia. Muy favorable.', 'Deep sincerity convinces even the difficult. Speak from your center, without strategy. Very favorable.'],
    62: ['小過', 'Xiǎo Guò', 'Lo Pequeño en Exceso', 'Small Preponderance', 'Momento de detalles, no de gestas. Apunta bajo y cumple. Ambición grande ahorita se estrella.', 'A time for details, not great deeds. Aim low and deliver. Big ambition right now crashes.'],
    63: ['既濟', 'Jì Jì', 'Después de la Consumación', 'After Completion', 'Ya lo lograste — y justo ahí empieza el riesgo. Todo está en orden y todo puede desordenarse. No te confíes.', 'You already achieved it — and that is exactly where the risk begins. Everything is in order and everything can unravel. Do not get comfortable.'],
    64: ['未濟', 'Wèi Jì', 'Antes de la Consumación', 'Before Completion', 'Casi, pero todavía no. Estás a un paso y ese paso importa más que todos. Cuida el final, no lo apresures.', 'Almost, but not yet. You are one step away and that step matters more than all the rest. Mind the ending, do not rush it.']
  };

  // ── Las dos capas clásicas de cada hexagrama ─────────────────────────
  //  象 LA IMAGEN  — la escena natural que forman los dos trigramas, y la
  //                 enseñanza que el sabio saca de mirarla.
  //  彖 EL JUICIO  — el texto oracular: hacia dónde tiende la situación.
  //  [imagenES, imagenEN, juicioES, juicioEN]
  var HEX_DEEP = {
    1: ['El cielo se mueve con fuerza, y no se detiene jamás. Así el hombre noble se hace fuerte a sí mismo, sin descanso y sin esperar aplauso.',
      'Heaven moves with strength and never rests. Thus the noble one makes himself strong, tirelessly and without waiting for applause.',
      'Grandeza que se abre paso. Lo que emprendas ahora echará raíz, siempre que la intención sea recta. El dragón asciende; pero recuerda que también hay un dragón que voló demasiado alto y se arrepintió.',
      'Greatness breaking through. What you begin now will take root, provided the intention is upright. The dragon rises; but remember there is also a dragon that flew too high and came to regret it.'],
    2: ['La tierra, en su condición, es entrega. Así el hombre noble sostiene el mundo exterior con la anchura de su carácter.',
      'The earth, in its condition, is devotion. Thus the noble one carries the outer world with the breadth of his character.',
      'Fortuna para quien sigue y no encabeza. Si vas delante, te pierdes; si vas detrás, encuentras dueño. Provecho en el suroeste, donde hay compañeros; en el noreste los perderás — y aun así estarás bien.',
      'Fortune for the one who follows rather than leads. Going first, you lose your way; going behind, you find a guide. Gain in the southwest, where companions are; in the northeast you will lose them — and still be well.'],
    3: ['Nubes y trueno: el mundo entero está en desorden de nacimiento. Así el hombre noble desenreda y ordena los hilos.',
      'Clouds and thunder: the whole world in the disorder of birth. Thus the noble one untangles and orders the threads.',
      'Todo comienzo es un enredo. No emprendas viaje todavía; conviene nombrar ayudantes. La hierba tierna que rompe la piedra parece débil, y sin embargo rompe la piedra.',
      'Every beginning is a tangle. Do not set out yet; it is wise to appoint helpers. The tender grass that cracks the stone seems weak, and yet it cracks the stone.'],
    4: ['Al pie de la montaña brota un manantial: agua joven que aún no sabe su camino. Así el hombre noble cultiva su carácter con actos firmes.',
      'At the foot of the mountain a spring wells up: young water that does not yet know its path. Thus the noble one cultivates character through steady deeds.',
      'No soy yo quien busca al joven necio: el joven necio me busca a mí. A la primera pregunta respondo; si insistes dos y tres veces, ya es impertinencia, y a la impertinencia no se le responde.',
      'It is not I who seek the young fool: the young fool seeks me. The first question I answer; ask twice and three times and it becomes impertinence, and impertinence gets no answer.'],
    5: ['Nubes que suben al cielo y todavía no descargan. Así el hombre noble come, bebe y está alegre mientras aguarda.',
      'Clouds rising to heaven that have not yet released their rain. Thus the noble one eats, drinks and is merry while he waits.',
      'La espera con confianza trae luz. La lluvia caerá; no la apresures con impaciencia. Provechoso atravesar las aguas grandes — pero después, no antes.',
      'Waiting with confidence brings light. The rain will fall; do not hurry it with impatience. It furthers one to cross the great water — but afterward, not before.'],
    6: ['El cielo sube y el agua baja: van en direcciones opuestas y por eso hay pleito. Así el hombre noble, en todo lo que emprende, medita bien el comienzo.',
      'Heaven rises and water sinks: they move in opposite directions, and so there is conflict. Thus the noble one carefully considers the beginning of every undertaking.',
      'Tienes razón y aun así detente a la mitad. Ver al gran hombre trae provecho; atravesar las aguas grandes, no. Ganar el pleito y perder al hermano no es ganar.',
      'You are in the right and still, halt halfway. It furthers one to see the great man; to cross the great water, it does not. To win the case and lose the brother is not winning.'],
    7: ['En medio de la tierra hay agua escondida: un ejército duerme dentro del pueblo. Así el hombre noble es generoso con la gente y así reúne multitudes.',
      'Within the earth, hidden water: an army sleeps inside the people. Thus the noble one is generous toward the people and so gathers multitudes.',
      'La disciplina necesita un jefe con años y con calma. Si el mando lo toma quien no debe, aunque la causa sea justa habrá desgracia. La victoria no la da el número, la da el orden.',
      'Discipline needs a leader with years and calm. If command falls to the wrong one, then even a just cause brings misfortune. Victory comes not from numbers but from order.'],
    8: ['Sobre la tierra hay agua, que se abraza a cada hueco. Así los reyes antiguos repartieron las tierras y se hicieron cercanos a sus vasallos.',
      'Over the earth, water, clinging into every hollow. Thus the ancient kings apportioned the lands and drew close to their people.',
      'Unirse trae ventura. Consulta el oráculo otra vez y mira si tienes constancia y firmeza; entonces no habrá falla. Los indecisos se van acercando poco a poco — pero el que llega tarde encuentra la puerta cerrada.',
      'To hold together brings good fortune. Inquire again and see whether you have constancy and firmness; then there is no blame. The uncertain gradually draw near — but whoever arrives late finds the door shut.'],
    9: ['El viento recorre el cielo, y no puede más que empujar nubes. Así el hombre noble refina la forma exterior de su carácter.',
      'The wind sweeps across the sky and can do no more than push clouds. Thus the noble one refines the outward form of his nature.',
      'Nubes densas, ninguna lluvia, y vienen de mi campo del oeste. Tu influencia todavía es pequeña: solo puedes contener con suavidad. Falta poco, pero todavía falta.',
      'Dense clouds, no rain, coming from my western fields. Your influence is still small: you can only restrain gently. It is close, but not yet.'],
    10: ['El cielo arriba, el lago abajo: cada cosa en su altura. Así el hombre noble distingue lo alto de lo bajo y asienta el ánimo del pueblo.',
      'Heaven above, the lake below: each thing at its own height. Thus the noble one distinguishes high from low and settles the people\'s hearts.',
      'Pisar la cola del tigre: no muerde. Se avanza entre el peligro cuando se avanza con cortesía y sin arrogancia. El que pisa mirando su propio pie llega entero.',
      'Treading upon the tiger\'s tail: it does not bite. One passes through danger by moving with courtesy and without arrogance. Whoever treads watching his own step arrives whole.'],
    11: ['El cielo y la tierra se unen: lo pesado baja, lo ligero sube, y en medio nace la vida. Así el soberano reparte y completa el curso de las estaciones.',
      'Heaven and earth unite: the heavy sinks, the light rises, and between them life is born. Thus the ruler divides and completes the course of the seasons.',
      'Lo pequeño se va, llega lo grande. Ventura y éxito. Todo comunica: lo de arriba escucha a lo de abajo. Guarda esto en la memoria, porque ninguna llanura queda sin cuesta y ningún ir queda sin retorno.',
      'The small departs, the great approaches. Good fortune and success. Everything communicates: what is above listens to what is below. Remember this, for no plain remains without a slope and no going remains without a return.'],
    12: ['El cielo sube, la tierra baja, y no se tocan. Así el hombre noble se repliega hacia su valor interior y no se deja tentar con honores.',
      'Heaven rises, earth sinks, and they do not meet. Thus the noble one withdraws into his inner worth and is not tempted by honors.',
      'Lo grande se va, llega lo pequeño. No hay trato posible ahora; los caminos están cerrados. No gastes fuerza empujando una puerta que no es puerta. El estancamiento tampoco es eterno.',
      'The great departs, the small approaches. No dealings are possible now; the roads are closed. Do not spend strength pushing a door that is not a door. Standstill too does not last forever.'],
    13: ['El cielo junto con el fuego, que siempre sube hacia él. Así el hombre noble ordena las estirpes y distingue las cosas.',
      'Heaven together with fire, which always rises toward it. Thus the noble one orders the clans and distinguishes things.',
      'Comunidad con los hombres en campo abierto: éxito. Lo que se hace a puerta cerrada entre pocos no llega lejos; lo que se declara a cielo abierto convoca. Provechoso atravesar las aguas grandes.',
      'Fellowship with people in the open: success. What is done behind closed doors among few goes nowhere; what is declared under open sky summons. It furthers one to cross the great water.'],
    14: ['El fuego en lo alto del cielo: la luz alcanza a todo y a todos. Así el hombre noble reprime el mal, favorece el bien y obedece la voluntad benévola del cielo.',
      'Fire high in the heavens: light reaches all things. Thus the noble one curbs evil, furthers good, and obeys the benevolent will of heaven.',
      'Gran posesión: éxito sublime. Tienes de sobra, y por eso mismo la prueba no es conseguir sino repartir. La abundancia que se guarda se pudre; la que circula se multiplica.',
      'Great possession: sublime success. You have plenty, and therefore the test is not getting but giving. Abundance hoarded rots; abundance in motion multiplies.'],
    15: ['Dentro de la tierra hay una montaña: lo altísimo escondido bajo lo llano. Así el hombre noble quita donde hay demasiado y añade donde hay poco.',
      'Within the earth, a mountain: the highest hidden beneath the level. Thus the noble one reduces what is too much and augments what is too little.',
      'La modestia abre camino. Este es el único signo donde las seis líneas son favorables. Lo que se agacha, pasa; lo que se infla, se atora. Al hombre noble que lleva su obra hasta el fin, ventura.',
      'Modesty makes a way. This is the only sign where all six lines are favorable. What bends passes through; what swells gets stuck. To the noble one who carries his work to the end, good fortune.'],
    16: ['El trueno sale de la tierra estremeciéndola: la música despierta lo dormido. Así los reyes antiguos hicieron música para honrar el mérito.',
      'Thunder bursts from the earth and shakes it: music wakes what sleeps. Thus the ancient kings made music to honor merit.',
      'Conviene nombrar ayudantes y poner ejércitos en marcha. El entusiasmo contagia y arrastra; por eso mismo hay que preparar antes de encender. El que solo se entusiasma y no prepara, se apaga primero que nadie.',
      'It furthers one to appoint helpers and set armies marching. Enthusiasm spreads and carries; for that very reason one must prepare before igniting. Whoever only gets excited and does not prepare burns out first.'],
    17: ['En medio del lago está el trueno: la fuerza descansa dentro de la calma. Así el hombre noble, al oscurecer, entra y descansa.',
      'Within the lake, thunder: force resting inside stillness. Thus the noble one goes in at nightfall and rests.',
      'Seguir tiene éxito sublime. Para que otros te sigan, primero has de saber seguir tú. Adaptarse no es rendirse: el agua toma la forma del cauce y aun así llega al mar.',
      'Following has sublime success. Before others follow you, you must know how to follow. To adapt is not to surrender: water takes the shape of the channel and still reaches the sea.'],
    18: ['Al pie de la montaña sopla el viento y todo queda revuelto. Así el hombre noble sacude a la gente y fortalece su espíritu.',
      'At the foot of the mountain, the wind blows and everything is thrown into disorder. Thus the noble one stirs the people and strengthens their spirit.',
      'Lo que se echó a perder puede repararse. Provechoso atravesar las aguas grandes. Tres días antes del comienzo, tres días después: mira bien de dónde vino el daño, o lo volverás a criar.',
      'What has spoiled can be repaired. It furthers one to cross the great water. Three days before the start, three days after: look closely at where the damage came from, or you will breed it again.'],
    19: ['Sobre el lago está la tierra que lo abraza. Así el hombre noble es inagotable en su intención de enseñar y sin límite en sostener a la gente.',
      'Over the lake, the earth that embraces it. Thus the noble one is inexhaustible in his will to teach and boundless in sustaining people.',
      'El acercamiento tiene éxito sublime. Pero al llegar el octavo mes habrá desgracia: esta ventana no queda abierta para siempre. Aprovecha mientras la primavera empuja.',
      'Approach has sublime success. But when the eighth month comes there will be misfortune: this window does not stay open. Use it while spring is still pushing.'],
    20: ['El viento corre sobre la tierra y toca todo sin tomar nada. Así los reyes antiguos visitaban las regiones, veían al pueblo y le daban enseñanza.',
      'The wind moves over the earth, touching all and taking nothing. Thus the ancient kings visited the regions, saw the people, and gave them instruction.',
      'La contemplación: se han lavado las manos, pero aún no se ha hecho la ofrenda. Es el instante de recogimiento antes del acto, y en ese instante te están mirando. Tu ejemplo enseña más que tu discurso.',
      'Contemplation: the hands have been washed, but the offering has not yet been made. It is the moment of gathering before the act, and in that moment you are being watched. Your example teaches more than your speech.'],
    21: ['El trueno y el relámpago juntos. Así los reyes antiguos afirmaron las leyes y dejaron claras las penas.',
      'Thunder and lightning together. Thus the ancient kings made the laws firm and the penalties clear.',
      'Morder a través trae éxito. Hay algo atravesado entre los dientes que impide cerrar la boca: un obstáculo, una injusticia, una mentira. No se disuelve mirándolo; hay que morderlo. Provechoso administrar justicia.',
      'Biting through brings success. Something is lodged between the teeth that keeps the mouth from closing: an obstacle, an injustice, a lie. It does not dissolve by being looked at; it must be bitten through. It furthers one to administer justice.'],
    22: ['Al pie de la montaña, el fuego: la luz no alcanza lejos pero embellece lo cercano. Así el hombre noble aclara los asuntos corrientes, y no se atreve a decidir con eso los pleitos graves.',
      'At the foot of the mountain, fire: the light does not reach far but beautifies what is near. Thus the noble one clarifies everyday matters, and does not presume to settle grave disputes with that alone.',
      'La gracia tiene éxito en lo pequeño. Adornar ayuda, pero el adorno no sostiene una casa. La forma más alta de la gracia es la sencillez, cuando el blanco basta.',
      'Grace succeeds in small things. Adornment helps, but adornment does not hold up a house. The highest grace is simplicity, when plain white is enough.'],
    23: ['La montaña descansa sobre la tierra, y se va desmoronando hacia ella. Así los de arriba aseguran su sitio siendo generosos con los de abajo.',
      'The mountain rests upon the earth and crumbles down into it. Thus those above secure their place by being generous to those below.',
      'No es propicio ir a ninguna parte. Lo que se cae se está cayendo y no lo vas a sostener con las manos. Retírate, guarda la semilla. Cuando el último fruto queda sin comer, ahí está el árbol que viene.',
      'It does not further one to go anywhere. What is falling is falling, and you will not hold it up with your hands. Withdraw and keep the seed. When the last fruit is left uneaten, there is the tree to come.'],
    24: ['El trueno dentro de la tierra: la luz regresa al punto más oscuro del año. Así los reyes antiguos cerraban los pasos en el solsticio, y los mercaderes no viajaban.',
      'Thunder within the earth: light returns at the darkest point of the year. Thus the ancient kings closed the passes at the solstice, and merchants did not travel.',
      'El retorno tiene éxito. Salir y entrar sin error; vienen amigos y no hay falla. En siete días se vuelve al camino. Lo que regresa no llega gritando: llega como un tallo bajo la nieve.',
      'Return has success. Going out and coming in without error; friends come and there is no blame. In seven days the way returns. What comes back does not arrive shouting: it arrives like a shoot beneath the snow.'],
    25: ['Bajo el cielo anda el trueno: todo recibe lo que le toca, sin cálculo. Así los reyes antiguos, ricos en virtud y acordes al tiempo, cuidaron a todos los seres.',
      'Beneath heaven, thunder rolls: all things receive what is theirs, without calculation. Thus the ancient kings, rich in virtue and in tune with the time, nurtured all beings.',
      'La inocencia trae éxito sublime. Pero al que no es recto le sobreviene desgracia, y no le conviene ir a ninguna parte. Actúa por lo que corresponde, no por lo que conviene: lo segundo se te cae en las manos.',
      'Innocence brings sublime success. But whoever is not upright meets misfortune, and it does not further him to go anywhere. Act from what is right, not from what pays: the second crumbles in your hands.'],
    26: ['El cielo dentro de la montaña: una fuerza inmensa guardada en la quietud. Así el hombre noble aprende de memoria muchos dichos antiguos y hechos del pasado, para robustecer su carácter.',
      'Heaven within the mountain: immense force held in stillness. Thus the noble one learns by heart many sayings of old and deeds of the past, to strengthen his character.',
      'Perseverar aprovecha. Comer fuera de casa trae ventura: aliméntate de lo que otros ya aprendieron. Contenerte ahora no es perder tiempo — es cargar el arco. Provechoso atravesar las aguas grandes.',
      'Perseverance furthers. Eating away from home brings good fortune: feed on what others have already learned. Restraining yourself now is not losing time — it is drawing the bow. It furthers one to cross the great water.'],
    27: ['Al pie de la montaña está el trueno: la boca abierta, quieta por fuera y viva por dentro. Así el hombre noble cuida sus palabras y es moderado en el comer y el beber.',
      'At the foot of the mountain, thunder: the open mouth, still without and alive within. Thus the noble one guards his words and is moderate in eating and drinking.',
      'Perseverar trae ventura. Mira de qué te alimentas y con qué llenas tu boca: lo que entra te forma y lo que sale te delata. Observa también a quién alimentas tú.',
      'Perseverance brings good fortune. Watch what you feed on and what fills your mouth: what goes in shapes you and what comes out betrays you. Watch also whom you feed.'],
    28: ['El lago pasa por encima de los árboles y los ahoga. Así el hombre noble, cuando se queda solo, no se aflige, y si tiene que apartarse del mundo, no se amarga.',
      'The lake rises above the trees and drowns them. Thus the noble one, when he stands alone, is unconcerned, and if he must withdraw from the world, he is not bitter.',
      'La viga maestra se comba. Hay demasiado peso en el centro y muy poco apoyo en los extremos. Es tiempo de medidas extraordinarias: no de las de siempre. Provechoso tener a dónde ir.',
      'The ridgepole sags. There is too much weight at the center and too little support at the ends. This is a time for extraordinary measures, not the usual ones. It furthers one to have somewhere to go.'],
    29: ['El agua llega una y otra vez, y siempre pasa. Así el hombre noble sostiene la virtud constante y practica el oficio de enseñar.',
      'The water comes again and again, and always passes through. Thus the noble one holds to constant virtue and practices the work of teaching.',
      'Abismo sobre abismo. Si eres sincero, tu corazón alcanza la meta aunque el cuerpo tarde. El agua no discute con el barranco: lo llena, y sigue. Actuar trae mérito.',
      'Abyss upon abyss. If you are sincere, your heart reaches the goal even if the body lags. Water does not argue with the ravine: it fills it, and moves on. Action brings merit.'],
    30: ['La claridad se levanta dos veces. Así el gran hombre, prolongando esa claridad, ilumina las cuatro regiones del mundo.',
      'Clarity rises twice. Thus the great one, continuing that clarity, illumines the four quarters of the world.',
      'Perseverar aprovecha; trae éxito. Criar la vaca trae ventura. El fuego no existe solo: depende de aquello a lo que se adhiere. Escoge bien tu leña, porque en eso te conviertes.',
      'Perseverance furthers; it brings success. Caring for the cow brings good fortune. Fire does not exist alone: it depends on what it clings to. Choose your fuel well, for that is what you become.'],
    31: ['Sobre la montaña hay un lago: lo firme se deja ahuecar para recibir. Así el hombre noble deja su mente vacía para acoger a los demás.',
      'Upon the mountain, a lake: the firm hollows itself out to receive. Thus the noble one empties his mind to make room for others.',
      'El influjo trae éxito. Tomar mujer trae ventura. La atracción verdadera no se fabrica: aparece cuando dos se hacen sitio. Corazón sin agenda, influencia sin esfuerzo.',
      'Influence brings success. To take a wife brings good fortune. True attraction is not manufactured: it appears when two make room for each other. A heart without agenda, influence without effort.'],
    32: ['Trueno y viento: los dos se mueven siempre y siempre juntos. Así el hombre noble permanece firme y no cambia de rumbo.',
      'Thunder and wind: both always in motion, always together. Thus the noble one stands firm and does not change his course.',
      'La duración tiene éxito, sin falla. Provechoso tener a dónde ir. Lo que dura no es lo intenso sino lo constante: el sol y la luna duran porque repiten. No cambies el plan hoy.',
      'Duration has success, without blame. It furthers one to have somewhere to go. What lasts is not the intense but the constant: sun and moon endure because they repeat. Do not change the plan today.'],
    33: ['Bajo el cielo está la montaña: lo alto se aparta de lo que sube. Así el hombre noble mantiene a distancia al vulgar, sin enojo, pero con firmeza.',
      'Beneath heaven, the mountain: the high withdraws from what rises. Thus the noble one keeps the petty at a distance, without anger, but firmly.',
      'Retirarse trae éxito. En lo pequeño, perseverar aprovecha. Irse a tiempo no es huir: es escoger el terreno. El que se retira con dignidad conserva lo que el que se queda pierde.',
      'Retreat brings success. In small matters, perseverance furthers. To leave in time is not to flee: it is to choose the ground. Whoever retreats with dignity keeps what the one who stays loses.'],
    34: ['El trueno está en lo alto del cielo. Así el hombre noble no pisa caminos que no correspondan al orden.',
      'Thunder high in the heavens. Thus the noble one does not tread paths that do not accord with order.',
      'El poder de lo grande: perseverar aprovecha. Pero el carnero que embiste el cerco se queda trabado por los cuernos, y no puede ni avanzar ni retroceder. Fuerza sin medida es fuerza contra ti.',
      'The power of the great: perseverance furthers. But the ram that charges the fence gets its horns caught, and can neither advance nor retreat. Strength without measure is strength against yourself.'],
    35: ['El sol sale sobre la tierra. Así el hombre noble hace brillar por sí mismo su claridad de virtud.',
      'The sun rises over the earth. Thus the noble one makes his own clarity of virtue shine.',
      'Progreso: el príncipe recibe caballos en abundancia y es recibido tres veces en un día. El ascenso es visible y reconocido. Avanza a la luz, no en la sombra: aquí la transparencia es la que te respalda.',
      'Progress: the prince receives horses in abundance and is received three times in a single day. The rise is visible and acknowledged. Advance in the light, not in shadow: here transparency is what backs you.'],
    36: ['La luz se ha hundido dentro de la tierra. Así el hombre noble convive con la multitud: vela su brillo y sin embargo sigue alumbrando.',
      'The light has sunk into the earth. Thus the noble one lives among the crowd: he veils his brightness and yet still gives light.',
      'En la adversidad, perseverar aprovecha. Estás en tierra hostil o injusta y mostrar tu luz aquí es invitar el golpe. Guárdala, no la apagues. La noche también es parte del día.',
      'In adversity, perseverance furthers. You are in hostile or unjust ground, and showing your light here invites the blow. Veil it, do not extinguish it. Night too is part of the day.'],
    37: ['El viento sale del fuego: lo de dentro produce lo de fuera. Así el hombre noble tiene sustancia en sus palabras y constancia en su conducta.',
      'Wind comes forth from fire: the inner produces the outer. Thus the noble one has substance in his words and constancy in his conduct.',
      'La familia: perseverar aprovecha a la mujer. Cuando cada quien ocupa el lugar que le toca, la casa se sostiene sola; y cuando la casa está en orden, el mundo se ordena. Lo de afuera se arregla desde adentro.',
      'The family: perseverance furthers the woman. When each occupies the place that is theirs, the house holds itself up; and when the house is in order, the world falls into order. What is outside is set right from within.'],
    38: ['Arriba el fuego que sube, abajo el lago que baja. Así el hombre noble, en medio de la concordia general, conserva su diferencia.',
      'Above, fire that rises; below, the lake that sinks. Thus the noble one, amid general agreement, keeps his own difference.',
      'En asuntos pequeños, ventura. No busques unidad total ahora: no la habrá y forzarla rompe. Dos que miran a lados distintos pueden aun así caminar juntos, si el trecho es corto.',
      'In small matters, good fortune. Do not seek total unity now: there will be none, and forcing it breaks things. Two who look in different directions can still walk together, if the stretch is short.'],
    39: ['Sobre la montaña hay agua: obstáculo sobre obstáculo. Así el hombre noble vuelve la mirada hacia sí mismo y forma su carácter.',
      'Upon the mountain, water: obstruction upon obstruction. Thus the noble one turns his gaze back on himself and forms his character.',
      'Provechoso el suroeste, no el noreste. Provechoso ver al gran hombre. Frente al impedimento, el necio embiste y el sabio rodea. Y cuando no puedas rodear, pregúntate qué en ti puso ahí la piedra.',
      'The southwest furthers, the northeast does not. It furthers one to see the great man. Facing obstruction, the fool charges and the wise one goes around. And when you cannot go around, ask what in you placed the stone there.'],
    40: ['Trueno y lluvia se desatan. Así el hombre noble perdona las faltas y absuelve las culpas.',
      'Thunder and rain break loose. Thus the noble one forgives faults and pardons wrongs.',
      'Provechoso el suroeste. Si ya no queda nada a dónde ir, el regreso trae ventura; si aún queda algo por hacer, apresúrate y habrá ventura. El nudo se soltó: no lo vuelvas a atar contando agravios.',
      'The southwest furthers. If there is nothing left to go toward, return brings good fortune; if something remains to be done, hasten, and there will be good fortune. The knot has loosened: do not tie it again by counting grievances.'],
    41: ['Al pie de la montaña está el lago: la orilla cede para que el agua tenga sitio. Así el hombre noble refrena su ira y reprime sus instintos.',
      'At the foot of the mountain, the lake: the shore gives way so the water has room. Thus the noble one restrains his anger and curbs his appetites.',
      'La merma unida a la verdad trae ventura sublime. ¿Cómo se hace esto? Dos escudillas sencillas bastan para la ofrenda. Quitar no es empobrecer: es dejar de cargar lo que no era tuyo.',
      'Decrease joined to sincerity brings sublime good fortune. How is this done? Two simple bowls suffice for the offering. To reduce is not to impoverish: it is to stop carrying what was never yours.'],
    42: ['Viento y trueno: se refuerzan el uno al otro. Así el hombre noble, cuando ve el bien, lo imita; cuando tiene faltas, las corrige.',
      'Wind and thunder: each strengthens the other. Thus the noble one, seeing good, imitates it; having faults, he corrects them.',
      'Provechoso tener a dónde ir. Provechoso atravesar las aguas grandes. El tiempo del aumento no dura siempre: mientras dure, da — porque lo que se reparte hacia abajo vuelve multiplicado hacia arriba.',
      'It furthers one to have somewhere to go. It furthers one to cross the great water. The time of increase does not last forever: while it lasts, give — for what is shared downward returns multiplied upward.'],
    43: ['El lago ha subido hasta el cielo y va a romper. Así el hombre noble reparte riquezas hacia abajo y evita apoyarse en su propia virtud.',
      'The lake has risen to heaven and is about to burst. Thus the noble one distributes wealth downward and avoids resting on his own virtue.',
      'Hay que denunciarlo resueltamente en la corte del rey. Dilo con la verdad por delante, aun con peligro. No conviene recurrir a las armas; conviene tener a dónde ir. La firmeza aquí es de palabra, no de puño.',
      'It must be resolutely declared in the king\'s court. Speak it with the truth in front, even in danger. It does not further one to resort to arms; it furthers one to have somewhere to go. Firmness here is of word, not of fist.'],
    44: ['Bajo el cielo está el viento. Así el príncipe difunde sus órdenes y las hace llegar a los cuatro rumbos.',
      'Beneath heaven, the wind. Thus the prince spreads his commands and carries them to the four quarters.',
      'La muchacha es poderosa. No conviene casarse con ella. Lo que aparece parece pequeño, inofensivo, hasta agradable — y por eso mismo entra. No le des espacio ahora y no tendrás que sacarla después.',
      'The maiden is powerful. One should not marry her. What appears looks small, harmless, even pleasant — and for that very reason it gets in. Give it no room now and you will not have to drive it out later.'],
    45: ['Sobre la tierra está el lago: el agua se junta donde hay hondura. Así el hombre noble renueva sus armas para estar prevenido contra lo imprevisto.',
      'Over the earth, the lake: water gathers where there is depth. Thus the noble one keeps his weapons in order against the unforeseen.',
      'La reunión tiene éxito. El rey se acerca a su templo. Provechoso ver al gran hombre; provechoso perseverar. Donde se junta la multitud se junta también la fricción: prevé antes de convocar.',
      'Gathering has success. The king draws near to his temple. It furthers one to see the great man; perseverance furthers. Where the crowd gathers, friction gathers too: foresee before you summon.'],
    46: ['Dentro de la tierra crece la madera. Así el hombre noble, de virtud obediente, amontona lo pequeño para lograr lo elevado y lo grande.',
      'Within the earth, wood grows. Thus the noble one, of yielding virtue, heaps up the small to achieve the high and the great.',
      'La subida tiene éxito sublime. Hay que ver al gran hombre; no temas. Partir hacia el sur trae ventura. Nada sube de un salto: el brote empuja la tierra un milímetro por noche, y termina siendo árbol.',
      'Pushing upward has sublime success. One must see the great man; do not fear. Departing to the south brings good fortune. Nothing rises in one leap: the shoot pushes the soil a millimeter a night, and ends up a tree.'],
    47: ['En el lago no hay agua. Así el hombre noble entrega la vida para hacer valer su voluntad.',
      'In the lake there is no water. Thus the noble one stakes his life to carry out his will.',
      'La desazón: éxito para el firme. Al gran hombre, ventura, sin falla. Pero si hablas ahora, no te van a creer. Es tiempo de callar y aguantar. Esto es una etapa, no es tu identidad.',
      'Oppression: success for the steadfast. To the great man, good fortune, without blame. But if you speak now, you will not be believed. This is a time to be silent and endure. This is a stage, not your identity.'],
    48: ['Sobre la madera está el agua: el cubo sube del pozo. Así el hombre noble alienta al pueblo en su trabajo y lo exhorta a ayudarse mutuamente.',
      'Above the wood, water: the bucket rises from the well. Thus the noble one encourages the people at their work and exhorts them to help one another.',
      'Se puede mudar la ciudad, pero no se puede mudar el pozo. Ni mengua ni crece. Si la cuerda no alcanza, o si se rompe el cántaro, hay desgracia. La fuente está; lo que falla es el acceso — repara eso.',
      'The town may be moved, but the well cannot be moved. It neither decreases nor increases. If the rope does not reach, or the jug breaks, there is misfortune. The source is there; what fails is the access — repair that.'],
    49: ['Dentro del lago está el fuego. Así el hombre noble ordena el calendario y esclarece las estaciones.',
      'Within the lake, fire. Thus the noble one orders the calendar and makes the seasons clear.',
      'En el día de la consumación se te creerá. Éxito sublime; el arrepentimiento desaparece. Cambia cuando ya no quede duda, no antes — y explícalo, porque la revolución que no se explica se llama capricho.',
      'On the day of completion you will be believed. Sublime success; remorse disappears. Change when no doubt is left, not before — and explain it, for a revolution unexplained is called a whim.'],
    50: ['Sobre la madera está el fuego. Así el hombre noble consolida su destino afirmando su posición justa.',
      'Above the wood, fire. Thus the noble one consolidates his fate by making his position right.',
      'El caldero: ventura suprema, éxito. Aquí se cocina lo crudo y se vuelve alimento; se transforma la materia en cultura. Rodéate de gente capaz y alimenta el proyecto: el caldero necesita tres patas para no volcarse.',
      'The cauldron: supreme good fortune, success. Here the raw is cooked and becomes nourishment; matter is turned into culture. Surround yourself with able people and feed the work: the cauldron needs three legs not to tip.'],
    51: ['El trueno repetido. Así el hombre noble, temeroso y estremecido, endereza su vida y se examina.',
      'Thunder repeated. Thus the noble one, in fear and trembling, sets his life straight and examines himself.',
      'La conmoción llega: ¡ja, ja! y luego risas y palabras. El trueno espanta a cien leguas, y él no deja caer el cucharón ni el cáliz. El susto pasa; lo que revela de ti, se queda.',
      'The shock comes: ha, ha! and then laughter and words. Thunder terrifies for a hundred miles, and he does not let the ladle or the chalice fall. The fright passes; what it reveals about you remains.'],
    52: ['Montañas una junto a otra. Así el hombre noble no va en sus pensamientos más allá de su situación.',
      'Mountains standing one beside another. Thus the noble one does not let his thoughts go beyond his situation.',
      'Quietud en la espalda: ya no se siente el cuerpo. Se anda por el patio y no se ve a la gente. Sin falla. Detente de verdad — no el cuerpo nada más, también la cabeza. No hacer nada, a tiempo, también es obra.',
      'Stillness in the back: the body is no longer felt. One walks through the courtyard and does not see the people. No blame. Truly stop — not only the body, the mind as well. To do nothing, at the right time, is also work.'],
    53: ['Sobre la montaña hay un árbol. Así el hombre noble permanece en digna virtud para mejorar las costumbres.',
      'Upon the mountain, a tree. Thus the noble one abides in dignified virtue to better the customs.',
      'La muchacha se casa: ventura. Perseverar aprovecha. El ganso salvaje se acerca a la orilla, luego a la roca, luego al árbol: uno a uno, sin saltarse ninguno. Lo que crece a saltos, cae a saltos.',
      'The maiden marries: good fortune. Perseverance furthers. The wild goose approaches the shore, then the rock, then the tree: one by one, skipping none. What grows by leaps falls by leaps.'],
    54: ['Sobre el lago está el trueno. Así el hombre noble conoce lo transitorio a la luz del fin eterno.',
      'Above the lake, thunder. Thus the noble one understands the transitory in the light of the eternal end.',
      'Emprender trae desgracia. Nada que sea propicio. Entras en una posición secundaria, sin título claro, movido por el impulso. Si no defines ahora cuál es tu lugar, lo definirán otros por ti — y no a tu favor.',
      'Undertakings bring misfortune. Nothing that furthers. You are entering a secondary position, without clear title, moved by impulse. If you do not define your place now, others will define it for you — and not in your favor.'],
    55: ['Trueno y relámpago llegan juntos. Así el hombre noble decide los pleitos y ejecuta las penas.',
      'Thunder and lightning arrive together. Thus the noble one decides lawsuits and carries out punishments.',
      'La plenitud tiene éxito. El rey la alcanza. No estés triste: sé como el sol al mediodía. Pero el sol al mediodía ya empieza a declinar, y la luna llena ya empieza a menguar. Actúa rápido: esta cima es breve.',
      'Abundance has success. The king attains it. Be not sad: be like the sun at noon. But the sun at noon already begins to decline, and the full moon already begins to wane. Act quickly: this summit is brief.'],
    56: ['Sobre la montaña hay fuego: la llama no se queda, pasa de mata en mata. Así el hombre noble aplica las penas con claridad y cautela, y no arrastra los pleitos.',
      'Upon the mountain, fire: the flame does not stay, it moves from bush to bush. Thus the noble one applies penalties with clarity and caution, and does not drag out disputes.',
      'El andariego: éxito por lo pequeño. Perseverando, ventura. Vas de paso y sin raíz: sé discreto, trata bien a quien te da posada y no te metas en pleitos ajenos. El que quema su posada duerme a la intemperie.',
      'The wanderer: success through what is small. Persevering, good fortune. You are passing through, without roots: be discreet, treat your host well, and stay out of other people\'s quarrels. Whoever burns his lodging sleeps in the open.'],
    57: ['Vientos que se siguen uno a otro. Así el hombre noble difunde sus órdenes y hace que se ejecuten sus asuntos.',
      'Winds following one upon another. Thus the noble one spreads his commands and sees his affairs carried out.',
      'Éxito por lo pequeño. Provechoso tener a dónde ir; provechoso ver al gran hombre. El viento no derriba la roca: la va gastando. Lo suave repetido vence donde lo duro de una vez fracasa.',
      'Success through what is small. It furthers one to have somewhere to go; it furthers one to see the great man. The wind does not topple the rock: it wears it down. The gentle repeated prevails where the hard all at once fails.'],
    58: ['Lagos que descansan uno sobre otro. Así el hombre noble se reúne con sus amigos para discutir y ejercitarse.',
      'Lakes resting one upon another. Thus the noble one joins with friends for discussion and practice.',
      'Lo sereno tiene éxito. Perseverar aprovecha. La alegría compartida se dobla, y la palabra abierta abre puertas. Pero cuidado con la alegría que solo halaga: esa endulza y no alimenta.',
      'The joyous has success. Perseverance furthers. Shared joy doubles, and open speech opens doors. But beware of joy that only flatters: it sweetens and does not nourish.'],
    59: ['El viento sopla sobre el agua y la dispersa. Así los reyes antiguos ofrendaban al Señor y construían templos.',
      'The wind blows over the water and scatters it. Thus the ancient kings offered sacrifice to the Lord and built temples.',
      'La disolución tiene éxito. El rey se acerca a su templo. Provechoso atravesar las aguas grandes. Lo que estaba endurecido —el rencor, el bloqueo, el bando— se ablanda ahora. Es tiempo de reconciliar, no de tener razón.',
      'Dispersion has success. The king draws near to his temple. It furthers one to cross the great water. What had hardened — resentment, blockage, faction — softens now. It is a time to reconcile, not to be right.'],
    60: ['Sobre el lago hay agua: el vaso tiene un borde y por eso sirve. Así el hombre noble crea número y medida, y examina qué es virtud y qué conducta.',
      'Over the lake, water: the vessel has a rim, and that is why it holds. Thus the noble one creates number and measure, and examines what is virtue and what is conduct.',
      'La restricción tiene éxito. Pero la restricción amarga no se debe perseverar. Ponte límites de dinero, de tiempo, de energía: limitar libera. Solo no aprietes tanto que te ahogues, porque de eso nadie dura.',
      'Limitation has success. But bitter limitation must not be persevered in. Set limits on money, time and energy: to limit is to free. Only do not squeeze so hard that you choke, for nobody lasts at that.'],
    61: ['Sobre el lago está el viento, que riza toda la superficie. Así el hombre noble discute los procesos penales y demora las ejecuciones.',
      'Over the lake, the wind, rippling the whole surface. Thus the noble one deliberates over criminal cases and delays executions.',
      'Cerdos y peces: ventura. Aun a los más difíciles de conmover llega esta sinceridad. Provechoso atravesar las aguas grandes; perseverar aprovecha. Habla desde el centro, sin estrategia: eso convence donde el argumento no.',
      'Pigs and fishes: good fortune. Even the hardest to move are reached by this sincerity. It furthers one to cross the great water; perseverance furthers. Speak from your center, without strategy: that convinces where argument does not.'],
    62: ['Sobre la montaña está el trueno: el estruendo suena alto pero llega poco. Así el hombre noble, en su conducta, da preponderancia al respeto.',
      'Upon the mountain, thunder: the noise sounds loud but carries little. Thus the noble one, in his conduct, gives precedence to reverence.',
      'Éxito en lo pequeño, no en lo grande. El pájaro que vuela deja su canto: no conviene subir, conviene bajar. Apunta bajo y cumple; la ambición grande hoy se estrella contra el techo.',
      'Success in small things, not in great. The flying bird leaves its song behind: it does not further to go up, it furthers to go down. Aim low and deliver; great ambition today crashes into the ceiling.'],
    63: ['El agua está sobre el fuego: la olla hierve en su punto exacto. Así el hombre noble medita en la desgracia y se arma de antemano contra ella.',
      'Water above fire: the pot boils at exactly its point. Thus the noble one takes thought of misfortune and arms himself against it in advance.',
      'Éxito en lo pequeño. Perseverar aprovecha. Al comienzo, ventura; al final, desorden. Todo está en su sitio — y ese es justo el peligro, porque desde el orden perfecto solo se puede ir en una dirección.',
      'Success in small matters. Perseverance furthers. At the beginning, good fortune; at the end, disorder. Everything is in its place — and that is precisely the danger, for from perfect order there is only one direction to go.'],
    64: ['El fuego está sobre el agua: no se tocan, cada uno sube o baja por su lado. Así el hombre noble distingue las cosas con cuidado y pone a cada una en su sitio.',
      'Fire above water: they do not touch, each rising or sinking its own way. Thus the noble one carefully distinguishes things and puts each in its place.',
      'Éxito. Pero si el zorrito, cuando casi ha cruzado, moja la cola, entonces nada es propicio. Estás a un paso del final, y ese paso pesa más que todo el camino. No lo apresures ahora.',
      'Success. But if the little fox, when he has nearly crossed, gets his tail wet, then nothing furthers. You are one step from the end, and that step weighs more than the whole road. Do not rush it now.']
  };

  // Tarjeta de cada uno de los 8 trigramas
  var TRI_INFO = {
    '乾': ['Tres líneas yang: puro impulso creador. Cielo, padre, autoridad, iniciativa. Es la fuerza que empieza cosas y no pide permiso.',
      'Three yang lines: pure creative drive. Heaven, father, authority, initiative. The force that starts things without asking permission.'],
    '震': ['Trueno: el movimiento súbito que despierta. Hijo mayor, sacudida, arranque, susto que activa. Ruido que mueve, no que destruye.',
      'Thunder: the sudden movement that wakes. Eldest son, shock, launch, a scare that activates. Noise that moves rather than destroys.'],
    '坎': ['Agua en el barranco: peligro y profundidad. Hijo mediano, riesgo, trabajo oculto, constancia. Se sale fluyendo, no forzando.',
      'Water in the ravine: danger and depth. Middle son, risk, hidden work, constancy. You get out by flowing, not forcing.'],
    '艮': ['Montaña: quietud y límite. Hijo menor, pausa, frontera, meditación. Es el trigrama del "detente aquí".',
      'Mountain: stillness and limit. Youngest son, pause, boundary, meditation. The trigram of "stop here".'],
    '坤': ['Tres líneas yin: pura receptividad. Tierra, madre, sostén, entrega. Es la fuerza que sostiene y nutre sin reclamar el crédito.',
      'Three yin lines: pure receptivity. Earth, mother, support, yielding. The force that sustains and nourishes without claiming credit.'],
    '巽': ['Viento: penetración suave y persistente. Hija mayor, influencia gradual, difusión. Gana donde la fuerza bruta falla.',
      'Wind: gentle, persistent penetration. Eldest daughter, gradual influence, diffusion. It wins where brute force fails.'],
    '離': ['Fuego: claridad que se adhiere. Hija mediana, belleza, inteligencia, visibilidad. Brilla, pero depende de a qué se agarre.',
      'Fire: clarity that clings. Middle daughter, beauty, intelligence, visibility. It shines, but depends on what it holds to.'],
    '兌': ['Lago: alegría y palabra. Hija menor, conversación, placer, intercambio. Abre puertas hablando — y a veces habla de más.',
      'Lake: joy and speech. Youngest daughter, conversation, pleasure, exchange. It opens doors by talking — and sometimes talks too much.']
  };

  function registerTrigramCards() {
    if (typeof window.baziRegisterCard !== 'function') return;
    Object.keys(TRI).forEach(function (bits) {
      var t = TRI[bits], x = TRI_INFO[t.cn];
      if (!x) return;
      window.baziRegisterCard('trigrama-' + t.cn,
        t.sym + ' ' + t.cn + ' · ' + t.es,
        x[0] + '<br><br>Cada hexagrama son dos trigramas: el <strong>de abajo</strong> es lo interno, tú, la causa. El <strong>de arriba</strong> es lo externo, el entorno, el efecto.',
        t.sym + ' ' + t.cn + ' · ' + t.en,
        x[1] + '<br><br>Each hexagram is two trigrams: the <strong>lower</strong> one is the inner, you, the cause. The <strong>upper</strong> one is the outer, the environment, the effect.');
    });
  }

  function hexNumber(lines) {
    // lines: array de 6 valores 6/7/8/9, de abajo hacia arriba
    var bits = lines.map(function (l) { return (l === 7 || l === 9) ? '1' : '0'; });
    var lower = bits.slice(0, 3).join('');
    var upper = bits.slice(3, 6).join('');
    return { num: KINGWEN[TRI[lower].i][TRI[upper].i], lower: TRI[lower], upper: TRI[upper] };
  }

  function transformed(lines) {
    return lines.map(function (l) { return l === 6 ? 7 : l === 9 ? 8 : l; });
  }

  // Generador determinista para el oráculo del día
  function seededRandom(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function castLines(rnd) {
    var lines = [];
    for (var i = 0; i < 6; i++) {
      // 3 monedas: cara = 3, cruz = 2
      var sum = 0;
      for (var c = 0; c < 3; c++) sum += (rnd() < .5 ? 2 : 3);
      lines.push(sum);
    }
    return lines;
  }

  function hexSVG(lines, changing, animateIdx) {
    var w = 120, lh = 13, gap = 7, h = 6 * lh + 5 * gap;
    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="ic-hex-svg">';
    for (var i = 0; i < 6; i++) {
      var y = h - (i + 1) * lh - i * gap;
      var l = lines[i];
      // null = línea todavía no tirada: se dibuja como hueco tenue para que
      // se vea cuánto falta mientras se construye el hexagrama.
      if (l == null) {
        svg += '<rect x="0" y="' + y + '" width="' + w + '" height="' + lh + '" rx="2" fill="none" ' +
          'stroke="var(--border)" stroke-width="1" stroke-dasharray="4 4" opacity=".55"/>';
        continue;
      }
      var isYang = (l === 7 || l === 9);
      var isChanging = changing && (l === 6 || l === 9);
      var col = isChanging ? 'var(--gold)' : 'var(--cream)';
      var cls = (animateIdx != null && i === animateIdx) ? ' class="ic-line-new"' : '';
      if (isYang) {
        svg += '<rect' + cls + ' x="0" y="' + y + '" width="' + w + '" height="' + lh + '" rx="2" fill="' + col + '"/>';
      } else {
        svg += '<rect' + cls + ' x="0" y="' + y + '" width="' + (w * .42) + '" height="' + lh + '" rx="2" fill="' + col + '"/>';
        svg += '<rect' + cls + ' x="' + (w * .58) + '" y="' + y + '" width="' + (w * .42) + '" height="' + lh + '" rx="2" fill="' + col + '"/>';
      }
      if (isChanging) svg += '<circle cx="' + (w + 11) + '" cy="' + (y + lh / 2) + '" r="3.5" fill="var(--gold)"/>';
    }
    svg += '</svg>';
    return svg;
  }

  function hexCard(lines, title, showChanging) {
    var en = EN();
    var info = hexNumber(lines);
    var d = HEX[info.num];
    var deep = HEX_DEEP[info.num];
    return '<div class="ic-hex">' +
      '<div class="ic-hex-title">' + title + ' ' + IB('hexagrama') + '</div>' +
      '<div class="ic-hex-body">' +
      '<div class="ic-hex-art">' + hexSVG(lines, showChanging) + '</div>' +
      '<div class="ic-hex-meta">' +
      '<div class="ic-hex-num">' + info.num + '</div>' +
      '<div class="ic-hex-cn">' + d[0] + '</div>' +
      '<div class="ic-hex-py">' + d[1] + '</div>' +
      '<div class="ic-hex-name">' + (en ? d[3] : d[2]) + '</div>' +
      '<div class="ic-hex-tri">' + info.upper.sym + ' ' + (en ? info.upper.en : info.upper.es) + ' ' + IB('trigrama-' + info.upper.cn) +
      '<br>' + info.lower.sym + ' ' + (en ? info.lower.en : info.lower.es) + ' ' + IB('trigrama-' + info.lower.cn) + '</div>' +
      '</div></div>' +
      // Las tres capas, en el orden en que las lee un libro de I Ching:
      // primero la imagen (enseñanza), luego el juicio (oráculo), y al final
      // lo práctico para hoy.
      (deep
        ? '<div class="ic-layer ic-image">' +
        '<div class="ic-layer-h">' + (en ? 'The Image' : 'La Imagen') + ' · 象 ' + IB('la-imagen') + '</div>' +
        '<div class="ic-layer-t">' + (en ? deep[1] : deep[0]) + '</div></div>' +
        '<div class="ic-layer ic-judg">' +
        '<div class="ic-layer-h">' + (en ? 'The Judgment' : 'El Juicio') + ' · 彖 ' + IB('el-juicio') + '</div>' +
        '<div class="ic-layer-t">' + (en ? deep[3] : deep[2]) + '</div></div>'
        : '') +
      '<div class="ic-layer ic-adv">' +
      '<div class="ic-layer-h">' + (en ? 'For you, now' : 'Para ti, ahora') + '</div>' +
      '<div class="ic-layer-t">' + (en ? d[5] : d[4]) + '</div></div>' +
      '</div>';
  }

  function readingHTML(lines) {
    var en = EN();
    var changing = [];
    lines.forEach(function (l, i) { if (l === 6 || l === 9) changing.push(i + 1); });
    var html = hexCard(lines, en ? 'Present situation' : 'La situación presente', true);

    if (changing.length) {
      var t = transformed(lines);
      html += '<div class="ic-arrow">' + (en ? 'changing lines: ' : 'líneas mutantes: ') + changing.join(', ') + ' ' + IB('lineas-mutantes') + ' ↓</div>';
      html += hexCard(t, en ? 'Where it is heading' : 'Hacia dónde va', false);
      html += '<div class="ic-note">' + (en
        ? 'The moving lines are where the situation is under pressure to change. The second hexagram is not a prediction — it is what the present becomes if you keep going as you are.'
        : 'Las líneas mutantes son donde la situación está bajo presión de cambiar. El segundo hexagrama no es una predicción — es en qué se convierte el presente si le sigues como vas.') + '</div>';
    } else {
      html += '<div class="ic-note">' + (en
        ? 'No moving lines: the situation is stable. The answer is the hexagram as it stands, with no transformation in sight.'
        : 'Sin líneas mutantes: la situación es estable. La respuesta es el hexagrama tal cual, sin transformación a la vista.') + '</div>';
    }
    return html;
  }

  // ── Oráculo del día (fijo por fecha + carta) ──────────────────────────
  function dailySeed() {
    var n = new Date();
    var base = n.getFullYear() * 10000 + (n.getMonth() + 1) * 100 + n.getDate();
    var c = chart();
    if (c) base = base * 31 + c.dp.si * 12 + c.dp.bi;
    return base;
  }

  // El oráculo del día ya no se pinta suelto al abrir: ahora entra por el
  // camino "Mi momento actual", que revela esas mismas líneas fijas con la
  // animación de monedas.

  // ── Consulta con pregunta ─────────────────────────────────────────────
  var _casting = false;

  // ── Tirada animada ────────────────────────────────────────────────────
  // Se ven las tres monedas girando de verdad, se ve qué cayó cada una, se
  // ve la suma y se ve la línea dibujarse en el hexagrama. El usuario tiene
  // que poder seguir el proceso completo sin que le expliquen nada.

  var LINE_KIND = {
    6: { es: 'Yin viejo — línea mutante', en: 'Old yin — changing line', cls: 'old', yang: false },
    7: { es: 'Yang joven — estable', en: 'Young yang — stable', cls: 'young', yang: true },
    8: { es: 'Yin joven — estable', en: 'Young yin — stable', cls: 'young', yang: false },
    9: { es: 'Yang viejo — línea mutante', en: 'Old yang — changing line', cls: 'old', yang: true }
  };

  // Reparte una suma (6-9) en tres caras concretas para que lo que se ve
  // coincida con el número: cara = 3, cruz = 2.
  function facesForSum(sum) {
    var heads = sum - 6;             // 6→0 caras, 7→1, 8→2, 9→3
    var faces = [];
    for (var i = 0; i < 3; i++) faces.push(i < heads);
    for (var j = faces.length - 1; j > 0; j--) {   // barajar
      var k = Math.floor(Math.random() * (j + 1));
      var t = faces[j]; faces[j] = faces[k]; faces[k] = t;
    }
    return faces;
  }

  function coinsHTML(faces, spinning) {
    return '<div class="ic-coin-row">' + faces.map(function (isHead, i) {
      if (spinning) {
        return '<span class="ic-coin spinning" style="animation-delay:' + (i * .08) + 's"><span class="ic-coin-face">☯</span></span>';
      }
      return '<span class="ic-coin landed ' + (isHead ? 'head' : 'tail') + '" style="animation-delay:' + (i * .09) + 's">' +
        '<span class="ic-coin-face">' + (isHead ? '陽' : '陰') + '</span>' +
        '<span class="ic-coin-val">' + (isHead ? '3' : '2') + '</span></span>';
    }).join('') + '</div>';
  }

  // ── Los dos caminos de entrada ────────────────────────────────────────
  // "Mi momento actual" usa las líneas FIJAS del día (mismo hexagrama todo el
  // día, como debe ser un oráculo diario) pero las revela con la animación de
  // monedas. "Pregunta interna" tira monedas de verdad, distintas cada vez.

  window.baziIChingDay = function () {
    runCast(castLines(seededRandom(dailySeed())), '', true);
  };

  window.baziIChingAsk = function () {
    var box = $('icResult'); if (!box) return;
    var en = EN();
    var home = $('icHome'); if (home) home.style.display = 'none';
    box.innerHTML = '<div class="card ic-ask">' +
      '<div class="sec-title">' + (en ? 'Your question' : 'Tu pregunta') + ' · 占卜 ' + IB('iching') + '</div>' +
      '<div class="ys-sub" style="text-align:left;">' + (en
        ? 'Open, not yes/no. "What should I understand about…" works better than "will it go well?". Hold it in mind while the coins fall.'
        : 'Abierta, no de sí o no. "¿Qué debo entender sobre…?" funciona mejor que "¿me irá bien?". Sostenla en la cabeza mientras caen las monedas.') + '</div>' +
      '<textarea id="icQuestion" class="ic-input" rows="3" placeholder="' + (en ? 'e.g. What should I understand about this job change?' : 'Ej. ¿Qué debo entender sobre este cambio de trabajo?') + '"></textarea>' +
      '<button class="fs-btn fx-primary" id="icCastBtn" style="width:100%;margin-top:12px;" onclick="baziCastIChing()">☯ ' + (en ? 'Cast the coins' : 'Tirar las monedas') + '</button>' +
      '<button class="ic-back" onclick="baziIChingHome()">← ' + (en ? 'Choose another way' : 'Elegir otro camino') + '</button>' +
      '</div>';
    var ta = $('icQuestion'); if (ta) ta.focus();
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  window.baziIChingHome = function () {
    var box = $('icResult'); if (box) box.innerHTML = '';
    var home = $('icHome'); if (home) home.style.display = '';
  };

  window.baziCastIChing = function () {
    var q = ($('icQuestion') || {}).value || '';
    var rnd = seededRandom((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    runCast(castLines(rnd), q, false);
  };

  function runCast(lines, q, isDay) {
    if (_casting) return;
    var en = EN();
    var out = $('icResult'); if (!out) return;
    _casting = true;
    var home = $('icHome'); if (home) home.style.display = 'none';
    var btn = $('icCastBtn'); if (btn) { btn.disabled = true; btn.textContent = en ? 'Casting…' : 'Tirando…'; }

    var shown = [];

    out.innerHTML =
      '<div class="card ic-cast-card">' +
      '<div class="ic-cast-step" id="icStep">' + (en ? 'Line 1 of 6' : 'Línea 1 de 6') + '</div>' +
      '<div id="icCoinStage"></div>' +
      '<div class="ic-cast-result" id="icLineResult">&nbsp;</div>' +
      '<div class="ic-cast-hex"><div class="ic-hex-art" id="icBuildHex"></div></div>' +
      '<div class="ic-cast-dots" id="icDots"></div>' +
      '<button class="ic-skip" id="icSkip">' + (en ? 'Skip to the reading →' : 'Saltar a la lectura →') + '</button>' +
      '</div>';

    function dots(n) {
      var d = $('icDots'); if (!d) return;
      d.innerHTML = [0, 1, 2, 3, 4, 5].map(function (i) {
        return '<i class="' + (i < n ? 'on' : '') + '"></i>';
      }).join('');
    }

    function paintHex() {
      var h = $('icBuildHex');
      if (h) h.innerHTML = hexSVG(shown.concat(new Array(6 - shown.length).fill(null)), true, shown.length - 1);
    }

    var i = 0;
    var aborted = false;
    var timers = [];
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }

    function finish() {
      timers.forEach(clearTimeout); timers = [];
      var cab = isDay
        ? '<div class="card ic-mode"><div class="ys-kicker">' + (en ? 'Your present moment' : 'Tu momento actual') + ' · 每日一卦 ' + IB('oraculo-dia') + '</div>' +
          '<div class="ys-sub">' + (en
            ? 'One hexagram per day, fixed. It does not change if you come back — tomorrow it is another.'
            : 'Un hexagrama al día, fijo. No cambia aunque vuelvas — mañana es otro.') + '</div></div>'
        : (q.trim() ? '<div class="ic-question">« ' + String(q).replace(/[<>&"]/g, '') + ' »</div>' : '');
      var pie = '<div class="ic-again">' +
        (isDay
          ? '<button class="fs-btn" onclick="baziIChingAsk()">✍ ' + (en ? 'Ask something instead' : 'Mejor preguntar algo') + '</button>'
          : '<button class="fs-btn" onclick="baziIChingAsk()">☯ ' + (en ? 'Ask again' : 'Preguntar otra vez') + '</button>') +
        '<button class="ic-back" onclick="baziIChingHome()">← ' + (en ? 'Back to start' : 'Volver al inicio') + '</button></div>';
      out.innerHTML = cab + readingHTML(lines) + pie;
      _casting = false;
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // La tirada completa dura unos 12 s. Es ritual y vale la pena verla, pero
    // nadie debería quedar atrapado: se puede saltar al resultado.
    var skip = $('icSkip');
    if (skip) skip.onclick = function () { if (aborted) return; aborted = true; finish(); };

    dots(0); paintHex();

    function throwOne() {
      if (aborted) return;
      var step = $('icStep'), stage = $('icCoinStage'), res = $('icLineResult');
      if (step) step.textContent = (en ? 'Line ' : 'Línea ') + (i + 1) + (en ? ' of 6' : ' de 6');
      if (res) res.innerHTML = '&nbsp;';
      // 1 · monedas girando
      if (stage) stage.innerHTML = coinsHTML([true, true, true], true);

      later(function () {
        if (aborted) return;
        // 2 · caen mostrando cara o cruz
        var sum = lines[i];
        var faces = facesForSum(sum);
        if (stage) stage.innerHTML = coinsHTML(faces, false);
        var k = LINE_KIND[sum];
        if (res) {
          res.innerHTML = '<span class="ic-sum">' + faces.map(function (f) { return f ? 3 : 2; }).join(' + ') + ' = <b>' + sum + '</b></span>' +
            '<span class="ic-kind ' + k.cls + '">' + (k.yang ? '━━━' : '━ ━') + ' ' + (en ? k.en : k.es) + '</span>';
        }
        // 3 · la línea entra al hexagrama
        later(function () {
          if (aborted) return;
          shown.push(sum);
          paintHex();
          dots(shown.length);
          i++;
          if (i < 6) later(throwOne, 560);
          else later(finish, 850);
        }, 480);
      }, 820);
    }
    throwOne();
  };

  function renderIChing() {
    var box = $('ichingContent'); if (!box) return;
    var en = EN();
    box.innerHTML =
      '<div id="icHome">' +
      '<div class="card ic-intro">' +
      '<div class="ys-kicker">I Ching · 易经 ' + IB('iching') + '</div>' +
      '<div class="ic-yin">☯</div>' +
      '<div class="ys-sub">' + (en
        ? 'Three coins, six throws. The oldest book in China does not predict what will happen — it describes the moment you are standing in.'
        : 'Tres monedas, seis tiros. El libro más antiguo de China no predice lo que va a pasar — describe el momento en el que estás parado.') + '</div>' +
      '</div>' +
      '<button class="ic-path" onclick="baziIChingDay()">' +
      '<span class="ic-path-i">☯</span>' +
      '<span class="ic-path-t"><b>' + (en ? 'My present moment' : 'Mi momento actual') + '</b>' +
      '<i>' + (en ? 'No question. The hexagram of your day — fixed until tomorrow.' : 'Sin pregunta. El hexagrama de tu día — fijo hasta mañana.') + '</i></span>' +
      '<span class="ic-path-a">›</span></button>' +
      '<button class="ic-path" onclick="baziIChingAsk()">' +
      '<span class="ic-path-i">✍</span>' +
      '<span class="ic-path-t"><b>' + (en ? 'Inner question' : 'Pregunta interna') + '</b>' +
      '<i>' + (en ? 'Ask something concrete and throw the coins now.' : 'Formula algo concreto y tira las monedas ahora.') + '</i></span>' +
      '<span class="ic-path-a">›</span></button>' +
      '<div class="ic-method">' + IB('monedas') + ' ' + (en ? 'Three coins, six times — the traditional method.' : 'Tres monedas, seis veces — el método tradicional.') + '</div>' +
      '</div>' +
      '<div id="icResult"></div>';
  }

  window.baziOpenIChing = function () { renderIChing(); navPush('scr-iching', 'I Ching 易经'); };

  var CSS = [
    '.ic-input{width:100%;background:var(--field-bg);border:1px solid var(--border);color:var(--cream);border-radius:10px;padding:10px;font-family:inherit;font-size:15px;resize:vertical;line-height:1.5;}',
    '.ic-question{font-size:15px;font-style:italic;color:var(--gold);text-align:center;margin:14px 8px 4px;line-height:1.55;}',
    '.ic-hex{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:14px;margin-top:12px;}',
    '.ic-hex-title{font-size:13.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold);text-align:center;margin-bottom:10px;}',
    '.ic-hex-body{display:flex;gap:16px;align-items:center;justify-content:center;}',
    '.ic-hex-art{flex:0 0 auto;}',
    '.ic-hex-svg{width:104px;height:auto;overflow:visible;}',
    '.ic-hex-meta{flex:1;min-width:0;}',
    '.ic-hex-num{font-size:14px;color:var(--dim);letter-spacing:.1em;}',
    '.ic-hex-cn{font-size:32px;font-family:"Noto Serif SC",serif;color:var(--cream);line-height:1.2;}',
    '.ic-hex-py{font-size:14.5px;color:var(--dim);font-style:italic;}',
    '.ic-hex-name{font-size:15.5px;color:var(--gold);margin-top:3px;line-height:1.3;}',
    '.ic-hex-tri{font-size:14px;color:var(--dim);margin-top:6px;line-height:1.6;}',
    '.ic-hex-text{font-size:15px;line-height:1.68;color:var(--cream);opacity:.93;margin-top:12px;padding-top:11px;border-top:1px solid var(--border);}',
    /* Las tres capas de lectura */
    '.ic-layer{margin-top:13px;padding-top:12px;border-top:1px solid var(--border);}',
    '.ic-layer-h{font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-bottom:6px;}',
    '.ic-layer-t{font-size:15px;line-height:1.72;color:var(--cream);opacity:.94;}',
    '.ic-image .ic-layer-t{font-style:italic;opacity:.9;}',
    '.ic-judg{border-left:2px solid var(--gold);padding-left:11px;border-top-color:var(--border);}',
    '.ic-judg .ic-layer-t{color:var(--cream);}',
    '.ic-adv .ic-layer-h{color:var(--dim);}',
    '.ic-arrow{text-align:center;font-size:14px;color:var(--gold);margin:12px 0 0;letter-spacing:.06em;}',
    '.ic-note{font-size:14px;line-height:1.6;color:var(--dim);margin:12px 6px 0;text-align:center;}',
    '.ic-method{font-size:14px;color:var(--dim);text-align:center;margin-top:14px;}',
    /* Entrada: los dos caminos */
    '.ic-intro{text-align:center;}',
    '.ic-yin{font-size:46px;color:var(--gold);line-height:1.1;margin:6px 0 8px;animation:icYin 14s linear infinite;}',
    '@keyframes icYin{to{transform:rotate(360deg)}}',
    '.ic-path{display:flex;align-items:center;gap:13px;width:100%;text-align:left;background:var(--card);',
    'border:1.5px solid var(--border);border-radius:16px;padding:16px 14px;margin-bottom:10px;',
    'font-family:inherit;cursor:pointer;color:var(--cream);transition:border-color .18s,transform .12s;}',
    '.ic-path:active{transform:scale(.985);border-color:var(--gold);}',
    '.ic-path-i{font-size:26px;color:var(--gold);flex:0 0 34px;text-align:center;}',
    '.ic-path-t{flex:1;min-width:0;}',
    '.ic-path-t b{display:block;font-size:16px;font-weight:700;margin-bottom:3px;}',
    '.ic-path-t i{display:block;font-style:normal;font-size:14.5px;line-height:1.5;color:var(--dim);}',
    '.ic-path-a{color:var(--dim);font-size:20px;flex:0 0 auto;}',
    '.ic-ask .ic-back,.ic-again .ic-back{display:block;width:100%;background:none;border:none;color:var(--dim);',
    'font-family:inherit;font-size:14.5px;cursor:pointer;padding:12px 6px 2px;text-align:center;}',
    '.ic-mode{text-align:center;}',
    '.ic-again{margin-top:16px;}',
    '.ic-again .fs-btn{width:100%;}',
    '@media(prefers-reduced-motion:reduce){.ic-yin{animation:none;}}',
    /* ── Tirada animada ── */
    '.ic-cast-card{text-align:center;padding:18px 14px 16px;}',
    '.ic-cast-step{font-size:13.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-bottom:14px;}',
    '.ic-coin-row{display:flex;justify-content:center;gap:14px;min-height:64px;align-items:center;perspective:600px;}',
    '.ic-coin{position:relative;width:52px;height:52px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;' +
    'border:2px solid var(--gold);background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.18),transparent 60%),var(--soft-bg);' +
    'box-shadow:0 3px 10px var(--shadow);transform-style:preserve-3d;}',
    '.ic-coin-face{font-size:19px;font-family:"Noto Serif SC",serif;color:var(--gold);line-height:1;}',
    '.ic-coin-val{font-size:12.5px;color:var(--dim);margin-top:1px;}',
    '.ic-coin.spinning{animation:icFlip .42s linear infinite;}',
    '.ic-coin.landed{animation:icDrop .42s cubic-bezier(.18,.9,.32,1.4) both;}',
    '.ic-coin.landed.head{border-color:var(--gold);box-shadow:0 0 14px rgba(190,140,255,.4),0 3px 10px var(--shadow);}',
    '.ic-coin.landed.tail{border-color:var(--dim);}',
    '.ic-coin.landed.tail .ic-coin-face{color:var(--dim);}',
    '@keyframes icFlip{0%{transform:rotateX(0) translateY(0)}25%{transform:rotateX(180deg) translateY(-12px)}50%{transform:rotateX(360deg) translateY(0)}75%{transform:rotateX(540deg) translateY(-8px)}100%{transform:rotateX(720deg) translateY(0)}}',
    '@keyframes icDrop{0%{transform:rotateX(540deg) translateY(-26px) scale(.85);opacity:.4}70%{transform:rotateX(0) translateY(4px) scale(1.06);opacity:1}100%{transform:rotateX(0) translateY(0) scale(1);opacity:1}}',
    '.ic-cast-result{min-height:44px;margin:12px 0 4px;display:flex;flex-direction:column;gap:3px;align-items:center;justify-content:center;}',
    '.ic-sum{font-size:15.5px;color:var(--cream);letter-spacing:.04em;}',
    '.ic-sum b{color:var(--gold);font-size:17px;}',
    '.ic-kind{font-size:14px;color:var(--dim);letter-spacing:.03em;}',
    '.ic-kind.old{color:var(--gold);}',
    '.ic-cast-hex{display:flex;justify-content:center;margin-top:6px;}',
    // Mismo cuidado que en la brújula: sin transform-box explícito el origen cae
    // en (0,0) del viewBox y la línea entra desde donde no debe.
    '.ic-line-new{animation:icLineIn .5s cubic-bezier(.2,.9,.3,1.3) both;transform-box:fill-box;transform-origin:0% 50%;}',
    '@keyframes icLineIn{0%{opacity:0;transform:translateX(-24px) scaleX(.3)}100%{opacity:1;transform:translateX(0) scaleX(1)}}',
    '.ic-cast-dots{display:flex;justify-content:center;gap:6px;margin-top:12px;}',
    '.ic-cast-dots i{width:7px;height:7px;border-radius:50%;background:var(--subtle-track);border:1px solid var(--border);transition:background .3s;}',
    '.ic-cast-dots i.on{background:var(--gold);border-color:var(--gold);}',
    '.ic-skip{margin-top:14px;background:none;border:none;color:var(--dim);font-family:inherit;font-size:14px;cursor:pointer;text-decoration:underline;letter-spacing:.03em;padding:6px 10px;}',
    '.ic-skip:active{color:var(--gold);}',
    '@media(prefers-reduced-motion:reduce){.ic-coin.spinning,.ic-coin.landed,.ic-line-new{animation:none!important;}}',
    '@media(max-width:360px){.ic-hex-body{gap:10px;}.ic-hex-svg{width:86px;}.ic-hex-cn{font-size:26px;}}'
  ].join('');

  function boot() {
    if (!$('bazi-iching-css')) {
      var s = document.createElement('style'); s.id = 'bazi-iching-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-iching')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-iching';
      d.innerHTML = '<div id="ichingContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-iching]')) {
      var en = EN();
      var cell = document.createElement('div');
      cell.className = 'nav-cell';
      cell.setAttribute('data-bazi-iching', '1');
      cell.setAttribute('onclick', 'baziOpenIChing()');
      cell.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:rgba(240,208,96,.13);">☯</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? 'I Ching · The Oracle' : 'I Ching · El Oráculo') + ' ' + IB('iching') + '</div>' +
        '<div class="nav-cell-sub">' + (en ? 'Your hexagram of the day, and answers to real questions' : 'Tu hexagrama del día, y respuestas a preguntas de verdad') + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(cell);
    }
    registerTrigramCards();
    if (!window._baziIChingLangHooked && typeof window.setLang === 'function') {
      window._baziIChingLangHooked = true;
      var origL = window.setLang;
      window.setLang = function () {
        var r = origL.apply(this, arguments);
        try {
          var e2 = EN();
          var t = document.querySelector('[data-bazi-iching] .nav-cell-title');
          if (t) t.innerHTML = (e2 ? 'I Ching · The Oracle' : 'I Ching · El Oráculo') + ' ' + IB('iching');
          var s = document.querySelector('[data-bazi-iching] .nav-cell-sub');
          if (s) s.textContent = e2 ? 'Your hexagram of the day, and answers to real questions' : 'Tu hexagrama del día, y respuestas a preguntas de verdad';
          var scr = $('scr-iching');
          if (scr && scr.classList.contains('active')) renderIChing();
        } catch (e) { }
        return r;
      };
    }
    // Hexagrama del día para el mazo de Cartas de Hoy. Reusa el MISMO dailySeed
    // privado que el oráculo de esta pantalla, así ambos muestran lo mismo.
    window.baziDailyHex = function () {
      var lines = castLines(seededRandom(dailySeed()));
      var ch = []; lines.forEach(function (l, i) { if (l === 6 || l === 9) ch.push(i); });
      return { lines: lines, hex: hexNumber(lines), changing: ch };
    };
    window.baziIChingHex = hexNumber;
    window.baziIChingData = HEX;
    window.baziIChingDeep = HEX_DEEP;
    window.baziIChingReady = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
