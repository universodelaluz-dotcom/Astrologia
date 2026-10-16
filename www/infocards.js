/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Tarjetas explicativas de los módulos nuevos
   Registra las entradas en INFO_DICT / INFO_DICT_EN de index.html para que
   los botones "?" de las pantallas nuevas funcionen igual que los originales.
   (Son objetos const: no se pueden reasignar, pero sí extender.)
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // [clave, títuloES, cuerpoES, títuloEN, cuerpoEN]
  var CARDS = [

    // ── Dios Útil ────────────────────────────────────────────────────────
    ['yongshen',
      '¿Qué es el Dios Útil? 用神',
      'De los cinco elementos, uno es <strong>la medicina de tu carta</strong> y otro es lo que te desequilibra. El Dios Útil es ese elemento medicina. No es el que más tienes ni el que más te gusta: es el que tu carta necesita para funcionar bien. Todo lo demás en esta pantalla — colores, direcciones, carreras — sale de ahí. Si solo te llevas una idea del BaZi, que sea esta.',
      'What is the Useful God? 用神',
      'Of the five elements, one is <strong>the medicine of your chart</strong> and another is what throws you off. The Useful God is that medicine element. It is not the one you have most of, nor the one you like most: it is the one your chart needs to work well. Everything else on this screen — colors, directions, careers — comes from it. If you take one idea away from BaZi, let it be this one.'],

    ['dm-fuerza',
      'Maestro fuerte o débil 身旺身弱',
      'Se mide cuánto apoyo tiene tu Maestro del Día en el resto de la carta.<br><br><strong>Fuerte (身旺):</strong> te sobra fuerza. Suena bien, pero fuerza sin salida se vuelve terquedad y esfuerzo desperdiciado. Necesitas <em>dónde descargarla</em>.<br><br><strong>Débil (身弱):</strong> la carta te exige más de lo que puedes dar. Se siente como agotamiento y como que todo depende de ti. Necesitas <em>combustible y aliados</em>.<br><br>Ninguno de los dos es mejor. Son diagnósticos distintos con tratamientos opuestos.',
      'Strong or weak Day Master 身旺身弱',
      'This measures how much support your Day Master has in the rest of the chart.<br><br><strong>Strong (身旺):</strong> you have strength to spare. Sounds good, but strength with no outlet turns into stubbornness and wasted effort. You need <em>somewhere to discharge it</em>.<br><br><strong>Weak (身弱):</strong> the chart demands more than you can supply. It feels like exhaustion and like everything depends on you. You need <em>fuel and allies</em>.<br><br>Neither is better. They are different diagnoses with opposite treatments.'],

    ['yongshen-receta',
      'Cómo usar tu receta 开运法',
      'No hay que hacerlo todo. Escoge <strong>dos o tres cosas</strong> y hazlas en serio durante unos meses.<br><br>Lo que más pesa, en orden: la <em>dirección</em> hacia la que trabajas y duermes, los <em>colores</em> que traes puestos a diario, y el <em>hábito</em>. Lo de los números y el sabor es lo más suave — está ahí para completar, no para obsesionarse.<br><br>Y ojo: esto no reemplaza nada práctico. Fortalecer tu elemento útil te acomoda el viento a favor; sigues teniendo que remar.',
      'How to use your prescription 开运法',
      'You do not have to do all of it. Pick <strong>two or three things</strong> and do them seriously for a few months.<br><br>What carries the most weight, in order: the <em>direction</em> you work and sleep facing, the <em>colors</em> you wear daily, and the <em>habit</em>. Numbers and flavor are the softest — they are there to round it out, not to obsess over.<br><br>And note: this replaces nothing practical. Strengthening your useful element puts the wind at your back; you still have to row.'],

    ['yongshen-evitar',
      'Qué reducir 忌神',
      'Este es el elemento que te desequilibra — pero <strong>no hay que eliminarlo</strong>, y no se puede. Está en tu carta, es parte de ti.<br><br>La instrucción real es: deja de <em>sobrealimentarlo</em>. Si tu elemento drenante es Tierra, no significa que la cerámica te haga daño; significa que no llenes tu casa de tonos tierra ni tomes todas tus decisiones desde ahí. Es cuestión de dosis, no de prohibición.',
      'What to reduce 忌神',
      'This is the element that unbalances you — but <strong>it should not be eliminated</strong>, and it cannot be. It is in your chart, it is part of you.<br><br>The real instruction is: stop <em>over-feeding</em> it. If your draining element is Earth, that does not mean ceramics harm you; it means do not fill your home with earth tones or make every decision from there. It is a matter of dose, not prohibition.'],

    ['clima',
      'Ajuste climático 调候',
      'Aparte del balance de elementos, importa <strong>la temperatura de la estación</strong> en que naciste.<br><br>Quien nace en pleno invierno (meses 亥子丑) trae frío de fondo y agradece Fuego, aunque su carta no lo pida por otro lado. Quien nace en pleno verano (巳午未) trae calor y agradece Agua.<br><br>Es una capa secundaria: no cambia tu Dios Útil, lo acompaña.',
      'Climatic adjustment 调候',
      'Beyond the balance of elements, <strong>the temperature of the season</strong> you were born in matters.<br><br>Someone born in deep winter (months 亥子丑) carries background cold and welcomes Fire, even if their chart does not call for it otherwise. Someone born at the peak of summer (巳午未) carries heat and welcomes Water.<br><br>It is a secondary layer: it does not change your Useful God, it accompanies it.'],

    ['roles-elementos',
      'Los cinco roles',
      'Cada elemento juega <strong>un papel distinto respecto a ti</strong>, según cómo se relacione con tu Maestro del Día:<br><br><strong>Compañero 比劫</strong> — tu mismo elemento: hermanos, socios, competencia.<br><strong>Recurso 印</strong> — el que te nutre: madre, estudio, protección, respaldo.<br><strong>Expresión 食伤</strong> — el que tú generas: creatividad, hijos, talento, comunicación.<br><strong>Riqueza 财</strong> — el que tú controlas: dinero, bienes, padre.<br><strong>Autoridad 官杀</strong> — el que te controla: trabajo, jefes, disciplina, estatus.<br><br><strong>¿Y la pareja?</strong> No tiene rol propio: el BaZi clásico la coloca en un rol fijo según el género de la carta. En carta de <em>hombre</em>, la pareja se lee en la <strong>Riqueza</strong> — el elemento que él controla. En carta de <em>mujer</em>, se lee en la <strong>Autoridad</strong> — el elemento que la controla. Por eso en tu lista verás la nota de pareja en uno solo de los cinco. En relaciones entre personas del mismo sexo, se leen los dos roles.<br><br>Que un rol sea "favorable" depende de si tu Maestro está fuerte o débil — el mismo rol ayuda a uno y estorba al otro.',
      'The five roles',
      'Each element plays <strong>a different role in relation to you</strong>, depending on how it relates to your Day Master:<br><br><strong>Companion 比劫</strong> — your own element: siblings, partners, competition.<br><strong>Resource 印</strong> — the one that feeds you: mother, study, protection, backing.<br><strong>Output 食伤</strong> — the one you generate: creativity, children, talent, communication.<br><strong>Wealth 财</strong> — the one you control: money, assets, father.<br><strong>Authority 官杀</strong> — the one that controls you: work, bosses, discipline, status.<br><br><strong>And the partner?</strong> There is no separate role for it: classical BaZi places the partner in a fixed role depending on the gender of the chart. In a <em>man\'s</em> chart the partner is read in <strong>Wealth</strong> — the element he controls. In a <em>woman\'s</em> chart it is read in <strong>Authority</strong> — the element that controls her. That is why the partner note appears on only one of the five. In same-sex relationships, read both roles.<br><br>Whether a role is "favorable" depends on whether your Day Master is strong or weak — the same role helps one and hinders the other.'],

    // ── Feng Shui / Kua ──────────────────────────────────────────────────
    ['kua',
      '¿Qué es el número Kua? 命卦',
      'Es tu <strong>número personal de Feng Shui</strong>, del 1 al 9 (el 5 no se usa: se convierte en 2 o en 8). Sale de tu año lunar de nacimiento y tu género.<br><br>Con él, la brújula se te parte en dos: <strong>cuatro direcciones que te alimentan y cuatro que te drenan</strong>. Sirve para decidir hacia dónde poner tu escritorio, hacia dónde apuntar la cabeza al dormir y hacia dónde sentarte en una negociación.<br><br>Ojo: el Kua es <em>tuyo</em>, no de tu casa. Cada persona de la familia tiene el suyo.',
      'What is the Kua number? 命卦',
      'It is your <strong>personal Feng Shui number</strong>, from 1 to 9 (5 is not used: it converts to 2 or 8). It comes from your lunar birth year and your gender.<br><br>With it, the compass splits in two: <strong>four directions that feed you and four that drain you</strong>. Use it to decide where to face your desk, which way to point your head when sleeping, and where to sit in a negotiation.<br><br>Note: the Kua is <em>yours</em>, not your house\'s. Each family member has their own.'],

    ['grupo-kua',
      'Grupo Este y grupo Oeste',
      'Los nueve Kua se reparten en dos familias.<br><br><strong>Grupo Este (东四命):</strong> Kua 1, 3, 4 y 9. Sus direcciones buenas son Norte, Este, Sureste y Sur.<br><strong>Grupo Oeste (西四命):</strong> Kua 2, 6, 7 y 8. Sus direcciones buenas son Suroeste, Oeste, Noroeste y Noreste.<br><br>Es útil en pareja y en equipo: dos personas del mismo grupo están cómodas en los mismos espacios. De grupos distintos, lo que a uno le acomoda al otro le incomoda — la solución no es pelear, es <strong>darle a cada uno su rincón mirando a su lado</strong>.',
      'East group and West group',
      'The nine Kua split into two families.<br><br><strong>East group (东四命):</strong> Kua 1, 3, 4 and 9. Their good directions are North, East, Southeast and South.<br><strong>West group (西四命):</strong> Kua 2, 6, 7 and 8. Their good directions are Southwest, West, Northwest and Northeast.<br><br>This is useful for couples and teams: two people in the same group are comfortable in the same spaces. From different groups, what suits one bothers the other — the fix is not to argue, it is to <strong>give each their own corner facing their own way</strong>.'],

    ['bazhai',
      'Las ocho casas 八宅',
      'Tu Kua reparte las ocho direcciones en <strong>cuatro buenas y cuatro malas</strong>, cada una con su carácter.<br><br>Las cuatro buenas, de más a menos potente: <strong>Sheng Qi</strong> (prosperidad), <strong>Tian Yi</strong> (salud), <strong>Yan Nian</strong> (relaciones) y <strong>Fu Wei</strong> (claridad).<br><br>Las cuatro malas, de menos a más severa: <strong>Huo Hai</strong> (percances), <strong>Liu Sha</strong> (conflictos), <strong>Wu Gui</strong> (traiciones) y <strong>Jue Ming</strong> (pérdidas graves).<br><br>Truco clásico: las malas son <em>ideales</em> para el baño y la bodega. Ahí se van por el drenaje.',
      'The eight houses 八宅',
      'Your Kua splits the eight directions into <strong>four good and four bad</strong>, each with its own character.<br><br>The four good ones, strongest first: <strong>Sheng Qi</strong> (prosperity), <strong>Tian Yi</strong> (health), <strong>Yan Nian</strong> (relationships) and <strong>Fu Wei</strong> (clarity).<br><br>The four bad ones, mildest first: <strong>Huo Hai</strong> (mishaps), <strong>Liu Sha</strong> (conflict), <strong>Wu Gui</strong> (betrayal) and <strong>Jue Ming</strong> (severe loss).<br><br>Classic trick: the bad ones are <em>ideal</em> for the bathroom and storage. They flush away there.'],

    ['casa-vs-kua',
      'Si tu casa dice otra cosa',
      'Regla corta: <strong>la casa decide DÓNDE, tu Kua decide HACIA DÓNDE</strong>.<br><br><strong>¿En qué cuarto pongo la cama?</strong> Manda la casa. Si las Estrellas Voladoras marcan ese sector como malo, no va — aunque sea tu mejor dirección Kua.<br><br><strong>¿Hacia dónde apunto la cabecera o la silla?</strong> Manda tu Kua. Eso es un ángulo dentro del cuarto, y ahí la casa no opina.<br><br>Si solo te acuerdas de una cosa: <em>el sitio pesa más que el ángulo</em>. Primero eliges el cuarto bueno según la casa; después giras la cama o el escritorio hacia tu Kua. Y si no se puede girar, quédate en el cuarto bueno igual.<br><br>Si viven varios: en cada cuarto manda el Kua de quien lo usa; en las áreas comunes, el de quien sostiene la casa.',
      'When your house says otherwise',
      'Short rule: <strong>the house decides WHERE, your Kua decides WHICH WAY</strong>.<br><br><strong>Which room does the bed go in?</strong> The house decides. If the Flying Stars mark that sector as bad, it does not go there — even if it is your best Kua direction.<br><br><strong>Which way do the headboard and the chair point?</strong> Your Kua decides. That is an angle inside the room, and the house has no say there.<br><br>If you only remember one thing: <em>the spot matters more than the angle</em>. First pick the good room according to the house; then turn the bed or the desk toward your Kua. And if it cannot be turned, stay in the good room anyway.<br><br>With several people living there: in each room the Kua of whoever uses it rules; in shared areas, the Kua of whoever supports the household.'],

    ['brujula',
      'Cómo usar la brújula',
      'Presiona el botón y el teléfono lee hacia dónde estás mirando. La rosa de la pantalla gira contigo y te dice, en vivo, si ese rumbo te conviene o no.<br><br>Para que salga bien: <strong>sostén el teléfono horizontal</strong>, como una brújula de verdad, y aléjate de bocinas, imanes, cables y estructuras de metal — le desvían la lectura.<br><br>Si tu teléfono no tiene magnetómetro, el botón te lo dirá en vez de darte un número inventado.',
      'How to use the compass',
      'Press the button and the phone reads which way you are facing. The rose on screen turns with you and tells you live whether that heading suits you.<br><br>For a good reading: <strong>hold the phone flat</strong>, like a real compass, and move away from speakers, magnets, cables and metal structures — they skew it.<br><br>If your phone has no magnetometer, the button will tell you instead of giving you a made-up number.'],

    // ── Na Yin ───────────────────────────────────────────────────────────
    ['nayin',
      '¿Qué es el Na Yin? 纳音',
      'Es la capa <strong>más antigua y más poética</strong> del BaZi. A cada uno de los 60 pares tallo-rama se le asigna una imagen: "Oro en el mar", "Fuego en la cima", "Madera de sauce".<br><br>No te dice qué hacer ni qué te conviene. Te dice <strong>a qué te pareces</strong>. Es descripción, no consejo — y por eso suele ser lo que más resuena cuando alguien lee su carta por primera vez.<br><br>El del <em>pilar del día</em> es el tuyo propio; los otros tres describen tu origen, tu carrera y tu legado.',
      'What is Na Yin? 纳音',
      'It is the <strong>oldest and most poetic</strong> layer of BaZi. Each of the 60 stem-branch pairs gets an image: "Gold in the sea", "Fire on the hilltop", "Willow wood".<br><br>It does not tell you what to do or what suits you. It tells you <strong>what you are like</strong>. It is description, not advice — which is why it is usually what resonates most when someone reads their chart for the first time.<br><br>The one from the <em>day pillar</em> is your own; the other three describe your origin, your career and your legacy.'],

    // ── Selector de fechas ───────────────────────────────────────────────
    ['zeri',
      '¿Qué es elegir fecha? 择日',
      'En China no se firma, no se casa y no se abre negocio en cualquier día. Se <strong>escoge</strong>.<br><br>Lo que hace esta pantalla es cruzar tres cosas: la energía del día contra <em>tu</em> carta, el Oficial del Día que le toca, y si ese día choca con alguna de tus ramas. De ahí sale el ranking.<br><br>Y sí, importa que sea <em>personal</em>: un día excelente para tu vecino puede ser malo para ti, porque choca con tu rama del día y con la de él no.',
      'What is date selection? 择日',
      'In China you do not sign, marry or open a business on just any day. You <strong>choose</strong> one.<br><br>This screen crosses three things: the day\'s energy against <em>your</em> chart, the Day Officer that falls on it, and whether that day clashes with any of your branches. The ranking comes from that.<br><br>And yes, it matters that it is <em>personal</em>: a day that is excellent for your neighbor can be bad for you, because it clashes with your day branch and not with theirs.'],

    ['jianchu',
      'Los Doce Oficiales del Día 建除十二神',
      'Un ciclo de doce que rota día con día y le da a cada jornada <strong>un oficio</strong>. Existe desde mucho antes del BaZi moderno y es la base de los calendarios chinos de pared.<br><br>Los más útiles: <strong>成 Cheng</strong> (lograr) es el mejor para casi todo; <strong>开 Kai</strong> (abrir) para estrenos e inauguraciones; <strong>定 Ding</strong> (fijar) para firmar y comprometerse; <strong>除 Chu</strong> (remover) para curarse y cortar lazos.<br><br>Y uno a evitar: <strong>破 Po</strong> (romper). Solo sirve para demoler y cancelar. Para todo lo demás, ese día se salta.',
      'The Twelve Day Officers 建除十二神',
      'A cycle of twelve that rotates day by day and gives each one <strong>a job</strong>. It predates modern BaZi and is the backbone of Chinese wall calendars.<br><br>The most useful: <strong>成 Cheng</strong> (achieve) is the best all-purpose day; <strong>开 Kai</strong> (open) for launches and openings; <strong>定 Ding</strong> (settle) for signing and committing; <strong>除 Chu</strong> (remove) for healing and cutting ties.<br><br>And one to avoid: <strong>破 Po</strong> (break). It is only good for demolishing and cancelling. For anything else, skip that day.'],

    ['zeri-puntaje',
      'De dónde sale el puntaje',
      'Se suman cuatro cosas:<br><br><strong>1.</strong> La energía del día en las áreas que le importan a lo que vas a hacer (una boda pesa amor; una inversión pesa dinero).<br><strong>2.</strong> El Oficial del Día, con bono o castigo según la intención.<br><strong>3.</strong> Los <em>choques</em> contra tu carta: si el día choca tu rama del día, baja fuerte.<br><strong>4.</strong> Si el tallo del día trae tu Dios Útil, sube.<br><br>Un puntaje alto es <strong>viento a favor, no una garantía</strong>. Un día de 90 con una mala decisión sigue siendo una mala decisión.',
      'Where the score comes from',
      'Four things add up:<br><br><strong>1.</strong> The day\'s energy in the areas that matter for what you are doing (a wedding weights love; an investment weights money).<br><strong>2.</strong> The Day Officer, with a bonus or penalty depending on the intention.<br><strong>3.</strong> The <em>clashes</em> against your chart: if the day clashes your day branch, it drops sharply.<br><strong>4.</strong> If the day stem carries your Useful God, it rises.<br><br>A high score is <strong>a tailwind, not a guarantee</strong>. A 90 day with a bad decision is still a bad decision.'],

    // ── Estrellas Voladoras ──────────────────────────────────────────────
    ['feixing',
      '¿Qué son las Estrellas Voladoras? 玄空飞星',
      'Es la escuela de Feng Shui que lee <strong>la casa, no a la persona</strong>. Y esa es la diferencia clave con tu número Kua: el Kua eres tú, esto es el edificio.<br><br>Cada casa tiene su propia carta, que sale de <em>cuándo se construyó</em> y <em>hacia dónde mira su fachada</em>. Esa carta reparte nueve números en los nueve sectores de la casa, y cada número trae su carácter.<br><br>Lo bueno: te dice sector por sector qué activar y qué dejar quieto. Lo importante: cambia cada año, porque las estrellas anuales rotan.',
      'What are Flying Stars? 玄空飞星',
      'It is the school of Feng Shui that reads <strong>the house, not the person</strong>. That is the key difference from your Kua number: the Kua is you, this is the building.<br><br>Each house has its own chart, derived from <em>when it was built</em> and <em>which way its facade looks</em>. That chart distributes nine numbers across the nine sectors of the house, each with its own character.<br><br>The good part: it tells you sector by sector what to activate and what to leave still. The important part: it changes every year, because the annual stars rotate.'],

    ['periodo',
      'Los periodos de 20 años 元运',
      'El Feng Shui divide el tiempo en <strong>periodos de 20 años</strong>, del 1 al 9. Estamos en el <strong>Periodo 9 (2024–2043)</strong>; el anterior fue el 8 (2004–2023).<br><br>El periodo de tu casa es el de su año de construcción — o de su <em>última remodelación completa</em>, que la vuelve a fechar.<br><br>Esto importa porque una estrella no es buena o mala en abstracto: es buena <em>cuando le toca su turno</em>. El 8 reinó veinte años y hoy se está retirando; el 9 apenas empieza. Por eso una casa de Periodo 8 con estrellas 8 por todos lados ya no rinde como rendía en 2010.',
      'The 20-year periods 元运',
      'Feng Shui divides time into <strong>20-year periods</strong>, 1 through 9. We are in <strong>Period 9 (2024–2043)</strong>; the previous was 8 (2004–2023).<br><br>Your house\'s period is that of its construction year — or of its <em>last full renovation</em>, which re-dates it.<br><br>This matters because a star is not good or bad in the abstract: it is good <em>when its turn comes</em>. The 8 reigned for twenty years and is now retiring; the 9 is just beginning. That is why a Period 8 house full of 8 stars no longer performs the way it did in 2010.'],

    ['fachada',
      'Fachada y asiento 向与坐',
      'La <strong>fachada (向)</strong> es el lado por donde la casa "mira": normalmente donde está la puerta principal o los ventanales grandes, el lado más abierto y activo. El <strong>asiento (坐)</strong> es el opuesto, la espalda de la casa.<br><br>Para medirlo bien: párate <em>afuera</em>, de espaldas a la fachada, mirando hacia donde mira la casa, y lee la brújula. Ese es tu grado.<br><br>Es el dato más delicado de toda esta pantalla. Unos pocos grados de error pueden cambiarte la carta completa, así que si dudas, mide tres veces desde puntos distintos.',
      'Facing and sitting 向与坐',
      'The <strong>facing (向)</strong> is the side the house "looks" toward: usually where the main door or the big windows are, the most open and active side. The <strong>sitting (坐)</strong> is the opposite, the back of the house.<br><br>To measure it properly: stand <em>outside</em>, with your back to the facade, looking where the house looks, and read the compass. That is your degree.<br><br>It is the most delicate figure on this whole screen. A few degrees of error can change the entire chart, so if in doubt, measure three times from different spots.'],

    ['estrella-montana',
      'Estrella de Montaña 山星',
      'Es el número <strong>de la izquierda</strong> en cada sector. Gobierna <strong>a la gente</strong>: salud, relaciones, familia, el bienestar de quienes viven ahí.<br><br>Se fortalece con cosas <em>quietas, altas y sólidas</em>: un mueble alto, una pared firme, una montaña o un edificio detrás, cuadros pesados.<br><br>Si tu sector de montaña es bueno, ahí duerme la gente. Si es malo, ahí no duerme nadie que puedas evitar.',
      'Mountain Star 山星',
      'It is the number <strong>on the left</strong> in each sector. It governs <strong>people</strong>: health, relationships, family, the wellbeing of those who live there.<br><br>It is strengthened by things that are <em>still, tall and solid</em>: a tall cabinet, a firm wall, a mountain or building behind, heavy artwork.<br><br>If your mountain sector is good, that is where people sleep. If it is bad, nobody sleeps there if you can help it.'],

    ['estrella-agua',
      'Estrella de Agua 向星',
      'Es el número <strong>de la derecha</strong> en cada sector. Gobierna <strong>el dinero y las oportunidades</strong>: ingresos, negocios, lo que entra.<br><br>Se activa con cosas <em>en movimiento</em>: una fuente, un acuario, la puerta por donde entra la gente, actividad diaria, luz, música.<br><br>Regla que resume medio Feng Shui: <strong>agua en movimiento donde la estrella de agua es buena, quietud donde es mala</strong>. Activar un sector malo es peor que ignorarlo.',
      'Water Star 向星',
      'It is the number <strong>on the right</strong> in each sector. It governs <strong>money and opportunity</strong>: income, business, what comes in.<br><br>It is activated by things <em>in motion</em>: a fountain, an aquarium, the door people come through, daily activity, light, music.<br><br>A rule that sums up half of Feng Shui: <strong>moving water where the water star is good, stillness where it is bad</strong>. Activating a bad sector is worse than ignoring it.'],

    ['estrella-anual',
      'Estrella anual 流年',
      'Cada año, un número nuevo <strong>visita cada sector</strong> de tu casa y se suma por encima de la carta natal. Es de paso: dura doce meses y se va.<br><br>Por eso pesa menos que las estrellas de montaña y agua, que son permanentes. Pero puede arruinar un sector bueno por un año, o volver soportable uno malo.<br><br>Las dos que hay que vigilar son la <strong>5 Amarilla</strong> y la <strong>2 Negra</strong>. Donde caigan este año: no remodeles, no taladres, no excaves.',
      'Annual star 流年',
      'Each year a new number <strong>visits every sector</strong> of your house and layers on top of the natal chart. It is passing through: twelve months and gone.<br><br>That is why it weighs less than the mountain and water stars, which are permanent. But it can spoil a good sector for a year, or make a bad one bearable.<br><br>The two to watch are the <strong>5 Yellow</strong> and the <strong>2 Black</strong>. Wherever they land this year: do not renovate, do not drill, do not dig.'],

    ['geju',
      'La estructura de la casa 格局',
      'Es <strong>el titular de toda la lectura</strong>. Compara dónde cayó el número del periodo con la fachada y el asiento, y clasifica la casa:<br><br><strong>旺山旺向</strong> — la mejor. Buena para la gente <em>y</em> el dinero.<br><strong>双星到向</strong> — doble estrella al frente: buena para dinero, floja para salud.<br><strong>双星到坐</strong> — doble al asiento: buena para salud y familia, floja para dinero.<br><strong>上山下水</strong> — la peor: estructura invertida, daña ambas cosas.<br><br>Las tres primeras se trabajan. La cuarta se corrige con paisaje, pero conviene saberlo antes de comprar.',
      'The structure of the house 格局',
      'This is <strong>the headline of the whole reading</strong>. It compares where the period number landed against the facing and sitting, and classifies the house:<br><br><strong>旺山旺向</strong> — the best. Good for people <em>and</em> money.<br><strong>双星到向</strong> — double star at the facing: good for money, weak for health.<br><strong>双星到坐</strong> — double at the sitting: good for health and family, weak for money.<br><strong>上山下水</strong> — the worst: reversed structure, it hurts both.<br><br>The first three can be worked with. The fourth is fixed with landscape, but it is worth knowing before you buy.'],

    ['curas',
      'Las curas 化解',
      'Una "cura" es meterle al sector <strong>el elemento que domina a la estrella problemática</strong>. No es magia, es la lógica de los cinco elementos aplicada al espacio.<br><br><strong>5 Amarilla y 2 Negra</strong> (Tierra) → se calman con <em>Metal</em>: cuencos de latón, seis monedas, campanas. Y quietud absoluta.<br><strong>3 Jade</strong> (Madera) → se calma con <em>Fuego</em>: una lámpara roja.<br><strong>7 Roja</strong> (Metal) → se calma con <em>Agua</em> quieta.<br><br>La cura más poderosa y la que nadie usa: <strong>no activar</strong>. Un sector malo sin ruido, sin obra y sin tráfico ya está medio curado.',
      'The cures 化解',
      'A "cure" means putting into the sector <strong>the element that controls the problem star</strong>. It is not magic, it is five-element logic applied to space.<br><br><strong>5 Yellow and 2 Black</strong> (Earth) → soothed with <em>Metal</em>: brass bowls, six coins, chimes. And absolute stillness.<br><strong>3 Jade</strong> (Wood) → soothed with <em>Fire</em>: a red lamp.<br><strong>7 Red</strong> (Metal) → soothed with still <em>Water</em>.<br><br>The most powerful cure, and the one nobody uses: <strong>do not activate</strong>. A bad sector with no noise, no construction and no traffic is already half cured.'],

    // ── I Ching ──────────────────────────────────────────────────────────
    ['iching',
      '¿Qué es el I Ching? 易经',
      'El libro más antiguo de China, con unos <strong>tres mil años</strong> encima. No predice el futuro: describe <em>en qué momento estás</em> y qué actitud le conviene a ese momento.<br><br>Funciona con 64 figuras de seis líneas, los hexagramas. Se lanzan tres monedas seis veces y las caras y cruces van formando una de esas figuras.<br><br>La forma de usarlo no es "¿qué va a pasar?" sino <strong>"¿qué debo entender de esto?"</strong>. Preguntas abiertas, no de sí o no. Y funciona mejor cuando de verdad no sabes qué hacer.',
      'What is the I Ching? 易经',
      'The oldest book in China, some <strong>three thousand years</strong> old. It does not predict the future: it describes <em>which moment you are in</em> and what attitude suits that moment.<br><br>It works with 64 six-line figures, the hexagrams. You throw three coins six times, and the heads and tails build one of those figures.<br><br>The way to use it is not "what will happen?" but <strong>"what should I understand about this?"</strong>. Open questions, not yes/no. And it works best when you genuinely do not know what to do.'],

    ['la-imagen',
      'La Imagen 象',
      'Es la capa más antigua y más poética del hexagrama. Describe <strong>la escena natural</strong> que forman los dos trigramas al juntarse — el trueno dentro de la tierra, el fuego al pie de la montaña, el lago que sube por encima de los árboles.<br><br>Y después saca de esa escena <strong>una enseñanza</strong>: "así el hombre noble…". Ahí está el corazón del libro. El I Ching no manda: pone una imagen delante y deja que tú saques la conclusión.<br><br>Léela despacio. Estas frases tienen tres mil años y están hechas para masticarse, no para resolverse.',
      'The Image 象',
      'This is the oldest and most poetic layer of the hexagram. It describes <strong>the natural scene</strong> the two trigrams form together — thunder within the earth, fire at the foot of the mountain, the lake rising above the trees.<br><br>And then it draws <strong>a teaching</strong> from that scene: "thus the noble one…". That is the heart of the book. The I Ching does not command: it sets an image before you and lets you draw the conclusion.<br><br>Read it slowly. These lines are three thousand years old and are meant to be chewed, not solved.'],

    ['el-juicio',
      'El Juicio 彖',
      'Es el <strong>texto oracular</strong> propiamente dicho: lo más cercano a una predicción que hay en el I Ching. Dice hacia dónde tiende la situación y qué conviene o no conviene hacer.<br><br>Verás fórmulas que se repiten en todo el libro: <em>"perseverar aprovecha"</em>, <em>"provechoso atravesar las aguas grandes"</em> (emprender algo grande), <em>"provechoso ver al gran hombre"</em> (buscar a alguien con autoridad o experiencia), <em>"sin falla"</em> (no habrá culpa en ello).<br><br>Muchos juicios traen una imagen concreta — el zorrito que moja la cola, el carnero trabado por los cuernos, el ganso que se acerca a la orilla. Esas escenas <strong>son</strong> la predicción: te dicen la forma que tiene tu momento.',
      'The Judgment 彖',
      'This is the <strong>oracular text</strong> proper: the closest thing to a prediction in the I Ching. It states where the situation tends and what does or does not further.<br><br>You will see formulas repeated throughout the book: <em>"perseverance furthers"</em>, <em>"it furthers one to cross the great water"</em> (to undertake something large), <em>"it furthers one to see the great man"</em> (to seek someone with authority or experience), <em>"no blame"</em> (there will be no fault in it).<br><br>Many judgments carry a concrete image — the little fox wetting its tail, the ram caught by its horns, the goose approaching the shore. Those scenes <strong>are</strong> the prediction: they tell you the shape of your moment.'],

    ['hexagrama',
      'Cómo leer un hexagrama',
      'Se lee <strong>de abajo hacia arriba</strong> — así se construyó y así se interpreta. La línea de abajo es el inicio de la situación; la de arriba, su desenlace.<br><br>Cada figura son dos trigramas de tres líneas: el <strong>de abajo</strong> es lo interno, tú, la causa. El <strong>de arriba</strong> es lo externo, el entorno, el efecto.<br><br>Línea entera = yang, activa, firme. Línea partida = yin, receptiva, flexible. La combinación de las seis es lo que da el nombre y el consejo.',
      'How to read a hexagram',
      'It reads <strong>from the bottom up</strong> — that is how it was built and how it is interpreted. The bottom line is the start of the situation; the top one, its outcome.<br><br>Each figure is two three-line trigrams: the <strong>lower</strong> one is the inner, you, the cause. The <strong>upper</strong> one is the outer, the environment, the effect.<br><br>Solid line = yang, active, firm. Broken line = yin, receptive, flexible. The combination of all six gives the name and the advice.'],

    ['lineas-mutantes',
      'Líneas mutantes 变卦',
      'Cuando las tres monedas caen todas iguales, esa línea sale <strong>"vieja"</strong> y está a punto de voltearse. Se marcan en dorado.<br><br>Ahí es donde la situación está <em>bajo presión de cambiar</em>. Si hay líneas mutantes, se dibuja un segundo hexagrama con esas líneas ya volteadas.<br><br>Y aquí está la parte que se malinterpreta: el segundo hexagrama <strong>no es una predicción</strong>. Es en qué se convierte el presente <em>si le sigues como vas</em>. Es una consecuencia, no un destino.<br><br>Sin líneas mutantes, la situación es estable: la respuesta es el primer hexagrama tal cual.',
      'Changing lines 变卦',
      'When all three coins land the same, that line comes out <strong>"old"</strong> and is about to flip. They are marked in gold.<br><br>That is where the situation is <em>under pressure to change</em>. If there are changing lines, a second hexagram is drawn with those lines already flipped.<br><br>And here is the part people misread: the second hexagram <strong>is not a prediction</strong>. It is what the present becomes <em>if you keep going as you are</em>. It is a consequence, not a fate.<br><br>With no changing lines, the situation is stable: the answer is the first hexagram as it stands.'],

    ['oraculo-dia',
      'El oráculo del día',
      'Un hexagrama por día, <strong>fijo</strong>. No cambia aunque recargues la pantalla o cierres la app, y eso es a propósito: un oráculo que se puede volver a tirar hasta que te guste la respuesta no sirve de nada.<br><br>Se calcula a partir de la fecha y de tu carta, así que es distinto para cada persona y distinto cada día.<br><br>Mañana hay otro. Si quieres preguntar algo concreto ahora, usa la tirada de abajo.',
      'The oracle of the day',
      'One hexagram per day, <strong>fixed</strong>. It does not change if you reload or close the app, and that is on purpose: an oracle you can re-roll until you like the answer is worthless.<br><br>It is computed from the date and from your chart, so it differs per person and per day.<br><br>Tomorrow there is another one. If you want to ask something specific now, use the casting below.'],

    // ── Reloj de 12 horas ────────────────────────────────────────────────
    ['doce-horas',
      'Las doce horas dobles 十二时辰',
      'El día chino no tiene 24 horas, tiene <strong>12 bloques de dos horas</strong>, cada uno regido por un animal. Empiezan a las 23:00 con la Rata, no a medianoche.<br><br>Cada bloque tiene su carácter y su uso tradicional: el del Conejo (05:00–06:59) para arrancar, el del Caballo (11:00–12:59) para las decisiones grandes, el del Gallo (17:00–18:59) para cerrar y cobrar.<br><br>El ranking de esta pantalla es <strong>personal y de hoy</strong>: cruza cada hora con tu Maestro del Día y con la rama del día de hoy. Mañana cambia.',
      'The twelve double hours 十二时辰',
      'The Chinese day does not have 24 hours, it has <strong>12 two-hour blocks</strong>, each ruled by an animal. They start at 23:00 with the Rat, not at midnight.<br><br>Each block has its character and traditional use: the Rabbit hour (05:00–06:59) to get started, the Horse hour (11:00–12:59) for big decisions, the Rooster hour (17:00–18:59) to close and collect.<br><br>The ranking on this screen is <strong>personal and for today</strong>: it crosses each hour with your Day Master and with today\'s day branch. Tomorrow it changes.'],

    // ── Cuatro animales ──────────────────────────────────────────────────
    ['cuatro-animales',
      'Tienes cuatro animales 四柱生肖',
      'Casi todo el mundo cree que tiene <strong>un</strong> animal chino. Tienes cuatro: uno por cada pilar de tu carta.<br><br>El famoso — el que sale en los mantelitos de los restaurantes — es solo el del <strong>año</strong>, y es el menos personal de los cuatro: describe a toda tu generación.<br><br>El que de verdad habla de ti es el del <strong>día</strong>. Y el de la <strong>hora</strong> es el que la tradición llama "secreto": el que sale cuando nadie te ve.',
      'You have four animals 四柱生肖',
      'Almost everyone believes they have <strong>one</strong> Chinese animal. You have four: one per pillar of your chart.<br><br>The famous one — the one on restaurant placemats — is only the <strong>year</strong> animal, and it is the least personal of the four: it describes your entire generation.<br><br>The one that really speaks about you is the <strong>day</strong> one. And the <strong>hour</strong> one is what tradition calls "secret": the one that comes out when nobody is watching.'],

    ['animal-secreto',
      'El animal secreto 时柱',
      'Es <strong>el animal de tu hora de nacimiento</strong>, y se le dice secreto por una razón simple: es el que sale en privado.<br><br>Tu animal del año es la máscara que la gente ve de inmediato. El de la hora es el que descubren después de años de conocerte — o el que aparece cuando estás cansado, en confianza o bajo presión.<br><br>Gobierna también tus hijos, tus proyectos creativos y la última parte de tu vida.<br><br><strong>Necesita tu hora exacta.</strong> Sin ella no hay animal secreto que calcular, y es mejor decírtelo que inventarte uno.',
      'The secret animal 时柱',
      'It is <strong>the animal of your birth hour</strong>, and it is called secret for a simple reason: it is the one that comes out in private.<br><br>Your year animal is the mask people see right away. The hour animal is the one they discover after years of knowing you — or the one that shows up when you are tired, at ease, or under pressure.<br><br>It also governs your children, your creative projects and the last part of your life.<br><br><strong>It needs your exact hour.</strong> Without it there is no secret animal to compute, and it is better to tell you than to invent one.'],

    ['amigo-secreto',
      'Tu amigo secreto 六合',
      'De los doce animales, exactamente uno forma <strong>Armonía de Seis</strong> con tu rama del día. Los seis pares son fijos: 子丑, 寅亥, 卯戌, 辰酉, 巳申 y 午未.<br><br>Es la relación más suave del sistema. Ese animal te calma, te cubre el punto ciego y casi nunca te pelea — en pareja, en socios y en amistades de años.<br><br>No significa que todos los demás te caigan mal. Significa que con <em>ese</em> hay una facilidad que no hay que trabajar.',
      'Your secret friend 六合',
      'Of the twelve animals, exactly one forms a <strong>Six Harmony</strong> with your day branch. The six pairs are fixed: 子丑, 寅亥, 卯戌, 辰酉, 巳申 and 午未.<br><br>It is the gentlest relationship in the system. That animal calms you, covers your blind spot and rarely fights you — as a partner, a business associate or a friend of many years.<br><br>It does not mean everyone else rubs you wrong. It means with <em>that</em> one there is an ease you do not have to work for.'],

    ['tallo-oculto',
      'Tallos ocultos 藏干',
      'Cada una de las doce ramas <strong>lleva escondidos</strong> uno, dos o tres tallos que no se ven en la superficie de tu carta pero que sí actúan.<br><br>Pesando todos los tuyos, uno domina. Esa es la fuerza más fuerte de tu carta <em>que nadie ve desde afuera</em>: opera a través de tus ramas sin aparecer en ellas.<br><br>Importante: esto es un <strong>tallo, no un animal</strong>. Los tallos no tienen signo del zodíaco propio. Un mismo tallo puede habitar dos ramas distintas — 戊 vive en 辰 y en 戌, 己 en 丑 y en 未 — y cuando pasa, aquí se te dicen las dos, porque ninguna tiene más derecho que la otra.',
      'Hidden stems 藏干',
      'Each of the twelve branches <strong>carries hidden</strong> one, two or three stems that do not show on the surface of your chart but do act.<br><br>Weighing all of yours, one dominates. That is the strongest force in your chart <em>that nobody sees from outside</em>: it operates through your branches without appearing in them.<br><br>Important: this is a <strong>stem, not an animal</strong>. Stems have no zodiac sign of their own. One stem can inhabit two different branches — 戊 lives in 辰 and 戌, 己 in 丑 and 未 — and when that happens, both are named here, because neither has more claim than the other.'],

    // ── Carta compuesta y equipo ─────────────────────────────────────────
    ['compuesta',
      'La carta compuesta 合盘',
      'La compatibilidad normal pregunta "¿nos llevamos bien?". Esto pregunta otra cosa: <strong>¿en qué se convierte la pareja como una sola unidad?</strong><br><br>Se suman las fuerzas elementales de las dos cartas y se lee el resultado como si fuera una tercera persona: la relación misma.<br><br>Lo más valioso que sale de aquí es <strong>lo que les falta a los dos al mismo tiempo</strong>. Si ninguno aporta Fuego, esa pareja va a ser tibia socialmente por más que se quieran — y eso tiene que venir de fuera: amigos, salidas, entorno.',
      'The composite chart 合盘',
      'Ordinary compatibility asks "do we get along?". This asks something else: <strong>what does the couple become as a single unit?</strong><br><br>The elemental strengths of both charts are added and the result is read as if it were a third person: the relationship itself.<br><br>The most valuable thing that comes out of this is <strong>what both of you are missing at once</strong>. If neither supplies Fire, that couple will be socially lukewarm no matter how much they love each other — and that has to come from outside: friends, outings, environment.'],

    ['equipo-mingua',
      'El mapa de equipo',
      'Lee a cada persona guardada por <strong>el elemento de su Maestro del Día</strong> y arma el mapa de quién nutre a quién y quién presiona a quién.<br><br>Sirve para dos cosas concretas. Una: ver <strong>qué elemento no tiene nadie</strong> — esa es la capacidad que tu grupo va a seguir subcontratando o dejando caer, y por la que conviene contratar.<br><br>Dos: entender la fricción sin culpar a nadie. Dos personas del mismo elemento se entienden rapidísimo y compiten igual de rápido; una que controla a otra funciona como mentoría y se rompe como control.<br><br>Necesita al menos dos personas guardadas en "Mis personas".',
      'The team map',
      'It reads each saved person by <strong>their Day Master element</strong> and builds the map of who feeds whom and who pressures whom.<br><br>It is good for two concrete things. One: seeing <strong>which element nobody carries</strong> — that is the capability your group will keep outsourcing or dropping, and the one worth hiring for.<br><br>Two: understanding friction without blaming anyone. Two people of the same element understand each other instantly and compete just as fast; one controlling another works as mentorship and breaks as control.<br><br>It needs at least two people saved in "My people".'],

    // ── Zi Wei Dou Shu ───────────────────────────────────────────────────
    ['ziwei',
      '¿Qué es Zi Wei Dou Shu? 紫微斗数',
      'El "otro" gran sistema de astrología china, hermano del BaZi y tan respetado como él. Se le dice <strong>Astrología de la Estrella Púrpura</strong>.<br><br>Donde el BaZi trabaja con cinco elementos y mide <em>carácter</em>, el Zi Wei arma un tablero de <strong>12 palacios</strong> — destino, pareja, dinero, carrera, salud… — y coloca en ellos 14 estrellas mayores. Lee <em>circunstancias</em>.<br><br>No compiten, se complementan: el BaZi te dice cómo eres, el Zi Wei te dice en qué áreas de la vida se te va a poner interesante.<br><br>Usa el <strong>calendario lunar</strong>, no el solar del BaZi — son dos calendarios distintos.',
      'What is Zi Wei Dou Shu? 紫微斗数',
      'The "other" great Chinese astrology system, sibling to BaZi and just as respected. It is called <strong>Purple Star Astrology</strong>.<br><br>Where BaZi works with five elements and measures <em>character</em>, Zi Wei builds a board of <strong>12 palaces</strong> — destiny, spouse, money, career, health… — and places 14 major stars in them. It reads <em>circumstances</em>.<br><br>They do not compete, they complement: BaZi tells you how you are, Zi Wei tells you which areas of life are going to get interesting.<br><br>It uses the <strong>lunar calendar</strong>, not BaZi\'s solar one — they are two different calendars.'],

    ['doce-palacios',
      'Los doce palacios 十二宫',
      'El tablero del Zi Wei son doce casas, cada una a cargo de <strong>un área de tu vida</strong>: Destino, Hermanos, Pareja, Hijos, Riqueza, Salud, Viajes, Amistades, Carrera, Propiedad, Fortuna y Padres.<br><br>El más importante es el <strong>Palacio del Destino (命宮)</strong>: ahí se lee quién eres y cómo te ve el mundo. El <strong>Palacio del Cuerpo (身宮)</strong> marca dónde pones tu esfuerzo en la vida.<br><br>Las estrellas que caigan en cada palacio le dan su carácter. Y donde no cae ninguna, eso también dice algo.',
      'The twelve palaces 十二宫',
      'The Zi Wei board is twelve houses, each in charge of <strong>an area of your life</strong>: Life, Siblings, Spouse, Children, Wealth, Health, Travel, Friends, Career, Property, Fortune and Parents.<br><br>The most important is the <strong>Life Palace (命宮)</strong>: it reads who you are and how the world sees you. The <strong>Body Palace (身宮)</strong> marks where you put your effort in life.<br><br>The stars that land in each palace give it its character. And where none land, that says something too.'],

    ['buro',
      'El Buró de los Cinco Elementos 五行局',
      'Un número del 2 al 6 que sale del <strong>Na Yin del Palacio del Destino</strong> — sí, el mismo Na Yin de los sesenta sonidos, así que los dos módulos se conectan aquí.<br><br>Los cinco son: Agua 2, Madera 3, Metal 4, Tierra 5 y Fuego 6.<br><br>Su trabajo técnico es <strong>ubicar al Emperador</strong>: se cruza el número del buró con tu día lunar y de ahí sale en qué rama cae 紫微. Todas las demás estrellas se cuelgan de esa posición, así que el buró es la bisagra de la carta completa.',
      'The Five Element Bureau 五行局',
      'A number from 2 to 6 derived from the <strong>Na Yin of the Life Palace</strong> — yes, the same Na Yin from the sixty sounds, so the two modules connect here.<br><br>The five are: Water 2, Wood 3, Metal 4, Earth 5 and Fire 6.<br><br>Its technical job is to <strong>locate the Emperor</strong>: the bureau number is crossed with your lunar day and that gives the branch where 紫微 lands. Every other star hangs off that position, so the bureau is the hinge of the whole chart.'],

    ['estrellas-mayores',
      'Las catorce estrellas mayores',
      'Son el reparto principal del Zi Wei, y vienen en dos series.<br><br>La del <strong>Emperador 紫微</strong>: Emperador, Estratega, Sol, General, Bendecido y Justiciero. Seis.<br>La del <strong>Tesorero 天府</strong>: Tesorero, Luna, Lobo, Portal, Ministro, Guardián, Siete Muertes y Destructor. Ocho.<br><br>Cada una tiene personalidad propia, y lo que importa es <em>en qué palacio cae</em>. El Lobo en el palacio de Pareja no es lo mismo que el Lobo en el de Riqueza.<br><br>Las dos series son simétricas: 紫微 y 天府 se reflejan sobre el eje 寅-申.',
      'The fourteen major stars',
      'They are the main cast of Zi Wei, and they come in two series.<br><br>The <strong>Emperor 紫微</strong> series: Emperor, Strategist, Sun, General, Blessed and Enforcer. Six.<br>The <strong>Treasurer 天府</strong> series: Treasurer, Moon, Wolf, Great Gate, Minister, Guardian, Seven Killings and Breaker. Eight.<br><br>Each has its own personality, and what matters is <em>which palace it lands in</em>. The Wolf in the Spouse palace is not the same as the Wolf in Wealth.<br><br>The two series are symmetric: 紫微 and 天府 mirror each other across the 寅-申 axis.'],

    ['palacio-vacio',
      'Palacio vacío 空宮',
      'Un palacio sin ninguna estrella mayor. <strong>No es mala señal</strong>, aunque suene a que falta algo.<br><br>Significa que esa área de tu vida no la gobierna un impulso propio y fuerte, sino <strong>el palacio de enfrente</strong> y las circunstancias. Es un área más porosa: te afecta más lo que pasa alrededor y menos lo que tú empujas.<br><br>Con 14 estrellas para 12 palacios, es normal que varios queden vacíos. Casi todas las cartas tienen alguno.',
      'Empty palace 空宮',
      'A palace with no major star. <strong>It is not a bad sign</strong>, even though it sounds like something is missing.<br><br>It means that area of your life is not governed by a strong drive of your own, but by <strong>the palace opposite</strong> and by circumstances. It is a more porous area: what happens around you affects it more, and what you push affects it less.<br><br>With 14 stars for 12 palaces, it is normal for several to be empty. Almost every chart has one.'],

    ['fecha-lunar',
      'Fecha lunar 农历',
      'China usa dos calendarios y esto confunde a todo el mundo.<br><br>El <strong>BaZi</strong> corre con el calendario <em>solar</em>: sus meses arrancan en los términos solares, y por eso el año nuevo del BaZi cae siempre alrededor del 4 de febrero.<br><br>El <strong>Zi Wei</strong> corre con el calendario <em>lunar</em>: sus meses arrancan con la luna nueva, y el año nuevo se mueve entre el 21 de enero y el 20 de febrero según el año.<br><br>Son fechas distintas para el mismo nacimiento, y las dos están bien. Aquí la fecha lunar se calcula astronómicamente, luna nueva por luna nueva, incluyendo los <strong>meses bisiestos</strong> (闰月) que el calendario lunar mete cada dos o tres años para no desfasarse de las estaciones.',
      'Lunar date 农历',
      'China uses two calendars and this confuses everyone.<br><br><strong>BaZi</strong> runs on the <em>solar</em> calendar: its months begin at the solar terms, which is why the BaZi new year always falls around February 4.<br><br><strong>Zi Wei</strong> runs on the <em>lunar</em> calendar: its months begin at the new moon, and the new year moves between January 21 and February 20 depending on the year.<br><br>They are different dates for the same birth, and both are correct. Here the lunar date is computed astronomically, new moon by new moon, including the <strong>leap months</strong> (闰月) the lunar calendar inserts every two or three years to stay in step with the seasons.'],

    // ── Pulso, respaldo, recordatorio ────────────────────────────────────
    ['pulso',
      'Tu pulso de hoy',
      'Un número del 0 al 100 que resume <strong>cómo se lleva la energía de hoy con tu carta</strong>, más el desglose en dinero, salud y amor.<br><br>Sale del mismo cálculo que el Calendario de Energías, así que es la misma verdad, solo resumida para que la veas sin entrar a ningún lado.<br><br>Un día bajo no es un día maldito: es un día para rutina, orden y descanso en vez de decisiones grandes. Y un día alto no hace el trabajo por ti.',
      'Your pulse today',
      'A number from 0 to 100 that sums up <strong>how today\'s energy sits with your chart</strong>, plus the breakdown into money, health and love.<br><br>It comes from the same calculation as the Energy Calendar, so it is the same truth, just condensed so you see it without opening anything.<br><br>A low day is not a cursed day: it is a day for routine, order and rest instead of big decisions. And a high day does not do the work for you.'],

    ['recordatorio',
      'El recordatorio diario',
      'Un aviso corto al día con tu pulso, el pilar del día y para qué sirve la fecha.<br><br>Vale saber cómo funciona de verdad, según dónde uses la app:<br><br>· En la <strong>app instalada de Android</strong> se programa como alarma real y llega a la hora que elijas, aunque no abras nada.<br>· En la <strong>web instalada en la pantalla de inicio</strong> puede llegar en segundo plano si tu navegador lo permite.<br>· En el <strong>navegador normal</strong> no hay forma de que la app se despierte sola, así que el aviso aparece la primera vez que la abras después de tu hora.<br><br>La pantalla te dice cuál de los tres te tocó. No prometemos lo que tu dispositivo no puede cumplir.',
      'The daily reminder',
      'A short daily note with your pulse, the day pillar and what the date is good for.<br><br>It is worth knowing how it actually works, depending on where you use the app:<br><br>· In the <strong>installed Android app</strong> it is scheduled as a real alarm and arrives at your chosen hour, even if you open nothing.<br>· In the <strong>web app installed to your home screen</strong> it can arrive in the background if your browser allows it.<br>· In a <strong>plain browser</strong> there is no way for the app to wake itself, so the note appears the first time you open it after your hour.<br><br>The screen tells you which of the three you got. We do not promise what your device cannot deliver.'],

    ['comparativa',
      '¿Qué es la Comparativa?',
      'La <strong>Compatibilidad</strong> pregunta si dos personas se llevan bien. La <strong>Comparativa</strong> pregunta algo distinto: <em>en qué se parecen</em>.<br><br>Pone las dos cartas lado a lado y mide qué tanto coinciden en Maestro del Día, elementos, signos y estrellas. Sirve para entender por qué con alguien te sientes "de la misma especie" aunque no sean pareja — un hermano, un socio, un amigo de años.<br><br>Parecerse mucho no es garantía de llevarse bien: dos personas casi idénticas compiten por el mismo lugar. Y parecerse poco tampoco es mala señal.',
      'What is the Comparison?',
      '<strong>Compatibility</strong> asks whether two people get along. <strong>Comparison</strong> asks something else: <em>how alike they are</em>.<br><br>It places both charts side by side and measures how much they overlap in Day Master, elements, signs and stars. It helps explain why someone feels like "the same species" as you even if you are not a couple — a sibling, a business partner, a friend of many years.<br><br>Being very alike is no guarantee of getting along: two nearly identical people compete for the same spot. And being unalike is not a bad sign either.'],

    // ── Filas de la receta personal ──────────────────────────────────────
    ['receta-colores',
      'Los colores de tu elemento',
      'Es la palanca <strong>más fácil y más constante</strong> de toda la receta: lo traes puesto todo el día sin pensarlo.<br><br>No tienes que vestirte de un solo color. Basta con que tu elemento útil esté <em>presente</em> — una camisa, un accesorio, la funda del teléfono, las paredes de tu cuarto de trabajo.<br><br>Y no se trata de evitar los demás colores: se trata de que el tuyo no falte.',
      'The colors of your element',
      'It is the <strong>easiest and most constant</strong> lever in the whole prescription: you wear it all day without thinking.<br><br>You do not have to dress in one color. It is enough that your useful element is <em>present</em> — a shirt, an accessory, your phone case, the walls of your workroom.<br><br>And it is not about avoiding other colors: it is about yours never being absent.'],

    ['receta-direcciones',
      'Tus direcciones favorables',
      'La dirección hacia la que <strong>miras</strong> mientras trabajas y hacia la que <strong>apuntas la cabeza</strong> al dormir son las dos que más pesan, porque son horas y horas al día.<br><br>Ojo con no confundir dos cosas: estas direcciones vienen de tu <em>elemento útil</em>. Las de tu <em>número Kua</em>, en la pantalla de Feng Shui, salen de otro cálculo.<br><br>Si las dos coinciden, perfecto. Si no, dale prioridad al Kua para dormir y a esta para trabajar.',
      'Your favorable directions',
      'The direction you <strong>face</strong> while working and the one you <strong>point your head</strong> toward while sleeping carry the most weight, because they are hours upon hours a day.<br><br>Careful not to confuse two things: these directions come from your <em>useful element</em>. The ones from your <em>Kua number</em>, on the Feng Shui screen, come from a different calculation.<br><br>If both agree, perfect. If not, favor the Kua for sleeping and this one for working.'],

    ['receta-materiales',
      'Materiales y objetos',
      'Cada elemento tiene <strong>texturas y formas</strong> que lo cargan. La Madera está en las plantas vivas y el bambú; el Metal en lo redondo y lo que suena; el Agua en los espejos y el vidrio; la Tierra en la cerámica y la piedra; el Fuego en la luz cálida y las velas.<br><br>La forma cuenta tanto como el material: los triángulos son Fuego, los cuadrados bajos son Tierra, los arcos son Metal, las ondas son Agua, las columnas altas son Madera.<br><br>Un objeto bien puesto en tu escritorio hace más que diez repartidos por la casa.',
      'Materials and objects',
      'Each element has <strong>textures and shapes</strong> that charge it. Wood is in live plants and bamboo; Metal in round and resonant things; Water in mirrors and glass; Earth in ceramics and stone; Fire in warm light and candles.<br><br>Shape counts as much as material: triangles are Fire, low squares are Earth, arches are Metal, waves are Water, tall columns are Wood.<br><br>One object well placed on your desk does more than ten scattered around the house.'],

    ['receta-sabor',
      'El sabor de tu elemento',
      'La medicina china le asigna un sabor a cada elemento: <strong>ácido</strong> a la Madera, <strong>amargo</strong> al Fuego, <strong>dulce natural</strong> a la Tierra, <strong>picante</strong> al Metal y <strong>salado</strong> al Agua.<br><br>Es la palanca más suave de la receta y la menos urgente. Se trata de <em>incluir</em> ese sabor en tu semana, no de comer solo eso ni de dejar de comer lo demás.<br><br>Y que quede claro: esto es tradición, no nutrición. Si tienes una condición médica, tu doctor manda.',
      'The flavor of your element',
      'Chinese medicine assigns a flavor to each element: <strong>sour</strong> to Wood, <strong>bitter</strong> to Fire, <strong>naturally sweet</strong> to Earth, <strong>pungent</strong> to Metal and <strong>salty</strong> to Water.<br><br>It is the gentlest lever in the prescription and the least urgent. It is about <em>including</em> that flavor in your week, not eating only that or dropping everything else.<br><br>And to be clear: this is tradition, not nutrition. If you have a medical condition, your doctor decides.'],

    ['receta-carreras',
      'Carreras que te favorecen',
      'Cada elemento se expresa mejor en <strong>ciertos tipos de trabajo</strong>. No es que no puedas hacer otros — es que en estos el esfuerzo te rinde más porque va con tu corriente.<br><br>Lee la lista como <em>tipos de actividad</em>, no como puestos. "Metal" no significa que trabajes en una fundición: significa precisión, análisis, corte limpio, estructura. Eso lo mismo es cirugía que auditoría que ingeniería.<br><br>Si tu trabajo actual no está en la lista, no lo renuncies. Mejor mete tu elemento en <em>cómo</em> lo haces.',
      'Careers that favor you',
      'Each element expresses best in <strong>certain kinds of work</strong>. It is not that you cannot do others — it is that in these your effort pays off more because it runs with your current.<br><br>Read the list as <em>types of activity</em>, not job titles. "Metal" does not mean working in a foundry: it means precision, analysis, clean cuts, structure. That is surgery as much as auditing as much as engineering.<br><br>If your current job is not on the list, do not quit it. Put your element into <em>how</em> you do it instead.'],

    ['receta-numeros',
      'Tus números',
      'Cada elemento tiene números asociados: <strong>3 y 4</strong> Madera, <strong>9</strong> Fuego, <strong>2, 5 y 8</strong> Tierra, <strong>6 y 7</strong> Metal, <strong>1</strong> Agua.<br><br>Se usan en cosas donde puedes elegir sin costo: cuántas plantas pones, en qué piso prefieres, cuántos objetos agrupas en un estante.<br><br>Es lo más ligero de toda la receta. Está aquí para completar el cuadro, no para tomar decisiones importantes con eso.',
      'Your numbers',
      'Each element has associated numbers: <strong>3 and 4</strong> Wood, <strong>9</strong> Fire, <strong>2, 5 and 8</strong> Earth, <strong>6 and 7</strong> Metal, <strong>1</strong> Water.<br><br>Use them where choosing costs nothing: how many plants you place, which floor you prefer, how many objects you group on a shelf.<br><br>It is the lightest part of the prescription. It is here to round out the picture, not to make important decisions with.'],

    ['receta-habito',
      'El hábito diario',
      'De toda esta pantalla, <strong>esto es lo que de verdad mueve la aguja</strong>. Los colores y las direcciones son pasivos; el hábito es lo único que te cambia por dentro.<br><br>Cada elemento pide un movimiento distinto: la Madera quiere que empieces cosas y camines entre árboles; el Fuego que te muestres y busques luz; la Tierra que tengas rutina y pises tierra; el Metal que depures y respires; el Agua que te muevas, viajes y fluyas.<br><br>Escoge uno. Hazlo unos meses. Es más que hacer los ocho una semana.',
      'The daily habit',
      'Of everything on this screen, <strong>this is what actually moves the needle</strong>. Colors and directions are passive; the habit is the only one that changes you from the inside.<br><br>Each element asks for a different motion: Wood wants you to start things and walk among trees; Fire to show yourself and seek light; Earth to keep routine and touch soil; Metal to declutter and breathe; Water to move, travel and flow.<br><br>Pick one. Do it for a few months. That beats doing all eight for a week.'],

    ['receta-organo',
      'El foco corporal',
      'La medicina china empareja cada elemento con <strong>un par de órganos</strong> y con una función emocional: Madera con hígado (flexibilidad), Fuego con corazón (alegría), Tierra con bazo y estómago (nutrir), Metal con pulmón (soltar), Agua con riñón (voluntad y reservas).<br><br>Se lee como <em>zona a cuidar</em>, no como diagnóstico. Si tu elemento útil es Agua, la lectura es "cuida tus reservas y tu descanso", no "tienes algo en el riñón".<br><br><strong>Nada de esto sustituye a un médico.</strong> Si te duele algo, ve al doctor, no a tu carta.',
      'The body focus',
      'Chinese medicine pairs each element with <strong>a pair of organs</strong> and an emotional function: Wood with liver (flexibility), Fire with heart (joy), Earth with spleen and stomach (nourishing), Metal with lung (letting go), Water with kidney (willpower and reserves).<br><br>Read it as an <em>area to care for</em>, not a diagnosis. If your useful element is Water, the reading is "look after your reserves and your rest", not "something is wrong with your kidney".<br><br><strong>None of this replaces a doctor.</strong> If something hurts, see a physician, not your chart.'],

    // ── Sub-áreas de compuesta y equipo ──────────────────────────────────
    ['compuesta-barras',
      'Las barras de la pareja',
      'No son las barras de ninguno de los dos: son <strong>la suma de las dos cartas</strong> leída como si fuera una sola persona.<br><br>Lo que hay que buscar aquí no es el elemento más alto, es <strong>el más bajo</strong>. Ese es el que ninguno de los dos aporta, y por lo tanto el que la relación va a descuidar siempre — no por falta de ganas, por falta de material.<br><br>Si un elemento sale en 4% o menos, prácticamente no existe en esa pareja. Eso tiene que entrar desde fuera.',
      'The couple bars',
      'These are not either person\'s bars: they are <strong>the sum of both charts</strong> read as if it were one person.<br><br>What to look for here is not the highest element, it is <strong>the lowest</strong>. That is the one neither of you supplies, and therefore the one the relationship will always neglect — not for lack of will, for lack of material.<br><br>If an element comes in at 4% or less, it practically does not exist in that couple. That has to come from outside.'],

    ['compuesta-flujo',
      'Quién le hace qué a quién',
      'Compara el <strong>Maestro del Día</strong> de cada uno y dice cómo se tratan los dos elementos entre sí.<br><br><strong>=</strong> mismo elemento: se entienden al instante y compiten igual de rápido.<br><strong>→</strong> uno nutre al otro: cálido y generoso, con el riesgo de que quien da se vacíe.<br><strong>⇒</strong> uno controla al otro: funciona como mentoría, se rompe como control.<br><br>Ninguna combinación es "mala". Lo que hace daño es no <em>saber</em> cuál te tocó, porque entonces le echas la culpa al carácter de la otra persona en vez de a la dinámica.',
      'Who does what to whom',
      'It compares each person\'s <strong>Day Master</strong> and states how the two elements treat each other.<br><br><strong>=</strong> same element: instant understanding and equally instant competition.<br><strong>→</strong> one feeds the other: warm and generous, with the risk that the giver empties out.<br><strong>⇒</strong> one controls the other: works as mentorship, breaks as control.<br><br>No combination is "bad". What hurts is not <em>knowing</em> which one you got, because then you blame the other person\'s character instead of the dynamic.'],

    ['equipo-composicion',
      'La composición del equipo',
      'Cuenta cuántas personas de tu grupo cargan <strong>cada elemento</strong>, según su Maestro del Día.<br><br>Lo valioso está en los ceros. Un elemento que nadie carga es una <strong>capacidad estructuralmente ausente</strong>: el equipo la va a subcontratar, la va a improvisar o la va a dejar caer, y siempre le va a costar.<br><br>Traducción rápida: sin Madera falta visión y arranque; sin Fuego falta visibilidad y venta; sin Tierra falta sostén y proceso; sin Metal falta rigor y cierre; sin Agua falta estrategia y adaptación.',
      'The team composition',
      'It counts how many people in your group carry <strong>each element</strong>, by their Day Master.<br><br>The value is in the zeros. An element nobody carries is a <strong>structurally absent capability</strong>: the team will outsource it, improvise it or drop it, and it will always cost them.<br><br>Quick translation: no Wood means no vision or launch; no Fire means no visibility or selling; no Earth means no support or process; no Metal means no rigor or closure; no Water means no strategy or adaptation.'],

    ['equipo-pares',
      'Los pares del equipo',
      'Cada dos personas del grupo generan <strong>una dinámica propia</strong>, y aquí se leen todas.<br><br>Sirve para dejar de personalizar la fricción. Dos personas del mismo elemento chocan porque compiten por el mismo territorio, no porque una sea difícil. Una que controla a otra presiona por estructura, no por maldad.<br><br>La línea del <strong>grupo Kua</strong> es la más práctica de todas: si dos personas son de grupos distintos, no van a estar cómodas en el mismo espacio mirando al mismo lado. Eso se arregla moviendo escritorios, no hablando de actitud.',
      'The team pairs',
      'Every two people in the group generate <strong>their own dynamic</strong>, and all of them are read here.<br><br>It helps you stop personalizing friction. Two people of the same element clash because they compete for the same territory, not because one is difficult. One controlling another pressures out of structure, not malice.<br><br>The <strong>Kua group</strong> line is the most practical of all: if two people are from different groups, they will not be comfortable in the same space facing the same way. That is fixed by moving desks, not by talking about attitude.'],

    // ── Sub-áreas varias ─────────────────────────────────────────────────
    ['zeri-choques',
      'Choques y bonos del día',
      'Las etiquetas de cada día explican <em>por qué</em> subió o bajó de puntaje.<br><br>En rojo, lo que resta: el <strong>choque (冲)</strong> es cuando la rama del día se opone a una de las tuyas — es el castigo más fuerte, sobre todo si choca tu rama del día. El <strong>día vacío (空亡)</strong> es cuando cae en tus ramas huecas: el esfuerzo tiende a no cuajar.<br><br>En verde, lo que suma: que el día traiga tu <strong>Dios Útil</strong>, o que forme <strong>Armonía de Seis (六合)</strong> con tu rama del día.<br><br>Un día con un choque fuerte conviene evitarlo aunque el número general se vea decente.',
      'Clashes and bonuses of the day',
      'The tags on each day explain <em>why</em> its score went up or down.<br><br>In red, what subtracts: a <strong>clash (冲)</strong> is when the day branch opposes one of yours — the harshest penalty, especially against your day branch. A <strong>void day (空亡)</strong> falls on your hollow branches: effort tends not to stick.<br><br>In green, what adds: the day carrying your <strong>Useful God</strong>, or forming a <strong>Six Harmony (六合)</strong> with your day branch.<br><br>A day with a strong clash is worth avoiding even if the overall number looks decent.'],

    ['hora-puntaje',
      'El puntaje de cada hora',
      'Cruza tres cosas: qué tan bien le cae <strong>el elemento de esa hora</strong> a tu Maestro del Día, la <strong>afinidad de esa rama</strong> con tu carta, y cómo se lleva con <strong>la rama del día de hoy</strong>.<br><br>Por eso el ranking <em>cambia cada día</em>. Tu mejor hora de hoy puede no serlo mañana.<br><br>La columna de la derecha es ese puntaje; la descripción de al lado es el uso tradicional del bloque, que sí es fijo.',
      'The score for each hour',
      'It crosses three things: how well <strong>that hour\'s element</strong> sits with your Day Master, that <strong>branch\'s affinity</strong> with your chart, and how it gets along with <strong>today\'s day branch</strong>.<br><br>That is why the ranking <em>changes daily</em>. Your best hour today may not be tomorrow\'s.<br><br>The right column is that score; the description beside it is the traditional use of the block, which is fixed.'],

    ['monedas',
      'El método de las monedas',
      'Se lanzan <strong>tres monedas, seis veces</strong>. Cada tiro construye una línea, de abajo hacia arriba.<br><br>Cara vale 3 y cruz vale 2, así que cada línea suma entre 6 y 9:<br><br><strong>6</strong> — yin viejo: línea partida que está cambiando.<br><strong>7</strong> — yang joven: línea entera, estable.<br><strong>8</strong> — yin joven: línea partida, estable.<br><strong>9</strong> — yang viejo: línea entera que está cambiando.<br><br>Las de 6 y 9 son las <em>mutantes</em>, y salen marcadas en dorado. Son las que dan el segundo hexagrama.',
      'The coin method',
      '<strong>Three coins, six times</strong>. Each throw builds a line, from the bottom up.<br><br>Heads is 3 and tails is 2, so each line totals between 6 and 9:<br><br><strong>6</strong> — old yin: a broken line that is changing.<br><strong>7</strong> — young yang: solid line, stable.<br><strong>8</strong> — young yin: broken line, stable.<br><strong>9</strong> — old yang: a solid line that is changing.<br><br>The 6s and 9s are the <em>changing</em> ones, marked in gold. They are what produce the second hexagram.'],

    ['fx-rejilla',
      'Cómo leer la rejilla',
      'Cada casilla es <strong>un sector de tu casa</strong>, con el Norte arriba. Para orientarte, párate en el centro de la casa con la brújula y ubica cada rumbo.<br><br>Dentro de cada casilla, arriba van los dos números grandes: <strong>montaña a la izquierda, agua a la derecha</strong>. Abajo, en chico: el número del periodo y el anual.<br><br>La marca de la esquina resume el sector: <strong>★</strong> muy bueno, <strong>✓</strong> bueno, <strong>·</strong> neutro, <strong>⚠</strong> cuidado. Toca cualquier casilla para saltar a su lectura completa.',
      'How to read the grid',
      'Each cell is <strong>one sector of your home</strong>, with North at the top. To orient yourself, stand in the center of the house with a compass and locate each heading.<br><br>Inside each cell, the two big numbers on top: <strong>mountain on the left, water on the right</strong>. Below, small: the period number and the annual one.<br><br>The corner mark sums up the sector: <strong>★</strong> very good, <strong>✓</strong> good, <strong>·</strong> neutral, <strong>⚠</strong> caution. Tap any cell to jump to its full reading.'],

    ['combo-estrellas',
      'Combinaciones de estrellas',
      'Cuando la estrella de montaña y la de agua se juntan en un sector, a veces forman una <strong>combinación con nombre propio</strong> que pesa más que las dos por separado.<br><br>Las buenas: <strong>1-4</strong> es la combinación literaria 文昌 (estudio y escritura), <strong>6-8</strong> es riqueza con autoridad, <strong>8-9</strong> junta prosperidad presente y futura.<br><br>Las que hay que atender: <strong>2-5</strong> es la más peligrosa del Feng Shui (enfermedad grave), <strong>3-7</strong> trae robo y violencia, <strong>2-3</strong> es el "pleito de toros" 斗牛煞.<br><br>Si te sale una mala, no entres en pánico: se maneja con la cura del sector y con no activarlo.',
      'Star combinations',
      'When the mountain star and the water star meet in a sector, they sometimes form a <strong>named combination</strong> that weighs more than either alone.<br><br>The good ones: <strong>1-4</strong> is the literary combination 文昌 (study and writing), <strong>6-8</strong> is wealth with authority, <strong>8-9</strong> joins present and future prosperity.<br><br>The ones to attend to: <strong>2-5</strong> is the most dangerous in Feng Shui (serious illness), <strong>3-7</strong> brings theft and violence, <strong>2-3</strong> is the "bull fight" 斗牛煞.<br><br>If you get a bad one, do not panic: it is managed with the sector cure and by not activating it.'],

    ['zw-rejilla',
      'La rejilla de los palacios',
      'Es el tablero tradicional del Zi Wei: doce casillas alrededor, y en el centro tus datos.<br><br>Las casillas siguen el orden de las <strong>doce ramas</strong>, girando en contra del reloj desde 子 abajo a la derecha. Cada una lleva arriba las estrellas que le cayeron, y abajo el nombre del palacio con su tallo y rama.<br><br>La casilla dorada es tu <strong>Palacio del Destino (命宮)</strong>; la azul, tu <strong>Palacio del Cuerpo (身宮)</strong>. Las estrellas en dorado son las más favorables, las rojizas las más difíciles.',
      'The palace grid',
      'It is the traditional Zi Wei board: twelve cells around the outside, your data in the center.<br><br>The cells follow the order of the <strong>twelve branches</strong>, running counter-clockwise from 子 at the bottom right. Each carries its stars on top, and the palace name with its stem and branch below.<br><br>The gold cell is your <strong>Life Palace (命宮)</strong>; the blue one, your <strong>Body Palace (身宮)</strong>. Stars in gold are the most favorable, reddish ones the most difficult.'],

    ['nayin-elemento',
      'El elemento del Na Yin',
      'Aquí viene un detalle que confunde a mucha gente: <strong>el elemento del Na Yin no es el mismo que el de tu tallo</strong>, y no tiene por qué serlo.<br><br>El Na Yin le asigna al par completo tallo-rama un elemento propio, resultado de una tradición musical antigua. Puedes tener un tallo de Metal y un Na Yin de Agua sin que haya contradicción.<br><br>Para leer tu carta manda tu <strong>Maestro del Día</strong>. El elemento del Na Yin es una capa aparte, más descriptiva que técnica.',
      'The Na Yin element',
      'Here is a detail that confuses many people: <strong>the Na Yin element is not the same as your stem\'s</strong>, and it does not have to be.<br><br>Na Yin assigns the complete stem-branch pair its own element, the result of an old musical tradition. You can have a Metal stem and a Water Na Yin with no contradiction.<br><br>For reading your chart, your <strong>Day Master</strong> rules. The Na Yin element is a separate layer, more descriptive than technical.'],

    ['respaldo',
      'El respaldo de tus personas',
      'Tus cartas viven <strong>solo en este teléfono</strong>. Si lo pierdes, lo cambias o borras la app, se van con él — y eso incluía tu compra.<br><br>El respaldo guarda una copia ligada al <strong>correo de tu compra</strong>. Se activa solo cuando compras, o cuando restauras con el código que llega por correo: ahí queda probado que el correo es tuyo.<br><br>Dos cosas importantes: bajar el respaldo <strong>nunca borra nada</strong> de este teléfono, solo agrega las personas que falten. Y sin ese código nadie puede leer tu copia aunque sepa tu correo.',
      'The backup of your people',
      'Your charts live <strong>only on this phone</strong>. If you lose it, change it or delete the app, they go with it — and that used to include your purchase.<br><br>The backup keeps a copy tied to your <strong>purchase email</strong>. It activates when you buy, or when you restore with the code sent to your email: that is where your ownership of the email is proven.<br><br>Two important things: downloading the backup <strong>never deletes anything</strong> on this phone, it only adds the people that are missing. And without that code nobody can read your copy, even knowing your email.']
  ];

  // API para que cada módulo registre las tarjetas de sus propios elementos
  // enumerables (las 9 estrellas, los 12 oficiales, las 14 estrellas de Zi Wei…)
  // a partir de las tablas de datos que ya tiene. Así el texto de la pantalla y
  // el de la tarjeta salen de la MISMA fuente y no se pueden desincronizar.
  var _pending = [];
  window.baziRegisterCard = function (key, titleEs, bodyEs, titleEn, bodyEn) {
    if (typeof INFO_DICT === 'undefined') { _pending.push(arguments); return; }
    if (!INFO_DICT[key]) INFO_DICT[key] = { title: titleEs, body: bodyEs };
    if (!INFO_DICT_EN[key]) INFO_DICT_EN[key] = { title: titleEn || titleEs, body: bodyEn || bodyEs };
    window.baziInfoCardsCount = (window.baziInfoCardsCount || 0) + 1;
  };

  function register() {
    if (typeof INFO_DICT === 'undefined' || typeof INFO_DICT_EN === 'undefined') return false;
    CARDS.forEach(function (c) {
      // No pisar una clave que ya exista en la app original.
      if (!INFO_DICT[c[0]]) INFO_DICT[c[0]] = { title: c[1], body: c[2] };
      if (!INFO_DICT_EN[c[0]]) INFO_DICT_EN[c[0]] = { title: c[3], body: c[4] };
    });
    window.baziInfoCardsCount = CARDS.length;
    window.baziInfoCardsReady = true;
    _pending.forEach(function (a) { window.baziRegisterCard.apply(null, a); });
    _pending = [];
    return true;
  }

  if (!register()) {
    var tries = 0;
    var t = setInterval(function () {
      if (register() || ++tries > 40) clearInterval(t);
    }, 100);
  }

})();
