/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Diccionario 术语词典
   ───────────────────────────────────────────────────────────────────────
   La app ya tenía un diccionario: INFO_DICT, con más de cien entradas
   atrapadas dentro de los botones "?" — solo las veías si dabas clic en el
   botón correcto de la pantalla correcta.

   Esto le da pantalla propia, buscador y navegación por rama, y le suma
   los términos que faltaban. Se lee de INFO_DICT EN VIVO, así que todo lo
   que registre cualquier módulo (las 9 estrellas, los 12 oficiales, las 14
   estrellas de Zi Wei, los palacios del rostro) aparece aquí solo, sin
   tener que duplicar el texto. Una sola fuente, dos formas de llegar.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function strip(s) { return String(s || '').replace(/<[^>]*>/g, ''); }
  // Para buscar sin acentos: "wu xing" debe encontrar "Wǔ Xíng", y "dios util"
  // debe encontrar "Dios Útil".
  function norm(s) {
    return strip(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // ═══════════════════════════════════════════════════════════════════
  //  TÉRMINOS NUEVOS
  // ═══════════════════════════════════════════════════════════════════
  //  [clave, cat, títuloES, cuerpoES, títuloEN, cuerpoEN]
  //  cat: base · bazi · fengshui · ziwei · iching · xiang · tiempo

  var TERMS = [

    // ── Base ─────────────────────────────────────────────────────────
    ['qi', 'base', 'Qi 气', 'La palabra más difícil de traducir del chino. No es "energía" en el sentido de la física: es <strong>lo que hace que algo esté vivo y en movimiento</strong>. Un cuarto tiene qi, una comida tiene qi, una persona tiene qi. Todo el oficio — BaZi, feng shui, medicina, artes marciales — es el estudio de cómo se mueve, dónde se junta y dónde se estanca.',
      'Qi 气', 'The hardest word in Chinese to translate. It is not "energy" in the physics sense: it is <strong>what makes something alive and in motion</strong>. A room has qi, a meal has qi, a person has qi. The entire craft — BaZi, feng shui, medicine, martial arts — is the study of how it moves, where it gathers and where it stagnates.'],

    ['yinyang', 'base', 'Yin y Yang 阴阳', 'No son bien y mal. Son <strong>pares que solo existen uno respecto del otro</strong>: no hay arriba sin abajo. Yang es lo activo, claro, expansivo, exterior; Yin lo receptivo, oscuro, contractivo, interior.<br><br>La clave que casi todo el mundo se salta: son <em>relativos</em>. Un día de invierno es Yin comparado con el verano y Yang comparado con la noche. Nada es Yin o Yang por sí solo.',
      'Yin and Yang 阴阳', 'They are not good and evil. They are <strong>pairs that only exist relative to each other</strong>: there is no up without down. Yang is active, bright, expansive, outer; Yin is receptive, dark, contracting, inner.<br><br>The key almost everyone skips: they are <em>relative</em>. A winter day is Yin next to summer and Yang next to night. Nothing is Yin or Yang on its own.'],

    ['wuxing', 'base', 'Los Cinco Elementos 五行', 'La traducción correcta no es "elementos" sino <strong>Cinco Movimientos</strong>. No son sustancias de las que están hechas las cosas: son cinco fases por las que pasa cualquier proceso.<br><br>Madera es lo que empieza y empuja hacia arriba. Fuego es la cima y la expansión. Tierra es la estabilización y el reparto. Metal es el recorte y la cosecha. Agua es la reserva, lo que se guarda y espera.<br><br>Todo lo demás en esta app son estas cinco cosas relacionándose entre sí.',
      'The Five Elements 五行', 'The correct translation is not "elements" but <strong>Five Movements</strong>. They are not substances things are made of: they are five phases any process passes through.<br><br>Wood is what starts and pushes upward. Fire is the peak and the expansion. Earth is stabilising and distributing. Metal is trimming and harvest. Water is the reserve, what is stored and waits.<br><br>Everything else in this app is these five things relating to each other.'],

    ['ciclo-generacion', 'base', 'Ciclo de generación 相生', 'El orden en que un elemento <strong>alimenta</strong> al siguiente: Madera → Fuego → Tierra → Metal → Agua → Madera.<br><br>Se memoriza con la imagen: la madera arde y hace fuego, el fuego deja ceniza y hace tierra, la tierra condensa metal, el metal atrae rocío, el agua riega la madera.<br><br>Ojo con lo que nadie dice: generar también <em>agota</em>. La madera que alimenta al fuego se consume. Por eso "poner el elemento que te genera" no siempre es la respuesta.',
      'Generating cycle 相生', 'The order in which one element <strong>feeds</strong> the next: Wood → Fire → Earth → Metal → Water → Wood.<br><br>Memorise it with the image: wood burns into fire, fire leaves ash into earth, earth condenses metal, metal draws dew, water waters wood.<br><br>Note what nobody mentions: generating also <em>drains</em>. The wood feeding the fire gets consumed. Which is why "add the element that generates you" is not always the answer.'],

    ['ciclo-control', 'base', 'Ciclo de control 相克', 'El orden en que un elemento <strong>frena</strong> a otro: Madera → Tierra → Agua → Fuego → Metal → Madera.<br><br>La raíz del árbol rompe la tierra, la tierra represa el agua, el agua apaga el fuego, el fuego funde el metal, el metal corta la madera.<br><br>Controlar no es destruir: es <strong>poner límite</strong>. Un elemento sin nadie que lo controle es tan problemático como uno aplastado.',
      'Controlling cycle 相克', 'The order in which one element <strong>restrains</strong> another: Wood → Earth → Water → Fire → Metal → Wood.<br><br>Roots break the soil, soil dams the water, water quenches fire, fire melts metal, metal cuts wood.<br><br>Controlling is not destroying: it is <strong>setting a limit</strong>. An element with nothing to control it is as much trouble as one that is crushed.'],

    ['wushu', 'base', 'Las Cinco Artes 五术', 'La clasificación tradicional de todo el oficio chino:<br><br><strong>山 Shan</strong> — cultivo: qigong, meditación, dieta, artes marciales.<br><strong>醫 Yi</strong> — medicina: acupuntura, herbolaria, dietética.<br><strong>命 Ming</strong> — destino: BaZi, Zi Wei Dou Shu.<br><strong>相 Xiang</strong> — lectura de formas: rostro, mano, y el feng shui (que técnicamente es leer la forma de un lugar).<br><strong>卜 Bu</strong> — adivinación: I Ching, Qi Men Dun Jia, Da Liu Ren.<br><br>Un practicante clásico estudiaba las cinco, no una.',
      'The Five Arts 五术', 'The traditional classification of the whole Chinese craft:<br><br><strong>山 Shan</strong> — cultivation: qigong, meditation, diet, martial arts.<br><strong>醫 Yi</strong> — medicine: acupuncture, herbs, food therapy.<br><strong>命 Ming</strong> — destiny: BaZi, Zi Wei Dou Shu.<br><strong>相 Xiang</strong> — form reading: face, hand, and feng shui (which is technically reading the form of a place).<br><strong>卜 Bu</strong> — divination: I Ching, Qi Men Dun Jia, Da Liu Ren.<br><br>A classical practitioner studied all five, not one.'],

    ['sancai', 'base', 'Los Tres Poderes 三才', 'Cielo, Tierra y Hombre 天地人. El marco que ordena todo el pensamiento chino.<br><br>El <strong>Cielo</strong> es lo que te tocó y no elegiste: tu carta, la época, la familia. La <strong>Tierra</strong> es el lugar: tu casa, tu ciudad, tu entorno — y es donde entra el feng shui. El <strong>Hombre</strong> eres tú decidiendo.<br><br>La frase clásica dice que el Cielo pone un tercio, la Tierra otro y tú el último. Ninguno de los tres decide solo.',
      'The Three Powers 三才', 'Heaven, Earth and Human 天地人. The frame that orders all Chinese thought.<br><br><strong>Heaven</strong> is what you were dealt and did not choose: your chart, the era, the family. <strong>Earth</strong> is the place: your home, your city, your surroundings — and this is where feng shui enters. <strong>Human</strong> is you deciding.<br><br>The classical line says Heaven contributes a third, Earth a third and you the last. None of the three decides alone.'],

    ['bagua', 'base', 'Bagua 八卦', 'Los ocho trigramas: 乾 Qian (cielo), 兑 Dui (lago), 离 Li (fuego), 震 Zhen (trueno), 巽 Xun (viento), 坎 Kan (agua), 艮 Gen (montaña), 坤 Kun (tierra).<br><br>Cada uno son tres líneas, enteras o partidas. Son el alfabeto de todo: el I Ching los combina de dos en dos para hacer los 64 hexagramas, el feng shui los pone sobre la brújula para hacer los ocho sectores, y la quiromancia china los pone sobre la palma.',
      'Bagua 八卦', 'The eight trigrams: 乾 Qian (heaven), 兑 Dui (lake), 离 Li (fire), 震 Zhen (thunder), 巽 Xun (wind), 坎 Kan (water), 艮 Gen (mountain), 坤 Kun (earth).<br><br>Each is three lines, solid or broken. They are the alphabet of everything: the I Ching pairs them into the 64 hexagrams, feng shui lays them on the compass to make eight sectors, and Chinese palmistry lays them on the palm.'],

    ['luoshu', 'base', 'Luo Shu 洛书', 'El cuadrado mágico de 3×3 donde toda fila, columna y diagonal suma 15. La leyenda dice que apareció en el caparazón de una tortuga en el río Luo.<br><br>Es la base matemática de las Estrellas Voladoras: los números 1 al 9 se mueven por esas nueve casillas siguiendo un orden fijo, y ese movimiento es lo que hace que el feng shui de una casa cambie cada año.',
      'Luo Shu 洛书', 'The 3×3 magic square where every row, column and diagonal sums to 15. Legend says it appeared on a turtle shell in the Luo river.<br><br>It is the mathematical basis of Flying Stars: numbers 1 to 9 move through those nine cells in a fixed order, and that movement is what makes a home\'s feng shui change every year.'],

    ['ganzhi', 'base', 'Tallos y Ramas 干支', '10 Tallos Celestiales × 12 Ramas Terrestres, combinados en pares, dan un ciclo de <strong>60</strong> (no 120: solo se emparejan Yang con Yang y Yin con Yin).<br><br>Es el calendario chino entero. Con esos 60 pares se numeran años, meses, días y horas — y los cuatro pares que te tocaron al nacer son tus Cuatro Pilares.',
      'Stems and Branches 干支', '10 Heavenly Stems × 12 Earthly Branches, paired up, give a cycle of <strong>60</strong> (not 120: Yang only pairs with Yang and Yin with Yin).<br><br>It is the entire Chinese calendar. Years, months, days and hours are numbered with those 60 pairs — and the four pairs you got at birth are your Four Pillars.'],

    ['jiazi', 'base', 'Jia Zi 甲子', 'El primer par del ciclo de 60 y, por extensión, el nombre del ciclo entero. Cumplir 60 años en China es completar tu Jia Zi: has vuelto al mismo par de Tallo y Rama con el que naciste. Por eso el sexagésimo cumpleaños es el grande, no el cincuenta.',
      'Jia Zi 甲子', 'The first pair of the 60 cycle and, by extension, the name of the whole cycle. Turning 60 in China means completing your Jia Zi: you have returned to the same Stem and Branch pair you were born with. Which is why the sixtieth birthday is the big one, not the fiftieth.'],

    // ── BaZi ─────────────────────────────────────────────────────────
    ['bazi', 'bazi', 'BaZi 八字', 'Literalmente "ocho caracteres". Cuatro pilares (año, mes, día, hora), cada uno con un Tallo arriba y una Rama abajo: ocho caracteres en total.<br><br>Su otro nombre es 四柱 Si Zhu, Cuatro Pilares. Es el sistema de destino más usado en China, por encima del Zi Wei, porque necesita menos datos y da respuestas más accionables.',
      'BaZi 八字', 'Literally "eight characters". Four pillars (year, month, day, hour), each with a Stem above and a Branch below: eight characters in total.<br><br>Its other name is 四柱 Si Zhu, Four Pillars. It is the most used destiny system in China, above Zi Wei, because it needs less data and gives more actionable answers.'],

    ['rizhu', 'bazi', 'Maestro del Día 日主', 'El Tallo del pilar del día. <strong>Eres tú.</strong> Todo lo demás en la carta se lee en relación con él: los Diez Dioses, la fuerza, el Dios Útil, todo.<br><br>Si te preguntan "¿qué eres en BaZi?", la respuesta es tu Maestro del Día: Madera Yang, Agua Yin, etc. También se le dice 日元 Ri Yuan.',
      'Day Master 日主', 'The Stem of the day pillar. <strong>It is you.</strong> Everything else in the chart is read in relation to it: the Ten Gods, the strength, the Useful God, all of it.<br><br>If someone asks "what are you in BaZi?", the answer is your Day Master: Yang Wood, Yin Water, and so on. It is also called 日元 Ri Yuan.'],

    ['canggan', 'bazi', 'Tallos ocultos 藏干', 'Cada Rama Terrestre esconde uno, dos o tres Tallos dentro. La Rama del Tigre 寅, por ejemplo, guarda Madera Yang, Fuego Yang y Tierra Yang.<br><br>Es lo que separa una lectura de principiante de una de verdad: contar solo los ocho caracteres visibles ignora más de la mitad de la información de la carta.',
      'Hidden stems 藏干', 'Every Earthly Branch conceals one, two or three Stems inside it. The Tiger branch 寅, for instance, holds Yang Wood, Yang Fire and Yang Earth.<br><br>It is what separates a beginner reading from a real one: counting only the eight visible characters ignores more than half the chart\'s information.'],

    ['shishen', 'bazi', 'Los Diez Dioses 十神', 'No son deidades: son las <strong>diez relaciones posibles</strong> entre tu Maestro del Día y cualquier otro elemento de la carta. Se agrupan en cinco pares (uno Yin, uno Yang):<br><br>比劫 el que es como tú · 食伤 lo que produces · 财 lo que controlas (dinero) · 官杀 lo que te controla (jefe, ley, pareja en cartas masculinas) · 印 lo que te alimenta (madre, estudio, apoyo).<br><br>Todo el análisis de BaZi se hace en este idioma.',
      'The Ten Gods 十神', 'Not deities: the <strong>ten possible relationships</strong> between your Day Master and any other element in the chart. They group into five pairs (one Yin, one Yang):<br><br>比劫 what is like you · 食伤 what you produce · 财 what you control (money) · 官杀 what controls you (boss, law, spouse in male charts) · 印 what feeds you (mother, study, support).<br><br>All BaZi analysis is done in this language.'],

    ['dayun', 'bazi', 'Pilares de Suerte 大运', 'Tu carta natal no cambia, pero cada <strong>diez años</strong> entras a un pilar nuevo que se le suma. Ese pilar puede traer justo lo que te falta o justo lo que te sobra — y es la razón por la que dos personas con la misma carta viven vidas distintas a distinta edad.<br><br>La edad exacta en que cambias depende de tu género y de si tu año es Yin o Yang. Por eso importa tanto el dato del sexo.',
      'Luck Pillars 大运', 'Your natal chart does not change, but every <strong>ten years</strong> you enter a new pillar that adds to it. That pillar can bring exactly what you lack or exactly what you already have too much of — and it is why two people with the same chart live different lives at different ages.<br><br>The exact age you switch depends on your gender and on whether your year is Yin or Yang. Which is why the sex field matters.'],

    ['liunian', 'bazi', 'Año de flujo 流年', 'El pilar del año en curso, que se suma a tu carta natal y a tu Pilar de Suerte. Es la capa más rápida y la que más se siente: explica por qué un año se te hace cuesta arriba y el siguiente todo fluye.<br><br>Jerarquía: la carta natal manda, el Pilar de Suerte modula la década, el año de flujo pone el clima del momento.',
      'Flow year 流年', 'The pillar of the current year, added on top of your natal chart and your Luck Pillar. It is the fastest layer and the most felt: it explains why one year is uphill and the next flows.<br><br>Hierarchy: the natal chart rules, the Luck Pillar modulates the decade, the flow year sets the weather of the moment.'],

    ['shensha', 'bazi', 'Estrellas simbólicas 神煞', 'Un catálogo enorme de combinaciones con nombre propio: Caballo Postal, Flor de Durazno, Estrella Solitaria, Noble de la Luna.<br><br>Advertencia honesta: los maestros serios las usan como <strong>color</strong>, no como estructura. Una carta se lee con elementos, fuerza y Diez Dioses; las estrellas simbólicas matizan. Quien te lea el destino solo con ellas te está leyendo el horóscopo.',
      'Symbolic stars 神煞', 'A huge catalogue of named combinations: Travelling Horse, Peach Blossom, Lonely Star, Moon Noble.<br><br>An honest warning: serious masters use them as <strong>colour</strong>, not structure. A chart is read with elements, strength and the Ten Gods; symbolic stars add nuance. Anyone reading your destiny purely from them is reading you a horoscope.'],

    ['taohua', 'bazi', 'Flor de Durazno 桃花', 'La estrella del atractivo. Trae carisma, magnetismo y facilidad para gustar — y también enredos, triángulos y atención que no pediste.<br><br>Es de las pocas estrellas simbólicas que casi todos los maestros sí toman en serio, porque su efecto es visible. Vive en las ramas Rata, Conejo, Caballo y Gallo.',
      'Peach Blossom 桃花', 'The star of attraction. It brings charisma, magnetism and an ease at being liked — and also entanglements, triangles and attention you did not ask for.<br><br>It is one of the few symbolic stars nearly every master does take seriously, because its effect is visible. It lives in the Rat, Rabbit, Horse and Rooster branches.'],

    ['yima', 'bazi', 'Caballo Postal 驿马', 'La estrella del movimiento: viajes, mudanzas, cambios de país y de trabajo. Vive en las ramas Tigre, Mono, Serpiente y Cerdo.<br><br>Cuando se activa en un año de flujo, la persona se mueve. Si te resistes al movimiento con el Caballo Postal encendido, el movimiento llega igual pero elegido por otros.',
      'Travelling Horse 驿马', 'The star of movement: travel, relocation, changes of country and job. It lives in the Tiger, Monkey, Snake and Pig branches.<br><br>When it activates in a flow year, the person moves. If you resist movement with the Travelling Horse lit, the movement arrives anyway but chosen by someone else.'],

    ['konggwang', 'bazi', 'Vacío 空亡', 'Dos ramas de cada grupo de diez quedan "vacías" respecto de tu pilar del día. Lo que cae en el vacío <strong>no se pierde: se descuenta</strong>. Da menos de lo que promete y, curiosamente, también duele menos si es malo.<br><br>En la lectura práctica: un pilar de suerte excelente que cae en vacío rinde a media máquina, y uno terrible en vacío se soporta.',
      'Void 空亡', 'Two branches of each group of ten fall "empty" relative to your day pillar. What lands in the void <strong>is not lost: it is discounted</strong>. It delivers less than it promises and, curiously, it also hurts less if it is bad.<br><br>In practical reading: an excellent luck pillar falling in the void performs at half power, and a terrible one in the void is bearable.'],

    ['sanhe', 'bazi', 'Trío de combinación 三合', 'Tres ramas que, juntas, se funden en un solo elemento reforzado. Cerdo-Conejo-Cabra hacen Madera; Tigre-Caballo-Perro hacen Fuego; Serpiente-Gallo-Buey hacen Metal; Mono-Rata-Dragón hacen Agua.<br><br>Es la combinación más fuerte del sistema: cuando se forma, puede cambiar por completo el equilibrio de una carta.',
      'Three harmony 三合', 'Three branches that, together, fuse into a single reinforced element. Pig-Rabbit-Goat make Wood; Tiger-Horse-Dog make Fire; Snake-Rooster-Ox make Metal; Monkey-Rat-Dragon make Water.<br><br>It is the strongest combination in the system: when it forms, it can completely change a chart\'s balance.'],

    ['liuchong', 'bazi', 'Choque 六冲', 'Ramas opuestas en el círculo de doce, a 180°: Rata-Caballo, Buey-Cabra, Tigre-Mono, Conejo-Gallo, Dragón-Perro, Serpiente-Cerdo.<br><br>Choque no significa desgracia: significa <strong>movimiento forzado</strong>. Algo se rompe o se destraba. En una carta estancada, un choque puede ser justo lo que hacía falta.',
      'Clash 六冲', 'Opposite branches on the circle of twelve, at 180°: Rat-Horse, Ox-Goat, Tiger-Monkey, Rabbit-Rooster, Dragon-Dog, Snake-Pig.<br><br>A clash does not mean disaster: it means <strong>forced movement</strong>. Something breaks or comes unstuck. In a stagnant chart, a clash can be exactly what was needed.'],

    ['jieqi', 'tiempo', 'Términos solares 节气', 'Los 24 tramos en que se divide el año según la posición REAL del sol. El BaZi los usa para los meses, no las lunas.<br><br>Consecuencia práctica: el año chino del BaZi empieza en <strong>Li Chun</strong> (立春, alrededor del 4 de febrero), no en el Año Nuevo Lunar. Alguien nacido el 20 de enero pertenece al animal del año anterior, aunque todo internet le diga lo contrario.',
      'Solar terms 节气', 'The 24 segments the year divides into according to the REAL position of the sun. BaZi uses them for months, not moons.<br><br>Practical consequence: the BaZi Chinese year begins at <strong>Li Chun</strong> (立春, around 4 February), not at Lunar New Year. Someone born on 20 January belongs to the previous year\'s animal, whatever the internet tells them.'],

    ['lichun', 'tiempo', 'Li Chun 立春', 'El primero de los 24 términos solares, alrededor del 4 de febrero: el comienzo de la primavera y del año en BaZi.<br><br>Es la frontera que más errores causa en las cartas hechas a mano. Si naciste entre el 1 de enero y principios de febrero, tu animal chino probablemente no es el que crees.',
      'Li Chun 立春', 'The first of the 24 solar terms, around 4 February: the start of spring and of the BaZi year.<br><br>It is the boundary that causes the most errors in hand-made charts. If you were born between 1 January and early February, your Chinese animal is probably not the one you think.'],

    ['nongli', 'tiempo', 'Calendario lunar 农历', 'El calendario tradicional chino: luni-solar. Los meses siguen a la luna (empiezan con la luna nueva) y se le mete un mes bisiesto 闰月 cada dos o tres años para que no se desfase de las estaciones.<br><br>Zi Wei Dou Shu lo usa; BaZi no. Por eso una misma persona puede tener una fecha distinta en cada sistema y las dos ser correctas.',
      'Lunar calendar 农历', 'The traditional Chinese calendar: lunisolar. Months follow the moon (they start at new moon) and a leap month 闰月 is inserted every two or three years so it does not drift from the seasons.<br><br>Zi Wei Dou Shu uses it; BaZi does not. Which is why the same person can have a different date in each system and both be right.'],

    ['shichen', 'tiempo', 'Hora doble 时辰', 'El día chino tiene <strong>doce horas</strong>, no veinticuatro. Cada una dura dos horas nuestras y lleva el nombre de un animal. La hora de la Rata (子时) va de 23:00 a 01:00 y es la que abre el día.<br><br>Aviso: la frontera de las 23:00 tiene debate real entre escuelas. Unas cambian el día a las 23:00 y otras a medianoche. Si naciste en esa franja, tu carta puede tener dos lecturas legítimas.',
      'Double hour 时辰', 'The Chinese day has <strong>twelve hours</strong>, not twenty-four. Each lasts two of ours and carries an animal\'s name. The Rat hour (子时) runs 23:00 to 01:00 and opens the day.<br><br>Warning: the 23:00 boundary is genuinely debated between schools. Some switch the day at 23:00 and others at midnight. If you were born in that window, your chart may have two legitimate readings.'],

    // ── Feng Shui ────────────────────────────────────────────────────
    ['fengshui', 'fengshui', 'Feng Shui 风水', 'Literalmente "viento y agua", de una frase clásica: el qi se dispersa con el viento y se detiene al encontrar agua. El oficio consiste en <strong>encontrar dónde el qi se junta y quedarse ahí</strong>.<br><br>Su nombre técnico es 堪舆 Kan Yu. Y no es decoración: es una rama del 相, la lectura de formas, aplicada a lugares en vez de a caras.',
      'Feng Shui 风水', 'Literally "wind and water", from a classical line: qi scatters on the wind and halts when it meets water. The craft consists of <strong>finding where qi gathers and staying there</strong>.<br><br>Its technical name is 堪舆 Kan Yu. And it is not decoration: it is a branch of 相, form reading, applied to places rather than faces.'],

    ['xingfa', 'fengshui', 'Escuela de las Formas 形势派', 'La escuela más antigua y, para muchos maestros, la que más pesa. Lee el <strong>paisaje</strong>: montañas, ríos, la forma del terreno, qué hay enfrente y qué hay detrás de tu casa.<br><br>Los cuatro guardianes: Tortuga Negra atrás (respaldo, una montaña o un edificio), Fénix Rojo delante (espacio abierto), Dragón Verde a la izquierda, Tigre Blanco a la derecha.<br><br>Regla de oro: si la forma está mal, ninguna fórmula la arregla.',
      'Form School 形势派', 'The oldest school and, for many masters, the one that weighs most. It reads the <strong>landscape</strong>: mountains, rivers, the shape of the land, what stands in front of and behind your home.<br><br>The four guardians: Black Tortoise behind (support, a mountain or building), Red Phoenix in front (open space), Green Dragon on the left, White Tiger on the right.<br><br>Golden rule: if the form is wrong, no formula fixes it.'],

    ['liqi', 'fengshui', 'Escuela de las Fórmulas 理气派', 'La otra mitad del oficio. Usa brújula, fechas y cálculo: Estrellas Voladoras, Ba Zhai, las 24 montañas.<br><br>La discusión Formas contra Fórmulas lleva siglos. La respuesta práctica de los maestros serios: las Formas mandan sobre la estructura, las Fórmulas afinan el tiempo y el detalle. Se usan las dos.',
      'Compass School 理气派', 'The other half of the craft. It uses compass, dates and calculation: Flying Stars, Ba Zhai, the 24 mountains.<br><br>The Form-versus-Formula debate has run for centuries. The practical answer from serious masters: Form governs the structure, Formula refines timing and detail. You use both.'],

    ['zuoxiang', 'fengshui', 'Asiento y frente 坐向', 'Toda casa tiene una dirección de <strong>frente</strong> (向, donde da la cara: la fachada activa, normalmente la de más luz, ruido y movimiento) y una de <strong>asiento</strong> (坐, la opuesta, la espalda).<br><br>Es el dato del que cuelga todo el cálculo de Estrellas Voladoras. Un error de 15° aquí y toda la carta de la casa sale mal — por eso se mide con brújula, de pie en la fachada, lejos de metales y del refrigerador.',
      'Sitting and facing 坐向', 'Every home has a <strong>facing</strong> direction (向, where it looks: the active façade, usually the one with most light, noise and movement) and a <strong>sitting</strong> direction (坐, the opposite, its back).<br><br>It is the figure the entire Flying Stars calculation hangs on. A 15° error here and the whole house chart comes out wrong — which is why you measure with a compass, standing at the façade, away from metal and the fridge.'],

    ['24shan', 'fengshui', 'Las 24 montañas 二十四山', 'La brújula del feng shui no tiene 8 sectores de 45°, sino <strong>24 de 15°</strong>. Cada uno de los ocho sectores se parte en tres.<br><br>Importa porque dos casas que "miran al sur" pueden tener cartas completamente distintas si una mira a 拱 168° y la otra a 190°. Cuando alguien dice "mi casa mira al sur", en feng shui real eso todavía no dice nada.',
      'The 24 mountains 二十四山', 'The feng shui compass does not have 8 sectors of 45°, but <strong>24 of 15°</strong>. Each of the eight sectors splits into three.<br><br>It matters because two houses that "face south" can have completely different charts if one faces 168° and the other 190°. When someone says "my house faces south", in real feng shui that still says nothing.'],

    ['yun', 'fengshui', 'Periodo 元运', 'El feng shui divide el tiempo en periodos de <strong>20 años</strong>, nueve de los cuales hacen un ciclo de 180.<br><br>Estamos en el <strong>Periodo 9</strong> (2024-2043), regido por la estrella 9 Púrpura y el trigrama 离 Li (fuego). Cambió en febrero de 2024: lo que era próspero en el Periodo 8 (la estrella 8, la tierra, los bienes raíces) dejó de serlo, y subieron el fuego, la imagen, la luz y lo que se ve.',
      'Period 元运', 'Feng shui divides time into periods of <strong>20 years</strong>, nine of which make a cycle of 180.<br><br>We are in <strong>Period 9</strong> (2024-2043), ruled by the 9 Purple star and the trigram 离 Li (fire). It changed in February 2024: what prospered in Period 8 (the 8 star, earth, real estate) stopped doing so, and fire, image, light and what gets seen went up.'],

    ['taisui', 'fengshui', 'Tai Sui 太岁', 'El "Gran Duque del Año": la energía del animal que rige el año en curso, sentada en su sector de la brújula.<br><br>Dos reglas que sí importan: <strong>no le des la espalda</strong> al Tai Sui cuando trabajas, y <strong>no remuevas ni excaves</strong> su sector durante el año. Si tu animal choca con el del año (a 180°), estás en 冲太岁 y toca un año de moverte con cuidado.',
      'Tai Sui 太岁', 'The "Grand Duke of the Year": the energy of the animal ruling the current year, seated in its compass sector.<br><br>Two rules that do matter: <strong>do not turn your back</strong> on the Tai Sui when you work, and <strong>do not dig or renovate</strong> its sector during the year. If your animal clashes with the year\'s (at 180°), you are in 冲太岁 and it is a year to move carefully.'],

    ['sansha', 'fengshui', 'San Sha 三煞', 'Las "tres matanzas": tres sectores contiguos (135°) que cada año quedan afectados y no deben activarse con obra, ruido ni excavación.<br><br>Se ubican según el trío de combinación del año: en año de Rata, Mono o Dragón (trío de Agua) el San Sha está al Sur. La regla mnemotécnica: el San Sha se opone al elemento del trío del año.<br><br>A diferencia del Tai Sui, al San Sha <strong>sí</strong> conviene darle la espalda; lo que no se puede es encararlo.',
      'San Sha 三煞', 'The "three killings": three adjacent sectors (135°) affected each year, not to be activated with building work, noise or digging.<br><br>They sit according to the year\'s harmony trio: in a Rat, Monkey or Dragon year (Water trio) the San Sha is in the South. Mnemonic: San Sha opposes the element of the year\'s trio.<br><br>Unlike Tai Sui, you <strong>should</strong> turn your back on San Sha; what you cannot do is face it.'],

    ['wuhuang', 'fengshui', 'Cinco Amarilla 五黄', 'La estrella volante más temida: 五黄廉贞. Trae accidentes, pérdidas graves y enfermedad seria al sector donde cae cada año.<br><br>La regla es <strong>quietud</strong>: no remodelar, no taladrar, no hacer ruido, no dormir ahí si se puede evitar. Se calma con metal pesado y quieto — nunca con fuego ni con tierra, que la alimentan.',
      'Five Yellow 五黄', 'The most feared flying star: 五黄廉贞. It brings accidents, severe loss and serious illness to the sector it lands in each year.<br><br>The rule is <strong>stillness</strong>: no renovating, no drilling, no noise, no sleeping there if avoidable. Soothe it with heavy, still metal — never with fire or earth, which feed it.'],

    ['shaqi', 'fengshui', 'Sha Qi 煞气', 'El qi agresivo o dañino, opuesto al 生气 (qi vital). Viene de formas puntiagudas, esquinas que te apuntan, postes, antenas, escaleras que descienden hacia tu puerta.<br><br>La más famosa es la <strong>flecha envenenada</strong> 尖角煞: la esquina de un edificio o de un mueble apuntando directamente a donde duermes o trabajas. El remedio casi siempre es el más simple: muévete o pon algo en medio.',
      'Sha Qi 煞气', 'Aggressive or harmful qi, the opposite of 生气 (vital qi). It comes from pointed shapes, corners aimed at you, poles, antennas, stairs descending toward your door.<br><br>The most famous is the <strong>poison arrow</strong> 尖角煞: the corner of a building or piece of furniture pointing straight at where you sleep or work. The remedy is almost always the simplest: move, or put something in between.'],

    ['minggua', 'fengshui', 'Ming Gua 命卦', 'Tu número Kua personal, del 1 al 9 sin el 5, calculado con tu año lunar de nacimiento y tu sexo.<br><br>Divide la brújula en cuatro direcciones que te alimentan y cuatro que te drenan, y separa a la gente en <strong>Grupo Este</strong> (1, 3, 4, 9) y <strong>Grupo Oeste</strong> (2, 6, 7, 8).<br><br>Es la fórmula de feng shui más fácil de aplicar y la más útil por lo que cuesta: solo cambia hacia dónde ves cuando trabajas y hacia dónde apunta tu cabeza al dormir.',
      'Ming Gua 命卦', 'Your personal Kua number, 1 to 9 without the 5, calculated from your lunar birth year and your sex.<br><br>It splits the compass into four directions that feed you and four that drain you, and it sorts people into <strong>East Group</strong> (1, 3, 4, 9) and <strong>West Group</strong> (2, 6, 7, 8).<br><br>It is the easiest feng shui formula to apply and the best value for effort: you only change which way you face when working and where your head points when sleeping.'],

    ['fawq', 'fengshui', 'Fa Qi 法器', 'El nombre correcto de los "objetos de feng shui": literalmente <strong>instrumentos</strong>, no adornos.<br><br>La distinción no es un tecnicismo. Un instrumento se coloca para hacer un trabajo concreto en un lugar concreto durante un tiempo concreto, y se quita cuando el trabajo terminó. Una casa llena de Fa Qi sin diagnóstico es una casa con ruido, no con feng shui.',
      'Fa Qi 法器', 'The correct name for "feng shui objects": literally <strong>instruments</strong>, not ornaments.<br><br>The distinction is not pedantry. An instrument is placed to do a specific job in a specific place for a specific time, and removed when the job is done. A house full of Fa Qi with no diagnosis is a house with clutter, not with feng shui.'],

    ['mingtang-fs', 'fengshui', 'Ming Tang 明堂', 'El "salón brillante": el espacio abierto justo delante de la entrada de una casa, donde el qi se junta antes de entrar.<br><br>Un Ming Tang amplio, limpio y despejado es de los factores más valorados de toda la escuela de las Formas. Un Ming Tang tapado por un muro, un poste o los botes de basura ahoga la casa entera, por bien que esté todo lo demás.',
      'Ming Tang 明堂', 'The "bright hall": the open space just in front of a home\'s entrance, where qi gathers before entering.<br><br>A wide, clean, unobstructed Ming Tang is one of the most valued factors in the whole Form school. A Ming Tang blocked by a wall, a pole or the bins chokes the entire house, however good everything else is.'],

    // ── Zi Wei ───────────────────────────────────────────────────────
    ['ziwei', 'ziwei', 'Zi Wei Dou Shu 紫微斗数', '"Los números de la Estrella Polar". El otro gran sistema de destino chino, y el rival histórico del BaZi.<br><br>Coloca 14 estrellas mayores y decenas de menores en <strong>doce palacios</strong> (destino, hermanos, pareja, hijos, riqueza, salud, viajes, amigos, carrera, propiedad, fortuna, padres).<br><br>Diferencia clave: el BaZi es un análisis de energías y da diagnósticos; el Zi Wei es un mapa de áreas y da descripciones. Uno dice cómo estás hecho, el otro qué te va a pasar y dónde.',
      'Zi Wei Dou Shu 紫微斗数', '"The numbers of the Pole Star". The other great Chinese destiny system, and BaZi\'s historical rival.<br><br>It places 14 major stars and dozens of minor ones in <strong>twelve palaces</strong> (destiny, siblings, spouse, children, wealth, health, travel, friends, career, property, fortune, parents).<br><br>Key difference: BaZi is an analysis of energies and gives diagnoses; Zi Wei is a map of areas and gives descriptions. One says how you are built, the other what will happen to you and where.'],

    ['minggong', 'ziwei', 'Palacio del Destino 命宫', 'El palacio principal del Zi Wei. Las estrellas que caen aquí describen tu carácter y el tono general de tu vida.<br><br>Es el equivalente funcional del Maestro del Día en BaZi: el punto desde el que se lee todo lo demás.',
      'Destiny Palace 命宫', 'The main palace of Zi Wei. The stars falling here describe your character and the overall tone of your life.<br><br>It is the functional equivalent of the Day Master in BaZi: the point from which everything else is read.'],

    ['sihua', 'ziwei', 'Las Cuatro Transformaciones 四化', 'El motor del Zi Wei. Según tu Tallo, cuatro estrellas se transforman:<br><br>化禄 <strong>Lu</strong> — prosperidad, lo que fluye.<br>化权 <strong>Quan</strong> — poder y control.<br>化科 <strong>Ke</strong> — reputación y reconocimiento.<br>化忌 <strong>Ji</strong> — obstáculo, obsesión, lo que se atora.<br><br>Sin las Cuatro Transformaciones, una carta de Zi Wei es solo una lista de estrellas. Con ellas, se vuelve dinámica.',
      'The Four Transformations 四化', 'The engine of Zi Wei. According to your Stem, four stars transform:<br><br>化禄 <strong>Lu</strong> — prosperity, what flows.<br>化权 <strong>Quan</strong> — power and control.<br>化科 <strong>Ke</strong> — reputation and recognition.<br>化忌 <strong>Ji</strong> — obstacle, obsession, what jams.<br><br>Without the Four Transformations, a Zi Wei chart is just a list of stars. With them, it becomes dynamic.'],

    // ── I Ching ──────────────────────────────────────────────────────
    ['yijing', 'iching', 'I Ching 易经', 'El Libro de los Cambios, el texto más antiguo de la tradición china y la base de casi todo lo demás.<br><br>64 hexagramas, cada uno de seis líneas. No predice el futuro como una fotografía: describe <strong>en qué punto de un proceso estás</strong> y qué conviene hacer desde ahí. Por eso las respuestas suenan a consejo y no a pronóstico.',
      'I Ching 易经', 'The Book of Changes, the oldest text in the Chinese tradition and the basis of nearly everything else.<br><br>64 hexagrams, each of six lines. It does not predict the future like a photograph: it describes <strong>where in a process you stand</strong> and what is worth doing from there. Which is why the answers sound like advice, not forecast.'],

    ['yao', 'iching', 'Líneas 爻', 'Cada hexagrama tiene seis líneas, que se leen <strong>de abajo hacia arriba</strong>. Enteras (—) son Yang, partidas (- -) son Yin.<br><br>Las líneas <em>mutantes</em> son las que están en su extremo y se van a convertir en su contrario. Son la parte más importante de la consulta: señalan dónde está el movimiento y generan el segundo hexagrama, el hacia dónde va la cosa.',
      'Lines 爻', 'Each hexagram has six lines, read <strong>from the bottom up</strong>. Solid (—) are Yang, broken (- -) are Yin.<br><br>The <em>changing</em> lines are those at their extreme, about to turn into their opposite. They are the most important part of a consultation: they mark where the movement is and generate the second hexagram, where the thing is heading.'],

    ['meihua', 'iching', 'Mei Hua Yi Shu 梅花易数', '"Numerología de la flor de ciruelo". Un método de consulta del I Ching que no usa monedas ni milenrama: saca el hexagrama de <strong>números, de la hora o de lo que ves</strong> en el momento de preguntar.<br><br>Atribuido a Shao Yong (siglo XI). Es más rápido que el método clásico y depende más del ojo del intérprete.',
      'Mei Hua Yi Shu 梅花易数', '"Plum blossom numerology". A method of consulting the I Ching that uses neither coins nor yarrow: it derives the hexagram from <strong>numbers, the hour or what you see</strong> at the moment of asking.<br><br>Attributed to Shao Yong (11th century). Faster than the classical method and more dependent on the interpreter\'s eye.'],

    ['qimen', 'iching', 'Qi Men Dun Jia 奇门遁甲', 'El sistema táctico de las artes chinas, apodado "el emperador de las artes". Combina nueve estrellas, ocho puertas, ocho dioses y los nueve palacios sobre una rejilla que cambia cada dos horas.<br><br>No responde "cómo soy" sino <strong>"qué hago ahora, en qué dirección y a qué hora"</strong>. Se usaba para estrategia militar. Es el más complejo de todos y no está implementado en esta app.',
      'Qi Men Dun Jia 奇门遁甲', 'The tactical system of the Chinese arts, nicknamed "the emperor of the arts". It combines nine stars, eight gates, eight gods and the nine palaces on a grid that changes every two hours.<br><br>It does not answer "what am I like" but <strong>"what do I do now, in which direction and at what hour"</strong>. It was used for military strategy. The most complex of all, and not implemented in this app.'],

    // ── Xiang ────────────────────────────────────────────────────────
    ['xiang', 'xiang', 'Xiang 相', 'La rama de la <strong>lectura de formas</strong>, una de las Cinco Artes. Incluye el rostro (面相), la mano (手相), el cuerpo, los lunares (痣相) y — técnicamente — el feng shui, que es leer la forma de un lugar.<br><br>Lo que la distingue del 命 (destino): el Xiang lee lo que YA pasó y está grabado, no lo que te tocó al nacer. Por eso cambia contigo.',
      'Xiang 相', 'The branch of <strong>form reading</strong>, one of the Five Arts. It includes the face (面相), the hand (手相), the body, moles (痣相) and — technically — feng shui, which is reading the form of a place.<br><br>What sets it apart from 命 (destiny): Xiang reads what has ALREADY happened and got recorded, not what you were dealt at birth. Which is why it changes with you.'],

    ['shen-xiang', 'xiang', 'Shen 神 (el brillo)', 'El "espíritu" que se ve en los ojos. En la lectura de rostro pesa <strong>más que toda la estructura junta</strong>.<br><br>Un rostro de rasgos mediocres con Shen fuerte lee mejor que un rostro perfecto con la mirada apagada. Y es la parte que más se mueve: el Shen sube con el descanso, con resolver lo pendiente y con tener a qué dedicarse.',
      'Shen 神 (the shine)', 'The "spirit" visible in the eyes. In face reading it outweighs <strong>the entire structure put together</strong>.<br><br>A face of mediocre features with strong Shen reads better than a perfect face with a dull gaze. And it is the part that moves most: Shen rises with rest, with resolving what is pending and with having something to devote yourself to.'],

    ['xiangyouxin', 'xiang', '相由心生', 'La frase que gobierna toda la rama del Xiang: <strong>"el rostro nace del corazón"</strong>.<br><br>Significa que la cara no es un destino sellado, sino un registro acumulado de cómo has vivido y cómo estás. Los maestros clásicos la citan justo para frenar el determinismo: si el rostro nace del corazón, cambiar el corazón cambia el rostro.',
      '相由心生', 'The line that governs the whole Xiang branch: <strong>"the face is born of the heart"</strong>.<br><br>It means the face is not a sealed destiny but an accumulated record of how you have lived and how you are. Classical masters quote it precisely to check determinism: if the face is born of the heart, changing the heart changes the face.'],

    ['santing', 'xiang', 'Los tres pisos 三停', 'La división horizontal del rostro en tres:<br><br><strong>Superior</strong> (nacimiento del pelo a las cejas): 15 a 30 años. Lo heredado.<br><strong>Medio</strong> (cejas a la base de la nariz): 31 a 50. Tu esfuerzo.<br><strong>Inferior</strong> (nariz al mentón): 51 en adelante. La cosecha.<br><br>Lo ideal clásico es que los tres midan parecido. Cuando uno domina, ese tercio de la vida es el fuerte.',
      'The three levels 三停', 'The horizontal division of the face into three:<br><br><strong>Upper</strong> (hairline to brows): ages 15 to 30. What was inherited.<br><strong>Middle</strong> (brows to base of nose): 31 to 50. Your own effort.<br><strong>Lower</strong> (nose to chin): 51 onward. The harvest.<br><br>The classical ideal is for all three to measure alike. When one dominates, that third of life is the strong one.'],

    ['shangen', 'xiang', 'Shan Gen 山根', 'La "raíz de la montaña": el puente de la nariz entre los dos ojos. Es el Palacio de la Salud del rostro.<br><br>Mide la constitución de base y, en la lectura por edades, corresponde a los <strong>41-43 años</strong>. Un hundimiento marcado ahí es el aviso clásico de que a esa edad el cuerpo pasa factura.',
      'Shan Gen 山根', 'The "root of the mountain": the bridge of the nose between the eyes. It is the Health Palace of the face.<br><br>It measures base constitution and, in the age map, corresponds to ages <strong>41-43</strong>. A marked dip there is the classical warning that the body sends its bill at that age.'],

    ['shouxiang-t', 'xiang', 'Shou Xiang 手相', 'La quiromancia china. <strong>No es la occidental</strong>: no hay montes planetarios ni Venus ni Júpiter.<br><br>La palma se divide en los <strong>ocho palacios del Bagua</strong> (八卦宫位) más el Ming Tang central, y las tres líneas mayores se leen como los Tres Poderes: Cielo 天纹, Hombre 人纹 y Tierra 地纹.<br><br>Mano izquierda: lo que traías. Mano derecha: lo que has hecho con ello.',
      'Shou Xiang 手相', 'Chinese palmistry. <strong>It is not the Western kind</strong>: there are no planetary mounts, no Venus, no Jupiter.<br><br>The palm divides into the <strong>eight Bagua palaces</strong> (八卦宫位) plus the central Ming Tang, and the three great lines are read as the Three Powers: Heaven 天纹, Human 人纹 and Earth 地纹.<br><br>Left hand: what you were given. Right hand: what you have made of it.'],

    ['wuguan', 'xiang', 'Los cinco oficiales 五官', 'Los cinco rasgos que se evalúan uno por uno en Mian Xiang, cada uno con su cargo:<br><br><strong>采听官</strong> las orejas, el oficial que escucha.<br><strong>保寿官</strong> las cejas, el que protege la vida.<br><strong>监察官</strong> los ojos, el que inspecciona.<br><strong>审辨官</strong> la nariz, el que juzga.<br><strong>出纳官</strong> la boca, el que administra lo que entra y sale.<br><br>Un solo oficial excelente ya vale una lectura favorable en esa área.',
      'The five officials 五官', 'The five features assessed one by one in Mian Xiang, each with its office:<br><br><strong>采听官</strong> the ears, the listening official.<br><strong>保寿官</strong> the brows, the life-protecting official.<br><strong>监察官</strong> the eyes, the inspecting official.<br><strong>审辨官</strong> the nose, the judging official.<br><strong>出纳官</strong> the mouth, managing what comes in and out.<br><br>A single excellent official already earns a favourable reading in that area.']
  ];

  var CAT = {
    base:     { es: 'Fundamentos', en: 'Fundamentals', cn: '基础', icon: '☯' },
    bazi:     { es: 'BaZi',        en: 'BaZi',         cn: '八字', icon: '🀄' },
    fengshui: { es: 'Feng Shui',   en: 'Feng Shui',    cn: '风水', icon: '🧭' },
    ziwei:    { es: 'Zi Wei',      en: 'Zi Wei',       cn: '紫微', icon: '⭐' },
    iching:   { es: 'I Ching',     en: 'I Ching',      cn: '易经', icon: '☰' },
    xiang:    { es: 'Rostro y mano', en: 'Face & hand', cn: '相术', icon: '👤' },
    tiempo:   { es: 'Calendario',  en: 'Calendar',     cn: '历法', icon: '🗓️' },
    app:      { es: 'En la app',   en: 'In the app',   cn: '应用', icon: '📱' }
  };
  var CAT_ORDER = ['base', 'bazi', 'fengshui', 'ziwei', 'iching', 'xiang', 'tiempo', 'app'];

  // Clasificación de las claves que ya existían en INFO_DICT. Lo que no
  // aparezca aquí cae en "En la app", que es honesto: son las explicaciones
  // de pantallas concretas, no términos del oficio.
  var CAT_OF = {};
  TERMS.forEach(function (t) { CAT_OF[t[0]] = t[1]; });
  var LEGACY = {
    bazi: ['pilares', 'pilar-año', 'pilar-mes', 'pilar-dia', 'pilar-hora', 'tallo', 'rama', 'maestro-dia',
      'dm-fuerza', 'yongshen', 'yongshen-receta', 'diez-dioses', 'elementos', 'contador', 'nayin',
      'suerte', 'pilares-suerte', 'talentos', 'anual', 'fuerza'],
    fengshui: ['fsc-carta', 'fsc-semaforo', 'fsc-amigo', 'fsc-bagua', 'fsc-numero', 'fsc-elementos', 'fsc-suerte', 'fsc-ano',
      'kua', 'grupo-kua', 'bazhai', 'casa-vs-kua', 'estrellas-voladoras', 'volantes', 'periodo', 'brujula',
      'facing', 'montanas', 'sector', 'objetos', 'objetos-mio', 'objetos-anual', 'objetos-kua',
      'objetos-cat', 'objetos-quitar'],
    iching: ['iching', 'hexagrama', 'lineas-mutantes', 'monedas'],
    ziwei: ['ziwei', 'palacios', 'estrellas-ziwei'],
    xiang: ['mianxiang', 'doce-palacios', 'tres-pisos', 'mx-shen', 'mx-cruce', 'shouxiang',
      'ocho-palacios-mano', 'tres-lineas', 'cinco-manos', 'sx-cruce', 'mano-casa'],
    tiempo: ['zeri', 'doce-horas', 'jianchu', 'oficiales', 'calendario',
      'taisui', 'taisui-doce', 'taisui-relacion', 'taisui-romance', 'taisui-direcciones']
  };
  Object.keys(LEGACY).forEach(function (c) {
    LEGACY[c].forEach(function (k) { if (!CAT_OF[k]) CAT_OF[k] = c; });
  });

  // ═══════════════════════════════════════════════════════════════════
  //  LECTURA EN VIVO DE INFO_DICT
  // ═══════════════════════════════════════════════════════════════════

  function allEntries() {
    var en = EN();
    var src = null, srcEs = null;
    try { srcEs = (typeof INFO_DICT !== 'undefined') ? INFO_DICT : null; } catch (e) { }
    try { src = en && (typeof INFO_DICT_EN !== 'undefined') ? INFO_DICT_EN : srcEs; } catch (e) { src = srcEs; }
    if (!src) return [];
    // Varias claves distintas describen el mismo término: unas venían del
    // index.html original y otras las registraron los módulos nuevos (p. ej.
    // `cinco-elementos` y `wuxing`). Los botones "?" siguen necesitando las dos
    // claves, pero en el diccionario saldría la entrada repetida. Se agrupa por
    // título y se conserva la explicación más completa.
    var porTitulo = {};
    Object.keys(src).forEach(function (k) {
      var e = src[k] || (srcEs && srcEs[k]);
      if (!e || !e.title) return;
      var item = { key: k, title: e.title, body: e.body || '', cat: CAT_OF[k] || 'app' };
      var prev = porTitulo[item.title];
      if (!prev) { porTitulo[item.title] = item; return; }
      if (item.body.length > prev.body.length) {
        // Se hereda la categoría más específica de las dos: la que no sea "app".
        if (prev.cat !== 'app' && item.cat === 'app') item.cat = prev.cat;
        porTitulo[item.title] = item;
      } else if (prev.cat === 'app' && item.cat !== 'app') {
        prev.cat = item.cat;
      }
    });
    var out = Object.keys(porTitulo).map(function (t) { return porTitulo[t]; });
    out.sort(function (a, b) {
      return String(a.title).localeCompare(String(b.title), en ? 'en' : 'es', { sensitivity: 'base' });
    });
    return out;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  var _q = '', _cat = 'todos', _open = {};

  window.baziDicSearch = function (v) { _q = v || ''; renderList(); };
  window.baziDicCat = function (c) { _cat = c; _q = ''; render(); };
  window.baziDicToggle = function (k) { if (_voz === k && _open[k]) callar(); _open[k] = !_open[k]; renderList(); };
  window.baziDicClear = function () { _q = ''; var i = $('dicInput'); if (i) i.value = ''; renderList(); };

  // ── Voz: lee el término tal como está en pantalla (ya traducido) ──────
  var _voz = null, _vozN = 0;
  var IDIOMA_VOZ = { es: 'es-US', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', de: 'de-DE', it: 'it-IT' };
  var SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var BOCINA = SVG + '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/></svg>';
  var PARAR = SVG + '<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/></svg>';
  var CHINO = /[\u3400-\u9fff]+/g;
  function nativa() { var c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() ? c.Plugins.Voz : null; }

  // Trozos cortos: la voz del navegador se corta con textos largos.
  function trozos(texto, idioma) {
    var out = [], acum = '';
    (texto.match(/[^.!?;:]+[.!?;:]*\s*/g) || []).forEach(function (f) {
      if (acum && (acum + f).length > 220) { out.push({ texto: acum, idioma: idioma }); acum = ''; }
      acum += f;
    });
    if (acum.trim()) out.push({ texto: acum, idioma: idioma });
    return out;
  }
  function sinChino(s) {
    return String(s || '').replace(CHINO, '').replace(/[(（]\s*[)）]/g, '').replace(/\s*\n+\s*/g, '. ')
      .replace(/([.!?:;,])\s*\./g, '$1').replace(/\s+/g, ' ').trim();
  }
  function decir(partes) {
    var V = nativa();
    if (V) return V.hablar({ partes: partes });
    var S = window.speechSynthesis;
    if (!S) return Promise.reject(new Error('sin-voz'));
    S.cancel();
    return new Promise(function (ok, mal) {
      partes.forEach(function (p, i) {
        var u = new SpeechSynthesisUtterance(p.texto); u.lang = p.idioma;
        if (i === partes.length - 1) { u.onend = ok; u.onerror = mal; }
        S.speak(u);
      });
    });
  }
  function callar() {
    if (!_voz) return;
    _voz = null; _vozN++;
    var V = nativa();
    if (V) V.callar(); else if (window.speechSynthesis) window.speechSynthesis.cancel();
    renderList();
  }
  window.baziDicCallar = callar;

  var _vigia = null;
  function vigilar() {
    var p = $('scr-diccionario'); if (!p || _vigia) return;
    _vigia = new MutationObserver(function () { if (!p.classList.contains('active')) callar(); });
    _vigia.observe(p, { attributes: true, attributeFilter: ['class'] });
  }

  window.baziDicHablar = function (k) {
    if (_voz === k) { callar(); return; }
    callar();
    _voz = k; _open[k] = true; renderList();
    var n = ++_vozN;
    // Un respiro para que el traductor cambie el texto recién pintado.
    setTimeout(function () {
      if (n !== _vozN) return;
      var item = null;
      document.querySelectorAll('#dicList .dic-item').forEach(function (el) { if (el.getAttribute('data-k') === k) item = el; });
      if (!item) { _voz = null; return; }
      var idioma = IDIOMA_VOZ[typeof _lang !== 'undefined' ? _lang : 'es'] || 'en-US';
      var titulo = item.querySelector('.dic-t').textContent;
      var cuerpo = item.querySelector('.dic-body');
      var partes = trozos(sinChino(titulo) + '.', idioma);
      var zh = titulo.match(CHINO);
      if (zh) partes.push({ texto: zh.join('，'), idioma: 'zh-CN' });
      partes = partes.concat(trozos(sinChino(cuerpo ? cuerpo.innerText : ''), idioma));
      decir(partes).then(function () {
        if (n === _vozN) { _voz = null; renderList(); }
      }, function () {
        if (n !== _vozN) return;
        _voz = null; renderList();
        if (typeof showToast === 'function') showToast(EN() ? 'This phone has no voice installed for this language.' : 'El teléfono no tiene voz instalada para este idioma.');
      });
    }, 250);
  };

  function matches(e, q) {
    if (!q) return true;
    var n = norm(q);
    return norm(e.title).indexOf(n) >= 0 || norm(e.body).indexOf(n) >= 0 || norm(e.key).indexOf(n) >= 0;
  }

  function renderList() {
    var box = $('dicList'); if (!box) return;
    var en = EN();
    var list = allEntries().filter(function (e) {
      if (_cat !== 'todos' && e.cat !== _cat) return false;
      return matches(e, _q);
    });

    var cnt = $('dicCount');
    if (cnt) {
      cnt.textContent = list.length + ' ' + (list.length === 1
        ? (en ? 'entry' : 'entrada') : (en ? 'entries' : 'entradas'));
    }

    if (!list.length) {
      box.innerHTML = '<div class="dic-empty">' + (en
        ? 'Nothing matches “' + esc(_q) + '”.' : 'Nada coincide con “' + esc(_q) + '”.') +
        '<br><span onclick="baziDicClear()">' + (en ? 'Clear the search' : 'Borrar la búsqueda') + '</span></div>';
      return;
    }

    // Si hay búsqueda activa se abren todos: buscar y tener que dar clic otra
    // vez para ver el resultado es una fricción tonta.
    var forceOpen = _q.length > 1;
    box.innerHTML = list.map(function (e) {
      var op = forceOpen || _open[e.key];
      var c = CAT[e.cat] || CAT.app;
      return '<div class="dic-item' + (op ? ' open' : '') + '" data-k="' + esc(e.key) + '">' +
        '<div class="dic-head" onclick="baziDicToggle(\'' + e.key.replace(/'/g, "\\'") + '\')">' +
        '<div class="dic-t">' + e.title + '</div>' +
        '<button type="button" class="dic-voz' + (_voz === e.key ? ' on' : '') + '" aria-label="' + (en ? 'Listen' : 'Escuchar') + '" onclick="event.stopPropagation();baziDicHablar(\'' + e.key.replace(/'/g, "\\'") + '\')">' + (_voz === e.key ? PARAR : BOCINA) + '</button>' +
        '<span class="dic-cat">' + c.icon + '</span>' +
        '<span class="dic-arrow">' + (op ? '−' : '+') + '</span></div>' +
        (op ? '<div class="dic-body">' + e.body + '</div>' : '') +
        '</div>';
    }).join('');
  }

  function render() {
    var box = $('diccionarioContent'); if (!box) return;
    var en = EN();
    var all = allEntries();
    var counts = {};
    all.forEach(function (e) { counts[e.cat] = (counts[e.cat] || 0) + 1; });

    var h = '';
    h += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'Dictionary' : 'Diccionario') + ' · 术语词典 ' + IB('diccionario') + '</div>' +
      '<div class="ys-sub">' + (en
        ? 'Every term the app uses, in one place. It reads live from the app itself, so anything a screen can explain is explained here too.'
        : 'Todos los términos que usa la app, en un solo lugar. Se lee en vivo de la app misma, así que todo lo que una pantalla puede explicar está explicado aquí también.') + '</div>' +
      '<div class="dic-search">' +
      '<input id="dicInput" type="search" autocomplete="off" placeholder="' +
      (en ? 'Search — try “stem”, “star”, “qi”…' : 'Buscar — prueba “tallo”, “estrella”, “qi”…') +
      '" oninput="baziDicSearch(this.value)" value="' + esc(_q) + '">' +
      '</div>' +
      '<div class="dic-chips">' +
      '<span class="dic-chip' + (_cat === 'todos' ? ' on' : '') + '" onclick="baziDicCat(\'todos\')">' +
      (en ? 'All' : 'Todo') + ' <b>' + all.length + '</b></span>';
    CAT_ORDER.forEach(function (c) {
      if (!counts[c]) return;
      h += '<span class="dic-chip' + (_cat === c ? ' on' : '') + '" onclick="baziDicCat(\'' + c + '\')">' +
        CAT[c].icon + ' ' + (en ? CAT[c].en : CAT[c].es) + ' <b>' + counts[c] + '</b></span>';
    });
    h += '</div><div id="dicCount" class="dic-count"></div></div>';
    h += '<div id="dicList"></div>';
    box.innerHTML = h;
    renderList();
  }

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenDiccionario = function () { render(); vigilar(); navPush('scr-diccionario', EN() ? 'Dictionary' : 'Diccionario'); };

  var CELL = { fn: 'baziOpenDiccionario', icon: '📖', bg: 'rgba(91,204,138,.13)', info: 'diccionario',
    es: 'Diccionario', en: 'Dictionary',
    sEs: 'Todos los términos del oficio, con buscador', sEn: 'Every term of the craft, searchable' };

  var CSS = [
    '#scr-diccionario{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '#scr-diccionario>div>*:last-child{margin-bottom:14px;}',
    '.dic-search{margin-top:11px;}',
    '.dic-search input{width:100%;box-sizing:border-box;background:var(--soft-bg);border:1.5px solid var(--border);border-radius:11px;padding:11px 13px;font-size:15.5px;color:var(--cream);font-family:inherit;-webkit-appearance:none;}',
    '.dic-search input:focus{outline:none;border-color:var(--gold);}',
    '.dic-search input::placeholder{color:var(--dim);opacity:.8;}',
    '.dic-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;}',
    '.dic-chip{font-size:13.2px;border:1px solid var(--border);border-radius:20px;padding:4px 10px;color:var(--dim);cursor:pointer;white-space:nowrap;}',
    '.dic-chip b{font-weight:700;opacity:.6;font-size:12px;}',
    '.dic-chip.on{color:var(--gold);border-color:var(--gold);background:var(--soft-bg);}',
    '.dic-count{font-size:12.6px;letter-spacing:.1em;text-transform:uppercase;color:var(--dim);margin-top:10px;}',
    '.dic-item{background:var(--card);border:1.5px solid var(--border);border-radius:12px;margin-bottom:7px;overflow:hidden;}',
    '.dic-item.open{border-color:var(--gold);}',
    '.dic-head{display:flex;align-items:center;gap:9px;padding:12px 13px;cursor:pointer;}',
    '.dic-t{flex:1;min-width:0;font-size:15.2px;line-height:1.35;color:var(--cream);font-weight:700;}',
    '.dic-cat{flex:0 0 auto;font-size:14px;opacity:.65;}',
      '.dic-voz{flex:0 0 auto;width:38px;height:38px;display:flex;align-items:center;justify-content:center;padding:0;border:1px solid var(--border);border-radius:9px;background:var(--soft-bg);color:var(--gold);cursor:pointer;}',
      '.dic-voz.on{background:var(--gold);color:var(--bg);border-color:var(--gold);}',
    '.dic-arrow{flex:0 0 auto;font-size:19px;color:var(--gold);line-height:1;width:14px;text-align:center;}',
    '.dic-body{padding:0 13px 13px;font-size:14.6px;line-height:1.62;color:var(--cream);opacity:.9;}',
    '.dic-body strong{color:var(--gold);}',
    '.dic-empty{text-align:center;font-size:14.5px;line-height:1.7;color:var(--dim);padding:26px 14px;}',
    '.dic-empty span{color:var(--gold);cursor:pointer;text-decoration:underline;}'
  ].join('');

  function registerTerms() {
    if (typeof window.baziRegisterCard !== 'function') return false;
    TERMS.forEach(function (t) { window.baziRegisterCard(t[0], t[2], t[3], t[4], t[5]); });
    return true;
  }

  function boot() {
    if (!$('bazi-dic-css')) {
      var s = document.createElement('style'); s.id = 'bazi-dic-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    if (!registerTerms()) {
      var tries = 0;
      var t = setInterval(function () { if (registerTerms() || ++tries > 40) clearInterval(t); }, 100);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-diccionario')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-diccionario';
      d.innerHTML = '<div id="diccionarioContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-dic]')) {
      var en = EN();
      var d2 = document.createElement('div');
      d2.className = 'nav-cell';
      d2.setAttribute('data-bazi-dic', '1');
      d2.setAttribute('onclick', 'baziOpenDiccionario()');
      d2.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + CELL.bg + ';">' + CELL.icon + '</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info) + '</div>' +
        '<div class="nav-cell-sub">' + (en ? CELL.sEn : CELL.sEs) + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(d2);
    }
    hookLang();
    window.baziDicTerms = TERMS;
    window.baziDiccionarioReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  function hookLang() {
    if (window._baziDicLangHooked || typeof window.setLang !== 'function') return;
    window._baziDicLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var en = EN();
        var t = document.querySelector('[data-bazi-dic] .nav-cell-title');
        if (t) t.innerHTML = (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info);
        var s = document.querySelector('[data-bazi-dic] .nav-cell-sub');
        if (s) s.textContent = en ? CELL.sEn : CELL.sEs;
        var scr = $('scr-diccionario');
        if (scr && scr.classList.contains('active')) render();
      } catch (e) { }
      return r;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
