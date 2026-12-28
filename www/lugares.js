/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Tus Espacios 空间布局
   ───────────────────────────────────────────────────────────────────────
   «Sitúate en el centro de tu oficina y dime qué poner y dónde.»

   Esto es el 小太极 (xiao taiji, el "taiji pequeño"): dividir UNA habitación
   en ocho sectores, en vez de dividir la casa entera (大太极). Las dos
   escuelas son legítimas y se usan juntas — la casa manda sobre la
   estructura y el cuarto afina lo que haces dentro de él. Se dice en la
   pantalla, no se esconde.

   Cruza cuatro cosas que la app ya calcula:
     · el rumbo real       (brujula.js  → BaziBrujula)
     · el número Kua       (modulos.js  → baziKua)
     · el Dios Útil        (modulos.js  → baziYongShen)
     · la estrella anual   (modulos2.js → baziAnnualStar / baziFlyGrid)
   y con eso filtra el catálogo de objetos (objetos.js → baziObjectsFor).

   Regla de diseño: NO se escriben ocho párrafos por cuarto. Para cada
   habitación se dicen solo los sectores que de verdad importan y las
   colocaciones que mueven algo. Un texto por sector para ocho cuartos serían
   64 párrafos que nadie lee y que además dirían casi lo mismo.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  var DIR_DEG = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SO: 225, O: 270, NO: 315 };
  var DIR_ES = { N: 'Norte', NE: 'Noreste', E: 'Este', SE: 'Sureste', S: 'Sur', SO: 'Suroeste', O: 'Oeste', NO: 'Noroeste' };
  var DIR_EN = { N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SO: 'Southwest', O: 'West', NO: 'Northwest' };
  var DIR_EL = { N: 'Agua', NE: 'Tierra', E: 'Madera', SE: 'Madera', S: 'Fuego', SO: 'Tierra', O: 'Metal', NO: 'Metal' };
  var DIR_TRI = { N: '坎', NE: '艮', E: '震', SE: '巽', S: '离', SO: '坤', O: '兑', NO: '乾' };
  var EL_HEX = { Madera: '#4b9d5e', Fuego: '#f05f6d', Tierra: '#d4b24a', Metal: '#b9bec4', Agua: '#5aaaf0' };
  var EL_EN = { Madera: 'Wood', Fuego: 'Fire', Tierra: 'Earth', Metal: 'Metal', Agua: 'Water' };
  var EL_COLORES = {
    Madera: { es: 'verdes y turquesas', en: 'greens and turquoise' },
    Fuego: { es: 'rojos, naranjas y morados', en: 'reds, oranges and purples' },
    Tierra: { es: 'ocres, arenas y terracotas', en: 'ochres, sands and terracottas' },
    Metal: { es: 'blancos, grises y dorados', en: 'whites, greys and golds' },
    Agua: { es: 'azules y negros', en: 'blues and blacks' }
  };

  // Nombres de las direcciones Ba Zhai que ya usa modulos.js
  var KUA_DIR = {
    sq: { es: 'Prosperidad 生气', en: 'Prosperity 生气' },
    ty: { es: 'Salud 天医', en: 'Health 天医' },
    yn: { es: 'Relaciones 延年', en: 'Relationships 延年' },
    fw: { es: 'Estabilidad 伏位', en: 'Stability 伏位' },
    hh: { es: 'Contratiempos 祸害', en: 'Mishaps 祸害' },
    wg: { es: 'Discusiones 六煞', en: 'Arguments 六煞' },
    ls: { es: 'Pérdidas 五鬼', en: 'Losses 五鬼' },
    jm: { es: 'Ruina 绝命', en: 'Total loss 绝命' }
  };

  // ═══════════════════════════════════════════════════════════════════
  //  LAS HABITACIONES
  // ═══════════════════════════════════════════════════════════════════
  //  best/avoid: sectores que importan EN ESE CUARTO, con el porqué.
  //  place: las colocaciones que mueven algo. `kua` apunta a la dirección
  //  personal que conviene para ese mueble; `face` dice si lo que importa es
  //  hacia dónde MIRA (escritorio, estufa) o hacia dónde APUNTA (cabecera).

  var ROOMS = [
    { id: 'oficina', icon: '💼', es: 'Oficina o escritorio', en: 'Office or desk',
      esD: 'El cuarto donde se decide y se produce. Aquí manda hacia dónde MIRAS cuando trabajas — más que cualquier objeto que pongas.',
      enD: 'The room where you decide and produce. What rules here is which way you FACE when you work — more than any object you place.',
      best: [
        { d: 'NO', es: 'El sector del que manda 乾. Aquí va el escritorio del que dirige, o los diplomas y reconocimientos.', en: 'The sector of the one in charge 乾. The desk of whoever leads goes here, or your diplomas and awards.' },
        { d: 'SE', es: 'Riqueza acumulada. Plantas vivas, el archivo de clientes, o la caja.', en: 'Accumulated wealth. Live plants, the client files, or the till.' },
        { d: 'NE', es: 'Estudio y concentración. Si hay que aprender algo o preparar un examen, es aquí.', en: 'Study and focus. If something has to be learned or an exam prepared, it is here.' },
        { d: 'N', es: 'Carrera y proyección. Bueno para lo que quieres que avance y se sepa.', en: 'Career and projection. Good for what you want to advance and be known.' }
      ],
      avoid: [
        { d: 'SO', es: 'Sector pesado para trabajar. Si tu escritorio cae aquí y andas cansado, muévelo antes que comprar nada.', en: 'A heavy sector to work in. If your desk falls here and you are tired, move it before buying anything.' }
      ],
      place: [
        { es: 'El escritorio', en: 'The desk', kua: 'sq', face: true,
          esR: 'Mirando hacia tu dirección de prosperidad, con la <strong>espalda a una pared sólida</strong> y la puerta a la vista pero no de frente. Nunca de espaldas a la puerta ni bajo una viga.',
          enR: 'Facing your prosperity direction, with your <strong>back to a solid wall</strong> and the door in view but not head-on. Never with your back to the door or under a beam.' },
        { es: 'La silla', en: 'The chair', kua: null, face: false,
          esR: 'Respaldo alto y firme. Es la "montaña" que te sostiene; una silla sin respaldo es apoyo que no llega.',
          enR: 'A high, firm back. It is the "mountain" that supports you; a backless chair is support that never arrives.' },
        { es: 'Lo que ves de frente', en: 'What you face', kua: null, face: false,
          esR: 'Una pared con algo abierto — un paisaje, un horizonte. Nunca la pared desnuda a un palmo de la cara, ni una esquina apuntándote.',
          enR: 'A wall with something open — a landscape, a horizon. Never a bare wall a hand away from your face, nor a corner aimed at you.' }
      ] },

    { id: 'dormitorio', icon: '🛏️', es: 'Dormitorio', en: 'Bedroom',
      esD: 'El cuarto donde te reparas. Aquí gobierna hacia dónde apunta tu CABEZA al dormir: son ocho horas seguidas recibiendo la misma dirección, todos los días.',
      enD: 'The room where you repair yourself. What governs here is where your HEAD points as you sleep: eight straight hours receiving the same direction, every single day.',
      best: [
        { d: 'SO', es: 'El sector del matrimonio 坤. Objetos en pareja, nunca impares. Si vives en pareja, este rincón importa más que ningún otro del cuarto.', en: 'The marriage sector 坤. Objects in pairs, never odd numbers. If you live with a partner, this corner matters more than any other in the room.' },
        { d: 'O', es: 'Descanso y placidez. Buen sitio para la cabecera si tu Kua lo admite.', en: 'Rest and calm. A good spot for the headboard if your Kua allows it.' },
        { d: 'NO', es: 'Sostén y respaldo. Sector estable para dormir, sobre todo para el mayor de la casa.', en: 'Support and backing. A stable sector for sleeping, especially for the eldest of the house.' }
      ],
      avoid: [
        { d: 'S', es: 'Fuego en el cuarto del descanso. Nada de rojos fuertes, ni la tele, ni luces intensas aquí.', en: 'Fire in the room of rest. No strong reds, no television, no intense lights here.' },
        { d: 'E', es: 'Madera en crecimiento: activa de más para un cuarto que debería aquietarse. Ojo con espejos y plantas grandes.', en: 'Growing wood: too activating for a room that should settle. Careful with mirrors and large plants.' }
      ],
      place: [
        { es: 'La cabecera de la cama', en: 'The headboard', kua: 'ty', face: false,
          esR: 'Apuntando a tu dirección de salud, contra <strong>pared sólida</strong> — nunca contra una ventana. Sin viga encima ni el baño al otro lado del muro.',
          enR: 'Pointing to your health direction, against a <strong>solid wall</strong> — never against a window. No beam above and no bathroom on the other side of that wall.' },
        { es: 'Los pies de la cama', en: 'The foot of the bed', kua: null, face: false,
          esR: 'Que NO apunten directo a la puerta. La tradición lo llama "posición del ataúd" y es la advertencia más repetida de todo el feng shui de dormitorio.',
          enR: 'They must NOT point straight at the door. Tradition calls it the "coffin position" and it is the most repeated warning in all of bedroom feng shui.' },
        { es: 'El espejo', en: 'The mirror', kua: null, face: false,
          esR: 'Nunca reflejando la cama. Si no puedes moverlo, tápalo de noche con una tela.',
          enR: 'Never reflecting the bed. If you cannot move it, cover it at night with a cloth.' },
        { es: 'Debajo de la cama', en: 'Under the bed', kua: null, face: false,
          esR: 'Vacío. Ni cajas, ni maletas, ni zapatos. El aire tiene que correr por debajo mientras duermes.',
          enR: 'Empty. No boxes, no suitcases, no shoes. Air has to run underneath while you sleep.' }
      ] },

    { id: 'sala', icon: '🛋️', es: 'Sala o estancia', en: 'Living room',
      esD: 'El cuarto social, y el que más gente ve. Aquí se mide la casa entera: una sala en orden sostiene la impresión de todo lo demás.',
      enD: 'The social room, and the one most people see. The whole home gets judged here: a living room in order holds up the impression of everything else.',
      best: [
        { d: 'S', es: 'Fama y reconocimiento 离. El sector de lucirse: aquí van los cuadros, la luz y lo que quieres que se vea.', en: 'Fame and recognition 离. The sector for showing: paintings, light and whatever you want seen goes here.' },
        { d: 'SE', es: 'Riqueza 巽. Plantas de hoja redonda, o una fuente si el año lo permite.', en: 'Wealth 巽. Round-leaf plants, or a fountain if the year allows it.' },
        { d: 'E', es: 'Familia y salud 震. Las fotos de los tuyos van aquí, no en el dormitorio.', en: 'Family and health 震. Photos of your people go here, not in the bedroom.' }
      ],
      avoid: [
        { d: 'centro', es: 'El centro despejado. Es el corazón del cuarto y debe respirar: nada de muebles grandes ni trastes acumulados en medio.', en: 'A clear centre. It is the heart of the room and must breathe: no bulky furniture or clutter piled in the middle.' }
      ],
      place: [
        { es: 'El sofá principal', en: 'The main sofa', kua: 'fw', face: false,
          esR: 'Respaldado por una pared, con la entrada a la vista. Un sofá flotando en medio del cuarto deja a quien se sienta sin espalda.',
          enR: 'Backed by a wall, with the entrance in view. A sofa floating mid-room leaves whoever sits on it without a back.' },
        { es: 'La televisión', en: 'The television', kua: null, face: false,
          esR: 'Es Fuego y movimiento. Va bien al Sur; en el Norte hay que compensarla, porque el fuego hierve el agua del sector.',
          enR: 'It is Fire and movement. It sits well in the South; in the North it needs balancing, since fire boils the sector\'s water.' }
      ] },

    { id: 'cocina', icon: '🍳', es: 'Cocina', en: 'Kitchen',
      esD: 'Salud y dinero salen de aquí — de lo que comes y de lo que gastas. En feng shui clásico la cocina se lee sobre todo por la ESTUFA: hacia dónde mira su boca.',
      enD: 'Health and money come from here — from what you eat and what you spend. In classical feng shui the kitchen is read mainly by the STOVE: which way its mouth faces.',
      best: [
        { d: 'E', es: 'Madera alimentando el fuego de la cocina. Es el sector clásico para una cocina.', en: 'Wood feeding the kitchen fire. The classical sector for a kitchen.' },
        { d: 'SE', es: 'También Madera. Buena combinación con la estufa.', en: 'Wood as well. A good combination with the stove.' }
      ],
      avoid: [
        { d: 'NO', es: 'Fuego en el sector del Cielo 乾: la tradición lo llama "fuego quemando la puerta del cielo" y lo considera de lo peor que puede pasarle a una casa. Si tu cocina cae aquí, compensa con mucho metal y agua.', en: 'Fire in the Heaven sector 乾: tradition calls it "fire burning the gate of heaven" and considers it one of the worst things that can happen to a home. If your kitchen falls here, balance it with plenty of metal and water.' },
        { d: 'N', es: 'Fuego contra Agua, pelea directa. Separa la estufa del fregadero todo lo que puedas.', en: 'Fire against Water, a direct clash. Separate stove from sink as much as you can.' }
      ],
      place: [
        { es: 'La estufa', en: 'The stove', kua: 'sq', face: true,
          esR: 'Su "boca" —por donde entra el gas o la corriente— mirando a tu dirección de prosperidad. No debe verse desde la puerta de entrada de la casa.',
          enR: 'Its "mouth" —where the gas or power enters— facing your prosperity direction. It should not be visible from the home\'s front door.' },
        { es: 'Estufa y fregadero', en: 'Stove and sink', kua: null, face: false,
          esR: 'Nunca uno frente al otro ni pegados. Fuego y Agua enfrentados es el conflicto más citado de la cocina; si no puedes separarlos, pon algo de Madera en medio (una tabla, una planta).',
          enR: 'Never facing each other or side by side. Fire and Water opposed is the most cited kitchen conflict; if you cannot separate them, put something Wooden between (a board, a plant).' },
        { es: 'Los cuchillos', en: 'The knives', kua: null, face: false,
          esR: 'Guardados, no colgados a la vista. Cada filo expuesto es una flecha pequeña en el cuarto donde se prepara tu salud.',
          enR: 'Stored away, not hung in sight. Every exposed blade is a small arrow in the room where your health is prepared.' }
      ] },

    { id: 'bano', icon: '🚿', es: 'Baño', en: 'Bathroom',
      esD: 'El cuarto que DRENA. Aquí no se activa nada: todo el trabajo consiste en contener. La buena noticia es que el remedio principal es gratis.',
      enD: 'The room that DRAINS. Nothing gets activated here: the whole job is containment. The good news is that the main remedy is free.',
      best: [
        { d: 'O', es: 'Metal drenando bien. De los pocos sectores donde un baño estorba poco.', en: 'Metal draining well. One of the few sectors where a bathroom does little harm.' },
        { d: 'NO', es: 'También aceptable. Un baño aquí es de los males menores.', en: 'Also acceptable. A bathroom here is among the lesser evils.' }
      ],
      avoid: [
        { d: 'SE', es: 'Baño en el sector de la riqueza: literalmente el dinero por el desagüe. Es la peor combinación del feng shui doméstico.', en: 'A bathroom in the wealth sector: money down the drain, literally. The worst combination in domestic feng shui.' },
        { d: 'NE', es: 'Baño sobre el sector del conocimiento y la montaña. Malo para el estudio y para la estabilidad.', en: 'A bathroom over the knowledge and mountain sector. Bad for study and for stability.' },
        { d: 'centro', es: 'Baño en el centro de la casa: drena el corazón. Es el peor sitio posible y no tiene remedio bueno, solo paliativos.', en: 'A bathroom at the centre of the home: it drains the heart. The worst possible spot, with no good remedy, only palliatives.' }
      ],
      place: [
        { es: 'La tapa del inodoro', en: 'The toilet lid', kua: null, face: false,
          esR: '<strong>Abajo, siempre.</strong> Y la puerta del baño cerrada. Es el remedio más barato del feng shui y el que más gente se salta.',
          enR: '<strong>Down, always.</strong> And the bathroom door shut. It is the cheapest remedy in feng shui and the one most people skip.' },
        { es: 'Plantas', en: 'Plants', kua: null, face: false,
          esR: 'Una planta viva absorbe humedad y sube el aire del cuarto. Es de lo poco que sí conviene poner aquí.',
          enR: 'A live plant absorbs damp and lifts the room\'s air. One of the few things worth placing here.' }
      ] },

    { id: 'ninos', icon: '🧸', es: 'Cuarto de los niños', en: "Children's room",
      esD: 'Crecimiento y estudio. Se lee distinto que un dormitorio de adulto: aquí interesa que la energía suba, no que se aquiete del todo.',
      enD: 'Growth and study. It reads differently from an adult bedroom: here you want energy to rise, not to settle completely.',
      best: [
        { d: 'E', es: 'Madera joven 震: crecimiento, vitalidad, estatura. El sector natural de un niño.', en: 'Young wood 震: growth, vitality, height. A child\'s natural sector.' },
        { d: 'NE', es: 'Estudio 艮. Aquí va el escritorio y la pagoda Wen Chang si la usas.', en: 'Study 艮. The desk goes here, and the Wen Chang pagoda if you use one.' },
        { d: 'O', es: 'Sector de los hijos 兑 en el Bagua clásico. Bueno para el juego y la alegría.', en: 'The children sector 兑 in the classical Bagua. Good for play and cheer.' }
      ],
      avoid: [
        { d: 'S', es: 'Demasiado fuego para un niño: sobreexcitación y sueño difícil. Nada de rojos ni pantallas aquí.', en: 'Too much fire for a child: overstimulation and difficult sleep. No reds and no screens here.' }
      ],
      place: [
        { es: 'La cabecera', en: 'The headboard', kua: 'fw', face: false,
          esR: 'Hacia la dirección de estabilidad <em>del niño</em>, no la tuya — su Kua se calcula con su propio año de nacimiento.',
          enR: 'Toward <em>the child\'s</em> stability direction, not yours — their Kua is calculated from their own birth year.' },
        { es: 'El escritorio de estudio', en: 'The study desk', kua: null, face: false,
          esR: 'Al Noreste del cuarto, con la espalda a la pared. Y de espaldas a la cama: si estudia mirando su cama, no estudia.',
          enR: 'In the Northeast of the room, back to the wall. And with their back to the bed: if they study facing their bed, they do not study.' },
        { es: 'Literas', en: 'Bunk beds', kua: null, face: false,
          esR: 'La tradición no las quiere: el de abajo duerme aplastado. Si no hay alternativa, que el de abajo sea el mayor.',
          enR: 'Tradition dislikes them: whoever sleeps below sleeps crushed. If there is no alternative, let the older child take the lower bunk.' }
      ] },

    { id: 'entrada', icon: '🚪', es: 'Entrada', en: 'Entrance',
      esD: 'La BOCA de la casa 气口. Por aquí entra todo lo que va a circular dentro. De todos los espacios, es el que más rinde por lo poco que cuesta arreglarlo.',
      enD: 'The MOUTH of the home 气口. Everything that will circulate inside comes in through here. Of all spaces, it pays back most for how little it costs to fix.',
      best: [
        { d: 'S', es: 'Entrada luminosa y visible. Buena para la reputación de la casa.', en: 'A bright, visible entrance. Good for the home\'s reputation.' },
        { d: 'SE', es: 'Entrada que trae oportunidades y dinero.', en: 'An entrance that brings opportunities and money.' },
        { d: 'E', es: 'Entrada de crecimiento y arranque. Buena para gente joven o negocios nuevos.', en: 'An entrance of growth and launch. Good for young people or new businesses.' }
      ],
      avoid: [
        { d: 'centro', es: 'Nunca dejes la entrada tapada por cajas, zapatos o basura. Si la boca está obstruida, no entra nada — ni oportunidades ni dinero.', en: 'Never let the entrance be blocked by boxes, shoes or bins. If the mouth is obstructed, nothing comes in — not opportunities, not money.' }
      ],
      place: [
        { es: 'La puerta', en: 'The door', kua: 'sq', face: true,
          esR: 'Que abra hacia dentro y del todo, sin rozar nada. Una puerta que solo abre a medias limita lo que entra, y eso es literal en la lectura clásica.',
          enR: 'It should open inward and fully, without catching on anything. A door that only half opens limits what comes in, and in classical reading that is literal.' },
        { es: 'Lo primero que se ve al entrar', en: 'The first thing seen on entering', kua: null, face: false,
          esR: 'Algo agradable: una planta, un cuadro, luz. Nunca un espejo de frente (rebota lo bueno a la calle), ni el baño, ni una escalera bajando.',
          enR: 'Something pleasant: a plant, a painting, light. Never a mirror head-on (it bounces the good back to the street), nor the bathroom, nor a descending staircase.' },
        { es: 'La luz', en: 'The light', kua: null, face: false,
          esR: 'La entrada debe ser el punto más iluminado del recorrido. Un foco fundido en la entrada es de las cosas que más rápido se notan al arreglarlas.',
          enR: 'The entrance should be the brightest point of the route. A blown bulb at the entrance is one of the things most quickly noticed once fixed.' }
      ] },

    { id: 'negocio', icon: '🏪', es: 'Negocio o local', en: 'Business or shop',
      esD: 'Aquí el criterio cambia: no buscas calma, buscas MOVIMIENTO y que entre gente. Lo que en un dormitorio sería un defecto, en un local suele ser una virtud.',
      enD: 'Here the criteria change: you are not after calm, you are after MOVEMENT and people coming in. What would be a flaw in a bedroom is often a virtue in a shop.',
      best: [
        { d: 'SE', es: 'Riqueza acumulada. Aquí va la caja, la caja fuerte o el Pi Xiu mirando a la puerta.', en: 'Accumulated wealth. The till, the safe or the Pi Xiu facing the door goes here.' },
        { d: 'S', es: 'Que te vean. Letrero, escaparate, luz y lo mejor del producto.', en: 'Being seen. Sign, window display, light and your best product.' },
        { d: 'NO', es: 'Autoridad. El sitio del dueño o del que decide.', en: 'Authority. The place of the owner or whoever decides.' }
      ],
      avoid: [
        { d: 'centro', es: 'Pasillo central despejado. Si el cliente no puede circular, no compra; es feng shui y es comercio.', en: 'A clear central aisle. If the customer cannot circulate, they do not buy; that is feng shui and it is retail.' }
      ],
      place: [
        { es: 'La caja', en: 'The till', kua: 'sq', face: false,
          esR: 'En un rincón sólido, con la espalda a la pared y viendo la puerta. Nunca de espaldas a la entrada.',
          enR: 'In a solid corner, back to the wall and facing the door. Never with your back to the entrance.' },
        { es: 'El Pi Xiu o el sapo', en: 'The Pi Xiu or the toad', kua: null, face: false,
          esR: 'El Pi Xiu mirando hacia AFUERA, para traer. El sapo hacia ADENTRO, para que no se vaya. Es la confusión más común y hace la diferencia.',
          enR: 'The Pi Xiu facing OUT, to bring in. The toad facing IN, so it does not leave. It is the most common mix-up and it makes the difference.' },
        { es: 'La puerta', en: 'The door', kua: null, face: false,
          esR: 'Que se vea desde la calle y que abra fácil. Una campanilla al abrir activa el sector con sonido, y es de los remedios más baratos que hay.',
          enR: 'Visible from the street and easy to open. A bell on opening activates the sector with sound, and it is one of the cheapest remedies there is.' }
      ] }
  ];

  function room(id) { for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].id === id) return ROOMS[i]; return null; }

  // ═══════════════════════════════════════════════════════════════════
  //  ESTRELLA ANUAL
  // ═══════════════════════════════════════════════════════════════════

  var FLY_ORDER = ['centro', 'NO', 'O', 'NE', 'S', 'N', 'SO', 'E', 'SE'];
  function norm9(n) { n = n % 9; return n <= 0 ? n + 9 : n; }
  function annualGrid(year) {
    if (typeof window.baziFlyGrid === 'function' && typeof window.baziAnnualStar === 'function') {
      return window.baziFlyGrid(window.baziAnnualStar(year), true);
    }
    var c = (11 - (year % 9)) % 9; if (c === 0) c = 9;
    var g = {}; FLY_ORDER.forEach(function (d, i) { g[d] = norm9(c + i); });
    return g;
  }
  var STAR_BAD = {
    2: { es: 'Enfermedad', en: 'Illness', cure: 'Metal' },
    3: { es: 'Conflicto', en: 'Conflict', cure: 'Fuego' },
    5: { es: 'Desastre', en: 'Disaster', cure: 'Metal' },
    7: { es: 'Robo', en: 'Robbery', cure: 'Agua' }
  };
  var STAR_GOOD = { 1: { es: 'Carrera', en: 'Career' }, 4: { es: 'Estudio y romance', en: 'Study and romance' }, 6: { es: 'Autoridad', en: 'Authority' }, 8: { es: 'Riqueza', en: 'Wealth' }, 9: { es: 'Prosperidad', en: 'Prosperity' } };

  function ys() { var c = chart(); return (c && typeof window.baziYongShen === 'function') ? window.baziYongShen(c) : null; }
  function kua() { return (typeof window.baziKua === 'function') ? window.baziKua() : null; }

  // Dirección Ba Zhai → sector de la brújula, y al revés
  function kuaOf(dir) {
    var k = kua(); if (!k || !k.data) return null;
    for (var key in k.data) if (k.data[key] === dir && KUA_DIR[key]) return { key: key, info: KUA_DIR[key] };
    return null;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  BRÚJULA
  // ═══════════════════════════════════════════════════════════════════

  var _rumbo = null, _cancelar = null, _sel = null, _roomId = null;

  function sectorDe(deg) {
    var i = Math.round(norm360(deg) / 45) % 8;
    return DIRS[i];
  }
  function norm360(d) { return ((d % 360) + 360) % 360; }

  window.baziLugaresBrujula = function () {
    var B = window.BaziBrujula;
    if (!B || !B.disponible()) {
      if (typeof showToast === 'function') showToast(EN() ? 'This phone has no compass.' : 'Este teléfono no tiene brújula.');
      return;
    }
    B.permiso().then(function (p) {
      if (p === 'denied') {
        if (typeof showToast === 'function') showToast(EN() ? 'Compass permission denied.' : 'Permiso de brújula denegado.');
        return;
      }
      if (_cancelar) { _cancelar(); _cancelar = null; _rumbo = null; pintarBrujula(); return; }
      _cancelar = B.suscribir(function (r) { _rumbo = r; pintarBrujula(); });
      pintarBrujula();
    });
  };

  function pararBrujula() { if (_cancelar) { _cancelar(); _cancelar = null; } _rumbo = null; }

  // Solo se repinta la aguja y el sector activo — no toda la pantalla, que
  // haría parpadear el texto veinte veces por segundo.
  function pintarBrujula() {
    var rosa = $('lgRosa'); if (!rosa) return;
    var on = (_cancelar != null);
    var btn = $('lgBtnBrujula');
    if (btn) btn.textContent = on
      ? (EN() ? '⏹ Stop the compass' : '⏹ Detener la brújula')
      : (EN() ? '🧭 Use the compass' : '🧭 Usar la brújula');

    if (_rumbo == null) {
      rosa.style.transform = '';
      var lbl0 = $('lgRumbo');
      if (lbl0) lbl0.textContent = on ? (EN() ? 'Reading…' : 'Leyendo…') : '';
      return;
    }
    // La rosa gira al revés que el teléfono para que el Norte apunte al norte.
    rosa.style.transform = 'rotate(' + (-_rumbo) + 'deg)';
    var d = sectorDe(_rumbo);
    var lbl = $('lgRumbo');
    if (lbl) lbl.innerHTML = Math.round(norm360(_rumbo)) + '° · ' +
      '<b>' + (EN() ? DIR_EN[d] : DIR_ES[d]) + '</b> ' + DIR_TRI[d];
    if (d !== _sel) { _sel = d; pintarSector(); marcarRosa(); }
  }

  function marcarRosa() {
    document.querySelectorAll('#lgRosa .lg-tick').forEach(function (t) {
      t.classList.toggle('on', t.getAttribute('data-d') === _sel);
    });
    document.querySelectorAll('.lg-chip').forEach(function (c) {
      c.classList.toggle('on', c.getAttribute('data-d') === _sel);
    });
  }

  window.baziLugaresSector = function (d) { pararBrujula(); _sel = d; pintarSector(); marcarRosa(); pintarBrujula(); };

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  window.baziLugaresRoom = function (id) { _roomId = id; _sel = null; render(); };
  window.baziLugaresBack = function () { pararBrujula(); _roomId = null; _sel = null; render(); };

  function pintarSector() {
    var box = $('lgSector'); if (!box) return;
    var en = EN(), r = room(_roomId); if (!r || !_sel) { box.innerHTML = ''; return; }
    var d = _sel, el = DIR_EL[d];
    var y = ys(), k = kuaOf(d);
    var year = new Date().getFullYear();
    var st = annualGrid(year)[d];

    var best = null, avoid = null;
    r.best.forEach(function (b) { if (b.d === d) best = b; });
    r.avoid.forEach(function (a) { if (a.d === d) avoid = a; });

    var h = '<div class="lg-sec' + (best ? ' good' : avoid ? ' bad' : '') + '">';
    h += '<div class="lg-sec-head"><b>' + (en ? DIR_EN[d] : DIR_ES[d]) + '</b>' +
      '<span class="lg-tri">' + DIR_TRI[d] + '</span>' +
      '<span class="lg-el" style="color:' + EL_HEX[el] + ';border-color:' + EL_HEX[el] + '55;">' +
      (en ? EL_EN[el] : el) + '</span></div>';

    // 1 · lo que dice la habitación
    if (best) h += '<div class="lg-line good">✔ ' + esc(en ? best.en : best.es) + '</div>';
    if (avoid) h += '<div class="lg-line bad">✕ ' + esc(en ? avoid.en : avoid.es) + '</div>';
    if (!best && !avoid) {
      // Decir «neutro» a secas y luego «es una de tus mejores direcciones» dos
      // líneas más abajo se lee como una contradicción. El cuarto puede no
      // tener nada que decir de este rincón y tu Kua sí — y entonces manda el
      // Kua, que es personal.
      var buenaK = k && ['sq', 'ty', 'yn'].indexOf(k.key) >= 0;
      var malaK = k && ['ls', 'jm', 'wg', 'hh'].indexOf(k.key) >= 0;
      h += '<div class="lg-line' + (buenaK ? ' good' : malaK ? ' bad' : '') + '">' + (
        buenaK ? (en
          ? 'This room has no particular use for this corner — but it is one of <b>your</b> good directions, so it is a fine spot for you to sit or work.'
          : 'Este cuarto no le da un uso especial a este rincón — pero es una de <b>tus</b> direcciones buenas, así que es buen sitio para sentarte o trabajar.')
        : malaK ? (en
          ? 'Neutral for this room, and one of your draining directions. A good place for storage, the bin or whatever you do not want activated.'
          : 'Neutro para este cuarto, y una de tus direcciones que drenan. Buen sitio para guardar cosas, el bote o lo que no quieras activar.')
        : (en
          ? 'A neutral sector for this room. Keep it tidy and let it match its own element.'
          : 'Sector neutro para este cuarto. Mantenlo en orden y déjalo acorde a su propio elemento.')) + '</div>';
    }

    // 2 · color
    h += '<div class="lg-line"><b>' + (en ? 'Colours' : 'Colores') + '</b> ' +
      (en ? EL_COLORES[el].en : EL_COLORES[el].es);
    if (y && y.primary === el) h += (en ? ' — and this is your own medicine element.' : ' — y además es tu elemento medicina.');
    h += '</div>';

    // 3 · tu Kua para este sector
    if (k) {
      var buena = ['sq', 'ty', 'yn', 'fw'].indexOf(k.key) >= 0;
      h += '<div class="lg-line ' + (buena ? 'good' : 'bad') + '"><b>' + (en ? 'Your Kua' : 'Tu Kua') + '</b> ' +
        (en ? k.info.en : k.info.es) +
        (buena ? (en ? ' — one of your four good directions.' : ' — una de tus cuatro direcciones buenas.')
               : (en ? ' — one of your four draining directions.' : ' — una de tus cuatro direcciones que te drenan.')) + '</div>';
    }

    // 4 · la estrella del año
    if (STAR_BAD[st]) {
      h += '<div class="lg-line bad"><b>' + year + '</b> ' + (en ? 'Star ' : 'Estrella ') + st + ' · ' +
        (en ? STAR_BAD[st].en : STAR_BAD[st].es) + '. ' +
        (en ? 'Calm it with ' : 'Cálmala con ') + (en ? EL_EN[STAR_BAD[st].cure] : STAR_BAD[st].cure) +
        (st === 5 ? (en ? ', and do not drill or renovate here this year.' : ', y no taladres ni remodeles aquí este año.') : '.') + '</div>';
    } else if (STAR_GOOD[st]) {
      h += '<div class="lg-line good"><b>' + year + '</b> ' + (en ? 'Star ' : 'Estrella ') + st + ' · ' +
        (en ? STAR_GOOD[st].en : STAR_GOOD[st].es) + (en ? '. Good year to use this corner.' : '. Buen año para usar este rincón.') + '</div>';
    }

    // 5 · objetos que caben aquí
    var objs = (typeof window.baziObjectsFor === 'function') ? window.baziObjectsFor(el, d) : [];
    if (!objs.length && typeof window.baziObjectsFor === 'function') objs = window.baziObjectsFor(el);
    if (objs.length) {
      h += '<div class="lg-objs">' + objs.slice(0, 4).map(function (o) {
        return '<span class="lg-obj">' + esc(en ? o.en : o.es) + '</span>';
      }).join('') + '</div>';
    }
    h += '</div>';
    box.innerHTML = h;
  }

  function render() {
    var box = $('lugaresContent'); if (!box) return;
    var en = EN();

    // ── Elegir habitación ──────────────────────────────────────────
    if (!_roomId) {
      var h = '<div class="card">' +
        '<div class="ys-kicker">' + (en ? 'Your spaces' : 'Tus espacios') + ' · 空间布局 ' + IB('lugares') + '</div>' +
        '<div class="ys-sub">' + (en
          ? 'Stand in the middle of the room, pick which room it is, and turn slowly with the phone. It will tell you what belongs in each direction — filtered by your Kua, your medicine element and this year\'s stars.'
          : 'Ponte en medio del cuarto, elige cuál es y gira despacio con el teléfono. Te dice qué va en cada dirección — filtrado por tu Kua, tu elemento medicina y las estrellas de este año.') + '</div>' +
        '</div>';
      h += '<div class="lg-grid">';
      ROOMS.forEach(function (r) {
        h += '<div class="lg-room" onclick="baziLugaresRoom(\'' + r.id + '\')">' +
          '<div class="lg-room-ic">' + r.icon + '</div>' +
          '<div class="lg-room-n">' + esc(en ? r.en : r.es) + '</div></div>';
      });
      h += '</div>';
      h += '<div class="card lg-note">' + (en
        ? '<b>A note on method.</b> This divides ONE room into eight sectors — what the classics call 小太极, the "small taiji". Dividing the whole house (大太极) is a different reading and both are legitimate: the house governs the structure, the room fine-tunes what you do inside it. If the two disagree, the house wins.'
        : '<b>Nota de método.</b> Esto divide UNA habitación en ocho sectores — lo que los clásicos llaman 小太极, el "taiji pequeño". Dividir la casa entera (大太极) es otra lectura, y las dos son legítimas: la casa manda sobre la estructura y el cuarto afina lo que haces dentro. Si las dos se contradicen, gana la casa.') + '</div>';
      box.innerHTML = h;
      return;
    }

    // ── Una habitación ─────────────────────────────────────────────
    var r = room(_roomId);
    var y = ys(), k = kua();
    var h2 = '';

    h2 += '<div class="lg-back" onclick="baziLugaresBack()">‹ ' + (en ? 'All rooms' : 'Todos los cuartos') + '</div>';

    h2 += '<div class="card">' +
      '<div class="lg-title">' + r.icon + ' ' + esc(en ? r.en : r.es) + '</div>' +
      '<div class="lg-desc">' + esc(en ? r.enD : r.esD) + '</div>' +
      '</div>';

    // ── Brújula ────────────────────────────────────────────────────
    h2 += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'Stand in the middle' : 'Ponte en medio') + ' ' + IB('lugares-brujula') + '</div>' +
      '<div class="lg-compass"><div id="lgRosa" class="lg-rosa">';
    DIRS.forEach(function (d) {
      h2 += '<div class="lg-tick" data-d="' + d + '" style="transform:rotate(' + DIR_DEG[d] + 'deg);">' +
        '<span style="transform:rotate(' + (-DIR_DEG[d]) + 'deg);">' + d + '</span></div>';
    });
    h2 += '<div class="lg-rosa-c">' + r.icon + '</div></div>' +
      '<div class="lg-needle"></div></div>' +
      '<div id="lgRumbo" class="lg-rumbo"></div>' +
      '<button id="lgBtnBrujula" class="lg-btn" onclick="baziLugaresBrujula()">🧭 ' +
      (en ? 'Use the compass' : 'Usar la brújula') + '</button>' +
      '<div class="lg-chips">';
    DIRS.forEach(function (d) {
      h2 += '<span class="lg-chip" data-d="' + d + '" onclick="baziLugaresSector(\'' + d + '\')">' + d + '</span>';
    });
    h2 += '</div>' +
      '<div class="lg-hint">' + (en
        ? 'Point the phone at a wall and the sector updates. No compass? Tap a direction.'
        : 'Apunta el teléfono a una pared y el sector se actualiza. ¿Sin brújula? Toca una dirección.') + '</div>' +
      '<div id="lgSector"></div></div>';

    // ── Colocaciones clave ─────────────────────────────────────────
    h2 += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'Where each thing goes' : 'Dónde va cada cosa') + ' ' + IB('lugares-colocar') + '</div>';
    r.place.forEach(function (p) {
      var dir = null;
      if (p.kua && k && k.data) dir = k.data[p.kua];
      h2 += '<div class="lg-place">' +
        '<div class="lg-place-h"><b>' + esc(en ? p.en : p.es) + '</b>' +
        (dir ? '<span class="lg-dir">' + (p.face ? (en ? 'faces ' : 'mira al ') : (en ? 'points ' : 'apunta al ')) +
          (en ? DIR_EN[dir] : DIR_ES[dir]) + '</span>' : '') + '</div>' +
        '<div class="lg-place-r">' + (en ? p.enR : p.esR) + '</div></div>';
    });
    if (!k) {
      h2 += '<div class="lg-warn">' + (en
        ? 'Calculate a chart and the directions above become yours instead of generic.'
        : 'Calcula una carta y las direcciones de arriba dejan de ser genéricas y pasan a ser tuyas.') + '</div>';
    }
    h2 += '</div>';

    // ── Colores de este cuarto ─────────────────────────────────────
    if (y) {
      h2 += '<div class="card">' +
        '<div class="ys-kicker">' + (en ? 'Colours for this room' : 'Colores de este cuarto') + ' ' + IB('lugares-color') + '</div>' +
        '<div class="lg-line"><b>' + (en ? 'Yours' : 'El tuyo') + '</b> ' +
        (en ? EL_COLORES[y.primary].en : EL_COLORES[y.primary].es) +
        (en ? ' — your medicine element is ' : ' — tu elemento medicina es ') +
        '<span style="color:' + EL_HEX[y.primary] + ';">' + (en ? EL_EN[y.primary] : y.primary) + '</span>.</div>' +
        '<div class="lg-line"><b>' + (en ? 'Go easy' : 'Con calma') + '</b> ' +
        (en ? EL_COLORES[y.worst].en : EL_COLORES[y.worst].es) +
        (en ? ' — that is what unbalances your chart.' : ' — es lo que te desequilibra la carta.') + '</div>' +
        '<div class="lg-line">' + (en
          ? 'Use them on what covers the most surface: walls, bedding, curtains, the desk mat. A cushion is not enough to change a room.'
          : 'Úsalos en lo que cubre más superficie: paredes, ropa de cama, cortinas, el tapete del escritorio. Un cojín no alcanza para cambiar un cuarto.') + '</div>' +
        '</div>';
    }

    // ── Los sectores del cuarto, en lista ──────────────────────────
    h2 += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'The whole room' : 'El cuarto entero') + ' ' + IB('lugares-sectores') + '</div>';
    var grid = annualGrid(new Date().getFullYear());
    DIRS.forEach(function (d) {
      var best = null, avoid = null;
      r.best.forEach(function (b) { if (b.d === d) best = b; });
      r.avoid.forEach(function (a) { if (a.d === d) avoid = a; });
      var kk = kuaOf(d), st = grid[d];
      var cls = best ? 'good' : avoid ? 'bad' : '';
      h2 += '<div class="lg-row ' + cls + '" onclick="baziLugaresSector(\'' + d + '\')">' +
        '<span class="lg-row-d">' + (en ? DIR_EN[d] : DIR_ES[d]) + '</span>' +
        '<span class="lg-row-b">' + (best ? esc(en ? best.en : best.es) : avoid ? esc(en ? avoid.en : avoid.es) :
          (en ? 'Neutral for this room.' : 'Neutro para este cuarto.')) + '</span>' +
        '<span class="lg-row-t">' +
        (kk && ['sq', 'ty', 'yn', 'fw'].indexOf(kk.key) >= 0 ? '<i class="ok">Kua ✔</i>' : kk ? '<i class="no">Kua ✕</i>' : '') +
        (STAR_BAD[st] ? '<i class="no">' + st + '</i>' : STAR_GOOD[st] ? '<i class="ok">' + st + '</i>' : '') +
        '</span></div>';
    });
    h2 += '</div>';

    h2 += '<div class="lg-foot">' + (en
      ? 'Two or three things placed well beat fifteen. And clearing beats placing: it costs nothing and it moves more.'
      : 'Dos o tres cosas bien puestas ganan a quince. Y despejar gana a colocar: no cuesta nada y mueve más.') + '</div>';

    box.innerHTML = h2;
    if (_sel) { pintarSector(); marcarRosa(); }
  }

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenLugares = function () {
    _roomId = null; _sel = null; render();
    navPush('scr-lugares', EN() ? 'Your Spaces' : 'Tus Espacios');
  };

  var CELL = { fn: 'baziOpenLugares', icon: '🧭', bg: 'rgba(90,170,240,.14)', info: 'lugares',
    es: 'Tus Espacios', en: 'Your Spaces',
    sEs: 'Ponte en medio del cuarto y gira', sEn: 'Stand in the middle of the room and turn' };

  var CSS = [
    '#scr-lugares{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '#scr-lugares>div>*:last-child{margin-bottom:14px;}',
    '.lg-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:12px;}',
    '.lg-room{background:var(--card);border:1.5px solid var(--border);border-radius:14px;padding:15px 10px;text-align:center;cursor:pointer;}',
    '.lg-room:active{border-color:var(--gold);}',
    '.lg-room-ic{font-size:28px;line-height:1;}',
    '.lg-room-n{font-size:14.2px;line-height:1.35;color:var(--cream);margin-top:7px;}',
    '.lg-note{font-size:13.6px;line-height:1.6;color:var(--dim);}',
    '.lg-note b{color:var(--gold);}',
    '.lg-back{font-size:14px;color:var(--gold);padding:2px 2px 10px;cursor:pointer;}',
    '.lg-title{font-size:20px;font-weight:700;color:var(--cream);text-align:center;}',
    '.lg-desc{font-size:14.6px;line-height:1.6;color:var(--dim);margin-top:7px;}',
    /* rosa de los vientos */
    '.lg-compass{position:relative;width:212px;height:212px;margin:4px auto 2px;}',
    '.lg-rosa{position:absolute;inset:0;border:2px solid var(--border);border-radius:50%;transition:transform .18s linear;}',
    '.lg-tick{position:absolute;left:50%;top:0;width:0;height:50%;transform-origin:bottom center;}',
    '.lg-tick span{position:absolute;top:2px;left:-15px;width:30px;text-align:center;font-size:12.5px;color:var(--dim);display:block;}',
    '.lg-tick.on span{color:var(--gold);font-weight:700;font-size:14px;}',
    '.lg-rosa-c{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:30px;}',
    '.lg-needle{position:absolute;left:50%;top:-6px;margin-left:-7px;width:0;height:0;',
    'border-left:7px solid transparent;border-right:7px solid transparent;border-top:14px solid var(--gold);}',
    '.lg-rumbo{text-align:center;font-size:14.5px;color:var(--dim);min-height:22px;}',
    '.lg-rumbo b{color:var(--gold);}',
    '.lg-btn{display:block;width:100%;background:transparent;color:var(--gold);border:1.5px solid var(--border);',
    'border-radius:12px;padding:11px;font-size:15px;font-weight:700;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.lg-btn:active{opacity:.7;}',
    '.lg-chips{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-top:9px;}',
    '.lg-chip{font-size:13px;border:1px solid var(--border);border-radius:20px;padding:3px 11px;color:var(--dim);cursor:pointer;}',
    '.lg-chip.on{color:var(--gold);border-color:var(--gold);background:var(--soft-bg);}',
    '.lg-hint{font-size:12.8px;line-height:1.5;color:var(--dim);text-align:center;margin-top:8px;}',
    /* ficha del sector */
    '.lg-sec{border-left:3px solid var(--border);padding:10px 0 10px 11px;margin-top:12px;background:var(--soft-bg);border-radius:0 10px 10px 0;}',
    '.lg-sec.good{border-left-color:#5bcc8a;}.lg-sec.bad{border-left-color:#e0a04a;}',
    '.lg-sec-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.lg-sec-head b{font-size:16px;color:var(--cream);}',
    '.lg-tri{font-family:"Noto Serif SC",serif;font-size:17px;color:var(--gold);}',
    '.lg-el{font-size:12.2px;border:1px solid;border-radius:20px;padding:1px 8px;margin-left:auto;}',
    '.lg-line{font-size:14.2px;line-height:1.58;color:var(--cream);opacity:.92;margin-top:6px;padding-right:6px;}',
    '.lg-line b{color:var(--gold);font-weight:700;}',
    '.lg-line.good{color:#5bcc8a;}.lg-line.bad{color:#e0a04a;}',
    '.lg-objs{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px;}',
    '.lg-obj{font-size:12.8px;border:1px solid var(--border);border-radius:20px;padding:2px 9px;color:var(--dim);}',
    /* colocaciones */
    '.lg-place{padding:10px 0;border-bottom:1px solid var(--border);}',
    '.lg-place:last-child{border-bottom:none;}',
    '.lg-place-h{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;}',
    '.lg-place-h b{font-size:15.2px;color:var(--cream);}',
    '.lg-dir{font-size:13px;color:var(--gold);}',
    '.lg-place-r{font-size:14px;line-height:1.58;color:var(--dim);margin-top:4px;padding-right:5px;}',
    '.lg-place-r strong{color:var(--gold);}',
    '.lg-warn{font-size:13.6px;line-height:1.55;color:var(--dim);margin-top:10px;padding-top:9px;border-top:1px solid var(--border);}',
    /* lista de sectores */
    '.lg-row{display:flex;gap:8px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--border);cursor:pointer;}',
    '.lg-row:last-child{border-bottom:none;}',
    '.lg-row-d{flex:0 0 74px;font-size:14px;font-weight:700;color:var(--cream);}',
    '.lg-row.good .lg-row-d{color:#5bcc8a;}.lg-row.bad .lg-row-d{color:#e0a04a;}',
    '.lg-row-b{flex:1;min-width:0;font-size:13.4px;line-height:1.5;color:var(--dim);}',
    '.lg-row-t{flex:0 0 auto;display:flex;flex-direction:column;gap:2px;align-items:flex-end;}',
    '.lg-row-t i{font-style:normal;font-size:11.5px;border:1px solid var(--border);border-radius:5px;padding:0 5px;color:var(--dim);}',
    '.lg-row-t i.ok{color:#5bcc8a;border-color:#5bcc8a55;}',
    '.lg-row-t i.no{color:#e0a04a;border-color:#e0a04a55;}',
    '.lg-foot{font-size:13.4px;line-height:1.55;color:var(--dim);text-align:center;padding:4px 14px 8px;}',
    '@media(max-width:340px){.lg-grid{grid-template-columns:1fr;}}'
  ].join('');

  function boot() {
    if (!$('bazi-lugares-css')) {
      var s = document.createElement('style'); s.id = 'bazi-lugares-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-lugares')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-lugares';
      d.innerHTML = '<div id="lugaresContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-lug]')) {
      var en = EN();
      var d2 = document.createElement('div');
      d2.className = 'nav-cell';
      d2.setAttribute('data-bazi-lug', '1');
      d2.setAttribute('onclick', 'baziOpenLugares()');
      d2.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + CELL.bg + ';">' + CELL.icon + '</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info) + '</div>' +
        '<div class="nav-cell-sub">' + (en ? CELL.sEn : CELL.sEs) + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(d2);
    }
    // Al salir de la pantalla hay que soltar el acelerómetro: si no, sigue
    // escuchando con la app en segundo plano y se come la batería.
    var _ob = window.baziHandleBack;
    window.baziHandleBack = function () { pararBrujula(); return _ob ? _ob.apply(this, arguments) : 'home'; };
    if (typeof window.navPop === 'function') {
      var _pop = window.navPop;
      window.navPop = function () {
        var top = document.querySelector('.screen.detail.active');
        if (top && top.id === 'scr-lugares') pararBrujula();
        return _pop.apply(this, arguments);
      };
    }
    hookLang();
    window.baziLugaresRooms = ROOMS;
    window.baziLugaresReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  function hookLang() {
    if (window._baziLugLangHooked || typeof window.setLang !== 'function') return;
    window._baziLugLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var en = EN();
        var t = document.querySelector('[data-bazi-lug] .nav-cell-title');
        if (t) t.innerHTML = (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info);
        var s = document.querySelector('[data-bazi-lug] .nav-cell-sub');
        if (s) s.textContent = en ? CELL.sEn : CELL.sEs;
        var scr = $('scr-lugares');
        if (scr && scr.classList.contains('active')) render();
      } catch (e) { }
      return r;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
