/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Quiromancia China 手相 (Shou Xiang)
   ───────────────────────────────────────────────────────────────────────
   OJO: esto NO es la quiromancia occidental. No hay monte de Venus ni de
   Júpiter ni planetas por ningún lado. La lectura china divide la palma en
   los OCHO PALACIOS DEL BAGUA (八卦宫位) — los mismos ocho trigramas que
   ya usa el feng shui de esta app — y lee las tres líneas mayores como los
   TRES PODERES (三才): Cielo, Hombre y Tierra.

   Por eso encaja con el resto: el palacio 巽 de tu palma y el sector SE de
   tu casa son el mismo trigrama y hablan de lo mismo. Es la única rama que
   conecta directamente con el módulo de Objetos y con el Ming Gua.

   Igual que el rostro: no necesita fecha ni hora de nacimiento.

   Qué mano: la IZQUIERDA es lo que traías (先天), la DERECHA lo que has
   hecho con ello (后天). Se lee la derecha si eres diestro. Al revés si
   eres zurdo — la app pregunta.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  // v2: el cuestionario pasó de 14 a 20 preguntas.
  var STORE = 'bazi_shouxiang_v2';

  // ═══════════════════════════════════════════════════════════════════
  //  十指螺 — LAS HUELLAS DE LOS DIEZ DEDOS
  // ═══════════════════════════════════════════════════════════════════
  //  Esto no existe en la quiromancia occidental y es de lo más popular en
  //  la china: se cuentan cuántos dedos tienen 斗 (huella en espiral cerrada,
  //  «cubeta») frente a 簸箕 (huella abierta en arco, «aventadora»).
  //
  //  Hay una copla tradicional que se enseña a los niños — 一斗穷,二斗富 —
  //  pero las versiones cambian de provincia a provincia y ninguna es «la»
  //  oficial. Lo que sí es constante en todas: el 斗 concentra y cierra, el
  //  簸箕 abre y suelta. De ahí sale la lectura de abajo.

  var HUELLAS = {
    pocos: { cn: '簸箕多', esN: 'Casi todo 簸箕', enN: 'Mostly loops',
      es: 'Cero, uno o dos espirales. Manos que <strong>sueltan</strong>: generoso, adaptable, fácil de tratar y poco apegado a lo material. Te va bien en lo que exige moverse y relacionarse. La contra clásica: el dinero te pasa por las manos sin quedarse, y dices que sí antes de pensarlo.',
      en: 'Zero, one or two whorls. Hands that <strong>let go</strong>: generous, adaptable, easy to deal with and unattached to material things. You do well in what requires moving and relating. The classical downside: money passes through your hands without staying, and you say yes before thinking.' },
    pocosmas: { cn: '簸箕偏多', esN: 'Más 簸箕 que 斗', enN: 'More loops than whorls',
      es: 'Entre tres y cinco espirales. El reparto más común y el más equilibrado: sabes cerrar cuando toca y abrir cuando conviene. Ni te aferras ni te vacías. Es el que menos trabajo de corrección pide.',
      en: 'Between three and five whorls. The commonest and most balanced spread: you know when to close and when to open. You neither cling nor empty out. The one that needs the least correcting.' },
    muchos: { cn: '斗偏多', esN: 'Más 斗 que 簸箕', enN: 'More whorls than loops',
      es: 'Entre seis y ocho espirales. Manos que <strong>retienen</strong>: terco en el buen sentido, con criterio propio y capacidad de acumular. Terminas lo que empiezas. La contra: te cuesta soltar — cosas, ideas y rencores por igual.',
      en: 'Between six and eight whorls. Hands that <strong>retain</strong>: stubborn in the good sense, with your own judgement and a capacity to accumulate. You finish what you start. The downside: letting go is hard — of objects, ideas and grudges alike.' },
    todos: { cn: '十指螺', esN: 'Casi todo 斗', enN: 'Almost all whorls',
      es: 'Nueve o diez espirales. La tradición lo trata como algo notable, y con razón: es raro. Voluntad muy fuerte, criterio inflexible y una capacidad de concentración que a otros les cuesta entender. El precio es proporcional: lo que decides no hay quien lo mueva, y eso incluye los errores.',
      en: 'Nine or ten whorls. Tradition treats it as remarkable, and rightly: it is rare. A very strong will, inflexible judgement and a capacity for concentration others struggle to understand. The price is proportional: what you decide, nobody moves — and that includes your mistakes.' }
  };

  var EL_HEX = { Madera: '#4b9d5e', Fuego: '#f05f6d', Tierra: '#d4b24a', Metal: '#b9bec4', Agua: '#5aaaf0' };
  var EL_EN = { Madera: 'Wood', Fuego: 'Fire', Tierra: 'Earth', Metal: 'Metal', Agua: 'Water' };

  // ═══════════════════════════════════════════════════════════════════
  //  LOS OCHO PALACIOS DE LA PALMA — 八卦宫位
  // ═══════════════════════════════════════════════════════════════════
  //  dir: el sector de la brújula del mismo trigrama. Es lo que permite
  //  cruzar la mano con el Ming Gua y con el módulo de Objetos.

  var GONG = {
    xun: { cn: '巽宫', tri: '巽', es: 'Palacio Xun', en: 'Xun Palace', dir: 'SE', el: 'Madera',
      esW: 'La base del dedo índice.', enW: 'The base of the index finger.',
      esT: 'Riqueza acumulada 财帛', enT: 'Accumulated wealth 财帛' },
    li: { cn: '离宫', tri: '离', es: 'Palacio Li', en: 'Li Palace', dir: 'S', el: 'Fuego',
      esW: 'La base del dedo medio.', enW: 'The base of the middle finger.',
      esT: 'Nombre y reputación 名声', enT: 'Name and reputation 名声' },
    kun: { cn: '坤宫', tri: '坤', es: 'Palacio Kun', en: 'Kun Palace', dir: 'SO', el: 'Tierra',
      esW: 'La base del dedo anular.', enW: 'The base of the ring finger.',
      esT: 'Matrimonio y madre 婚姻', enT: 'Marriage and mother 婚姻' },
    dui: { cn: '兑宫', tri: '兑', es: 'Palacio Dui', en: 'Dui Palace', dir: 'O', el: 'Metal',
      esW: 'Bajo el meñique, en el canto de la mano.', enW: 'Below the little finger, on the edge of the hand.',
      esT: 'Hijos y gente joven 子女', enT: 'Children and younger people 子女' },
    qian: { cn: '乾宫', tri: '乾', es: 'Palacio Qian', en: 'Qian Palace', dir: 'NO', el: 'Metal',
      esW: 'El canto exterior de la palma, cerca de la muñeca.', enW: 'The outer edge of the palm, near the wrist.',
      esT: 'Padre, jefes y vejez 父·官', enT: 'Father, bosses and old age 父·官' },
    kan: { cn: '坎宫', tri: '坎', es: 'Palacio Kan', en: 'Kan Palace', dir: 'N', el: 'Agua',
      esW: 'El centro de la base de la palma, sobre la muñeca.', enW: 'The centre of the base of the palm, above the wrist.',
      esT: 'Raíz, herencia y aguante 祖业', enT: 'Root, inheritance and stamina 祖业' },
    gen: { cn: '艮宫', tri: '艮', es: 'Palacio Gen', en: 'Gen Palace', dir: 'NE', el: 'Tierra',
      esW: 'La base del pulgar, la parte baja del monte carnoso.', enW: 'The base of the thumb, the lower part of the fleshy mound.',
      esT: 'Casa, tierra y hermanos 田宅', enT: 'Home, land and siblings 田宅' },
    zhen: { cn: '震宫', tri: '震', es: 'Palacio Zhen', en: 'Zhen Palace', dir: 'E', el: 'Madera',
      esW: 'El monte carnoso del pulgar, en su parte media y alta.', enW: 'The fleshy thumb mound, in its middle and upper part.',
      esT: 'Vitalidad y arranque 元气', enT: 'Vitality and drive 元气' },
    mingtang: { cn: '明堂', tri: '中', es: 'Ming Tang', en: 'Ming Tang', dir: 'centro', el: 'Tierra',
      esW: 'El hueco del centro de la palma.', enW: 'The hollow at the centre of the palm.',
      esT: 'Tu estado ahora mismo 明堂', enT: 'Your state right now 明堂' }
  };

  // ═══════════════════════════════════════════════════════════════════
  //  LAS TRES LÍNEAS — 三才纹
  // ═══════════════════════════════════════════════════════════════════
  //  El nombre chino importa: no son "corazón, cabeza y vida", son
  //  Cielo, Hombre y Tierra. El marco es distinto y las lecturas también.

  var LINE = {
    tian: { cn: '天纹', es: 'Línea del Cielo', en: 'Heaven Line',
      esW: 'La de más arriba, la que cruza bajo los dedos.', enW: 'The topmost one, crossing below the fingers.',
      esD: 'Lo que recibes del mundo: afecto, suerte, apoyo. Occidente la llama línea del corazón, pero en China es de lo que TE LLEGA, no solo de lo que sientes.',
      enD: 'What you receive from the world: affection, luck, support. The West calls it the heart line, but in China it is about what REACHES you, not only what you feel.' },
    ren: { cn: '人纹', es: 'Línea del Hombre', en: 'Human Line',
      esW: 'La de en medio, que cruza la palma.', enW: 'The middle one, crossing the palm.',
      esD: 'Tu criterio y tu forma de decidir. Es la línea del pensamiento y, para la lectura china, la más determinante de las tres: manda sobre lo que haces con todo lo demás.',
      enD: 'Your judgement and how you decide. It is the line of thought and, for Chinese reading, the most decisive of the three: it governs what you do with everything else.' },
    di: { cn: '地纹', es: 'Línea de la Tierra', en: 'Earth Line',
      esW: 'La que rodea el monte del pulgar.', enW: 'The one curving around the thumb mound.',
      esD: 'Tu cuerpo y tu base. NO mide cuántos años vas a vivir — eso es una invención moderna. Mide con cuánta energía cuentas y qué tan bien te recuperas.',
      enD: 'Your body and your base. It does NOT measure how many years you will live — that is a modern invention. It measures how much energy you have and how well you recover.' },
    hunyin: { cn: '婚姻线', es: 'Líneas de Matrimonio', en: 'Marriage Lines',
      esW: 'En el canto, entre el meñique y la línea del Cielo.', enW: 'On the edge, between the little finger and the Heaven line.',
      esD: 'Las rayitas horizontales cortas del canto de la mano. Hablan de <strong>uniones que dejan marca</strong>, no de bodas contadas — mucha gente casada una vez tiene dos, y no significa infidelidad.',
      enD: 'The short horizontal marks on the edge of the hand. They speak of <strong>unions that leave a mark</strong>, not of weddings counted — plenty of once-married people have two, and it does not mean infidelity.' },
    taiyang: { cn: '太阳线', es: 'Línea del Sol', en: 'Sun Line',
      esW: 'Vertical bajo el dedo anular.', enW: 'Vertical, below the ring finger.',
      esD: 'La línea del reconocimiento y del talento que se ve. No todo el mundo la tiene, y su ausencia no quita talento — quita <em>visibilidad</em>.',
      enD: 'The line of recognition and of talent that gets seen. Not everyone has one, and its absence does not remove talent — it removes <em>visibility</em>.' },
    yuzhu: { cn: '玉柱纹', es: 'Pilar de Jade', en: 'Jade Pillar',
      esW: 'La vertical que sube por el centro hacia el dedo medio.', enW: 'The vertical one rising through the centre toward the middle finger.',
      esD: 'La línea del destino y de la carrera. Muchas manos no la tienen, y eso no es malo: significa que tu camino no está trazado de antemano.',
      enD: 'The line of destiny and career. Many hands do not have it, and that is not bad: it means your path is not laid out in advance.' }
  };

  // ═══════════════════════════════════════════════════════════════════
  //  LAS CINCO MANOS — 五行手形
  // ═══════════════════════════════════════════════════════════════════

  var HAND = {
    Madera: { cn: '木形手', esN: 'Mano de Madera', enN: 'Wood hand',
      es: 'Palma larga y dedos largos y delgados. Mente que crece hacia arriba: planeas, imaginas y ves lejos. Te cuesta el detalle sucio y el trabajo repetitivo. Rindes en lo que se diseña, se enseña o se escribe.',
      en: 'Long palm with long, slender fingers. A mind that grows upward: you plan, imagine and see far. Dirty detail and repetitive work are hard for you. You perform in what gets designed, taught or written.' },
    Fuego: { cn: '火形手', esN: 'Mano de Fuego', enN: 'Fire hand',
      es: 'Palma larga con dedos cortos. Arrancas rápido, contagias entusiasmo y te aburres antes de terminar. Tu problema nunca es empezar; es sostener. Emparéjate con alguien de mano de Tierra.',
      en: 'Long palm with short fingers. You start fast, you spread enthusiasm and you get bored before finishing. Your problem is never starting; it is sustaining. Pair up with an Earth hand.' },
    Tierra: { cn: '土形手', esN: 'Mano de Tierra', enN: 'Earth hand',
      es: 'Palma cuadrada y dedos cortos y firmes. Confiable, práctico y con aguante. Lo que te comprometes, lo entregas. La contra: te cuesta cambiar de opinión y de rumbo aunque el rumbo ya no sirva.',
      en: 'Square palm with short, firm fingers. Reliable, practical and enduring. What you commit to, you deliver. The downside: you struggle to change your mind or direction even when the direction has stopped working.' },
    Metal: { cn: '金形手', esN: 'Mano de Metal', enN: 'Metal hand',
      es: 'Palma cuadrada con dedos largos. Precisión. Piensas en estructura, ves el error antes que nadie y te exiges de más. Excelente para lo técnico, lo legal y lo financiero; duro para las relaciones si no bajas el filo.',
      en: 'Square palm with long fingers. Precision. You think in structure, you spot the error before anyone and you overdemand of yourself. Excellent for the technical, legal and financial; hard on relationships unless you dull the edge.' },
    Agua: { cn: '水形手', esN: 'Mano de Agua', enN: 'Water hand',
      es: 'Palma ovalada, dedos flexibles, piel suave. Lees a la gente sin esfuerzo y te adaptas a cualquier ambiente. El riesgo es tomar la forma del recipiente: acabas donde te llevó la corriente si no pones bordes.',
      en: 'Oval palm, flexible fingers, soft skin. You read people effortlessly and adapt to any environment. The risk is taking the shape of the container: you end up wherever the current took you unless you set edges.' }
  };

  // ═══════════════════════════════════════════════════════════════════
  //  CUESTIONARIO
  // ═══════════════════════════════════════════════════════════════════

  var Q = [
    { k: 'hand', esQ: 'Mira la palma que vas a leer. Comparando la palma con los dedos:',
      enQ: 'Look at the palm you will read. Comparing the palm with the fingers:',
      opts: [
        { v: 'Madera', es: 'Palma larga, dedos largos y delgados', en: 'Long palm, long slender fingers' },
        { v: 'Fuego', es: 'Palma larga, dedos cortos', en: 'Long palm, short fingers' },
        { v: 'Tierra', es: 'Palma cuadrada, dedos cortos y firmes', en: 'Square palm, short firm fingers' },
        { v: 'Metal', es: 'Palma cuadrada, dedos largos', en: 'Square palm, long fingers' },
        { v: 'Agua', es: 'Palma ovalada, dedos flexibles, piel suave', en: 'Oval palm, flexible fingers, soft skin' }
      ] },

    { k: 'tian', line: 'tian', esQ: 'La línea de arriba (天纹), la que cruza bajo los dedos:',
      enQ: 'The top line (天纹), crossing below the fingers:',
      opts: [
        { s: 2, es: 'Larga, nítida y sube hasta entre índice y medio', en: 'Long, clear, rising between index and middle finger',
          esR: 'Recibes. Afecto, ayuda y suerte te llegan sin que tengas que arrancárselos al mundo, y sabes devolverlos. En la lectura clásica esta línea larga y limpia es de las señales más afortunadas de la mano.',
          enR: 'You receive. Affection, help and luck reach you without your having to wrench them from the world, and you know how to give them back. In classical reading this long clean line is one of the luckiest signs on the hand.' },
        { s: 1, es: 'Recta y corta, termina bajo el dedo medio', en: 'Straight and short, ending under the middle finger',
          esR: 'Das y recibes con medida. Eres selectivo: pocas personas de verdad adentro, y a esas les respondes. Puedes parecer frío a quien no está en la lista.',
          enR: 'You give and receive with measure. You are selective: few people truly inside, and to those you respond. You can seem cold to whoever is not on the list.' },
        { s: 0, es: 'Con cadenas, islas o quebrada', en: 'Chained, islanded or broken',
          esR: 'Historia sentimental con sobresaltos, o una temporada larga en que el afecto costó trabajo. Las cadenas hablan de intensidad, no de fracaso: sientes fuerte y eso te ha cobrado. Se suaviza con los años.',
          enR: 'An emotional history with jolts, or a long stretch where affection was hard work. Chains speak of intensity, not failure: you feel strongly and it has charged you. It softens with the years.' }
      ] },

    { k: 'ren', line: 'ren', esQ: 'La línea de en medio (人纹), la del criterio:',
      enQ: 'The middle line (人纹), the line of judgement:',
      opts: [
        { s: 2, es: 'Larga, recta y bien marcada', en: 'Long, straight and well marked',
          esR: 'La mejor línea que puedes tener en la lectura china. Piensas con orden, sostienes una idea hasta el final y no te tumban las emociones del momento. Si esta línea está bien, la mano entera se sostiene.',
          enR: 'The best line you can have in Chinese reading. You think in order, you hold an idea to the end and the emotions of the moment do not knock you down. If this line is good, the whole hand holds up.' },
        { s: 1, es: 'Larga pero curvada hacia abajo', en: 'Long but curving downward',
          esR: 'Piensas con la imaginación, no con la regla. Creatividad alta y tendencia a irte por las ramas o a dramatizar de más. Sirve enormemente en lo creativo; en lo administrativo necesitas alguien que te aterrice.',
          enR: 'You think with imagination, not with a ruler. High creativity and a tendency to wander or to over-dramatise. Enormously useful in creative work; in administration you need someone to ground you.' },
        { s: 0, es: 'Corta, débil o pegada a la línea de la Tierra al inicio', en: 'Short, faint, or joined to the Earth line at the start',
          esR: 'Arrancas después de pensarlo mucho: cautela, y una juventud en que te costó separarte de la familia. La línea corta no es poca inteligencia — es que decides por lo concreto y lo inmediato, no por la teoría.',
          enR: 'You start after long deliberation: caution, and a youth where separating from family was hard. A short line is not low intelligence — it means you decide by the concrete and immediate, not by theory.' }
      ] },

    { k: 'di', line: 'di', esQ: 'La línea que rodea el monte del pulgar (地纹):',
      enQ: 'The line curving around the thumb mound (地纹):',
      opts: [
        { s: 2, es: 'Amplia, profunda, abraza bien el monte', en: 'Wide, deep, embracing the mound well',
          esR: 'Motor grande. Aguantas jornadas que a otros los tumban y te recuperas rápido de las caídas, físicas y de las otras. No confundas: esto no dice cuánto vas a vivir, dice cuánta gasolina traes.',
          enR: 'A big engine. You take days that flatten other people and you bounce back fast from falls, physical and otherwise. Do not confuse it: this does not say how long you will live, it says how much fuel you carry.' },
        { s: 1, es: 'Marcada pero pegada al pulgar', en: 'Marked but hugging the thumb',
          esR: 'Energía justa y administrada. Rindes bien en tramos cortos y necesitas recuperarte de verdad entre uno y otro. Los maratones no son lo tuyo; las carreras de fondo con pausas, sí.',
          enR: 'Energy that just covers it, well managed. You perform in short stretches and you need real recovery between them. Marathons are not your thing; long runs with pauses are.' },
        { s: 0, es: 'Fina, con quiebres o con líneas que la cruzan', en: 'Thin, broken, or crossed by other lines',
          esR: 'Constitución sensible o un tramo de mucho desgaste. Los quiebres marcan cambios grandes de vida, no muerte — mudanzas, rupturas, giros de rumbo. Tu prioridad es el descanso; no es negociable como en otras manos.',
          enR: 'A sensitive constitution or a stretch of heavy wear. Breaks mark big life changes, not death — moves, ruptures, changes of direction. Your priority is rest; unlike other hands, it is not negotiable.' }
      ] },

    { k: 'yuzhu', line: 'yuzhu', esQ: 'La línea vertical que sube por el centro de la palma (玉柱纹):',
      enQ: 'The vertical line rising through the centre of the palm (玉柱纹):',
      opts: [
        { s: 2, es: 'Clara y sube derecho hasta arriba', en: 'Clear, rising straight to the top',
          esR: 'Camino trazado. Sabes a qué viniste desde temprano y avanzas en línea recta. Ventaja enorme en constancia; el riesgo es no cuestionarte el rumbo hasta que ya invertiste veinte años en él.',
          enR: 'A traced path. You have known what you came for since early and you advance in a straight line. Enormous advantage in constancy; the risk is not questioning the direction until you have already sunk twenty years into it.' },
        { s: 1, es: 'Existe pero es débil, se corta o se desvía', en: 'It exists but is faint, broken or deviating',
          esR: 'Carrera en capítulos. Cada quiebre es un cambio de oficio o de rumbo que se sintió como fracaso y no lo fue. Acabas más completo que el de la línea recta, y llegas más tarde.',
          enR: 'A career in chapters. Each break is a change of trade or direction that felt like failure and was not. You end up more complete than the straight-line person, and you arrive later.' },
        { s: 0, es: 'Casi no se ve o no la tengo', en: 'Barely visible, or I do not have one',
          esR: 'La mano más libre de todas, y la tradición NO la considera mala. Sin línea de destino, nada está escrito: te construyes por decisiones y no por camino. Pide más disciplina propia, porque la estructura no te la da nadie.',
          enR: 'The freest hand of all, and tradition does NOT consider it bad. With no destiny line, nothing is written: you build yourself by decisions, not by a path. It demands more self-discipline, because nobody hands you the structure.' }
      ] },

    { k: 'mingtang', gong: 'mingtang', esQ: 'El hueco del centro de la palma (明堂):',
      enQ: 'The hollow at the centre of the palm (明堂):',
      opts: [
        { s: 2, es: 'Despejado, de buen color, sin líneas revueltas', en: 'Clear, of good colour, no tangled lines',
          esR: 'El Ming Tang es el "salón" de la mano: se lee como está HOY, no como naciste. Despejado significa que ahora mismo estás en orden y tienes espacio para que entren cosas.',
          enR: 'The Ming Tang is the "hall" of the hand: it is read as it is TODAY, not as you were born. Clear means right now you are in order and you have room for things to come in.' },
        { s: 1, es: 'Normal, con algunas líneas', en: 'Normal, with some lines',
          esR: 'Traes asuntos abiertos, como todo el mundo. Nada que atender con urgencia.',
          enR: 'You have open matters, like everyone. Nothing needing urgent attention.' },
        { s: 0, es: 'Cruzado de líneas finas, hundido o de color apagado', en: 'Crossed with fine lines, sunken or dull in colour',
          esR: 'Salón lleno de trebejos. Demasiados frentes abiertos a la vez. Este es el rasgo más cambiante de la mano: cierra tres asuntos pendientes y vuelve a mirártela en dos meses. De verdad cambia.',
          enR: 'A hall full of clutter. Too many fronts open at once. This is the most changeable feature on the hand: close three pending matters and look again in two months. It genuinely changes.' }
      ] },

    { k: 'xun', gong: 'xun', esQ: 'La zona bajo el dedo índice (巽宫):',
      enQ: 'The area below the index finger (巽宫):',
      opts: [
        { s: 2, es: 'Alta, carnosa y firme', en: 'High, fleshy and firm',
          esR: 'El palacio del dinero acumulado, lleno. Sabes retener y hacer crecer. Es el mismo trigrama que el Sureste de tu casa: si además activas ese sector, la lectura se refuerza.',
          enR: 'The palace of accumulated wealth, full. You know how to keep and grow. It is the same trigram as the Southeast of your home: if you also activate that sector, the reading reinforces itself.' },
        { s: 1, es: 'De relieve normal', en: 'Of normal relief',
          esR: 'Ni acumulas ni pierdes. Tu dinero se parece a tu trabajo, sin multiplicadores.',
          enR: 'You neither accumulate nor lose. Your money looks like your work, with no multipliers.' },
        { s: 0, es: 'Plana o hundida', en: 'Flat or sunken',
          esR: 'Se te escurre. Ganes lo que ganes, la retención es tu punto flaco — no el ingreso. Automatiza el ahorro antes de tocar el dinero y activa el Sureste de tu casa.',
          enR: 'It leaks. Whatever you earn, retention is your weak point — not income. Automate savings before you touch the money, and activate the Southeast of your home.' }
      ] },

    { k: 'li', gong: 'li', esQ: 'La zona bajo el dedo medio (离宫):',
      enQ: 'The area below the middle finger (离宫):',
      opts: [
        { s: 2, es: 'Alta y bien formada', en: 'High and well formed',
          esR: 'Te ven. Reputación, buen nombre y una capacidad natural de destacar sin empujar. Fuego del palacio Li: brillas donde te pares.',
          enR: 'You get seen. Reputation, a good name and a natural ability to stand out without pushing. Fire of the Li palace: you shine wherever you stand.' },
        { s: 1, es: 'Normal', en: 'Normal',
          esR: 'Buen nombre en tu círculo, sin proyección más allá. Suficiente para la mayoría de las vidas.',
          enR: 'A good name in your circle, without projection beyond it. Enough for most lives.' },
        { s: 0, es: 'Plana o con líneas cruzadas', en: 'Flat or with crossing lines',
          esR: 'Trabajas más de lo que te reconocen. No es mala suerte: es que no te ocupas de que se sepa. Es el rasgo más fácil de corregir de toda la mano, y el que más cambia tus ingresos.',
          enR: 'You work more than you get credited for. It is not bad luck: you simply do not attend to being known. It is the easiest feature on the hand to correct, and the one that most changes your income.' }
      ] },

    { k: 'kun', gong: 'kun', esQ: 'La zona bajo el dedo anular (坤宫):',
      enQ: 'The area below the ring finger (坤宫):',
      opts: [
        { s: 2, es: 'Llena y firme', en: 'Full and firm',
          esR: 'Palacio del matrimonio y de la madre, sólido. Relaciones que sostienen y una figura materna que dejó base. También talento para lo estético y lo que se hace con las manos.',
          enR: 'The palace of marriage and of the mother, solid. Relationships that hold and a maternal figure that left a base. Also a talent for the aesthetic and for what is made by hand.' },
        { s: 1, es: 'Normal', en: 'Normal',
          esR: 'Vida de pareja que funciona con lo que le pongas. Sin viento a favor ni en contra.',
          enR: 'A partnered life that works with what you put into it. No tailwind, no headwind.' },
        { s: 0, es: 'Hundida o con muchas líneas finas', en: 'Sunken or with many fine lines',
          esR: 'La relación te pide trabajo consciente, o la figura materna faltó o pesó de más. Las líneas finas aquí son de gente que se involucra rápido: la lentitud es tu mejor remedio. Activa el Suroeste de tu casa.',
          enR: 'The relationship demands conscious work, or the maternal figure was absent or weighed too much. Fine lines here belong to people who get involved fast: slowness is your best remedy. Activate the Southwest of your home.' }
      ] },

    { k: 'qian', gong: 'qian', esQ: 'El canto exterior de la palma, cerca de la muñeca (乾宫):',
      enQ: 'The outer edge of the palm, near the wrist (乾宫):',
      opts: [
        { s: 2, es: 'Carnoso y firme', en: 'Fleshy and firm',
          esR: 'Palacio del Cielo: padre, autoridad y vejez. Lleno significa respaldo de arriba — jefes, mentores, gente con poder que te abre puertas — y una segunda mitad de vida con recursos.',
          enR: 'The palace of Heaven: father, authority and old age. Full means backing from above — bosses, mentors, people with power who open doors — and a second half of life with resources.' },
        { s: 1, es: 'Normal', en: 'Normal',
          esR: 'Ni padrinos ni obstáculos desde arriba. Escalas por trabajo.',
          enR: 'No patrons and no obstacles from above. You climb by work.' },
        { s: 0, es: 'Plano, blando o hundido', en: 'Flat, soft or sunken',
          esR: 'Te hiciste sin respaldo de arriba: figura paterna ausente o poco disponible, y jefes que no te apadrinaron. La consecuencia práctica es que no sabes pedir. Aprenderlo es lo que más te va a mover.',
          enR: 'You made yourself without backing from above: an absent or unavailable father figure, and bosses who never sponsored you. The practical consequence is that you do not know how to ask. Learning it is what will move you most.' }
      ] },

    { k: 'kan', gong: 'kan', esQ: 'El centro de la base de la palma, sobre la muñeca (坎宫):',
      enQ: 'The centre of the base of the palm, above the wrist (坎宫):',
      opts: [
        { s: 2, es: 'Carnoso y de buen color', en: 'Fleshy and of good colour',
          esR: 'La raíz. Reservas profundas, herencia que sostiene y riñón fuerte en el sentido chino: aguante de fondo, el que no se ve hasta que hace falta.',
          enR: 'The root. Deep reserves, an inheritance that holds and a strong kidney in the Chinese sense: bottom-of-the-well stamina, the kind you do not see until it is needed.' },
        { s: 1, es: 'Normal', en: 'Normal',
          esR: 'Base suficiente. Ni fortuna heredada ni desamparo.',
          enR: 'Sufficient base. No inherited fortune, no abandonment.' },
        { s: 0, es: 'Hundido, blando o cruzado de líneas', en: 'Sunken, soft or crossed with lines',
          esR: 'Arrancaste sin colchón, y el cuerpo te lo cobra en la zona baja: riñón, espalda, sueño. Es el palacio que más pide descanso y agua — y el Norte de tu casa es el sector a cuidar.',
          enR: 'You started without a cushion, and the body charges you in the lower zone: kidneys, back, sleep. It is the palace that most demands rest and water — and the North of your home is the sector to look after.' }
      ] },

    { k: 'gen', gong: 'gen', esQ: 'La base del pulgar, la parte baja del monte (艮宫):',
      enQ: 'The base of the thumb, the lower part of the mound (艮宫):',
      opts: [
        { s: 2, es: 'Ancha y carnosa', en: 'Wide and fleshy',
          esR: 'Palacio de la casa y los hermanos, lleno. Patrimonio, techo propio y gente de sangre que responde. La montaña 艮: lo que tienes no se mueve.',
          enR: 'The palace of home and siblings, full. Property, a roof of your own and blood relatives who respond. The mountain 艮: what you have does not move.' },
        { s: 1, es: 'Normal', en: 'Normal',
          esR: 'Lo que tengas de patrimonio lo habrás pagado tú. Relación tibia con los hermanos.',
          enR: 'Whatever property you have, you will have paid for it. A lukewarm relationship with siblings.' },
        { s: 0, es: 'Plana o hundida', en: 'Flat or sunken',
          esR: 'Poca base familiar y relación difícil con el lugar donde vives. Muchas mudanzas. Este palacio es el mismo trigrama que el Noreste: si quieres asentarte, ese sector de tu casa es donde trabajar.',
          enR: 'Little family base and a difficult relationship with where you live. Many moves. This palace is the same trigram as the Northeast: if you want to settle, that sector of your home is where to work.' }
      ] },

    { k: 'zhen', gong: 'zhen', esQ: 'El monte carnoso del pulgar, en su parte media y alta (震宫):',
      enQ: 'The fleshy thumb mound, in its middle and upper part (震宫):',
      opts: [
        { s: 2, es: 'Grande, duro y elástico al apretar', en: 'Large, firm and springy when pressed',
          esR: 'Trueno 震: arranque puro. Empujas, no te frenas y las cosas se mueven cuando entras tú. Con esto lleno, casi cualquier debilidad de la mano se compensa a base de energía.',
          enR: 'Thunder 震: pure drive. You push, you do not brake and things move when you walk in. With this full, almost any weakness in the hand gets compensated by sheer energy.' },
        { s: 1, es: 'De tamaño y firmeza medios', en: 'Of medium size and firmness',
          esR: 'Energía normal, bien administrada. Arrancas cuando hay motivo.',
          enR: 'Normal energy, well managed. You start when there is a reason.' },
        { s: 0, es: 'Plano o blando al apretar', en: 'Flat or soft when pressed',
          esR: 'Te cuesta arrancar y la vitalidad se te va en tramos. No es pereza: es una reserva que se agota antes. Duerme, muévete y no te compares con las manos de trueno — tu ventaja es otra.',
          enR: 'Starting is hard and your vitality drains in stretches. It is not laziness: it is a reserve that empties sooner. Sleep, move, and do not compare yourself with thunder hands — your advantage is elsewhere.' }
      ] },

    { k: 'dui', gong: 'dui', esQ: 'La zona bajo el meñique, en el canto (兑宫):',
      enQ: 'The area below the little finger, on the edge (兑宫):',
      opts: [
        { s: 2, es: 'Llena y bien formada', en: 'Full and well formed',
          esR: 'Palacio de los hijos y de la gente joven, lleno. Fertilidad, y también facilidad para enseñar, formar y dejar algo detrás de ti. 兑 es la boca: hablas bien y la gente te escucha.',
          enR: 'The palace of children and younger people, full. Fertility, and also an ease for teaching, training and leaving something behind you. 兑 is the mouth: you speak well and people listen.' },
        { s: 1, es: 'Normal', en: 'Normal',
          esR: 'Relación normal con los hijos o con quien formas. Sin nada marcado.',
          enR: 'A normal relationship with children or with whoever you train. Nothing marked.' },
        { s: 0, es: 'Plana o con líneas revueltas', en: 'Flat or with tangled lines',
          esR: 'Con los hijos o los jóvenes a tu cargo hay más trabajo del que te tocaría. También suele indicar que se te dificulta delegar: quieres que se haga como tú lo harías. Suelta y mejora.',
          enR: 'With children or with the young people in your charge there is more work than your share. It also usually indicates difficulty delegating: you want it done as you would do it. Let go and it improves.' }
      ] },

    // ── Lo que faltaba ───────────────────────────────────────────────
    { k: 'huellas', huella: true,
      esQ: 'Mírate las yemas de los diez dedos. ¿Cuántas tienen la huella en <b>espiral cerrada</b> (斗) en vez de arco abierto (簸箕)?',
      enQ: 'Look at all ten fingertips. How many have a <b>closed spiral</b> print (斗) instead of an open arch (簸箕)?',
      opts: [
        { v: 'pocos', es: 'Ninguna, una o dos', en: 'None, one or two' },
        { v: 'pocosmas', es: 'Entre tres y cinco', en: 'Between three and five' },
        { v: 'muchos', es: 'Entre seis y ocho', en: 'Between six and eight' },
        { v: 'todos', es: 'Nueve o las diez', en: 'Nine or all ten' }
      ] },

    { k: 'hunyin', line: 'hunyin', esQ: 'Las rayitas horizontales del canto, bajo el meñique (婚姻线):',
      enQ: 'The short horizontal marks on the edge, below the little finger (婚姻线):',
      opts: [
        { s: 2, es: 'Una sola, clara y recta', en: 'A single one, clear and straight',
          esR: 'Una unión que define la vida y aguanta. La línea recta y sin flecos es de las señales más estables del canto de la mano: eliges una vez y sostienes. No garantiza felicidad automática — garantiza que no te desarma la primera tormenta.',
          enR: 'One union that defines a life and holds. A straight mark with no fraying is one of the most stable signs on the edge of the hand: you choose once and you sustain. It does not guarantee automatic happiness — it guarantees the first storm does not dismantle you.' },
        { s: 1, es: 'Dos o tres marcadas', en: 'Two or three marked',
          esR: 'Varias uniones que dejaron huella, que no es lo mismo que varios matrimonios: una relación larga de juventud cuenta igual que una boda. Aprendiste por capítulos. Lo útil: mira cuál es la más profunda, esa es la que te formó.',
          enR: 'Several unions that left a mark, which is not the same as several marriages: a long relationship in your youth counts as much as a wedding. You learned in chapters. The useful part: look for the deepest one, that is the one that shaped you.' },
        { s: 0, es: 'Muchas y finas, o con el final curvado hacia abajo', en: 'Many and fine, or curving down at the end',
          esR: 'Muchas rayitas finas indican involucrarte rápido y a menudo — intensidad más que permanencia. La que se curva <em>hacia abajo</em> al final es la señal clásica de desgaste: la relación se enfría antes de romperse. Ninguna de las dos es sentencia; las dos avisan de ir más despacio al elegir.',
          enR: 'Many fine marks indicate getting involved fast and often — intensity rather than permanence. One curving <em>downward</em> at its end is the classical sign of wear: the relationship cools before it breaks. Neither is a verdict; both advise choosing more slowly.' }
      ] },

    { k: 'taiyang', line: 'taiyang', esQ: 'La línea vertical bajo el dedo anular (太阳线):',
      enQ: 'The vertical line below the ring finger (太阳线):',
      opts: [
        { s: 2, es: 'Clara y bien marcada', en: 'Clear and well marked',
          esR: 'La línea del Sol: <strong>te ven</strong>. Reconocimiento, buena fama y talento que llega a los demás sin que tengas que empujarlo. Es de las pocas líneas que la tradición asocia directamente con la suerte, y suele aparecer o marcarse más cuando la vida empieza a ir bien.',
          enR: 'The Sun line: <strong>you get seen</strong>. Recognition, good name and talent that reaches others without your having to push it. It is one of the few lines tradition links directly to luck, and it tends to appear or deepen when life starts going well.' },
        { s: 1, es: 'Débil, corta o cortada', en: 'Faint, short or broken',
          esR: 'Reconocimiento a tramos: llega cuando te ocupas de que llegue y se apaga cuando bajas los brazos. Traducido a lo práctico, tu talento no se anuncia solo — y eso es un problema de difusión, no de calidad.',
          enR: 'Recognition in stretches: it arrives when you attend to it and fades when you drop your arms. In practical terms, your talent does not announce itself — and that is a distribution problem, not a quality one.' },
        { s: 0, es: 'No la tengo', en: 'I do not have one',
          esR: 'Es la línea que más gente NO tiene, así que no la leas como carencia. Significa que el reconocimiento no te va a caer encima: si quieres que se te vea, hay que construirlo a propósito. Mucha gente con obra sólida y cero visibilidad tiene esta mano.',
          enR: 'It is the line most people do NOT have, so do not read it as a lack. It means recognition will not fall on you: if you want to be seen, it has to be built deliberately. Plenty of people with solid work and zero visibility have this hand.' }
      ] },

    { k: 'muzhi', extra: true, esQ: 'Tu pulgar, doblándolo hacia atrás con la otra mano:',
      enQ: 'Your thumb, bending it back with your other hand:',
      opts: [
        { s: 2, es: 'Firme, casi no se dobla hacia atrás', en: 'Firm, barely bends back',
          esR: 'El pulgar mide <strong>voluntad</strong>, y en la lectura china también a los padres. Rígido es determinación: cuando decides algo, se hace. Lo que cuesta es cambiar de opinión — y a veces el problema no era la decisión, era no revisarla.',
          enR: 'The thumb measures <strong>will</strong>, and in Chinese reading also the parents. Rigid means determination: when you decide something, it happens. The cost is changing your mind — and sometimes the problem was not the decision, it was never revisiting it.' },
        { s: 1, es: 'Se dobla un poco, con resistencia', en: 'Bends a little, with resistance',
          esR: 'Voluntad flexible: sostienes lo importante y cedes en lo que no lo es. Es el reparto más práctico de los tres y el que menos conflictos genera.',
          enR: 'Flexible will: you hold what matters and yield on what does not. The most practical of the three and the one that generates fewest conflicts.' },
        { s: 0, es: 'Se dobla mucho hacia atrás', en: 'Bends far back',
          esR: 'Pulgar generoso: te adaptas, cedes y gastas con facilidad — de dinero y de tiempo. Cae bien a todo el mundo y se aprovechan de ti con la misma facilidad. Tu trabajo no es endurecerte: es decidir <em>de antemano</em> en qué no cedes.',
          enR: 'A generous thumb: you adapt, you yield and you spend easily — money and time alike. Everyone likes you and takes advantage just as easily. Your work is not to harden: it is to decide <em>in advance</em> what you will not yield on.' }
      ] },

    { k: 'lucai', extra: true, esQ: 'Junta los dedos estirados y mira al trasluz. ¿Quedan huecos entre ellos?',
      enQ: 'Press your fingers together straight and hold them to the light. Are there gaps between them?',
      opts: [
        { s: 2, es: 'No, cierran del todo', en: 'No, they close completely',
          esR: 'La mano que retiene, 密指. Sabes guardar y no se te escapa el dinero por la puerta de atrás. Junto con las aletas de la nariz en el rostro, es de las señales más citadas de que lo que entra se queda.',
          enR: 'The retaining hand, 密指. You know how to keep, and money does not slip out the back door. Along with the nose wings in face reading, it is one of the most cited signs that what comes in stays.' },
        { s: 1, es: 'Algún hueco pequeño', en: 'Some small gaps',
          esR: 'Fuga moderada y normal. Ahorras cuando te lo propones y gastas cuando te descuidas.',
          enR: 'Moderate, normal leakage. You save when you set your mind to it and spend when you drop your guard.' },
        { s: 0, es: 'Sí, se ve luz entre varios dedos', en: 'Yes, light shows between several fingers',
          esR: '漏财手, la mano que gotea. No es que ganes poco: es que no retienes. El remedio de la tradición es el mismo que el moderno y funciona igual — que el dinero salga de tu vista antes de que lo veas. Domiciliación y ahorro automático, no fuerza de voluntad.',
          enR: '漏财手, the leaking hand. It is not that you earn little: it is that you do not retain. Tradition\'s remedy is the same as the modern one and works just as well — move money out of sight before you see it. Standing orders and automatic saving, not willpower.' }
      ] },

    { k: 'firmeza', extra: true, esQ: 'Aprieta la palma con el pulgar de la otra mano:',
      enQ: 'Press your palm with the thumb of your other hand:',
      opts: [
        { s: 2, es: 'Firme y elástica, rebota', en: 'Firm and springy, it bounces back',
          esR: 'La palma que se recupera al soltarla indica <strong>energía disponible y buena reserva</strong>. Aguantas presión y vuelves a tu sitio. Es de los datos más fiables de la mano porque no depende de interpretar ninguna línea.',
          enR: 'A palm that recovers when released indicates <strong>available energy and good reserve</strong>. You take pressure and return to your place. One of the most reliable readings on the hand because it depends on interpreting no line at all.' },
        { s: 1, es: 'De firmeza media', en: 'Medium firmness',
          esR: 'Reserva normal, bien administrada. Nada que corregir.',
          enR: 'Normal reserve, well managed. Nothing to correct.' },
        { s: 0, es: 'Blanda y se queda hundida, o dura como tabla', en: 'Soft and stays dented, or hard as a board',
          esR: 'Los dos extremos avisan. <strong>Blanda que no rebota</strong>: reservas bajas ahora mismo — se lee como estado, no como carácter, y cambia con el descanso. <strong>Dura como tabla</strong>: rigidez y tensión sostenida; aguantas mucho, pero no doblas, y lo que no dobla se parte.',
          enR: 'Both extremes warn. <strong>Soft with no bounce</strong>: low reserves right now — read as a state, not a character, and it changes with rest. <strong>Hard as a board</strong>: rigidity and sustained tension; you take a lot, but you do not bend, and what does not bend breaks.' }
      ] }
  ];

  // ═══════════════════════════════════════════════════════════════════
  //  DIAGRAMA DE LA PALMA — SVG
  // ═══════════════════════════════════════════════════════════════════
  //  El contorno es `iconos/mano.png` (900×1200, trazo negro sobre alfa). NO
  //  se pinta con <img>: se usa como MÁSCARA CSS sobre un fondo de color, así
  //  que el trazo toma el color del tema y se ve igual de bien en claro que en
  //  oscuro. Con una <img> normal el trazo negro desaparecería en el tema
  //  oscuro y no habría manera de arreglarlo desde el código.
  //
  //  Encima va un SVG con el MISMO viewBox que la imagen (0 0 900 1200), de
  //  modo que las coordenadas de abajo son píxeles reales del PNG.
  //
  //  OJO CON LA LATERALIDAD. El PNG es una mano IZQUIERDA vista de palma: el
  //  pulgar está a la izquierda del dibujo. (El archivo original venía
  //  etiquetado como "derecha" y esa etiqueta era incorrecta.)
  //
  //  La comprobación, para que nadie la vuelva a hacer a ojo: con los dedos
  //  hacia arriba (F=+Z) y la palma hacia quien mira (P=−Y), el pulgar de una
  //  mano DERECHA cae en F×P = +X, es decir a la DERECHA del que mira. Luego
  //  pulgar a la izquierda = mano izquierda.
  //
  //  Por eso se refleja para la DERECHA y se deja tal cual para la izquierda.
  //  Un solo archivo cubre las dos (imagen por transform, palacios
  //  recalculando la x para que los caracteres no salgan al revés).
  //
  //  Las posiciones salen de MEDIR el PNG, no de ponerlas a ojo. Se localizó el
  //  EJE de cada dedo buscando los huecos de aire entre trazos — índice x≈330,
  //  medio x≈470, anular x≈600, meñique x≈730 — y sobre esos ejes se sembraron
  //  los palacios. Después se ajustaron contra el canal alfa hasta que los 24
  //  puntos del perímetro de cada círculo cayeran dentro del contorno sin pisar
  //  el trazo y sin encimarse entre ellos.
  //
  //  (Al primer intento se midieron los VALLES entre dedos en vez de los ejes
  //  y todos los palacios quedaron corridos un dedo a la izquierda.)
  //
  //  Si algún día se cambia el PNG, hay que rehacer este ajuste: las
  //  coordenadas son píxeles de ESTA imagen.

  var W = 900, H = 1200;
  var IMG = '/iconos/mano.png';

  var GEO = {
    xun:      { x: 349, y: 664, r: 46 },   // base del índice   (eje x≈330)
    li:       { x: 469, y: 631, r: 46 },   // base del medio    (eje x≈470)
    kun:      { x: 599, y: 633, r: 44 },   // base del anular   (eje x≈600)
    dui:      { x: 654, y: 714, r: 40 },   // canto, bajo el meñique
    qian:     { x: 599, y: 867, r: 48 },   // canto exterior hacia la muñeca
    kan:      { x: 479, y: 954, r: 52 },   // base central de la palma
    gen:      { x: 389, y: 874, r: 46 },   // base del pulgar
    zhen:     { x: 284, y: 759, r: 50 },   // monte del pulgar
    mingtang: { x: 469, y: 794, r: 55 }    // el hueco del centro
  };

  // Las líneas SÍ cruzan por encima de los palacios, y así debe ser: en la
  // lectura clásica los palacios son regiones que las líneas delimitan y
  // atraviesan. Lo único que se verificó es que ninguna se salga del contorno.
  // La de la Tierra remata antes de la muñeca a propósito: más abajo choca con
  // las dos rayitas de la muñeca del dibujo.
  var PATHS = {
    tian:    'M686 708 C 606 776 460 782 362 702',
    ren:     'M262 706 C 370 800 520 830 660 818',
    di:      'M340 692 C 278 782 288 872 400 930',
    yuzhu:   'M470 950 C 456 872 450 792 450 706',
    hunyin:  'M700 648 C 686 646 674 647 662 649',
    taiyang: 'M566 906 C 582 840 596 776 602 712'
  };

  var SCORE_COL = { 2: '#5bcc8a', 1: '#5aaaf0', 0: '#e0a04a' };

  // o = { which, active, activeLine, scores, clickable }
  function handSVG(o) {
    o = o || {};
    // El PNG ya ES la mano izquierda: se refleja para la derecha, no al revés.
    var mir = (o.which === 'd');
    var fx = function (x) { return mir ? (W - x) : x; };
    var flip = mir ? ' transform="translate(' + W + ',0) scale(-1,1)"' : '';
    var s = '';

    // ── Contorno: el PNG como máscara, para que tome el color del tema ──
    // Ojo con el nombre: `.sx-hand` ya es la tarjeta de la forma de la mano.
    s += '<div class="sx-palm">';
    s += '<div class="sx-palm-img' + (mir ? ' mir' : '') + '"></div>';

    s += '<svg class="sx-svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';

    // ── Las cuatro líneas (se reflejan como bloque, igual que la imagen) ──
    s += '<g' + flip + '>';
    Object.keys(PATHS).forEach(function (k) {
      var on = (o.activeLine === k);
      s += '<path d="' + PATHS[k] + '" class="sx-line' + (on ? ' on' : '') + '"/>';
    });
    s += '</g>';

    // ── Los nueve palacios ──────────────────────────────────────────
    Object.keys(GEO).forEach(function (k) {
      var g = GEO[k], gg = GONG[k];
      var sc = (o.scores && o.scores[k] != null) ? o.scores[k] : null;
      var col = (sc != null) ? SCORE_COL[sc] : null;
      var on = (o.active === k);
      var cls = 'sx-gong' + (on ? ' on' : '') + (sc != null ? ' scored' : '');
      var style = col ? ' style="stroke:' + col + ';fill:' + col + '22;"' : '';
      var click = o.clickable ? ' onclick="baziManoJump(\'' + k + '\')"' : '';
      s += '<g class="' + cls + '"' + click + (o.clickable ? ' role="button"' : '') + '>';
      s += '<circle cx="' + fx(g.x) + '" cy="' + g.y + '" r="' + g.r + '"' + style + '/>';
      s += '<text x="' + fx(g.x) + '" y="' + (g.y + 6) + '" text-anchor="middle"' +
        (col ? ' style="fill:' + col + ';"' : '') + '>' + gg.tri + '</text>';
      s += '</g>';
    });

    s += '</svg></div>';
    return s;
  }

  window.baziManoJump = function (k) {
    var el = document.querySelector('[data-gong="' + k + '"]');
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('flash');
    setTimeout(function () { el.classList.remove('flash'); }, 1400);
  };

  // ═══════════════════════════════════════════════════════════════════
  //  ESTADO
  // ═══════════════════════════════════════════════════════════════════

  var _ans = null, _step = 0, _which = null;

  function load() { try { var r = localStorage.getItem(STORE); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(STORE, JSON.stringify({ a: _ans, w: _which })); } catch (e) { } }

  window.baziManoHand = function (w) { _which = w; _ans = []; _step = 0; renderQ(); };
  window.baziManoAnswer = function (i) {
    if (!_ans) _ans = [];
    _ans[_step] = i;
    if (_step < Q.length - 1) { _step++; renderQ(); }
    else { save(); renderResult(); }
  };
  window.baziManoBack = function () { if (_step > 0) { _step--; renderQ(); } else renderIntro(); };
  window.baziManoRedo = function () { renderIntro(); };
  window.baziManoShowSaved = function () { var s = load(); if (!s) return; _ans = s.a; _which = s.w; renderResult(); };

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  function renderIntro() {
    var box = $('manoContent'); if (!box) return;
    var en = EN(); var saved = load();
    var h = '';
    h += '<div class="card sx-intro">' +
      '<div class="sx-glyph">掌</div>' +
      '<div class="ys-kicker" style="text-align:center;">手相 · Shou Xiang ' + IB('shouxiang') + '</div>' +
      '<div class="sx-lead">' + (en
        ? 'This is not Western palmistry. There is no Mount of Venus and no planets here. The Chinese hand is divided into the <b>eight Bagua palaces</b> — the same eight trigrams your feng shui already uses — and the three great lines are read as <b>Heaven, Human and Earth</b>.'
        : 'Esto no es la quiromancia occidental. Aquí no hay monte de Venus ni planetas. La mano china se divide en los <b>ocho palacios del Bagua</b> — los mismos ocho trigramas que ya usa tu feng shui — y las tres líneas mayores se leen como <b>Cielo, Hombre y Tierra</b>.') + '</div>' +
      '<div class="sx-note">' + (en
        ? 'Which hand: the <b>left</b> is what you were given (先天), the <b>right</b> is what you have made of it (后天). If you are right-handed, read the right.'
        : 'Qué mano: la <b>izquierda</b> es lo que te tocó (先天), la <b>derecha</b> lo que has hecho con ello (后天). Si eres diestro, lee la derecha.') + '</div>' +
      '<button class="sx-btn" onclick="baziManoHand(\'d\')">' + (en ? 'I am right-handed — read the right' : 'Soy diestro — leer la derecha') + '</button>' +
      '<button class="sx-btn ghost" onclick="baziManoHand(\'z\')">' + (en ? 'I am left-handed — read the left' : 'Soy zurdo — leer la izquierda') + '</button>' +
      (saved ? '<button class="sx-btn ghost" onclick="baziManoShowSaved()">' + (en ? 'See my last reading' : 'Ver mi última lectura') + '</button>' : '') +
      '</div>';

    h += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'The eight palaces of the palm' : 'Los ocho palacios de la palma') + ' · 八卦宫位 ' + IB('ocho-palacios-mano') + '</div>' +
      '<div class="ys-sub" style="margin-bottom:10px;">' + (en
        ? 'Each palace is a trigram, and each trigram is also a compass sector of your home. That is why a weak palace here and a neglected sector there are the same problem said twice.'
        : 'Cada palacio es un trigrama, y cada trigrama es también un sector de la brújula en tu casa. Por eso un palacio flojo aquí y un sector descuidado allá son el mismo problema dicho dos veces.') + '</div>' +
      handSVG({ which: 'd' }) +
      '<div class="sx-cap">' + (en
        ? 'Right hand, palm toward you — thumb on the right. Hold yours up and compare before you start.'
        : 'Mano derecha, palma hacia ti — el pulgar a la derecha. Levanta la tuya y compárala antes de empezar.') + '</div>';
    Object.keys(GONG).forEach(function (k) {
      var g = GONG[k];
      h += '<div class="sx-g-row">' +
        '<span class="sx-tri">' + g.tri + '</span>' +
        '<div><b>' + esc(en ? g.en : g.es) + ' · ' + esc(en ? g.enT : g.esT) + '</b>' +
        '<i>' + esc(en ? g.enW : g.esW) + '</i></div>' +
        '<span class="sx-dir">' + (g.dir === 'centro' ? (en ? 'Centre' : 'Centro') : g.dir) + '</span></div>';
    });
    h += '</div>';
    box.innerHTML = h;
  }

  function renderQ() {
    var box = $('manoContent'); if (!box) return;
    var en = EN(); var q = Q[_step];
    var pct = Math.round((_step / Q.length) * 100);
    var EXTRA_LBL = {
      muzhi:   { cn: '拇指', es: 'El pulgar', en: 'The thumb' },
      lucai:   { cn: '漏财手', es: 'Los huecos entre dedos', en: 'The gaps between fingers' },
      firmeza: { cn: '掌肉', es: 'La carne de la palma', en: 'The flesh of the palm' }
    };
    var sub = '';
    if (q.gong) sub = GONG[q.gong].cn + ' ' + (en ? GONG[q.gong].en : GONG[q.gong].es);
    else if (q.line) sub = LINE[q.line].cn + ' ' + (en ? LINE[q.line].en : LINE[q.line].es);
    else if (q.huella) sub = '十指螺 ' + (en ? 'Fingerprints' : 'Las huellas');
    else if (EXTRA_LBL[q.k]) sub = EXTRA_LBL[q.k].cn + ' ' + (en ? EXTRA_LBL[q.k].en : EXTRA_LBL[q.k].es);
    else sub = en ? 'Hand shape 五行手形' : 'Forma de la mano 五行手形';

    var h = '';
    h += '<div class="sx-prog"><i style="width:' + pct + '%;"></i></div>';
    h += '<div class="sx-count">' + (_step + 1) + ' / ' + Q.length + ' · ' + sub + '</div>';
    h += '<div class="card sx-qcard">';
    // El diagrama con la zona de ESTA pregunta encendida. Es la diferencia
    // entre "la base del dedo índice" y saber de verdad dónde mirar.
    h += handSVG({ which: _which, active: q.gong || null, activeLine: q.line || null });
    // Nada de `.sx-where` aquí: la pregunta YA nombra la zona y el dibujo ya la
    // señala. Ponerlo era decir lo mismo tres veces seguidas.
    h += '<div class="sx-q">' + esc(en ? q.enQ : q.esQ) + '</div>';
    q.opts.forEach(function (o, i) {
      h += '<div class="sx-opt" onclick="baziManoAnswer(' + i + ')">' +
        '<span class="sx-opt-t">' + esc(en ? o.en : o.es) + '</span><span class="sx-opt-a">›</span></div>';
    });
    h += '</div>';
    h += '<div class="sx-back" onclick="baziManoBack()">‹ ' + (en ? 'Back' : 'Atrás') + '</div>';
    box.innerHTML = h;
    var scr = $('scr-mano'); if (scr) scr.scrollTop = 0;
  }

  function renderResult() {
    var box = $('manoContent'); if (!box) return;
    var en = EN();
    if (!_ans || _ans.length < Q.length) { renderIntro(); return; }

    var h = '';

    // ── Forma de la mano ───────────────────────────────────────────
    var el = Q[0].opts[_ans[0]].v;
    var hd = HAND[el];
    h += '<div class="card sx-hand" style="border-color:' + EL_HEX[el] + '55;">' +
      '<div class="ys-kicker">' + (en ? 'Your hand shape' : 'La forma de tu mano') + ' · 五行手形 ' + IB('cinco-manos') + '</div>' +
      '<div class="sx-hand-n" style="color:' + EL_HEX[el] + ';">' + esc(en ? hd.enN : hd.esN) + ' <span>' + hd.cn + '</span></div>' +
      '<div class="sx-hand-d">' + esc(en ? hd.en : hd.es) + '</div>' +
      '<div class="sx-hand-w">' + (en ? 'Reading the ' : 'Leyendo la mano ') +
      (_which === 'z' ? (en ? 'left hand — what you were given.' : 'izquierda — lo que te tocó.') : (en ? 'right hand — what you have made of it.' : 'derecha — lo que has hecho con ello.')) + '</div>' +
      '</div>';

    // ── Mapa de tu palma ───────────────────────────────────────────
    var scores = {};
    Q.forEach(function (q, i) {
      if (!q.gong) return;
      var op = q.opts[_ans[i]]; if (!op) return;
      scores[q.gong] = op.s;
    });
    h += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'Your palm' : 'Tu palma') + ' · 掌图 ' + IB('mapa-palma') + '</div>' +
      handSVG({ which: _which, scores: scores, clickable: true }) +
      '<div class="sx-legend">' +
      '<span><i style="background:#5bcc8a;"></i>' + (en ? 'Full' : 'Lleno') + '</span>' +
      '<span><i style="background:#5aaaf0;"></i>' + (en ? 'Even' : 'Normal') + '</span>' +
      '<span><i style="background:#e0a04a;"></i>' + (en ? 'Soft' : 'Flojo') + '</span>' +
      '</div>' +
      '<div class="sx-cap">' + (en
        ? 'Tap a palace to jump to its reading.'
        : 'Toca un palacio para saltar a su lectura.') + '</div>' +
      '</div>';

    // ── Cruce con la carta ─────────────────────────────────────────
    var c = chart();
    if (c && typeof window.baziYongShen === 'function') {
      var y = window.baziYongShen(c);
      if (y) {
        var msg;
        if (el === y.primary) msg = en
          ? 'Your hand is the same element your chart most needs. That is the cleanest alignment there is: what you naturally do is exactly what balances you. Lean on it without second-guessing.'
          : 'Tu mano es del mismo elemento que tu carta más necesita. Es la alineación más limpia que existe: lo que haces por naturaleza es justo lo que te equilibra. Apóyate en ello sin dudarlo.';
        else if (el === y.worst) msg = en
          ? 'Your hand is the element your chart least needs. It means your natural way of working reinforces exactly what already weighs too much in you. Not a curse — but you should deliberately borrow the habits of a ' + EL_EN[y.primary] + ' hand.'
          : 'Tu mano es del elemento que tu carta menos necesita. Significa que tu forma natural de trabajar refuerza justo lo que ya te pesa de más. No es una condena — pero conviene que tomes prestados a propósito los hábitos de una mano de ' + y.primary + '.';
        else msg = en
          ? 'Your hand and your chart point in different directions without clashing. The hand says how you work; the chart says what you need. Use the hand for the method and the chart for the goal.'
          : 'Tu mano y tu carta apuntan a cosas distintas sin pelearse. La mano dice cómo trabajas; la carta dice qué necesitas. Usa la mano para el método y la carta para el destino.';
        h += '<div class="card"><div class="ys-kicker">' + (en ? 'Hand and chart' : 'Mano y carta') + ' ' + IB('sx-cruce') + '</div>' +
          '<div class="sx-cross">' + msg + '</div></div>';
      }
    }

    // ── Las tres líneas ────────────────────────────────────────────
    // ── Las huellas de los diez dedos ──────────────────────────────
    var qh = -1;
    Q.forEach(function (q, i) { if (q.huella) qh = i; });
    if (qh >= 0 && Q[qh].opts[_ans[qh]]) {
      var hv = Q[qh].opts[_ans[qh]].v, hu = HUELLAS[hv];
      if (hu) {
        h += '<div class="card sx-huella">' +
          '<div class="ys-kicker">' + (en ? 'Your ten fingerprints' : 'Tus diez huellas') + ' · 十指螺 ' + IB('huellas') + '</div>' +
          '<div class="sx-hu-n">' + esc(en ? hu.enN : hu.esN) + ' <span>' + hu.cn + '</span></div>' +
          '<div class="sx-hu-d">' + (en ? hu.en : hu.es) + '</div>' +
          '</div>';
      }
    }

    h += '<div class="card"><div class="ys-kicker">' + (en ? 'The three powers' : 'Los tres poderes') + ' · 三才纹 ' + IB('tres-lineas') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'Heaven is what reaches you, Human is what you decide, Earth is what your body can back. The Chinese reading gives the middle one the final word.'
        : 'El Cielo es lo que te llega, el Hombre lo que decides, la Tierra lo que tu cuerpo puede respaldar. La lectura china le da la última palabra al de en medio.') + '</div></div>';

    Q.forEach(function (q, i) {
      if (!q.line) return;
      var o = q.opts[_ans[i]]; if (!o) return;
      var L = LINE[q.line];
      var cls = o.s === 2 ? 'strong' : o.s === 1 ? 'mid' : 'soft';
      h += '<div class="sx-card ' + cls + '">' +
        '<div class="sx-mini">' + handSVG({ which: _which, activeLine: q.line }) + '</div>' +
        '<div class="sx-card-head"><span class="sx-cn">' + L.cn + '</span><b>' + esc(en ? L.en : L.es) + '</b></div>' +
        '<div class="sx-card-d">' + esc(en ? L.enD : L.esD) + '</div>' +
        '<div class="sx-card-you">' + esc(en ? o.en : o.es) + '</div>' +
        '<div class="sx-card-r">' + esc(en ? o.enR : o.esR) + '</div></div>';
    });

    // ── Los ocho palacios ──────────────────────────────────────────
    // ── Pulgar, dedos y carne ──────────────────────────────────────
    var EX = {
      muzhi:   { cn: '拇指', es: 'El pulgar · voluntad', en: 'The thumb · will' },
      lucai:   { cn: '漏财手', es: 'Los huecos entre dedos · retención', en: 'The gaps between fingers · retention' },
      firmeza: { cn: '掌肉', es: 'La carne de la palma · reserva', en: 'The flesh of the palm · reserve' }
    };
    var hayEx = false;
    Q.forEach(function (q) { if (q.extra) hayEx = true; });
    if (hayEx) {
      h += '<div class="card"><div class="ys-kicker">' +
        (en ? 'Beyond the lines' : 'Más allá de las líneas') + ' ' + IB('mano-extras') + '</div>' +
        '<div class="ys-sub" style="text-align:left;">' + (en
          ? 'None of these depends on interpreting a line, which makes them the most reliable readings on the hand — and the ones that change fastest with how you live.'
          : 'Ninguno de estos depende de interpretar una línea, y por eso son las lecturas más fiables de la mano — y las que más rápido cambian con cómo vives.') + '</div></div>';
      Q.forEach(function (q, i) {
        if (!q.extra) return;
        var o = q.opts[_ans[i]]; if (!o) return;
        var e = EX[q.k]; if (!e) return;
        var cls = o.s === 2 ? 'strong' : o.s === 1 ? 'mid' : 'soft';
        h += '<div class="sx-card ' + cls + '">' +
          '<div class="sx-card-head"><span class="sx-cn">' + e.cn + '</span><b>' + esc(en ? e.en : e.es) + '</b></div>' +
          '<div class="sx-card-you">' + esc(en ? o.en : o.es) + '</div>' +
          '<div class="sx-card-r">' + (en ? o.enR : o.esR) + '</div></div>';
      });
    }

    h += '<div class="card"><div class="ys-kicker">' + (en ? 'Palace by palace' : 'Palacio por palacio') + ' · 八卦宫位 ' + IB('ocho-palacios-mano') + '</div></div>';

    var weak = [];
    Q.forEach(function (q, i) {
      if (!q.gong) return;
      var o = q.opts[_ans[i]]; if (!o) return;
      var g = GONG[q.gong];
      var cls = o.s === 2 ? 'strong' : o.s === 1 ? 'mid' : 'soft';
      if (o.s === 0 && g.dir !== 'centro') weak.push(g);
      h += '<div class="sx-card ' + cls + '" data-gong="' + q.gong + '">' +
        '<div class="sx-card-head"><span class="sx-cn">' + g.cn + '</span><b>' + esc(en ? g.en : g.es) + '</b>' +
        '<span class="sx-badge" style="color:' + EL_HEX[g.el] + ';border-color:' + EL_HEX[g.el] + '55;">' +
        (g.dir === 'centro' ? (en ? 'Centre' : 'Centro') : g.dir) + '</span></div>' +
        '<div class="sx-card-d">' + esc(en ? g.enT : g.esT) + '</div>' +
        '<div class="sx-card-you">' + esc(en ? o.en : o.es) + '</div>' +
        '<div class="sx-card-r">' + esc(en ? o.enR : o.esR) + '</div></div>';
    });

    // ── El puente con la casa ──────────────────────────────────────
    if (weak.length) {
      h += '<div class="card">' +
        '<div class="ys-kicker">' + (en ? 'Take it to your home' : 'Llévalo a tu casa') + ' · 宫位对应 ' + IB('mano-casa') + '</div>' +
        '<div class="ys-sub" style="margin-bottom:10px;">' + (en
          ? 'These palaces came out soft. Each one is a trigram, and each trigram is a sector of your home. This is the one place where a hand reading turns into something you can actually do this week.'
          : 'Estos palacios salieron flojos. Cada uno es un trigrama, y cada trigrama es un sector de tu casa. Es el único punto donde una lectura de mano se convierte en algo que puedes hacer esta semana.') + '</div>';
      weak.forEach(function (g) {
        var objs = (typeof window.baziObjectsFor === 'function') ? window.baziObjectsFor(g.el, g.dir) : [];
        h += '<div class="sx-bridge">' +
          '<div class="sx-br-head"><b>' + g.tri + ' ' + esc(en ? g.en : g.es) + '</b>' +
          '<span>→ ' + g.dir + ' ' + (en ? 'of your home' : 'de tu casa') + '</span></div>' +
          '<div class="sx-br-body">' + (en
            ? 'Element ' + EL_EN[g.el] + '. ' + (objs.length
              ? 'Try: ' + objs.slice(0, 2).map(function (o) { return o.en; }).join(' · ') + '.'
              : 'Reinforce this sector with ' + EL_EN[g.el] + ' colours and materials.')
            : 'Elemento ' + g.el + '. ' + (objs.length
              ? 'Prueba: ' + objs.slice(0, 2).map(function (o) { return o.es; }).join(' · ') + '.'
              : 'Refuerza ese sector con colores y materiales de ' + g.el + '.')) + '</div></div>';
      });
      h += (typeof window.baziOpenObjetos === 'function'
        ? '<button class="sx-btn ghost" onclick="baziOpenObjetos()">' + (en ? 'Open Objects & Remedies' : 'Abrir Objetos y Remedios') + '</button>'
        : '');
      h += '</div>';
    }

    h += '<div class="card sx-warn">' + (en
      ? '<b>The hand changes.</b> The three great lines barely move in a lifetime, but the fine lines, the colour and the Ming Tang shift in months. The classics say 相随心转 — the sign follows the heart. Read the deep lines as your material and everything else as your current weather.'
      : '<b>La mano cambia.</b> Las tres líneas mayores casi no se mueven en toda la vida, pero las líneas finas, el color y el Ming Tang cambian en meses. Los clásicos dicen 相随心转 — la señal sigue al corazón. Lee las líneas profundas como tu material y todo lo demás como el clima que traes hoy.') + '</div>';

    h += '<button class="sx-btn ghost" onclick="baziManoRedo()">' + (en ? 'Read again' : 'Leer de nuevo') + '</button>';

    box.innerHTML = h;
    var scr = $('scr-mano'); if (scr) scr.scrollTop = 0;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenMano = function () {
    var s = load();
    if (s && s.a && s.a.length === Q.length) { _ans = s.a; _which = s.w; renderResult(); }
    else renderIntro();
    navPush('scr-mano', EN() ? 'Chinese Palmistry' : 'Quiromancia China');
  };

  var CELL = { fn: 'baziOpenMano', icon: '🖐️', bg: 'rgba(90,170,240,.13)', info: 'shouxiang',
    es: 'Quiromancia China', en: 'Chinese Palmistry',
    sEs: 'Los ocho palacios del Bagua en tu palma', sEn: 'The eight Bagua palaces in your palm' };

  var CSS = [
    '#scr-mano{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '#scr-mano>div>*:last-child{margin-bottom:14px;}',
    /* Diagrama de la palma — imagen enmascarada + SVG encima, mismo viewBox */
    '.sx-palm{position:relative;width:100%;max-width:250px;aspect-ratio:3/4;margin:6px auto 4px;}',
    // aspect-ratio no existe en WebViews viejos: el padding-top hace lo mismo.
    '@supports not (aspect-ratio:3/4){.sx-palm{height:0;padding-top:133.33%;}}',
    '.sx-palm-img{position:absolute;inset:0;background:var(--dim);opacity:.55;',
    '-webkit-mask:url("' + IMG + '") center/contain no-repeat;',
    'mask:url("' + IMG + '") center/contain no-repeat;}',
    '.sx-palm-img.mir{transform:scaleX(-1);}',
    '.sx-svg{position:absolute;inset:0;width:100%;height:100%;display:block;}',
    // --border ya es un color de muy baja opacidad: con él las líneas casi no
    // se veían sobre el contorno. Se usa --dim, que sí tiene cuerpo, y la
    // jerarquía la marca la opacidad contra la línea encendida.
    '.sx-line{fill:none;stroke:var(--dim);stroke-width:9;stroke-linecap:round;opacity:.5;}',
    '.sx-line.on{stroke:var(--gold);stroke-width:14;opacity:1;}',
    '.sx-gong circle{fill:transparent;stroke:var(--border);stroke-width:5;stroke-dasharray:10 10;transition:all .25s;}',
    '.sx-gong text{font-family:"Noto Serif SC",serif;font-size:46px;fill:var(--dim);}',
    '.sx-gong.scored circle{stroke-dasharray:none;stroke-width:8;}',
    '.sx-gong.on circle{stroke:var(--gold);stroke-width:10;stroke-dasharray:none;fill:rgba(190,140,255,.16);}',
    '.sx-gong.on text{fill:var(--gold);font-weight:700;}',
    '[role="button"].sx-gong{cursor:pointer;}',
    '.sx-legend{display:flex;justify-content:center;flex-wrap:wrap;gap:13px;margin-top:8px;}',
    '.sx-legend span{display:flex;align-items:center;gap:5px;font-size:12.8px;color:var(--dim);}',
    '.sx-legend i{display:block;width:9px;height:9px;border-radius:50%;}',
    '.sx-cap{font-size:12.8px;line-height:1.5;color:var(--dim);text-align:center;margin-top:7px;}',
    // Miniatura para las fichas de línea: la misma mano, más chica y sin ruido.
    '.sx-mini{float:right;width:84px;margin:-2px -4px 4px 10px;}',
    '.sx-mini .sx-palm{max-width:84px;margin:0;}',
    '.sx-mini .sx-gong{display:none;}',
    '.sx-mini .sx-palm-img{opacity:.4;}',
    // La miniatura va flotada: sin esto la ficha se colapsa cuando el texto
    // es más corto que el dibujo.
    '.sx-card{overflow:hidden;}',
    '.sx-card.flash{box-shadow:0 0 0 2px var(--gold);}',
    '.sx-huella{text-align:center;}',
    '.sx-hu-n{font-size:20px;font-weight:700;color:var(--gold);line-height:1.25;margin-top:4px;}',
    '.sx-hu-n span{font-family:"Noto Serif SC",serif;font-size:16px;color:var(--dim);font-weight:400;}',
    '.sx-hu-d{font-size:14.8px;line-height:1.62;color:var(--cream);opacity:.92;margin-top:7px;text-align:left;}',
    '.sx-hu-d strong{color:var(--gold);}',
    '.sx-intro{text-align:center;}',
    '.sx-glyph{font-family:"Noto Serif SC",serif;font-size:58px;line-height:1;color:var(--gold);opacity:.9;margin-bottom:6px;}',
    '.sx-lead{font-size:15px;line-height:1.62;color:var(--cream);opacity:.92;margin:10px 0;text-align:left;}',
    '.sx-lead b,.sx-note b{color:var(--gold);}',
    '.sx-note{font-size:13.6px;line-height:1.55;color:var(--dim);margin-bottom:14px;text-align:left;}',
    '.sx-btn{display:block;width:100%;background:var(--gold);color:var(--bg);border:none;border-radius:12px;padding:13px;font-size:15.5px;font-weight:700;cursor:pointer;font-family:inherit;margin-bottom:9px;}',
    '.sx-btn.ghost{background:transparent;color:var(--gold);border:1.5px solid var(--border);}',
    '.sx-btn:active{opacity:.75;}',
    '.sx-g-row{display:flex;gap:9px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--border);}',
    '.sx-g-row:last-child{border-bottom:none;}',
    '.sx-g-row>div{flex:1;min-width:0;}',
    '.sx-tri{flex:0 0 26px;font-family:"Noto Serif SC",serif;font-size:19px;color:var(--gold);line-height:1.2;}',
    '.sx-dir{flex:0 0 auto;font-size:12.5px;color:var(--dim);border:1px solid var(--border);border-radius:6px;padding:1px 7px;}',
    '.sx-g-row b{display:block;font-size:14.2px;color:var(--cream);font-weight:700;line-height:1.35;}',
    '.sx-g-row i{display:block;font-style:normal;font-size:13.2px;color:var(--dim);margin-top:2px;line-height:1.45;}',
    '.sx-prog{height:3px;background:var(--subtle-track,rgba(255,255,255,.08));border-radius:3px;overflow:hidden;margin:2px 0 9px;}',
    '.sx-prog i{display:block;height:100%;background:var(--gold);transition:width .28s;}',
    '.sx-count{font-size:12.8px;letter-spacing:.1em;color:var(--dim);text-transform:uppercase;margin-bottom:9px;}',
    '.sx-qcard{padding:15px 14px;}',
    '.sx-q{font-size:17px;line-height:1.45;color:var(--cream);font-weight:700;margin-bottom:13px;}',
    '.sx-opt{display:flex;align-items:center;gap:9px;border:1.5px solid var(--border);border-radius:12px;padding:12px 13px;margin-bottom:8px;cursor:pointer;background:var(--soft-bg);}',
    '.sx-opt:active{border-color:var(--gold);}',
    '.sx-opt-t{flex:1;font-size:14.8px;line-height:1.45;color:var(--cream);}',
    '.sx-opt-a{flex:0 0 auto;color:var(--gold);font-size:19px;}',
    '.sx-back{text-align:center;font-size:14px;color:var(--dim);padding:6px;cursor:pointer;}',
    '.sx-hand-n{font-size:21px;font-weight:700;line-height:1.25;margin-top:4px;}',
    '.sx-hand-n span{font-family:"Noto Serif SC",serif;font-size:17px;opacity:.75;font-weight:400;}',
    '.sx-hand-d{font-size:14.8px;line-height:1.62;color:var(--cream);opacity:.92;margin-top:7px;}',
    '.sx-hand-w{font-size:13.2px;color:var(--dim);margin-top:9px;padding-top:8px;border-top:1px solid var(--border);}',
    '.sx-cross{font-size:14.6px;line-height:1.62;color:var(--cream);opacity:.92;}',
    '.sx-card{background:var(--card);border:1.5px solid var(--border);border-left-width:3px;border-radius:12px;padding:12px 13px;margin-bottom:9px;}',
    '.sx-card.strong{border-left-color:#5bcc8a;}.sx-card.mid{border-left-color:#5aaaf0;}.sx-card.soft{border-left-color:#e0a04a;}',
    '.sx-card-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.sx-cn{font-family:"Noto Serif SC",serif;font-size:15.5px;color:var(--gold);}',
    '.sx-card-head b{font-size:15.2px;color:var(--cream);flex:1;min-width:0;}',
    '.sx-badge{flex:0 0 auto;font-size:12px;border:1px solid;border-radius:6px;padding:1px 7px;}',
    '.sx-card-d{font-size:13.4px;line-height:1.5;color:var(--dim);margin-top:5px;}',
    '.sx-card-you{font-size:13.4px;color:var(--dim);margin:6px 0 6px;font-style:italic;}',
    '.sx-card-r{font-size:14.5px;line-height:1.6;color:var(--cream);opacity:.92;}',
    '.sx-bridge{border-left:3px solid var(--gold);padding:8px 0 8px 10px;margin-bottom:9px;background:var(--soft-bg);border-radius:0 10px 10px 0;}',
    '.sx-br-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline;}',
    '.sx-br-head b{font-size:14.8px;color:var(--cream);}',
    '.sx-br-head span{font-size:13px;color:var(--gold);}',
    '.sx-br-body{font-size:13.8px;line-height:1.55;color:var(--dim);margin-top:4px;padding-right:5px;}',
    '.sx-warn{font-size:14.2px;line-height:1.62;color:var(--cream);opacity:.9;}',
    '.sx-warn b{color:var(--gold);}'
  ].join('');

  function boot() {
    if (!$('bazi-mano-css')) {
      var s = document.createElement('style'); s.id = 'bazi-mano-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-mano')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-mano';
      d.innerHTML = '<div id="manoContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-mano]')) {
      var en = EN();
      var d2 = document.createElement('div');
      d2.className = 'nav-cell';
      d2.setAttribute('data-bazi-mano', '1');
      d2.setAttribute('onclick', 'baziOpenMano()');
      d2.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + CELL.bg + ';">' + CELL.icon + '</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info) + '</div>' +
        '<div class="nav-cell-sub">' + (en ? CELL.sEn : CELL.sEs) + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(d2);
    }
    hookLang();
    window.baziManoData = { Q: Q, GONG: GONG, LINE: LINE, HAND: HAND };
    window.baziManoReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  function hookLang() {
    if (window._baziManoLangHooked || typeof window.setLang !== 'function') return;
    window._baziManoLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var en = EN();
        var t = document.querySelector('[data-bazi-mano] .nav-cell-title');
        if (t) t.innerHTML = (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info);
        var s = document.querySelector('[data-bazi-mano] .nav-cell-sub');
        if (s) s.textContent = en ? CELL.sEn : CELL.sEs;
        var scr = $('scr-mano');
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
