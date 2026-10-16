/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Objetos y Remedios de Feng Shui 法器
   ───────────────────────────────────────────────────────────────────────
   No es un catálogo genérico de tienda. Cada objeto tiene un ELEMENTO, y
   la recomendación sale de cruzar tres cosas que la app ya calcula:

     · el Dios Útil del usuario   (modulos.js  → window.baziYongShen)
     · su número Kua y Ba Zhai    (modulos.js  → window.baziKua)
     · la estrella anual volante  (modulos2.js → window.baziAnnualStar)

   Regla de diseño: un objeto solo se recomienda si su elemento AYUDA al
   sector. Si el elemento del objeto alimenta a una estrella mala, aparece
   en la lista de advertencias, no en la de remedios. Es el error más caro
   del feng shui popular (poner una fuente en el 5 amarillo) y aquí no se
   puede cometer por accidente.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang === 'en'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function elName(e) { return (typeof elementName === 'function') ? elementName(e) : e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var ELS5 = ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'];
  var EL_EN = { Madera: 'Wood', Fuego: 'Fire', Tierra: 'Earth', Metal: 'Metal', Agua: 'Water' };
  var EL_HEX = { Madera: '#4b9d5e', Fuego: '#f05f6d', Tierra: '#d4b24a', Metal: '#b9bec4', Agua: '#5aaaf0' };
  var GEN = { Madera: 'Fuego', Fuego: 'Tierra', Tierra: 'Metal', Metal: 'Agua', Agua: 'Madera' };
  var CTRL = { Madera: 'Tierra', Tierra: 'Agua', Agua: 'Fuego', Fuego: 'Metal', Metal: 'Madera' };
  function drains(el) { for (var k in GEN) if (GEN[k] === el) return k; }   // quien lo genera = a quien él agota
  function feeds(el) { for (var k in GEN) if (k === el) return GEN[k]; }

  var DIR_ES = { N: 'Norte', NE: 'Noreste', E: 'Este', SE: 'Sureste', S: 'Sur', SO: 'Suroeste', O: 'Oeste', NO: 'Noroeste' };
  var DIR_EN = { N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SO: 'Southwest', O: 'West', NO: 'Northwest' };
  var DIR_ORDER = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  // Elemento nativo de cada sector de la brújula. Manda sobre todo lo demás:
  // un objeto de Fuego en el Norte (Agua) pelea con la casa, aunque le sirva
  // al usuario.
  var DIR_EL = { N: 'Agua', NE: 'Tierra', E: 'Madera', SE: 'Madera', S: 'Fuego', SO: 'Tierra', O: 'Metal', NO: 'Metal' };

  // ═══════════════════════════════════════════════════════════════════
  //  CATÁLOGO — 法器
  // ═══════════════════════════════════════════════════════════════════
  //  el   : elemento que APORTA el objeto
  //  fam  : riqueza · proteccion · salud · amor · estudio · carrera · armonia
  //  pow  : 1 suave · 2 medio · 3 fuerte (los fuertes piden más cuidado)
  //  dirs : sectores donde va bien. [] = depende del caso, se explica en dónde.
  //  no   : advertencia real. null si no la tiene.

  var CAT = [
    // ── Metal ────────────────────────────────────────────────────────
    { id: 'wulou', cn: '葫芦', es: 'Wu Lou (calabaza)', en: 'Wu Lou (gourd)', el: 'Metal', fam: 'salud', pow: 2,
      dirs: ['O', 'NO', 'NE', 'SO'],
      esQ: 'El remedio clásico de la enfermedad. Se dice que "absorbe" el aire enfermo y lo encierra en su panza.',
      enQ: 'The classic illness remedy. It is said to "absorb" sick qi and lock it in its belly.',
      esD: 'De latón o cobre, junto a la cama del enfermo o colgado en el sector de la estrella 2. Uno por habitación basta.',
      enD: 'In brass or copper, next to the sick person\'s bed or hung in the star 2 sector. One per room is enough.',
      esN: 'De madera o resina no sirve para esto: el remedio es el metal, no la forma.',
      enN: 'Wood or resin versions do not work here: the remedy is the metal, not the shape.' },

    { id: 'monedas6', cn: '六帝钱', es: 'Seis monedas imperiales', en: 'Six imperial coins', el: 'Metal', pow: 2, fam: 'proteccion',
      dirs: ['NO', 'O', 'NE', 'SO'],
      esQ: 'Seis monedas atadas en rojo. El seis es el número del Cielo (乾) y del metal puro.',
      enQ: 'Six coins tied in red. Six is the number of Heaven (乾) and of pure metal.',
      esD: 'Colgadas en la manija de la puerta del sector afectado, o bajo el tapete de entrada.',
      enD: 'Hung on the door handle of the affected sector, or under the entrance mat.',
      esN: null, enN: null },

    { id: 'campana', cn: '风铃', es: 'Campana de viento de metal', en: 'Metal wind chime', el: 'Metal', pow: 3, fam: 'proteccion',
      dirs: ['O', 'NO'],
      esQ: 'Seis o siete tubos huecos de metal. El sonido dispersa el aire estancado y agota la tierra enferma.',
      enQ: 'Six or seven hollow metal tubes. The sound scatters stagnant qi and drains sick earth.',
      esD: 'Colgada donde haya corriente de aire, en el sector de la estrella 2 o la 5.',
      enD: 'Hung where air moves, in the star 2 or star 5 sector.',
      esN: 'Nunca sobre la cama ni sobre donde te sientas a diario, y jamás en el Este o Sureste: ahí el metal corta tu madera.',
      enN: 'Never above a bed or where you sit daily, and never in the East or Southeast: there metal cuts your wood.' },

    { id: 'pixiu', cn: '貔貅', es: 'Pi Xiu', en: 'Pi Xiu', el: 'Metal', pow: 3, fam: 'riqueza',
      dirs: ['NO', 'O', 'SE'],
      esQ: 'La bestia que devora oro y solo tiene boca: no hay salida, todo lo que entra se queda. El guardián del dinero que no se va.',
      enQ: 'The beast that devours gold and has only a mouth: there is no way out, whatever comes in stays. The guardian of money that does not leave.',
      esD: 'Mirando hacia la puerta o la ventana — hacia AFUERA, para que traiga. En la oficina o la caja del negocio.',
      enD: 'Facing the door or window — OUTWARD, so it brings in. In the office or the business till.',
      esN: 'No lo pongas en el dormitorio ni en la cocina, y no lo mires de frente a los ojos. Es una bestia de trabajo, no un adorno.',
      enN: 'Do not put it in the bedroom or kitchen, and do not stare into its eyes. It is a working beast, not decor.' },

    { id: 'espada', cn: '铜钱剑', es: 'Espada de monedas', en: 'Coin sword', el: 'Metal', pow: 3, fam: 'proteccion',
      dirs: ['NO', 'O'],
      esQ: 'Monedas antiguas atadas en forma de espada. Protección dura contra hostilidad, pleitos y envidias.',
      enQ: 'Old coins tied into a sword. Hard protection against hostility, lawsuits and envy.',
      esD: 'Colgada alto en la pared del sector conflictivo, con la punta hacia abajo.',
      enD: 'Hung high on the wall of the conflicted sector, point downward.',
      esN: 'Objeto agresivo. Fuera del dormitorio y fuera del cuarto de los niños. Si hay tensión en casa, empeora.',
      enN: 'Aggressive object. Keep out of bedrooms and children\'s rooms. If there is tension at home, it worsens it.' },

    { id: 'herradura', cn: '马蹄铁', es: 'Herradura', en: 'Horseshoe', el: 'Metal', pow: 1, fam: 'proteccion',
      dirs: ['NO', 'O'],
      esQ: 'Adopción occidental, pero funciona por el mismo principio: metal en el umbral.',
      enQ: 'A Western adoption, but it works on the same principle: metal at the threshold.',
      esD: 'Sobre la puerta, con las puntas hacia arriba para que el metal no se vacíe.',
      enD: 'Above the door, points upward so the metal does not empty out.',
      esN: null, enN: null },

    { id: 'reloj', cn: '钟', es: 'Reloj de péndulo o de metal', en: 'Pendulum or metal clock', el: 'Metal', pow: 2, fam: 'carrera',
      dirs: ['O', 'NO'],
      esQ: 'El movimiento constante mantiene el metal vivo. Buena para agotar tierra enferma sin ruido.',
      enQ: 'Constant movement keeps the metal alive. Good for draining sick earth quietly.',
      esD: 'En el Oeste o Noroeste, a la vista.',
      enD: 'In the West or Northwest, in plain sight.',
      esN: 'Nunca regales un reloj a alguien de cultura china: 送钟 suena igual que "acompañar un funeral".',
      enN: 'Never gift a clock to someone Chinese: 送钟 sounds exactly like "attending a funeral".' },

    // ── Agua ─────────────────────────────────────────────────────────
    { id: 'fuente', cn: '流水', es: 'Fuente de agua', en: 'Water fountain', el: 'Agua', pow: 3, fam: 'riqueza',
      dirs: ['N', 'E', 'SE'],
      esQ: 'Agua en movimiento: el activador de riqueza más potente que existe. Y el más fácil de arruinar.',
      enQ: 'Moving water: the most powerful wealth activator there is. And the easiest to get wrong.',
      esD: 'Sector de la estrella 8 o de agua. El chorro debe apuntar HACIA DENTRO de la casa, nunca hacia la puerta.',
      enD: 'Star 8 or water sector. The flow must point INTO the house, never toward the door.',
      esN: 'Jamás en el dormitorio (roba el sueño y el matrimonio) ni bajo una escalera. Y si el agua se ensucia o se detiene, hace daño en vez de bien.',
      enN: 'Never in a bedroom (it steals sleep and marriage) or under a staircase. And if the water goes dirty or still, it harms instead of helps.' },

    { id: 'pecera', cn: '鱼缸', es: 'Pecera', en: 'Fish tank', el: 'Agua', pow: 3, fam: 'riqueza',
      dirs: ['N', 'E', 'SE'],
      esQ: 'Agua más vida en movimiento. Tradicionalmente ocho peces dorados y uno negro, que carga la mala suerte.',
      enQ: 'Water plus moving life. Traditionally eight golden fish and one black, which carries the bad luck.',
      esD: 'Norte, Este o Sureste, en la sala. Limpia y con la bomba encendida.',
      enD: 'North, East or Southeast, in the living room. Clean and with the pump running.',
      esN: 'Nunca en el dormitorio ni en la cocina, y nunca bajo una viga. Si un pez muere, cámbialo el mismo día: hizo su trabajo.',
      enN: 'Never in a bedroom or kitchen, and never under a beam. If a fish dies, replace it the same day: it did its job.' },

    { id: 'espejo', cn: '镜子', es: 'Espejo', en: 'Mirror', el: 'Agua', pow: 2, fam: 'armonia',
      dirs: ['N'],
      esQ: 'Duplica lo que refleja. Por eso es medicina y veneno según a dónde mire.',
      enQ: 'It doubles whatever it reflects. Which makes it medicine or poison depending on where it faces.',
      esD: 'Reflejando el comedor lleno (duplica la abundancia) o abriendo un pasillo estrecho.',
      enD: 'Reflecting a full dining table (it doubles abundance) or opening a narrow hallway.',
      esN: 'Nunca frente a la cama, nunca frente a la puerta de entrada (rebota lo bueno hacia afuera) y nunca reflejando el baño o la basura.',
      enN: 'Never facing the bed, never facing the front door (it bounces the good back out) and never reflecting a toilet or the trash.' },

    { id: 'bagua-espejo', cn: '八卦镜', es: 'Espejo Bagua', en: 'Bagua mirror', el: 'Agua', pow: 3, fam: 'proteccion',
      dirs: [],
      esQ: 'Espejo octagonal con los ocho trigramas. Rebota el ataque de una forma agresiva de afuera: una esquina, un poste, una flecha.',
      enQ: 'Octagonal mirror with the eight trigrams. It bounces back an aggressive form from outside: a corner, a pole, an arrow.',
      esD: 'SIEMPRE por fuera de la casa, sobre la puerta o la ventana, mirando a lo que ataca.',
      enD: 'ALWAYS outside the house, above the door or window, facing whatever attacks.',
      esN: 'Nunca dentro de casa — ahí ataca a tu propia familia. Y nunca apuntando a la puerta del vecino: le mandas el problema a él y eso se devuelve.',
      enN: 'Never inside the house — there it attacks your own family. And never aimed at a neighbour\'s door: you send them the problem and that comes back.' },

    { id: 'tortuga', cn: '龟', es: 'Tortuga', en: 'Tortoise', el: 'Agua', pow: 1, fam: 'salud',
      dirs: ['N', 'NO'],
      esQ: 'El Guerrero Negro del Norte. Respaldo, longevidad y estabilidad — la montaña detrás de tu espalda.',
      enQ: 'The Black Warrior of the North. Support, longevity and stability — the mountain at your back.',
      esD: 'Detrás de tu silla de trabajo o en el Norte. De metal o cerámica; si es de agua, viva y limpia.',
      enD: 'Behind your work chair or in the North. Metal or ceramic; if a live one, keep it clean.',
      esN: null, enN: null },

    // ── Madera ───────────────────────────────────────────────────────
    { id: 'planta', cn: '绿植', es: 'Planta viva de hoja redonda', en: 'Live round-leaf plant', el: 'Madera', pow: 2, fam: 'salud',
      dirs: ['E', 'SE', 'S'],
      esQ: 'Madera viva. Sube el ánimo, limpia el aire y activa crecimiento donde la tienes.',
      enQ: 'Living wood. It lifts mood, cleans the air and activates growth where you keep it.',
      esD: 'Este, Sureste o Sur. Hoja redonda o carnosa, nunca puntiaguda.',
      enD: 'East, Southeast or South. Round or fleshy leaves, never spiky.',
      esN: 'Una planta seca o enferma es peor que ninguna: es madera muerta en tu casa. Tíralas. Y fuera del dormitorio si duermes mal.',
      enN: 'A dry or sick plant is worse than none: it is dead wood in your home. Throw them out. And keep them out of the bedroom if you sleep badly.' },

    { id: 'bambu', cn: '富贵竹', es: 'Bambú de la suerte', en: 'Lucky bamboo', el: 'Madera', pow: 2, fam: 'riqueza',
      dirs: ['E', 'SE'],
      esQ: 'Madera y agua juntas. El número de tallos cambia el encargo: 3 felicidad, 5 salud, 8 riqueza, 9 buena fortuna.',
      enQ: 'Wood and water together. The number of stalks changes the request: 3 happiness, 5 health, 8 wealth, 9 good fortune.',
      esD: 'Este o Sureste, en agua limpia que se cambia cada semana.',
      enD: 'East or Southeast, in clean water changed weekly.',
      esN: 'Cuatro tallos nunca: 四 suena como 死, muerte.',
      enN: 'Never four stalks: 四 sounds like 死, death.' },

    { id: 'jade-planta', cn: '玉树', es: 'Árbol de jade (planta)', en: 'Jade plant', el: 'Madera', pow: 2, fam: 'riqueza',
      dirs: ['SE', 'E'],
      esQ: 'Hojas gordas y redondas como monedas. La planta del dinero por excelencia.',
      enQ: 'Fat round leaves like coins. The money plant par excellence.',
      esD: 'Sureste (riqueza) o junto a la entrada del negocio.',
      enD: 'Southeast (wealth) or by the business entrance.',
      esN: null, enN: null },

    { id: 'arbol-joyas', cn: '发财树', es: 'Árbol de las joyas', en: 'Gem tree', el: 'Madera', pow: 2, fam: 'riqueza',
      dirs: ['SE', 'E'],
      esQ: 'Arbolito con piedras de colores. Combina madera (crecimiento) y tierra (piedra) sobre el dinero.',
      enQ: 'Small tree with coloured stones. It combines wood (growth) and earth (stone) over money.',
      esD: 'Sureste de la sala o del escritorio.',
      enD: 'Southeast of the living room or of your desk.',
      esN: null, enN: null },

    { id: 'flauta', cn: '竹箫', es: 'Flautas de bambú', en: 'Bamboo flutes', el: 'Madera', pow: 1, fam: 'proteccion',
      dirs: ['E', 'SE'],
      esQ: 'El remedio clásico de la viga que te pasa por encima. La flauta "levanta" el peso.',
      enQ: 'The classic remedy for a beam running over you. The flute "lifts" the weight.',
      esD: 'Dos flautas colgadas en ángulo sobre la viga, con las boquillas hacia abajo, formando una A.',
      enD: 'Two flutes hung at an angle over the beam, mouthpieces down, forming an A.',
      esN: null, enN: null },

    // ── Fuego ────────────────────────────────────────────────────────
    { id: 'luz-roja', cn: '红灯', es: 'Luz roja permanente', en: 'Permanent red light', el: 'Fuego', pow: 2, fam: 'proteccion',
      dirs: ['S', 'E', 'SE'],
      esQ: 'El fuego agota la madera del conflicto. Es el remedio de la estrella 3 (pleitos, demandas, chismes).',
      enQ: 'Fire drains the wood of conflict. It is the remedy for star 3 (arguments, lawsuits, gossip).',
      esD: 'Una lamparita roja encendida en el sector del conflicto, día y noche.',
      enD: 'A small red lamp lit in the conflict sector, day and night.',
      esN: 'Nunca en el sector de la estrella 2 ni de la 5: el fuego alimenta la tierra y las hace crecer.',
      enN: 'Never in the star 2 or star 5 sector: fire feeds earth and makes them grow.' },

    { id: 'fenix', cn: '凤凰', es: 'Fénix', en: 'Phoenix', el: 'Fuego', pow: 2, fam: 'carrera',
      dirs: ['S'],
      esQ: 'El Pájaro Bermejo del Sur. Renacimiento, fama y oportunidad después de una caída.',
      enQ: 'The Vermilion Bird of the South. Rebirth, fame and opportunity after a fall.',
      esD: 'Sur de la casa o de la oficina, a la vista y en alto.',
      enD: 'South of the home or office, visible and high up.',
      esN: null, enN: null },

    { id: 'velas', cn: '蜡烛', es: 'Velas', en: 'Candles', el: 'Fuego', pow: 1, fam: 'amor',
      dirs: ['S', 'SO'],
      esQ: 'Fuego suave y controlable. Calienta el Suroeste del amor sin encender un incendio.',
      enQ: 'Soft, controllable fire. It warms the Southwest of love without starting a blaze.',
      esD: 'En pares, en el Suroeste del dormitorio o de la casa.',
      enD: 'In pairs, in the Southwest of the bedroom or home.',
      esN: null, enN: null },

    { id: 'caballo', cn: '马', es: 'Caballo al galope', en: 'Galloping horse', el: 'Fuego', pow: 2, fam: 'carrera',
      dirs: ['S'],
      esQ: 'Velocidad, ascenso y reconocimiento. El caballo del éxito 马到成功.',
      enQ: 'Speed, promotion and recognition. The horse of success 马到成功.',
      esD: 'En la oficina, galopando hacia dentro de la casa, nunca hacia la puerta.',
      enD: 'In the office, galloping into the house, never toward the door.',
      esN: 'Si tu animal del año es la Rata, el caballo choca contigo. Cámbialo por otra cosa.',
      enN: 'If your year animal is the Rat, the horse clashes with you. Swap it for something else.' },

    // ── Tierra ───────────────────────────────────────────────────────
    { id: 'cristal', cn: '水晶', es: 'Cuarzo o drusa de cristal', en: 'Quartz or crystal geode', el: 'Tierra', pow: 2, fam: 'salud',
      dirs: ['SO', 'NE', 'O'],
      esQ: 'Tierra concentrada. Estabiliza, aterriza y sostiene relaciones y estudio.',
      enQ: 'Concentrated earth. It stabilises, grounds and supports relationships and study.',
      esD: 'Suroeste para el amor, Noreste para el estudio. En pares para la pareja.',
      enD: 'Southwest for love, Northeast for study. In pairs for a couple.',
      esN: 'Nunca en el sector de la estrella 2 o la 5: es tierra sobre tierra enferma.',
      enN: 'Never in the star 2 or star 5 sector: it is earth on top of sick earth.' },

    { id: 'sal', cn: '盐水', es: 'Cura de sal y monedas', en: 'Salt water cure', el: 'Tierra', pow: 3, fam: 'proteccion',
      dirs: ['NE', 'SO', 'centro'],
      esQ: 'Un frasco con sal gruesa, seis monedas y agua. El remedio pesado de la estrella 5 amarilla.',
      enQ: 'A jar with coarse salt, six coins and water. The heavy remedy for the yellow star 5.',
      esD: 'Destapado, en el suelo del sector afectado, quieto todo el año.',
      enD: 'Uncovered, on the floor of the affected sector, undisturbed all year.',
      esN: 'Se cambia una vez al año. Cuando la sal desborda o el frasco se mancha, está trabajando: no lo limpies, reemplázalo.',
      enN: 'Replace once a year. When the salt overflows or the jar stains, it is working: do not clean it, replace it.' },

    { id: 'buda', cn: '弥勒佛', es: 'Buda Sonriente', en: 'Laughing Buddha', el: 'Tierra', pow: 1, fam: 'armonia',
      dirs: ['SE', 'NE'],
      esQ: 'Alegría, buen humor y abundancia sin esfuerzo. Es el objeto más amable de la lista.',
      enQ: 'Joy, good humour and effortless abundance. The kindest object on this list.',
      esD: 'Mirando hacia dentro de la casa, en alto, frente a la puerta de entrada.',
      enD: 'Facing into the house, up high, opposite the front door.',
      esN: 'Nunca en el suelo, nunca en el baño ni en el dormitorio.',
      enN: 'Never on the floor, never in a bathroom or bedroom.' },

    { id: 'montana', cn: '山', es: 'Cuadro de montaña', en: 'Mountain painting', el: 'Tierra', pow: 1, fam: 'carrera',
      dirs: ['NE', 'SO', 'NO'],
      esQ: 'Respaldo. Una montaña sólida a tu espalda es apoyo de jefes, mentores y familia.',
      enQ: 'Backing. A solid mountain behind you is support from bosses, mentors and family.',
      esD: 'En la pared DETRÁS de tu escritorio o de la cabecera.',
      enD: 'On the wall BEHIND your desk or headboard.',
      esN: 'Cuadros de agua detrás de ti, nunca: el agua a la espalda es respaldo que se escurre.',
      enN: 'Never water paintings behind you: water at your back is support that drains away.' },

    { id: 'elefante', cn: '象', es: 'Elefante', en: 'Elephant', el: 'Tierra', pow: 1, fam: 'proteccion',
      dirs: ['SO', 'NE', 'NO'],
      esQ: 'Fuerza tranquila, fertilidad y protección de la casa. Con la trompa arriba, buena suerte.',
      enQ: 'Quiet strength, fertility and protection of the home. Trunk up, good luck.',
      esD: 'En pares flanqueando la puerta, mirando hacia dentro.',
      enD: 'In pairs flanking the door, facing inward.',
      esN: null, enN: null },

    { id: 'jarron', cn: '花瓶', es: 'Jarrón de la riqueza', en: 'Wealth vase', el: 'Tierra', pow: 3, fam: 'riqueza',
      dirs: ['SE', 'NE', 'SO'],
      esQ: 'Un jarrón de cerámica lleno de monedas, piedras, semillas y algo tuyo. Se sella y se esconde.',
      enQ: 'A ceramic vase filled with coins, stones, seeds and something of yours. Sealed and hidden.',
      esD: 'Escondido en el fondo de un clóset del sector de riqueza. Nadie debe verlo.',
      enD: 'Hidden at the back of a closet in the wealth sector. No one should see it.',
      esN: 'No lo abras ni lo enseñes ni lo muevas. Un jarrón que se enseña deja de guardar.',
      enN: 'Do not open it, show it or move it. A vase that gets shown stops keeping.' },

    { id: 'sapo', cn: '金蟾', es: 'Sapo de tres patas', en: 'Three-legged toad', el: 'Tierra', pow: 2, fam: 'riqueza',
      dirs: ['SE', 'N'],
      esQ: 'Chan Chu, con una moneda en la boca. Trae el dinero de vuelta a casa cada noche.',
      enQ: 'Chan Chu, with a coin in its mouth. It brings the money back home each night.',
      esD: 'Cerca de la entrada pero mirando HACIA DENTRO de la casa, como si acabara de entrar saltando con la moneda. Nunca de frente a la puerta.',
      enD: 'Near the entrance but facing INTO the house, as if it had just hopped in with the coin. Never facing the door.',
      esN: 'Nunca mirando hacia afuera: le regalas tu dinero a la calle. Ni en el baño ni en la cocina.',
      enN: 'Never facing outward: you gift your money to the street. Not in a bathroom or kitchen either.' },

    { id: 'mandarinas', cn: '鸳鸯', es: 'Patos mandarines', en: 'Mandarin ducks', el: 'Tierra', pow: 1, fam: 'amor',
      dirs: ['SO'],
      esQ: 'La pareja que no se separa. El objeto de amor más específico que existe.',
      enQ: 'The pair that never separates. The most specific love object there is.',
      esD: 'SIEMPRE en pareja, en el Suroeste del dormitorio.',
      enD: 'ALWAYS as a pair, in the Southwest of the bedroom.',
      esN: 'Uno solo es contraproducente: representa soledad. Y nunca tres.',
      enN: 'A single one backfires: it stands for solitude. And never three.' },

    { id: 'peonia', cn: '牡丹', es: 'Cuadro de peonías', en: 'Peony painting', el: 'Tierra', pow: 2, fam: 'amor',
      dirs: ['SO', 'S'],
      esQ: 'La flor del romance. Atrae pretendientes y enciende el matrimonio dormido.',
      enQ: 'The flower of romance. It draws suitors and reignites a sleeping marriage.',
      esD: 'Suroeste, o en la sala si buscas pareja.',
      enD: 'Southwest, or in the living room if you are looking for a partner.',
      esN: 'Si ya estás en pareja, no lo pongas en el dormitorio: la tradición dice que atrae un tercero.',
      enN: 'If you are already partnered, keep it out of the bedroom: tradition says it draws a third person.' },

    { id: 'grulla', cn: '鹤', es: 'Grullas', en: 'Cranes', el: 'Tierra', pow: 1, fam: 'salud',
      dirs: ['S', 'E'],
      esQ: 'Longevidad y vejez serena. Se regalan a los mayores de la casa.',
      enQ: 'Longevity and a serene old age. Given to the elders of the house.',
      esD: 'Sur o Este, en pareja para los abuelos.',
      enD: 'South or East, in pairs for grandparents.',
      esN: null, enN: null },

    { id: 'pagoda', cn: '文昌塔', es: 'Pagoda Wen Chang', en: 'Wen Chang pagoda', el: 'Tierra', pow: 2, fam: 'estudio',
      dirs: ['NE', 'N'],
      esQ: 'La torre del dios de los exámenes. Concentración, memoria y disciplina para estudiar.',
      enQ: 'The tower of the god of examinations. Focus, memory and study discipline.',
      esD: 'Sobre el escritorio del estudiante, en el Noreste del cuarto. De 7 o 9 pisos.',
      enD: 'On the student\'s desk, in the Northeast of the room. Seven or nine tiers.',
      esN: null, enN: null },

    { id: 'ruyi', cn: '如意', es: 'Ru Yi', en: 'Ru Yi sceptre', el: 'Tierra', pow: 2, fam: 'carrera',
      dirs: ['NO', 'O'],
      esQ: 'El cetro del mando: "que todo salga como deseas". Autoridad y respaldo de los de arriba.',
      enQ: 'The sceptre of command: "may all go as you wish". Authority and backing from above.',
      esD: 'En el escritorio del que dirige, o en el Noroeste (el sector del patriarca).',
      enD: 'On the desk of whoever leads, or in the Northwest (the patriarch sector).',
      esN: null, enN: null },

    { id: 'qilin', cn: '麒麟', es: 'Qi Lin', en: 'Qi Lin', el: 'Tierra', pow: 2, fam: 'proteccion',
      dirs: ['NE', 'SO', 'NO'],
      esQ: 'La bestia benévola. Protege sin agresión — la alternativa cuando la espada o el Bagua serían demasiado.',
      enQ: 'The benevolent beast. It protects without aggression — the alternative when the sword or Bagua would be too much.',
      esD: 'En pares, mirando hacia la puerta o la ventana de donde viene el problema.',
      enD: 'In pairs, facing the door or window the problem comes from.',
      esN: null, enN: null },

    { id: 'leones', cn: '石狮', es: 'Leones de piedra', en: 'Stone lions', el: 'Tierra', pow: 3, fam: 'proteccion',
      dirs: ['NO', 'O'],
      esQ: 'Los guardianes de la entrada. Fu Dogs: el macho con la esfera, la hembra con la cría.',
      enQ: 'The entrance guardians. Fu Dogs: the male with the sphere, the female with the cub.',
      esD: 'Por FUERA, flanqueando la puerta principal, mirando a la calle.',
      enD: 'OUTSIDE, flanking the main door, facing the street.',
      esN: 'Solo para casas con entrada propia y solo si hay algo real de qué defenderse. En un departamento pequeño sobran.',
      enN: 'Only for homes with their own entrance, and only if there is something real to defend against. In a small flat they are overkill.' },

    { id: 'jade', cn: '玉', es: 'Jade sobre el cuerpo', en: 'Jade worn on the body', el: 'Tierra', pow: 1, fam: 'salud',
      dirs: [],
      esQ: 'La piedra que "recibe el golpe por ti". Se lleva puesta, no se decora con ella.',
      enQ: 'The stone that "takes the hit for you". It is worn, not used as decoration.',
      esD: 'Colgante o pulsera, en contacto con la piel.',
      enD: 'Pendant or bracelet, in contact with the skin.',
      esN: 'Si el jade se parte, no lo pegues: cumplió. Se agradece y se reemplaza.',
      enN: 'If the jade breaks, do not glue it: it did its job. Thank it and replace it.' }
  ];

  var FAM = {
    riqueza:    { icon: '💰', es: 'Riqueza',    en: 'Wealth' },
    proteccion: { icon: '🛡️', es: 'Protección', en: 'Protection' },
    salud:      { icon: '🌿', es: 'Salud',      en: 'Health' },
    amor:       { icon: '💗', es: 'Amor',       en: 'Love' },
    estudio:    { icon: '📚', es: 'Estudio',    en: 'Study' },
    carrera:    { icon: '⛰️', es: 'Carrera',    en: 'Career' },
    armonia:    { icon: '☯', es: 'Armonía',    en: 'Harmony' }
  };

  // Lo que hay que QUITAR. Tan importante como lo que se pone, y nadie lo dice.
  var REMOVE = [
    { es: 'Plantas secas, flores marchitas y flores secas de adorno', en: 'Dry plants, wilted flowers and dried flowers as decor',
      esD: 'Es madera muerta dentro de la casa. Se cambian por plantas vivas o por nada.', enD: 'It is dead wood inside the home. Replace with live plants or with nothing.' },
    { es: 'Espejos frente a la cama', en: 'Mirrors facing the bed',
      esD: 'Roban el descanso y, según la tradición, invitan a un tercero al matrimonio. Tápalos de noche si no puedes moverlos.', enD: 'They steal rest and, by tradition, invite a third person into the marriage. Cover them at night if you cannot move them.' },
    { es: 'Relojes parados y aparatos descompuestos', en: 'Stopped clocks and broken appliances',
      esD: 'Cada objeto roto es un asunto tuyo detenido. Se arregla o se tira; guardarlo "por si acaso" es lo peor.', enD: 'Every broken object is a stalled matter of yours. Fix it or throw it out; keeping it "just in case" is the worst option.' },
    { es: 'Armas, animales disecados y arte violento o triste', en: 'Weapons, taxidermy and violent or sad art',
      esD: 'Sobre todo en el dormitorio y el comedor. Lo que ves todos los días te forma.', enD: 'Especially in the bedroom and dining room. What you see every day shapes you.' },
    { es: 'Cactus y plantas de hoja puntiaguda adentro', en: 'Cacti and spiky-leaved plants indoors',
      esD: 'Cada punta es una flechita de aire. Afuera protegen; adentro pinchan.', enD: 'Each spike is a small arrow of qi. Outside they protect; inside they prick.' },
    { es: 'Vigas expuestas sobre la cama, el escritorio o la estufa', en: 'Exposed beams over the bed, desk or stove',
      esD: 'Es la forma más citada de presión. Mueve el mueble; si no puedes, cuelga dos flautas de bambú.', enD: 'The most cited form of pressure. Move the furniture; if you cannot, hang two bamboo flutes.' },
    { es: 'Basura, cajas y trastes acumulados en la entrada', en: 'Rubbish, boxes and clutter at the entrance',
      esD: 'La puerta es la boca de la casa. Si está tapada, no entra nada — ni oportunidades ni dinero.', enD: 'The door is the mouth of the home. If it is blocked, nothing comes in — not opportunities, not money.' },
    { es: 'El baño con la puerta abierta y la tapa levantada', en: 'The bathroom with the door open and the lid up',
      esD: 'El remedio más barato del feng shui: tapa abajo, puerta cerrada. Sobre todo si el baño cae en tu sector de riqueza.', enD: 'The cheapest remedy in feng shui: lid down, door shut. Especially if the bathroom falls in your wealth sector.' }
  ];

  // ═══════════════════════════════════════════════════════════════════
  //  MOTOR DE RECOMENDACIÓN
  // ═══════════════════════════════════════════════════════════════════

  // Estrellas anuales por sector. Reusa el vuelo de modulos2.js si está,
  // y si no, lo calcula igual (Luo Shu, orden de vuelo estándar).
  var FLY_ORDER = ['centro', 'NO', 'O', 'NE', 'S', 'N', 'SO', 'E', 'SE'];
  function norm9(n) { n = n % 9; return n <= 0 ? n + 9 : n; }
  function annualGrid(year) {
    if (typeof window.baziFlyGrid === 'function' && typeof window.baziAnnualStar === 'function') {
      return window.baziFlyGrid(window.baziAnnualStar(year), true);
    }
    var center = (11 - (year % 9)) % 9; if (center === 0) center = 9;
    var g = {};
    FLY_ORDER.forEach(function (d, i) { g[d] = norm9(center + i); });
    return g;
  }
  var STAR_EL = { 1: 'Agua', 2: 'Tierra', 3: 'Madera', 4: 'Madera', 5: 'Tierra', 6: 'Metal', 7: 'Metal', 8: 'Tierra', 9: 'Fuego' };
  // Elemento que CURA cada estrella mala y elemento que la EMPEORA.
  var STAR_FIX = {
    2: { cure: 'Metal', feed: ['Fuego', 'Tierra'], esT: 'Enfermedad', enT: 'Illness' },
    3: { cure: 'Fuego', feed: ['Agua', 'Madera'], esT: 'Conflicto', enT: 'Conflict' },
    5: { cure: 'Metal', feed: ['Fuego', 'Tierra'], esT: 'Desastre', enT: 'Disaster' },
    7: { cure: 'Agua', feed: ['Tierra', 'Metal'], esT: 'Robo', enT: 'Robbery' }
  };
  var STAR_GOOD = {
    1: { esT: 'Carrera', enT: 'Career', boost: 'Agua' },
    4: { esT: 'Romance y estudio', enT: 'Romance and study', boost: 'Agua' },
    6: { esT: 'Autoridad', enT: 'Authority', boost: 'Tierra' },
    8: { esT: 'Riqueza', enT: 'Wealth', boost: 'Fuego' },
    9: { esT: 'Prosperidad', enT: 'Prosperity', boost: 'Madera' }
  };

  function byId(id) { for (var i = 0; i < CAT.length; i++) if (CAT[i].id === id) return CAT[i]; return null; }

  // Objetos que aportan un elemento dado, ordenados por potencia y filtrados
  // por si el sector los admite.
  function objectsFor(el, dir) {
    return CAT.filter(function (o) {
      if (o.el !== el) return false;
      if (dir && o.dirs.length && o.dirs.indexOf(dir) < 0) return false;
      return true;
    }).sort(function (a, b) { return b.pow - a.pow; });
  }

  function ys() { var c = chart(); return (c && typeof window.baziYongShen === 'function') ? window.baziYongShen(c) : null; }

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  var _filter = 'todos';
  window.baziObjFilter = function (f) { _filter = f; render(); };

  function chip(el) {
    return '<span class="ob-el" style="color:' + EL_HEX[el] + ';border-color:' + EL_HEX[el] + '55;">' +
      (EN() ? EL_EN[el] : el) + '</span>';
  }

  function cardHTML(o) {
    var en = EN();
    var h = '<div class="ob-card">';
    h += '<div class="ob-head"><div class="ob-name">' + esc(en ? o.en : o.es) +
      ' <span class="ob-cn">' + o.cn + '</span></div>' + chip(o.el) + '</div>';
    h += '<div class="ob-q">' + esc(en ? o.enQ : o.esQ) + '</div>';
    h += '<div class="ob-line"><b>' + (en ? 'Where' : 'Dónde') + '</b> ' + esc(en ? o.enD : o.esD) + '</div>';
    if (o.dirs.length) {
      h += '<div class="ob-dirs">' + o.dirs.map(function (d) {
        return '<span class="ob-dir">' + (d === 'centro' ? (en ? 'Centre' : 'Centro') : (en ? DIR_EN[d] : DIR_ES[d])) + '</span>';
      }).join('') + '</div>';
    }
    if (o.esN) h += '<div class="ob-warn">⚠ ' + esc(en ? o.enN : o.esN) + '</div>';
    h += '</div>';
    return h;
  }

  function render() {
    var box = $('objetosContent'); if (!box) return;
    var en = EN(); var c = chart();
    var html = '';

    // ── 1 · Tu elemento y sus objetos ──────────────────────────────
    var y = ys();
    if (y) {
      var pri = y.primary, worst = y.worst;
      html += '<div class="card">' +
        '<div class="ys-kicker">' + (en ? 'Your material' : 'Tu material') + ' · 用神 ' + IB('objetos-mio') + '</div>' +
        '<div class="ob-hero">' +
        '<div class="ob-hero-el" style="color:' + EL_HEX[pri] + ';">' + (en ? EL_EN[pri] : pri) + '</div>' +
        '<div class="ob-hero-sub">' + (en
          ? 'Objects that carry ' + EL_EN[pri] + ' work for you anywhere in the house. Everything below is filtered with this in mind.'
          : 'Los objetos que cargan ' + pri + ' te sirven en cualquier parte de la casa. Todo lo de abajo está filtrado con eso en mente.') + '</div>' +
        '</div>';
      var mine = objectsFor(pri).slice(0, 4);
      if (mine.length) {
        html += '<div class="ob-mini">' + mine.map(function (o) {
          return '<span class="ob-pill" onclick="baziObjJump(\'' + o.id + '\')">' + esc(en ? o.en : o.es) + '</span>';
        }).join('') + '</div>';
      }
      html += '<div class="ob-avoid">' + (en
        ? 'Go easy on <b>' + EL_EN[worst] + '</b> objects: that is the element that unbalances your chart.'
        : 'Con calma con los objetos de <b>' + worst + '</b>: es el elemento que te desequilibra la carta.') + '</div>';
      html += '</div>';
    } else {
      html += '<div class="card"><div class="ys-sub">' + (en
        ? 'Calculate a chart to get the personalised part. The catalogue below works without it.'
        : 'Calcula una carta para tener la parte personalizada. El catálogo de abajo funciona sin ella.') + '</div></div>';
    }

    // ── 2 · Tu casa este año ───────────────────────────────────────
    var year = new Date().getFullYear();
    var grid = annualGrid(year);
    html += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'Your home in ' : 'Tu casa en ') + year + ' · 流年 ' + IB('objetos-anual') + '</div>' +
      '<div class="ys-sub" style="margin-bottom:10px;">' + (en
        ? 'The flying stars move every year. These are the sectors that need something this year — and the object that actually fits, given the sector\'s own element.'
        : 'Las estrellas voladoras se mueven cada año. Estos son los sectores que piden algo este año — y el objeto que de verdad cabe, contando el elemento propio del sector.') + '</div>';

    var urgent = [];
    DIR_ORDER.forEach(function (d) {
      var st = grid[d]; if (!STAR_FIX[st]) return;
      urgent.push({ dir: d, star: st });
    });
    urgent.sort(function (a, b) { return (b.star === 5 ? 10 : b.star === 2 ? 8 : 5) - (a.star === 5 ? 10 : a.star === 2 ? 8 : 5); });

    urgent.forEach(function (u) {
      var fix = STAR_FIX[u.star];
      var picks = objectsFor(fix.cure, u.dir);
      if (!picks.length) picks = objectsFor(fix.cure);          // el sector no admite ninguno: se ofrece genérico
      var clash = DIR_EL[u.dir] && CTRL[fix.cure] === DIR_EL[u.dir];
      html += '<div class="ob-sector bad">' +
        '<div class="ob-sec-head"><b>' + (en ? DIR_EN[u.dir] : DIR_ES[u.dir]) + '</b>' +
        '<span class="ob-star">' + u.star + ' · ' + (en ? fix.enT : fix.esT) + '</span></div>' +
        '<div class="ob-sec-fix">' + (en ? 'Needs ' : 'Necesita ') + '<b style="color:' + EL_HEX[fix.cure] + ';">' +
        (en ? EL_EN[fix.cure] : fix.cure) + '</b> — ' +
        (picks.length ? picks.slice(0, 2).map(function (o) { return esc(en ? o.en : o.es); }).join(' · ') : '—') + '</div>' +
        '<div class="ob-sec-no">' + (en ? 'Do NOT add here: ' : 'NO pongas aquí: ') +
        fix.feed.map(function (e) { return en ? EL_EN[e] : e; }).join(', ') +
        (u.star === 5 ? (en ? '. And do not renovate or drill this sector this year.' : '. Y no remodeles ni taladres este sector este año.') : '') +
        '</div>' +
        (clash ? '<div class="ob-sec-note">' + (en
          ? 'Note: this sector is natively ' + EL_EN[DIR_EL[u.dir]] + ', so keep the cure small and quiet.'
          : 'Ojo: este sector es de ' + DIR_EL[u.dir] + ' por naturaleza, así que el remedio va pequeño y discreto.') + '</div>' : '') +
        '</div>';
    });

    DIR_ORDER.forEach(function (d) {
      var st = grid[d]; var g = STAR_GOOD[st]; if (!g) return;
      if (st !== 8 && st !== 9 && st !== 4) return;              // solo las que vale la pena activar
      var picks = objectsFor(STAR_EL[st], d);
      if (!picks.length) picks = objectsFor(g.boost, d);
      if (!picks.length) return;
      html += '<div class="ob-sector good">' +
        '<div class="ob-sec-head"><b>' + (en ? DIR_EN[d] : DIR_ES[d]) + '</b>' +
        '<span class="ob-star good">' + st + ' · ' + (en ? g.enT : g.esT) + '</span></div>' +
        '<div class="ob-sec-fix">' + (en ? 'Activate with ' : 'Actívalo con ') +
        picks.slice(0, 2).map(function (o) { return esc(en ? o.en : o.es); }).join(' · ') + '</div>' +
        '</div>';
    });
    html += '</div>';

    // ── 3 · Tus direcciones Ba Zhai ────────────────────────────────
    var kua = (typeof window.baziKua === 'function') ? window.baziKua() : null;
    if (kua && kua.data) {
      var b = kua.data;
      html += '<div class="card">' +
        '<div class="ys-kicker">' + (en ? 'Your Kua ' : 'Tu Kua ') + kua.k + ' · 八宅 ' + IB('objetos-kua') + '</div>' +
        '<div class="ob-kua">' +
        '<div class="ob-kua-row good"><span>' + (en ? DIR_EN[b.sq] : DIR_ES[b.sq]) + '</span>' +
        '<i>' + (en ? 'Your wealth direction — put the money objects here, not in a generic Southeast.' : 'Tu dirección de prosperidad — los objetos de dinero van aquí, no en un Sureste genérico.') + '</i></div>' +
        '<div class="ob-kua-row good"><span>' + (en ? DIR_EN[b.ty] : DIR_ES[b.ty]) + '</span>' +
        '<i>' + (en ? 'Your health direction — Wu Lou, jade, plants.' : 'Tu dirección de salud — Wu Lou, jade, plantas.') + '</i></div>' +
        '<div class="ob-kua-row good"><span>' + (en ? DIR_EN[b.yn] : DIR_ES[b.yn]) + '</span>' +
        '<i>' + (en ? 'Your relationship direction — mandarin ducks, paired crystals.' : 'Tu dirección de relaciones — patos mandarines, cristales en par.') + '</i></div>' +
        '<div class="ob-kua-row bad"><span>' + (en ? DIR_EN[b.jm] : DIR_ES[b.jm]) + '</span>' +
        '<i>' + (en ? 'Your worst direction — this is where the bathroom, the storage and the junk should live. Never an activator.' : 'Tu peor dirección — aquí es donde deben caer el baño, la bodega y los trebejos. Nunca un activador.') + '</i></div>' +
        '</div></div>';
    }

    // ── 4 · Catálogo ───────────────────────────────────────────────
    html += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'Catalogue' : 'Catálogo') + ' · 法器 ' + IB('objetos-cat') + '</div>' +
      '<div class="ob-filters">';
    html += '<span class="ob-f' + (_filter === 'todos' ? ' on' : '') + '" onclick="baziObjFilter(\'todos\')">' + (en ? 'All' : 'Todos') + '</span>';
    Object.keys(FAM).forEach(function (k) {
      html += '<span class="ob-f' + (_filter === k ? ' on' : '') + '" onclick="baziObjFilter(\'' + k + '\')">' +
        FAM[k].icon + ' ' + (en ? FAM[k].en : FAM[k].es) + '</span>';
    });
    html += '</div></div>';

    var list = CAT.filter(function (o) { return _filter === 'todos' || o.fam === _filter; });
    var yEl = y ? y.primary : null;
    if (yEl) {
      // Los que te sirven, primero. No se ocultan los demás: se ordenan.
      list = list.slice().sort(function (a, b2) {
        var sa = (a.el === yEl ? 2 : a.el === GEN[yEl] ? 1 : 0);
        var sb = (b2.el === yEl ? 2 : b2.el === GEN[yEl] ? 1 : 0);
        return sb - sa;
      });
    }
    html += '<div id="obList">' + list.map(cardHTML).join('') + '</div>';

    // ── 5 · Lo que hay que quitar ──────────────────────────────────
    html += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'What to remove' : 'Lo que hay que quitar') + ' · 化煞 ' + IB('objetos-quitar') + '</div>' +
      '<div class="ys-sub" style="margin-bottom:8px;">' + (en
        ? 'Quitting these costs nothing and moves more than any object you could buy.'
        : 'Quitar esto no cuesta nada y mueve más que cualquier objeto que puedas comprar.') + '</div>';
    REMOVE.forEach(function (r) {
      html += '<div class="ob-rm"><b>' + esc(en ? r.en : r.es) + '</b><i>' + esc(en ? r.enD : r.esD) + '</i></div>';
    });
    html += '</div>';

    html += '<div class="ob-foot">' + (en
      ? 'An object does not replace the practical thing. It tilts the room in your favour; you still have to do the work.'
      : 'Un objeto no reemplaza lo práctico. Inclina el cuarto a tu favor; el trabajo lo sigues haciendo tú.') + '</div>';

    box.innerHTML = html;
  }

  window.baziObjJump = function (id) {
    _filter = 'todos'; render();
    setTimeout(function () {
      var el = $('obList'); if (!el) return;
      var o = byId(id); if (!o) return;
      var idx = CAT.indexOf(o);
      var cards = el.querySelectorAll('.ob-card');
      var target = null;
      // Se busca por nombre porque el orden cambia con el Dios Útil.
      var name = EN() ? o.en : o.es;
      for (var i = 0; i < cards.length; i++) {
        var n = cards[i].querySelector('.ob-name');
        if (n && n.textContent.indexOf(name) === 0) { target = cards[i]; break; }
      }
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.add('flash');
        setTimeout(function () { target.classList.remove('flash'); }, 1400);
      }
    }, 40);
  };

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenObjetos = function () { render(); navPush('scr-objetos', EN() ? 'Objects & Remedies' : 'Objetos y Remedios'); };

  var CELL = { fn: 'baziOpenObjetos', icon: '🏮', bg: 'rgba(212,178,74,.14)', info: 'objetos',
    es: 'Objetos y Remedios', en: 'Objects & Remedies',
    sEs: 'Qué poner, dónde y qué quitar', sEn: 'What to place, where, and what to remove' };

  var CSS = [
    // La regla base .screen solo da 20px abajo y NO suma safe-area-inset-bottom,
    // así que el último elemento quedaba debajo de la barra de gestos. Es el
    // mismo remedio que ya aplican modulos.js y cartashoy.js a sus pantallas.
    '#scr-objetos{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '#scr-objetos>div>*:last-child{margin-bottom:14px;}',
    '.ob-hero{text-align:center;padding:6px 0 2px;}',
    '.ob-hero-el{font-size:30px;font-weight:700;line-height:1.15;}',
    '.ob-hero-sub{font-size:14.5px;line-height:1.55;color:var(--dim);margin-top:6px;}',
    '.ob-mini{display:flex;flex-wrap:wrap;gap:6px;margin-top:11px;}',
    '.ob-pill{font-size:13.5px;border:1px solid var(--border);border-radius:20px;padding:4px 11px;color:var(--gold);cursor:pointer;}',
    '.ob-pill:active{opacity:.6;}',
    '.ob-avoid{font-size:14px;line-height:1.55;color:var(--dim);margin-top:11px;padding-top:10px;border-top:1px solid var(--border);}',
    '.ob-sector{border-left:3px solid var(--border);padding:9px 0 9px 10px;margin-bottom:9px;background:var(--soft-bg);border-radius:0 10px 10px 0;}',
    '.ob-sector.bad{border-left-color:#f05f6d;}.ob-sector.good{border-left-color:#5bcc8a;}',
    '.ob-sec-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
    '.ob-sec-head b{font-size:15.5px;color:var(--cream);}',
    '.ob-star{font-size:13px;color:var(--dim);border:1px solid var(--border);border-radius:20px;padding:1px 9px;}',
    '.ob-star.good{color:#5bcc8a;border-color:#5bcc8a55;}',
    '.ob-sec-fix{font-size:14.5px;line-height:1.55;color:var(--cream);opacity:.92;margin-top:5px;padding-right:6px;}',
    '.ob-sec-no{font-size:13.5px;line-height:1.5;color:#e0857f;margin-top:4px;padding-right:6px;}',
    '.ob-sec-note{font-size:13px;line-height:1.5;color:var(--dim);margin-top:4px;padding-right:6px;}',
    '.ob-kua-row{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--border);}',
    '.ob-kua-row:last-child{border-bottom:none;}',
    '.ob-kua-row span{flex:0 0 82px;font-size:14.5px;font-weight:700;}',
    '.ob-kua-row.good span{color:#5bcc8a;}.ob-kua-row.bad span{color:#f05f6d;}',
    '.ob-kua-row i{flex:1;font-style:normal;font-size:13.8px;line-height:1.5;color:var(--dim);}',
    '.ob-filters{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;}',
    '.ob-f{font-size:13.5px;border:1px solid var(--border);border-radius:20px;padding:4px 11px;color:var(--dim);cursor:pointer;}',
    '.ob-f.on{color:var(--gold);border-color:var(--gold);background:var(--soft-bg);}',
    '.ob-card{background:var(--card);border:1.5px solid var(--border);border-radius:14px;padding:13px;margin-bottom:9px;transition:box-shadow .3s;}',
    '.ob-card.flash{box-shadow:0 0 0 2px var(--gold);}',
    '.ob-head{display:flex;align-items:flex-start;justify-content:space-between;gap:9px;}',
    '.ob-name{font-size:16px;font-weight:700;color:var(--cream);line-height:1.3;}',
    '.ob-cn{font-family:"Noto Serif SC",serif;color:var(--dim);font-weight:400;font-size:15px;}',
    '.ob-el{flex:0 0 auto;font-size:12.5px;border:1px solid;border-radius:20px;padding:2px 9px;white-space:nowrap;}',
    '.ob-q{font-size:14.5px;line-height:1.58;color:var(--cream);opacity:.9;margin-top:7px;}',
    '.ob-line{font-size:14px;line-height:1.55;color:var(--dim);margin-top:7px;}',
    '.ob-line b{color:var(--gold);font-weight:700;}',
    '.ob-dirs{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px;}',
    '.ob-dir{font-size:12.5px;color:var(--dim);border:1px solid var(--border);border-radius:6px;padding:1px 7px;}',
    '.ob-warn{font-size:13.5px;line-height:1.5;color:#e0a04a;margin-top:8px;padding-top:7px;border-top:1px solid var(--border);}',
    '.ob-rm{padding:9px 0;border-bottom:1px solid var(--border);}',
    '.ob-rm:last-child{border-bottom:none;}',
    '.ob-rm b{display:block;font-size:14.8px;color:var(--cream);line-height:1.35;}',
    '.ob-rm i{display:block;font-style:normal;font-size:13.6px;line-height:1.5;color:var(--dim);margin-top:3px;}',
    '.ob-foot{font-size:13.5px;line-height:1.55;color:var(--dim);text-align:center;padding:4px 14px 20px;}'
  ].join('');

  // ═══════════════════════════════════════════════════════════════════
  //  NAVEGACIÓN ENTRE PANTALLAS DE DETALLE
  // ═══════════════════════════════════════════════════════════════════
  //  Las .screen no llevan z-index, así que entre dos pantallas activas gana
  //  la que esté DESPUÉS en el DOM. Mientras solo se navegaba «raíz → detalle»
  //  daba igual, porque los detalles se insertan al final. Pero al saltar de
  //  un detalle a otro —de Quiromancia a Objetos y Remedios— el destino puede
  //  haberse insertado ANTES que el origen, y entonces se activa pero queda
  //  debajo: cambia el título de la barra y no cambia lo que se ve.
  //
  //  Se arregla dando al destino un z-index por encima del resto. Se queda en
  //  1..90, muy por debajo de la barra (200) y de los overlays (500+).

  function bringToFront(el) {
    var max = 0;
    document.querySelectorAll('.screen').forEach(function (s) {
      var z = parseInt(s.style.zIndex, 10);
      if (z > max) max = z;
    });
    if (max >= 90) {                       // renormalizar antes de desbordar
      document.querySelectorAll('.screen').forEach(function (s) { s.style.zIndex = ''; });
      max = 0;
    }
    el.style.zIndex = max + 1;
  }

  function installNavFix() {
    if (window._baziNavZHooked || typeof window.navPush !== 'function') return;
    window._baziNavZHooked = true;

    var _push = window.navPush;
    window.navPush = function (screenId) {
      var el = document.getElementById(screenId);
      if (el) bringToFront(el);
      return _push.apply(this, arguments);
    };

    if (typeof window.navPop === 'function') {
      var _pop = window.navPop;
      window.navPop = function () {
        // La pantalla que sale se limpia DESPUÉS de su animación (290 ms),
        // para que no salte al fondo a media transición.
        var top = document.querySelector('.screen.detail.active');
        var r = _pop.apply(this, arguments);
        if (top) setTimeout(function () {
          if (!top.classList.contains('active')) top.style.zIndex = '';
        }, 320);
        return r;
      };
    }
  }

  function boot() {
    installNavFix();
    if (!$('bazi-objetos-css')) {
      var s = document.createElement('style'); s.id = 'bazi-objetos-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-objetos')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-objetos';
      d.innerHTML = '<div id="objetosContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-obj]')) {
      var en = EN();
      var d2 = document.createElement('div');
      d2.className = 'nav-cell';
      d2.setAttribute('data-bazi-obj', '1');
      d2.setAttribute('onclick', 'baziOpenObjetos()');
      d2.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + CELL.bg + ';">' + CELL.icon + '</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info) + '</div>' +
        '<div class="nav-cell-sub">' + (en ? CELL.sEn : CELL.sEs) + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(d2);
    }
    hookLang();
    window.baziObjectCatalog = CAT;
    window.baziObjectsFor = objectsFor;
    window.baziObjetosReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  function hookLang() {
    if (window._baziObjLangHooked || typeof window.setLang !== 'function') return;
    window._baziObjLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var en = EN();
        var t = document.querySelector('[data-bazi-obj] .nav-cell-title');
        if (t) t.innerHTML = (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info);
        var s = document.querySelector('[data-bazi-obj] .nav-cell-sub');
        if (s) s.textContent = en ? CELL.sEn : CELL.sEs;
        var scr = $('scr-objetos');
        if (scr && scr.classList.contains('active')) render();
      } catch (e) { }
      return r;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
