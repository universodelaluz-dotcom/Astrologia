/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Kau Cim 求签 · Las varillas del templo
   ───────────────────────────────────────────────────────────────────────
   La adivinación más popular del mundo chino real: se agita el tubo de
   bambú hasta que UNA varilla se sale sola, y su número lleva a un poema
   de cien. Es lo que se hace en Wong Tai Sin, en Che Kung y en cualquier
   templo de Guan Yin un domingo por la mañana.

   Honestidad sobre el texto: los cien poemas tradicionales existen en
   docenas de versiones distintas según el templo, en chino clásico muy
   comprimido y con referencias a episodios históricos que no significan
   nada fuera de China. Los versos de aquí son una VERSIÓN PROPIA en
   español e inglés, escrita respetando el grado (上上 a 下下), el tema y
   el consejo de cada número — no una traducción literal de ningún templo
   en particular. Se dice en la app, no se esconde.

   Además: el 杯筊 (bwa bwei). En el templo, sacar la varilla no basta —
   hay que tirar los dos bloques de luna para confirmar que la respuesta
   es esa. Aquí también. Sin la confirmación no se abre el poema.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang === 'en'); };
  var $ = function (id) { return document.getElementById(id); };
  var chart = function () { return (typeof _currentChart !== 'undefined') ? _currentChart : null; };
  function IB(k) { return (typeof ib === 'function') ? ib(k) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var STORE = 'bazi_kaucim_v1';

  // ═══════════════════════════════════════════════════════════════════
  //  LOS GRADOS — 签格
  // ═══════════════════════════════════════════════════════════════════

  var G = {
    ss: { cn: '上上签', es: 'Excelente', en: 'Excellent', color: '#d4b24a', rank: 5 },
    sj: { cn: '上吉签', es: 'Muy favorable', en: 'Very favourable', color: '#5bcc8a', rank: 4 },
    zj: { cn: '中吉签', es: 'Favorable', en: 'Favourable', color: '#5aaaf0', rank: 3 },
    zp: { cn: '中平签', es: 'Neutra', en: 'Neutral', color: '#b9bec4', rank: 2 },
    xx: { cn: '下下签', es: 'Adversa', en: 'Adverse', color: '#e0857f', rank: 1 }
  };

  // ═══════════════════════════════════════════════════════════════════
  //  LOS CIEN POEMAS — 一百签
  // ═══════════════════════════════════════════════════════════════════
  //  g: grado · v: cuatro versos ES · ve: cuatro versos EN
  //  d: lectura ES · de: lectura EN · a: qué hacer ES · ae: qué hacer EN

  var S = [
    { n: 1, g: 'ss', v: ['El cielo abre y la tierra responde,', 'todo lo dormido empieza a moverse.', 'Lo que pediste ya venía en camino;', 'no lo apures, solo ábrele la puerta.'],
      ve: ['Heaven opens and earth answers,', 'all that slept begins to move.', 'What you asked for was already coming;', 'do not rush it, just open the door.'],
      d: 'La primera varilla del tubo y una de las mejores. Estás en el inicio limpio de algo, con el viento a favor y sin deudas del pasado colgando.',
      de: 'The first stick in the tube and one of the best. You are at the clean start of something, with the wind behind you and no debts from the past hanging on.',
      a: 'Empieza. La duda es lo único que puede arruinar este momento.', ae: 'Begin. Hesitation is the only thing that can spoil this moment.' },

    { n: 2, g: 'zj', v: ['La luna sale detrás del monte,', 'tarda, pero llega entera.', 'Quien espera sin desesperar', 've lo que el impaciente se pierde.'],
      ve: ['The moon rises behind the mountain,', 'it is slow, but it comes whole.', 'Whoever waits without despairing', 'sees what the impatient one misses.'],
      d: 'Lo que pides va a llegar, pero no en el plazo que tú pusiste. El retraso no es negativa: es el tiempo que la cosa necesita para servirte.',
      de: 'What you ask for will arrive, but not on the schedule you set. The delay is not a refusal: it is the time the thing needs in order to be of use to you.',
      a: 'Deja de revisar. Vuelve a preguntar en tres meses.', ae: 'Stop checking. Ask again in three months.' },

    { n: 3, g: 'zp', v: ['El caminante llega a un cruce', 'y los dos caminos están limpios.', 'Ninguno lleva al desastre;', 'la diferencia la pones tú.'],
      ve: ['The traveller reaches a fork', 'and both roads are clear.', 'Neither leads to ruin;', 'the difference is what you bring.'],
      d: 'No hay una respuesta escondida esperando a que la adivines. Las dos opciones funcionan y el oráculo te lo dice sin adornos.',
      de: 'There is no hidden answer waiting for you to guess it. Both options work, and the oracle says so without decoration.',
      a: 'Elige la que puedas sostener más tiempo, no la que te emocione más hoy.', ae: 'Choose the one you can sustain longest, not the one that excites you most today.' },

    { n: 4, g: 'xx', v: ['Cargas agua en un cesto', 'y te preguntas por qué no llena.', 'El problema no es el pozo,', 'ni tu fuerza, ni tu prisa.'],
      ve: ['You carry water in a basket', 'and wonder why it never fills.', 'The problem is not the well,', 'nor your strength, nor your haste.'],
      d: 'Estás poniendo esfuerzo real en un recipiente que no retiene. Insistir más fuerte con el mismo método es exactamente lo que te tiene aquí.',
      de: 'You are putting real effort into a container that does not hold. Pushing harder with the same method is exactly what keeps you here.',
      a: 'Para y revisa la herramienta, no el empeño.', ae: 'Stop and inspect the tool, not your effort.' },

    { n: 5, g: 'sj', v: ['El pez viejo conoce la corriente', 'y no pelea contra el río.', 'Llega antes que el que nada fuerte', 'porque sabe cuándo dejarse llevar.'],
      ve: ['The old fish knows the current', 'and does not fight the river.', 'It arrives before the strong swimmer', 'because it knows when to let go.'],
      d: 'Tienes la experiencia suficiente para resolver esto sin forzar. La respuesta está en lo que ya sabes, no en información nueva.',
      de: 'You have enough experience to solve this without forcing. The answer is in what you already know, not in new information.',
      a: 'Usa un contacto viejo antes que una estrategia nueva.', ae: 'Use an old contact before a new strategy.' },

    { n: 6, g: 'zp', v: ['La flor abrió antes de tiempo', 'y el frío todavía no se ha ido.', 'No es culpa de la flor;', 'es que el calendario no era suyo.'],
      ve: ['The flower opened too early', 'and the cold has not yet left.', 'It is not the flower\'s fault;', 'the calendar simply was not hers.'],
      d: 'Lo que propones es bueno pero el entorno no está listo. Nada de esto habla de tu capacidad: habla del momento.',
      de: 'What you propose is good but the environment is not ready. None of this speaks about your ability: it speaks about timing.',
      a: 'Guarda el proyecto entero, sin desarmarlo. Lo vas a sacar igual más adelante.', ae: 'Shelve the project whole, without dismantling it. You will bring it out unchanged later.' },

    { n: 7, g: 'zj', v: ['Un extraño te señala el atajo', 'y desconfías porque no lo conoces.', 'La ayuda que sirve casi nunca', 'viene de quien esperabas.'],
      ve: ['A stranger points out the shortcut', 'and you doubt because you do not know them.', 'Help that works almost never', 'comes from whom you expected.'],
      d: 'Hay una oferta o un consejo sobre la mesa que estás descartando por venir de fuera de tu círculo. El oráculo dice que lo mires en serio.',
      de: 'There is an offer or a piece of advice on the table that you are dismissing because it comes from outside your circle. The oracle says look at it seriously.',
      a: 'Contesta ese mensaje que dejaste sin contestar.', ae: 'Reply to the message you left unanswered.' },

    { n: 8, g: 'sj', v: ['Después del incendio, la ceniza;', 'después de la ceniza, la tierra buena.', 'Lo que perdiste no volverá,', 'y lo que crezca será mejor.'],
      ve: ['After the fire, the ash;', 'after the ash, the good soil.', 'What you lost will not return,', 'and what grows will be better.'],
      d: 'Una pérdida reciente está haciendo su trabajo. La varilla es favorable justo porque no te promete recuperar lo perdido.',
      de: 'A recent loss is doing its work. This stick is favourable precisely because it does not promise to give back what was lost.',
      a: 'Deja de intentar restaurar. Siembra en el terreno que quedó.', ae: 'Stop trying to restore. Plant in the ground that is left.' },

    { n: 9, g: 'xx', v: ['Prestas la lámpara a quien la rompe', 'y le prestas otra al día siguiente.', 'La lástima que no pone límite', 'termina apagando las dos casas.'],
      ve: ['You lend your lamp to whoever breaks it', 'and lend another the next day.', 'Pity that sets no limit', 'ends up darkening both houses.'],
      d: 'Estás sosteniendo a alguien que no está sosteniendo su parte, y ya te está costando más de lo que puedes. La varilla es dura porque el patrón lleva tiempo.',
      de: 'You are carrying someone who is not carrying their share, and it is already costing you more than you have. The stick is harsh because the pattern is old.',
      a: 'Un no, esta semana. Sin explicación larga.', ae: 'One no, this week. With no long explanation.' },

    { n: 10, g: 'ss', v: ['La grulla vuelve al mismo estanque', 'después de mil li de camino.', 'Lo que es tuyo te reconoce', 'aunque hayas cambiado de cara.'],
      ve: ['The crane returns to the same pond', 'after a thousand li of road.', 'What is yours recognises you', 'even with a changed face.'],
      d: 'Algo o alguien de tu pasado vuelve, y esta vez en buen momento. Reencuentro, oferta que se reabre, camino que creías cerrado.',
      de: 'Something or someone from your past returns, and this time at the right moment. A reunion, an offer reopening, a road you thought closed.',
      a: 'Di que sí. Lo que se fue y volvió, viene probado.', ae: 'Say yes. What left and came back arrives tested.' },

    { n: 11, g: 'zp', v: ['Dos bueyes tiran del mismo carro', 'pero cada uno mira a otro lado.', 'El carro no avanza ni se rompe:', 'solo se queda donde está.'],
      ve: ['Two oxen pull the same cart', 'but each looks a different way.', 'The cart neither moves nor breaks:', 'it simply stays where it is.'],
      d: 'Un empate. Sociedad, pareja o negociación donde nadie cede y nadie rompe. No es conflicto: es parálisis educada.',
      de: 'A deadlock. A partnership, relationship or negotiation where nobody yields and nobody breaks. Not conflict: polite paralysis.',
      a: 'Alguien tiene que hablar primero. Que seas tú te cuesta menos de lo que crees.', ae: 'Someone has to speak first. Being that person costs you less than you think.' },

    { n: 12, g: 'zj', v: ['La montaña se ve más alta de lejos.', 'Al pie, hay escalones que nadie ve.', 'Camina hasta la base', 'antes de decidir que no puedes.'],
      ve: ['The mountain looks taller from afar.', 'At its foot there are steps no one sees.', 'Walk to the base', 'before deciding you cannot.'],
      d: 'Le tienes más miedo a esto de lo que merece. La dificultad real es notablemente menor que la que estás imaginando.',
      de: 'You fear this more than it deserves. The real difficulty is markedly smaller than the one you are imagining.',
      a: 'Da el primer paso pequeño esta semana, aunque no decidas nada más.', ae: 'Take the first small step this week, even if you decide nothing else.' },

    { n: 13, g: 'sj', v: ['El herrero golpea el mismo punto', 'mil veces sin cambiar de sitio.', 'No es terquedad: es que sabe', 'dónde el metal va a ceder.'],
      ve: ['The smith strikes the same point', 'a thousand times without moving.', 'It is not stubbornness: he knows', 'where the metal will give.'],
      d: 'Vas bien y llevas razón en insistir. Lo que parece falta de resultados es acumulación que todavía no se ve.',
      de: 'You are on track and right to persist. What looks like a lack of results is accumulation that has not yet surfaced.',
      a: 'No cambies de método. Cambia de plazo mental.', ae: 'Do not change method. Change the deadline in your head.' },

    { n: 14, g: 'xx', v: ['Firmas de noche lo que no leíste,', 'convencido por la voz y no por el papel.', 'La mañana es honesta:', 'enseña lo que la lámpara escondía.'],
      ve: ['At night you sign what you did not read,', 'convinced by the voice and not the page.', 'Morning is honest:', 'it shows what the lamp concealed.'],
      d: 'Hay un acuerdo, contrato o promesa con letra pequeña que no has revisado. La varilla no dice que te engañen a propósito: dice que no sabes lo que aceptaste.',
      de: 'There is an agreement, contract or promise with fine print you have not reviewed. The stick does not say you are being deliberately deceived: it says you do not know what you accepted.',
      a: 'Lee el documento completo antes de cualquier otra cosa.', ae: 'Read the whole document before anything else.' },

    { n: 15, g: 'zj', v: ['Guardaste semilla el año malo', 'y te llamaron desconfiado.', 'Este año el campo está seco', 'y tú eres el único que siembra.'],
      ve: ['You kept seed through the bad year', 'and they called you distrustful.', 'This year the field is dry', 'and you are the only one sowing.'],
      d: 'Tu prudencia pasada, la que te criticaron, es exactamente lo que te da ventaja ahora. Momento de usar la reserva, no de seguir guardándola.',
      de: 'Your past caution, the kind you were criticised for, is exactly what gives you the edge now. Time to use the reserve, not to keep hoarding it.',
      a: 'Invierte parte de lo que guardaste. Guardarlo todo ya dejó de ser prudencia.', ae: 'Invest part of what you saved. Keeping all of it has stopped being prudence.' },

    { n: 16, g: 'zp', v: ['El invitado llega a deshora', 'y la casa no estaba lista.', 'Se sienta igual, come igual;', 'solo tú notaste el desorden.'],
      ve: ['The guest arrives at the wrong hour', 'and the house was not ready.', 'They sit anyway, eat anyway;', 'only you noticed the mess.'],
      d: 'Te estás preparando de más para algo que a nadie más le va a parecer tan importante. La exigencia es tuya, no del mundo.',
      de: 'You are over-preparing for something nobody else will find as important. The demand is yours, not the world\'s.',
      a: 'Preséntalo como está. Ya es suficiente.', ae: 'Present it as it is. It is already enough.' },

    { n: 17, g: 'ss', v: ['El agua encuentra la grieta', 'sin empujar ni una piedra.', 'Lo que no pudo la fuerza en un año', 'lo hace la paciencia en un mes.'],
      ve: ['Water finds the crack', 'without pushing a single stone.', 'What force could not do in a year', 'patience does in a month.'],
      d: 'Excelente varilla para lo difícil. Hay una vía blanda que resuelve lo que la confrontación llevaba meses sin resolver.',
      de: 'An excellent stick for hard situations. There is a soft route that resolves what confrontation has failed to resolve for months.',
      a: 'Deja de exigir y empieza a preguntar. Cambia el tono, no el objetivo.', ae: 'Stop demanding and start asking. Change the tone, not the goal.' },

    { n: 18, g: 'sj', v: ['Tres golpes en la puerta correcta', 'valen más que cien en el muro.', 'No te falta insistencia:', 'te faltaba la dirección.'],
      ve: ['Three knocks at the right door', 'beat a hundred at the wall.', 'You do not lack persistence:', 'you lacked the address.'],
      d: 'El esfuerzo está bien puesto pero dirigido al lugar equivocado. Un cambio pequeño de destinatario cambia todo el resultado.',
      de: 'The effort is sound but aimed at the wrong place. A small change of recipient changes the whole outcome.',
      a: 'Haz la misma petición, a otra persona.', ae: 'Make the same request, to a different person.' },

    { n: 19, g: 'xx', v: ['Corres para alcanzar el barco', 'y el barco ya está lejos.', 'Quedarte en el muelle gritando', 'no acorta ni un palmo el agua.'],
      ve: ['You run to catch the boat', 'and the boat is already far.', 'Standing on the dock shouting', 'shortens the water not one inch.'],
      d: 'Esta oportunidad concreta ya pasó. La varilla es dura porque tú todavía no lo has aceptado, y el costo está en la negación, no en la pérdida.',
      de: 'This particular opportunity has passed. The stick is harsh because you have not accepted it yet, and the cost is in the denial, not the loss.',
      a: 'Cierra el asunto formalmente, aunque sea solo contigo. Después mira el siguiente barco.', ae: 'Close the matter formally, even if only with yourself. Then look at the next boat.' },

    { n: 20, g: 'zj', v: ['El bambú se dobla en el tifón', 'y el roble se parte entero.', 'Ceder no es perder:', 'es la técnica de seguir de pie.'],
      ve: ['Bamboo bends in the typhoon', 'and the oak snaps whole.', 'Yielding is not losing:', 'it is the technique of staying upright.'],
      d: 'Viene presión y tu instinto es plantarte firme. El oráculo dice lo contrario: dobla ahora y quédate entero.',
      de: 'Pressure is coming and your instinct is to stand firm. The oracle says the opposite: bend now and stay whole.',
      a: 'Concede lo que no es esencial. Guarda la firmeza para lo que sí.', ae: 'Concede what is not essential. Save your firmness for what is.' },

    { n: 21, g: 'zp', v: ['Contaste el oro tres veces', 'y las tres te dio distinto.', 'No es el oro el que cambia;', 'son tus manos, que tiemblan.'],
      ve: ['You counted the gold three times', 'and got three answers.', 'It is not the gold that changes;', 'it is your hands, shaking.'],
      d: 'Estás preguntando lo mismo una y otra vez porque no te gusta la respuesta, no porque falte información. La inestabilidad es tuya.',
      de: 'You keep asking the same thing because you dislike the answer, not because information is missing. The instability is yours.',
      a: 'No consultes a nadie más. Decide con lo que ya tienes.', ae: 'Do not consult anyone else. Decide with what you already have.' },

    { n: 22, g: 'sj', v: ['El pozo viejo del patio', 'que nadie usa desde hace años,', 'sigue teniendo agua limpia', 'debajo de la hoja seca.'],
      ve: ['The old well in the courtyard', 'that no one has used for years,', 'still holds clean water', 'beneath the dry leaves.'],
      d: 'Hay un recurso tuyo abandonado — una habilidad, un título, una relación, una propiedad — que resuelve justo lo que necesitas ahora.',
      de: 'There is an abandoned resource of yours — a skill, a qualification, a relationship, a property — that solves exactly what you need now.',
      a: 'Haz una lista de lo que ya tienes antes de buscar nada nuevo.', ae: 'List what you already have before looking for anything new.' },

    { n: 23, g: 'ss', v: ['El nombre corre antes que el hombre', 'y llega a puertas que él no tocó.', 'Lo que hiciste bien en silencio', 'está hablando por ti en otra sala.'],
      ve: ['The name runs ahead of the man', 'and reaches doors he never knocked.', 'What you did well in silence', 'is speaking for you in another room.'],
      d: 'Tu reputación está trabajando sin que lo sepas. Va a llegar una oportunidad de alguien que nunca has conocido en persona.',
      de: 'Your reputation is working without your knowing. An opportunity is coming from someone you have never met in person.',
      a: 'Que sea fácil encontrarte. Es lo único que tienes que hacer.', ae: 'Make yourself easy to find. That is the only thing you have to do.' },

    { n: 24, g: 'xx', v: ['Cavas el segundo pozo', 'a tres palmos del primero,', 'y el tercero, y el cuarto,', 'y ninguno llega al agua.'],
      ve: ['You dig the second well', 'three spans from the first,', 'and the third, and the fourth,', 'and none of them reaches water.'],
      d: 'Cambias de proyecto justo antes de que cada uno empiece a dar. El problema no es la elección: es que nunca terminas de profundizar.',
      de: 'You change project right before each one starts to pay. The problem is not the choice: it is that you never finish digging deep.',
      a: 'Vuelve al primero y termínalo. Cualquiera de ellos servía.', ae: 'Go back to the first one and finish it. Any of them would have worked.' },

    { n: 25, g: 'zj', v: ['La deuda vieja toca la puerta', 'con la cara de un favor nuevo.', 'Págala hoy que es pequeña;', 'mañana trae intereses.'],
      ve: ['An old debt knocks at the door', 'wearing the face of a new favour.', 'Pay it today while it is small;', 'tomorrow it brings interest.'],
      d: 'Hay un asunto pendiente — dinero, disculpa, promesa — que sigue abierto y está condicionando cosas nuevas sin que lo notes.',
      de: 'There is an unfinished matter — money, an apology, a promise — still open and quietly conditioning new things.',
      a: 'Cierra el pendiente más viejo que tengas. Esta semana.', ae: 'Close the oldest loose end you have. This week.' },

    { n: 26, g: 'zp', v: ['El espejo del río se rompe', 'cada vez que pasa una barca,', 'y se vuelve a armar entero', 'cuando la barca se va.'],
      ve: ['The river\'s mirror shatters', 'each time a boat goes by,', 'and knits itself whole again', 'once the boat has passed.'],
      d: 'La alteración es real pero temporal. Lo que se ve roto ahora se recompone solo si no metes la mano.',
      de: 'The disturbance is real but temporary. What looks broken now reassembles itself if you do not put your hand in.',
      a: 'No hagas nada durante dos semanas. Es una instrucción, no una evasiva.', ae: 'Do nothing for two weeks. That is an instruction, not an evasion.' },

    { n: 27, g: 'sj', v: ['El maestro llegó tarde', 'y el alumno ya había empezado solo.', 'Por eso aprendió el doble:', 'traía las preguntas hechas.'],
      ve: ['The teacher arrived late', 'and the student had begun alone.', 'That is why he learned twice as much:', 'he came with the questions ready.'],
      d: 'La ayuda que esperabas llega ahora, y llega mejor porque ya avanzaste sin ella. Nada de lo que hiciste solo fue desperdicio.',
      de: 'The help you were waiting for arrives now, and arrives better because you already moved without it. Nothing you did alone was wasted.',
      a: 'Busca al mentor ahora, no antes. Ya tienes con qué aprovecharlo.', ae: 'Look for the mentor now, not earlier. You finally have what it takes to use one.' },

    { n: 28, g: 'xx', v: ['Le pones techo nuevo', 'a una casa con la viga podrida.', 'Se ve bien desde la calle', 'y por dentro cruje igual.'],
      ve: ['You put a new roof', 'on a house with a rotten beam.', 'It looks fine from the street', 'and creaks the same inside.'],
      d: 'Estás arreglando la apariencia de un problema estructural. El gasto y el esfuerzo son reales, y el problema sigue exactamente donde estaba.',
      de: 'You are fixing the appearance of a structural problem. The spending and effort are real, and the problem sits exactly where it was.',
      a: 'Nombra en voz alta cuál es la viga. Ya sabes cuál es.', ae: 'Say out loud which beam it is. You already know.' },

    { n: 29, g: 'zj', v: ['Dos caminos hacia el mismo templo:', 'uno corto y con lodo,', 'otro largo y con sombra.', 'Los dos llegan antes del anochecer.'],
      ve: ['Two roads to the same temple:', 'one short and muddy,', 'one long and shaded.', 'Both arrive before nightfall.'],
      d: 'Tu preocupación por elegir mal está fuera de proporción. Las dos rutas llegan; solo se sienten distinto.',
      de: 'Your worry about choosing wrong is out of proportion. Both routes arrive; they only feel different.',
      a: 'Elige por cómo quieres que sea el camino, no por el destino.', ae: 'Choose by what you want the journey to feel like, not by the destination.' },

    { n: 30, g: 'ss', v: ['La primavera no pide permiso', 'ni avisa el día que llega.', 'Un lunes cualquiera amaneces', 'y todo el patio está verde.'],
      ve: ['Spring asks no permission', 'and announces no arrival date.', 'On an ordinary Monday you wake', 'and the whole yard is green.'],
      d: 'El cambio que esperas va a llegar de golpe y sin señales previas. No lo vas a ver venir, y eso está bien.',
      de: 'The change you are waiting for will arrive all at once, with no prior signs. You will not see it coming, and that is fine.',
      a: 'Deja de buscar señales. Ocúpate de estar listo.', ae: 'Stop looking for signs. Occupy yourself with being ready.' },

    { n: 31, g: 'zp', v: ['Mides la tela tres veces', 'y aún no cortas.', 'La prudencia que no corta nunca', 'se llama de otra manera.'],
      ve: ['You measure the cloth three times', 'and still do not cut.', 'Prudence that never cuts', 'goes by another name.'],
      d: 'Ya analizaste suficiente. Lo que llamas cautela lleva un rato siendo miedo con buenos modales.',
      de: 'You have analysed enough. What you call caution has been fear with good manners for a while now.',
      a: 'Ponle fecha. El viernes, decidido.', ae: 'Put a date on it. Decided by Friday.' },

    { n: 32, g: 'sj', v: ['El barco pequeño pasa', 'donde el grande encalla.', 'No te lamentes del tamaño;', 'es justo lo que te salva.'],
      ve: ['The small boat passes', 'where the big one runs aground.', 'Do not mourn your size;', 'it is exactly what saves you.'],
      d: 'Tu desventaja aparente — ser pequeño, nuevo, tener menos recursos — es la razón por la que vas a pasar donde otros se atoran.',
      de: 'Your apparent disadvantage — being small, new, under-resourced — is the reason you will pass where others get stuck.',
      a: 'Muévete rápido ahora, mientras puedas. Esta ventaja caduca.', ae: 'Move fast now, while you can. This advantage expires.' },

    { n: 33, g: 'xx', v: ['Guardas el rencor como brasa', 'en la palma de la mano,', 'esperando el día de tirarlo', 'a la cara del que te debe.'],
      ve: ['You hold the grudge like an ember', 'in the palm of your hand,', 'waiting for the day to throw it', 'in the face of the one who owes you.'],
      d: 'Hay un resentimiento que estás administrando activamente. Tienes razón en el fondo, y aun así te está costando más a ti que al otro.',
      de: 'There is a resentment you are actively maintaining. You are right on the merits, and it is still costing you more than it costs them.',
      a: 'No perdones si no quieres. Solo deja de revisar la cuenta.', ae: 'Do not forgive if you do not want to. Just stop checking the ledger.' },

    { n: 34, g: 'zj', v: ['El invierno no está en contra tuya.', 'No está a favor de nadie.', 'Guarda leña, cierra la puerta,', 'y deja de tomártelo personal.'],
      ve: ['Winter is not against you.', 'It is not for anyone.', 'Store wood, shut the door,', 'and stop taking it personally.'],
      d: 'Estás en una temporada dura que no tiene nada que ver contigo. Leerla como castigo o como fracaso propio es lo único que la empeora.',
      de: 'You are in a hard season that has nothing to do with you. Reading it as punishment or personal failure is the only thing that makes it worse.',
      a: 'Reduce gastos y compromisos. Modo invierno, sin drama.', ae: 'Cut spending and commitments. Winter mode, no drama.' },

    { n: 35, g: 'sj', v: ['El que camina con luna llena', 'no necesita antorcha.', 'La ayuda ya está puesta:', 'levanta la vista y ahórrate el fuego.'],
      ve: ['One who walks by full moon', 'needs no torch.', 'The help is already there:', 'look up and save your fire.'],
      d: 'Hay condiciones favorables que no estás aprovechando porque estás concentrado en resolver por la fuerza. Mira alrededor antes de gastar más.',
      de: 'There are favourable conditions you are not using because you are focused on brute-forcing it. Look around before spending more.',
      a: 'Pregunta qué recursos ya están disponibles. Suelen ser gratis.', ae: 'Ask what resources are already available. They are usually free.' },

    { n: 36, g: 'zp', v: ['La carta llegó a la casa correcta', 'pero al nombre equivocado.', 'Nadie mintió y nadie robó;', 'solo se parecían demasiado.'],
      ve: ['The letter reached the right house', 'but the wrong name.', 'Nobody lied and nobody stole;', 'they simply looked too alike.'],
      d: 'Hay un malentendido de buena fe. Lo que interpretaste como desprecio o traición fue confusión, y se arregla con una conversación de cinco minutos.',
      de: 'There is a good-faith misunderstanding. What you read as contempt or betrayal was confusion, and a five-minute conversation fixes it.',
      a: 'Pregunta directamente qué quiso decir. Sin reproche en la voz.', ae: 'Ask directly what they meant. With no reproach in your voice.' },

    { n: 37, g: 'ss', v: ['El dragón sale del pozo', 'donde pasó diez años quieto.', 'Nadie sabía que estaba ahí', 'hasta que se movió el agua.'],
      ve: ['The dragon leaves the well', 'where it lay ten years still.', 'No one knew it was there', 'until the water stirred.'],
      d: 'Una de las mejores varillas. Termina un periodo largo de preparación invisible y empieza uno de reconocimiento. Lo que viene es grande respecto a lo que has vivido.',
      de: 'One of the best sticks. A long period of invisible preparation ends and one of recognition begins. What comes is large relative to what you have lived.',
      a: 'Acepta lo que te ofrezcan aunque te sientas poco listo. Lo estás.', ae: 'Accept what is offered even if you feel unready. You are ready.' },

    { n: 38, g: 'xx', v: ['Comes de la olla ajena', 'y te preguntas por qué te miran.', 'El pan prestado alimenta,', 'pero se cobra en la mesa.'],
      ve: ['You eat from another\'s pot', 'and wonder why they stare.', 'Borrowed bread feeds you,', 'but it collects at the table.'],
      d: 'Estás dependiendo de alguien más de lo que reconoces, y eso ya está cambiando la relación aunque nadie lo diga en voz alta.',
      de: 'You are depending on someone more than you admit, and it is already changing the relationship even if nobody says it aloud.',
      a: 'Empieza a devolver algo, aunque sea poco. Cambia la posición.', ae: 'Start giving something back, however small. It changes your position.' },

    { n: 39, g: 'zj', v: ['El cazador que vuelve vacío', 'igual conoce mejor el monte.', 'Nadie le compra el conocimiento,', 'y con él caza el mes que viene.'],
      ve: ['The hunter returning empty-handed', 'still knows the hills better.', 'Nobody buys his knowledge,', 'and with it he hunts next month.'],
      d: 'Un intento que salió mal te dejó información valiosa que todavía no has usado. El fracaso ya se pagó; falta cobrarlo.',
      de: 'An attempt that failed left you valuable information you have not used. The failure is already paid for; you have yet to collect.',
      a: 'Escribe qué aprendiste, literalmente. Después inténtalo otra vez.', ae: 'Write down what you learned, literally. Then try again.' },

    { n: 40, g: 'sj', v: ['La puerta estrecha se abre', 'para el que llega sin bultos.', 'Lo que dejes en el camino', 'es lo que te deja pasar.'],
      ve: ['The narrow gate opens', 'for whoever comes without baggage.', 'What you leave on the road', 'is what lets you through.'],
      d: 'Hay una oportunidad real que exige soltar algo primero. La varilla es favorable: lo que tienes que soltar vale menos que lo que viene.',
      de: 'There is a real opportunity that requires letting go of something first. The stick is favourable: what you must release is worth less than what is coming.',
      a: 'Identifica qué te sobra y suéltalo antes de que te obliguen.', ae: 'Identify what is excess and release it before you are forced to.' },

    { n: 41, g: 'zp', v: ['El gallo canta a la misma hora', 'llueva, truene o haya sol.', 'No adivina el amanecer:', 'solo cumple con lo suyo.'],
      ve: ['The rooster crows at the same hour', 'through rain, thunder or sun.', 'It does not foretell the dawn:', 'it simply does its part.'],
      d: 'La respuesta a tu pregunta es la rutina. Nada espectacular va a pasar y nada malo tampoco; lo que decide es lo que hagas todos los días.',
      de: 'The answer to your question is routine. Nothing spectacular will happen and nothing bad either; what decides is what you do daily.',
      a: 'Elige una sola cosa y hazla cien días seguidos.', ae: 'Pick one thing and do it a hundred days running.' },

    { n: 42, g: 'ss', v: ['Encuentras jade en el camino', 'y lo tomas por piedra común.', 'Míralo otra vez a la luz:', 'lo que traes en la mano vale.'],
      ve: ['You find jade on the road', 'and take it for common stone.', 'Look again in the light:', 'what you hold has worth.'],
      d: 'Estás subestimando algo que ya tienes: una relación, una oferta, un trabajo, una habilidad. Lo tratas como ordinario y no lo es.',
      de: 'You are undervaluing something you already have: a relationship, an offer, a job, a skill. You treat it as ordinary and it is not.',
      a: 'No lo cambies por lo nuevo y brillante. Ese es el error de este mes.', ae: 'Do not trade it for the new and shiny. That is this month\'s mistake.' },

    { n: 43, g: 'xx', v: ['El puente se ve firme de lejos', 'y cruje bajo el primer paso.', 'No lo cruces con la carga;', 'cruza tú primero, vacío.'],
      ve: ['The bridge looks firm from afar', 'and creaks at the first step.', 'Do not cross it loaded;', 'cross yourself first, empty-handed.'],
      d: 'Vas a comprometer más de lo que deberías en algo que aún no está probado. La varilla no dice que no cruces: dice que no lleves todo encima.',
      de: 'You are about to commit more than you should to something untested. The stick does not say do not cross: it says do not carry everything across.',
      a: 'Prueba con lo mínimo. Si aguanta, entonces sí.', ae: 'Test with the minimum. If it holds, then go.' },

    { n: 44, g: 'zj', v: ['El té bueno pide agua caliente', 'y hoja que ya estuvo seca.', 'Lo que pasaste no fue en balde:', 'sin esa sequía no había sabor.'],
      ve: ['Good tea asks for hot water', 'and leaves that have been dried.', 'What you went through was not wasted:', 'without that drought there is no flavour.'],
      d: 'Una temporada dura reciente empieza a rendir. Lo que aprendiste ahí es justo lo que te hace útil ahora.',
      de: 'A recent hard season starts to pay. What you learned there is exactly what makes you useful now.',
      a: 'Ofrece lo que aprendiste. Hay alguien que lo necesita hoy.', ae: 'Offer what you learned. Someone needs it today.' },

    { n: 45, g: 'sj', v: ['La red pequeña bien tejida', 'saca más que la grande rota.', 'No agrandes lo que tienes;', 'primero repara el hilo.'],
      ve: ['A small net well woven', 'catches more than a big torn one.', 'Do not enlarge what you have;', 'mend the thread first.'],
      d: 'Estás pensando en crecer cuando lo que te falta es arreglar lo que ya opera. La ganancia está en la reparación, no en la expansión.',
      de: 'You are thinking about growth when what you need is to fix what already runs. The gain is in repair, not expansion.',
      a: 'Un mes sin proyectos nuevos. Solo arreglar.', ae: 'One month with no new projects. Repairs only.' },

    { n: 46, g: 'zp', v: ['Dos amigos parten el pan', 'y uno se queda con la mitad grande.', 'Ninguno de los dos lo dice;', 'los dos lo cuentan cada vez.'],
      ve: ['Two friends split the bread', 'and one keeps the larger half.', 'Neither of them says it;', 'both count it every time.'],
      d: 'Hay un desequilibrio pequeño y crónico en una relación cercana. No es grave, y lleva tanto tiempo sin nombrarse que ya pesa.',
      de: 'There is a small, chronic imbalance in a close relationship. It is not grave, and it has gone unnamed so long that it now weighs.',
      a: 'Dilo una vez, sin acusación. Si no lo dices, se pudre.', ae: 'Say it once, without accusation. If you do not, it rots.' },

    { n: 47, g: 'zj', v: ['Sembraste en tierra ajena', 'y ahora discuten la cosecha.', 'Tenías razón en sembrar;', 'te faltó preguntar de quién era.'],
      ve: ['You sowed on borrowed land', 'and now they argue the harvest.', 'You were right to sow;', 'you forgot to ask whose it was.'],
      d: 'El trabajo es bueno pero los términos nunca se acordaron. Se puede arreglar, y hay que hacerlo antes de que llegue el resultado.',
      de: 'The work is good but the terms were never agreed. It can be fixed, and it must be fixed before the result arrives.',
      a: 'Pon por escrito quién es dueño de qué. Ahora, no después.', ae: 'Put in writing who owns what. Now, not later.' },

    { n: 48, g: 'ss', v: ['El río llega al mar', 'y no pregunta si cabía.', 'Todo lo que empujaste años', 'entra sin que tengas que empujar.'],
      ve: ['The river reaches the sea', 'and does not ask if it fits.', 'All you pushed for years', 'enters without your pushing.'],
      d: 'Culminación. Un ciclo largo se cierra bien y por su propio peso. No hay nada que forzar: solo llegar.',
      de: 'Culmination. A long cycle closes well and under its own weight. There is nothing to force: only to arrive.',
      a: 'Recibe. Y descansa antes de abrir el siguiente cauce.', ae: 'Receive. And rest before opening the next channel.' },

    { n: 49, g: 'xx', v: ['Persigues al caballo que huyó', 'y en la carrera pierdes la silla,', 'la brida, el morral y el día.', 'El caballo, además, vuelve solo.'],
      ve: ['You chase the horse that bolted', 'and in the chase lose the saddle,', 'the bridle, the pack and the day.', 'The horse, besides, comes back on its own.'],
      d: 'Estás gastando desproporcionadamente en recuperar algo que o vuelve solo o no valía el gasto. La persecución cuesta más que la pérdida.',
      de: 'You are spending disproportionately to recover something that either returns on its own or was not worth the spend. The chase costs more than the loss.',
      a: 'Suéltalo hoy. Literalmente hoy.', ae: 'Let it go today. Literally today.' },

    { n: 50, g: 'sj', v: ['A mitad del camino', 'la mochila pesa el doble.', 'No es que te hayas debilitado:', 'es que ya llevas la mitad.'],
      ve: ['Halfway along the road', 'the pack weighs double.', 'You have not grown weaker:', 'you are simply halfway there.'],
      d: 'El cansancio que sientes es el del punto medio, no el del fracaso. Es el tramo donde la mayoría abandona y es lo único que separa a los que llegan.',
      de: 'The tiredness you feel is midpoint tiredness, not failure. It is the stretch where most people quit, and quitting is the only thing separating them from those who arrive.',
      a: 'No decidas nada grande esta semana. Solo sigue caminando.', ae: 'Decide nothing big this week. Just keep walking.' },

    { n: 51, g: 'zj', v: ['La abeja no discute con la flor', 'sobre quién le sirve a quién.', 'Las dos se van con algo', 'y ninguna llevó la cuenta.'],
      ve: ['The bee does not argue with the flower', 'over who serves whom.', 'Both leave with something', 'and neither kept the ledger.'],
      d: 'Hay un acuerdo o una relación donde estás midiendo demasiado quién pone qué. Funciona bien; la contabilidad es lo que la va a romper.',
      de: 'There is an arrangement or relationship where you are measuring too closely who contributes what. It works well; the bookkeeping is what will break it.',
      a: 'Deja de llevar la cuenta durante seis meses y mira qué pasa.', ae: 'Stop keeping score for six months and see what happens.' },

    { n: 52, g: 'zp', v: ['El sastre cose de noche', 'lo que descose de día.', 'No le falta habilidad;', 'le falta decidir el corte.'],
      ve: ['The tailor sews by night', 'what he unpicks by day.', 'He does not lack skill;', 'he lacks a decision on the cut.'],
      d: 'Trabajas mucho y avanzas poco porque cambias el criterio a medio camino. El problema no es de esfuerzo, es de definición.',
      de: 'You work hard and advance little because you change the criteria halfway. The problem is not effort, it is definition.',
      a: 'Escribe en una hoja qué es "terminado". Después no lo cambies.', ae: 'Write on one page what "done" means. Then do not change it.' },

    { n: 53, g: 'sj', v: ['El viejo planta el árbol', 'cuya sombra no verá.', 'Y aun así lo planta hondo,', 'que para eso era el árbol.'],
      ve: ['The old man plants the tree', 'whose shade he will not see.', 'And still he plants it deep,', 'for that is what the tree was for.'],
      d: 'Lo que estás haciendo va a rendir después de que pierdas el interés en verlo rendir. Vale igual, y probablemente más.',
      de: 'What you are doing will pay after you stop caring about seeing it pay. It is worth it anyway, and probably more.',
      a: 'Hazlo bien aunque no te toque cobrarlo.', ae: 'Do it well even if you will not collect.' },

    { n: 54, g: 'xx', v: ['Compras el caballo por la crin', 'sin mirarle los dientes.', 'Lo bonito se ve de lejos;', 'lo que sirve, hay que acercarse.'],
      ve: ['You buy the horse for its mane', 'without checking its teeth.', 'Beauty shows from afar;', 'usefulness needs a closer look.'],
      d: 'Te está convenciendo la presentación de algo o alguien, no el contenido. La varilla avisa antes de la compra, no después.',
      de: 'You are being convinced by the presentation of something or someone, not the substance. The stick warns before the purchase, not after.',
      a: 'Pide pruebas concretas. Si se molestan, ahí tienes tu respuesta.', ae: 'Ask for concrete proof. If they take offence, there is your answer.' },

    { n: 55, g: 'zj', v: ['El eco no es otra voz.', 'Es la tuya, que volvió del monte,', 'y suena distinta solo', 'porque la oyes desde afuera.'],
      ve: ['The echo is not another voice.', 'It is yours, back from the hills,', 'and it sounds different only', 'because you hear it from outside.'],
      d: 'Lo que te molesta de la otra persona es algo tuyo que no habías visto de frente. La varilla no te acusa: te lo señala para que te sirva.',
      de: 'What irritates you about the other person is something of yours you had not faced. The stick does not accuse: it points so you can use it.',
      a: 'Antes de la conversación difícil, escribe qué parte es tuya.', ae: 'Before the hard conversation, write down which part is yours.' },

    { n: 56, g: 'ss', v: ['Llega el barco cargado', 'al puerto que ya no esperaba.', 'Lo diste por hundido tres veces', 'y las tres te equivocaste.'],
      ve: ['The loaded ship arrives', 'at the port that stopped waiting.', 'You gave it up for sunk three times', 'and were wrong all three.'],
      d: 'Algo que diste por perdido regresa, y regresa con más de lo que esperabas. Dinero atrasado, respuesta que no llegaba, persona que volvió.',
      de: 'Something you gave up for lost returns, and returns with more than you expected. Money owed, an answer that never came, a person who came back.',
      a: 'Revisa lo que archivaste como fracaso. Hay algo vivo ahí.', ae: 'Review what you filed as failure. Something there is alive.' },

    { n: 57, g: 'zp', v: ['Tienes la llave correcta', 'y la metes en la cerradura al revés.', 'No es la puerta la que se resiste;', 'es la mano, que va con prisa.'],
      ve: ['You have the right key', 'and put it in upside down.', 'It is not the door resisting;', 'it is your hand, in a hurry.'],
      d: 'Tienes lo que necesitas y lo estás aplicando mal por prisa. Un ajuste de método, no de recursos.',
      de: 'You have what you need and you are applying it badly out of haste. An adjustment of method, not of resources.',
      a: 'Hazlo otra vez, despacio, sin cambiar nada más.', ae: 'Do it again, slowly, changing nothing else.' },

    { n: 58, g: 'sj', v: ['El fuego de la cocina', 'no necesita ser hoguera.', 'Lo pequeño y constante', 'es lo que da de comer.'],
      ve: ['The kitchen fire', 'need not be a bonfire.', 'What is small and steady', 'is what puts food on the table.'],
      d: 'Estás persiguiendo el proyecto grande y descuidando el pequeño que ya te sostiene. El oráculo vota por el pequeño.',
      de: 'You are chasing the big project and neglecting the small one that already sustains you. The oracle votes for the small one.',
      a: 'Atiende primero lo que ya te da de comer.', ae: 'Tend first to what already feeds you.' },

    { n: 59, g: 'xx', v: ['Hablas de más en la mesa correcta', 'y lo que dijiste sale por la puerta.', 'Nadie te traicionó:', 'lo repartiste tú.'],
      ve: ['You say too much at the right table', 'and what you said walks out the door.', 'Nobody betrayed you:', 'you handed it out yourself.'],
      d: 'Hay información tuya circulando porque la compartiste con quien no debía. Aviso a tiempo si todavía no ha pasado.',
      de: 'Information of yours is circulating because you shared it with the wrong person. A timely warning if it has not happened yet.',
      a: 'Guarda silencio sobre el plan hasta que esté firmado.', ae: 'Keep quiet about the plan until it is signed.' },

    { n: 60, g: 'zj', v: ['La cuerda floja se tensa', 'justo antes de sostener.', 'Lo que hoy parece que cede', 'mañana es lo que aguanta.'],
      ve: ['The slack rope goes taut', 'right before it holds.', 'What seems to be giving way today', 'is what bears the weight tomorrow.'],
      d: 'Lo que interpretas como que se está viniendo abajo es en realidad el momento previo a que agarre. Falta muy poco.',
      de: 'What you read as collapse is actually the moment before it catches. Very little is left.',
      a: 'Aguanta veinte días más antes de decidir nada.', ae: 'Hold twenty more days before deciding anything.' },

    { n: 61, g: 'zp', v: ['El mapa está bien dibujado', 'pero es de otro valle.', 'Nadie te mintió al dártelo;', 'simplemente no era el tuyo.'],
      ve: ['The map is well drawn', 'but it is of another valley.', 'No one lied in giving it to you;', 'it simply was not yours.'],
      d: 'Estás siguiendo el plan de alguien más — un modelo, un consejo, una carrera — que funciona perfectamente para quien lo hizo y no para ti.',
      de: 'You are following someone else\'s plan — a model, a piece of advice, a career — that works perfectly for whoever made it and not for you.',
      a: 'Deja de copiar el método. Copia solo el principio.', ae: 'Stop copying the method. Copy only the principle.' },

    { n: 62, g: 'ss', v: ['Se juntan las dos aguas', 'y ninguna pierde el nombre.', 'De ahí en adelante el río', 'llega a donde ninguna llegaba.'],
      ve: ['The two waters join', 'and neither loses its name.', 'From there on the river', 'reaches where neither could.'],
      d: 'Excelente para sociedades, matrimonio y colaboración. La unión suma sin que nadie tenga que rendirse.',
      de: 'Excellent for partnerships, marriage and collaboration. The union adds without anyone having to surrender.',
      a: 'Formaliza la alianza. Es de las buenas.', ae: 'Formalise the alliance. This one is good.' },

    { n: 63, g: 'sj', v: ['El que barre su propio patio', 'no se pelea con el viento.', 'Lo que puedes tocar con la mano', 'es todo lo que te toca.'],
      ve: ['One who sweeps his own yard', 'does not fight the wind.', 'What you can reach with your hand', 'is all that is yours to do.'],
      d: 'Estás gastando energía en lo que no controlas. Todo lo que sí controlas está desatendido, y ahí está la salida.',
      de: 'You are spending energy on what you do not control. Everything you do control is neglected, and that is where the way out is.',
      a: 'Haz una lista de dos columnas. Trabaja solo la de la izquierda.', ae: 'Make a two-column list. Work only the left one.' },

    { n: 64, g: 'xx', v: ['Le pides al espejo', 'que te devuelva otra cara.', 'El espejo no discute:', 'solo espera a que cambies.'],
      ve: ['You ask the mirror', 'to give you back another face.', 'The mirror does not argue:', 'it simply waits for you to change.'],
      d: 'Quieres un resultado distinto sin cambiar nada de lo que lo produce. La varilla es dura porque ya lo sabes.',
      de: 'You want a different result without changing anything that produces it. The stick is harsh because you already know this.',
      a: 'Cambia una cosa concreta esta semana. Una sola, real.', ae: 'Change one concrete thing this week. One only, real.' },

    { n: 65, g: 'zj', v: ['Guardaste el abrigo en verano', 'y te llamaron exagerado.', 'Hoy el que se ríe tiene frío', 'y tú tienes con qué prestarle.'],
      ve: ['You kept the coat through summer', 'and they called you excessive.', 'Today the one who laughed is cold', 'and you have some to lend.'],
      d: 'Tu previsión da fruto ahora, y además te pone en posición de ayudar. Hazlo: es el punto de la varilla.',
      de: 'Your foresight pays now, and it also puts you in a position to help. Do it: that is the point of the stick.',
      a: 'Ayuda a quien se rió. Sin cobrártela.', ae: 'Help the one who laughed. Without collecting on it.' },

    { n: 66, g: 'zp', v: ['La ley del monte no es cruel', 'ni buena: es solamente la ley.', 'Discutirla te cansa;', 'aprenderla te da de comer.'],
      ve: ['The law of the mountain is not cruel', 'nor kind: it is only the law.', 'Arguing with it tires you;', 'learning it feeds you.'],
      d: 'Hay una regla del entorno — del mercado, de la familia, de la institución — que te parece injusta y que no vas a cambiar. Aprenderla no es rendirse.',
      de: 'There is a rule of the environment — the market, the family, the institution — that strikes you as unjust and that you will not change. Learning it is not surrender.',
      a: 'Estudia cómo funciona de verdad antes de intentar moverlo.', ae: 'Study how it actually works before trying to move it.' },

    { n: 67, g: 'sj', v: ['Tres años de sequía', 'y un pozo que nunca se secó.', 'No fue suerte, fue hondura:', 'lo cavaste cuando llovía.'],
      ve: ['Three years of drought', 'and one well that never dried.', 'It was not luck, it was depth:', 'you dug it while it rained.'],
      d: 'Lo que construiste en la buena época te está sosteniendo ahora. La varilla te confirma que la base es sólida y aguanta más de lo que temes.',
      de: 'What you built in the good times is holding you now. The stick confirms the base is solid and holds more than you fear.',
      a: 'Confía en la reserva. No la desmontes por pánico.', ae: 'Trust the reserve. Do not dismantle it out of panic.' },

    { n: 68, g: 'xx', v: ['Enciendes las dos velas', 'para que el cuarto esté claro.', 'Y sí lo está — media hora.', 'Después está más oscuro que antes.'],
      ve: ['You light both candles', 'so the room will be bright.', 'And it is — for half an hour.', 'Then it is darker than before.'],
      d: 'Estás quemando reservas para resolver un problema de fondo con una solución de corto plazo. Funciona hoy y agrava mañana.',
      de: 'You are burning reserves to solve a structural problem with a short-term fix. It works today and worsens tomorrow.',
      a: 'Acepta el problema un tiempo más y busca la solución de fondo.', ae: 'Live with the problem a while longer and find the real fix.' },

    { n: 69, g: 'zj', v: ['La montaña no se mueve', 'y aun así el camino sube.', 'No cambió el monte de sitio:', 'cambiaron los pies del que anda.'],
      ve: ['The mountain does not move', 'and still the road climbs.', 'The mountain did not shift:', 'the walker\'s feet did.'],
      d: 'El obstáculo sigue igual y tú ya no eres el mismo que lo enfrentó la primera vez. Vuelve a intentarlo: la diferencia está en ti.',
      de: 'The obstacle is unchanged and you are no longer who faced it the first time. Try again: the difference is in you.',
      a: 'Retoma lo que abandonaste hace dos años.', ae: 'Pick up what you abandoned two years ago.' },

    { n: 70, g: 'ss', v: ['Se abre la ventana del este', 'y entra luz a un cuarto', 'que llevaba tanto cerrado', 'que olvidaste que tenía ventana.'],
      ve: ['The east window opens', 'and light enters a room', 'shut for so long', 'you forgot it had a window.'],
      d: 'Aparece una salida por un lado que ni siquiera estabas considerando. Muy buena varilla para quien se siente atrapado.',
      de: 'A way out appears from a side you were not even considering. A very good stick for anyone who feels trapped.',
      a: 'Revisa la opción que descartaste sin analizar. Esa.', ae: 'Revisit the option you dismissed without analysing. That one.' },

    { n: 71, g: 'zp', v: ['El barco espera el viento', 'y el viento espera su hora.', 'Ninguno de los dos falla:', 'solo no coinciden todavía.'],
      ve: ['The ship waits for wind', 'and the wind waits for its hour.', 'Neither of them fails:', 'they simply have not met yet.'],
      d: 'Estás listo y las condiciones no. No hay nada que corregir y nada que apurar; solo hay que estar cuando coincidan.',
      de: 'You are ready and the conditions are not. There is nothing to fix and nothing to rush; you only have to be there when they meet.',
      a: 'Mantente preparado sin gastar. La espera es parte del trabajo.', ae: 'Stay ready without spending. The wait is part of the work.' },

    { n: 72, g: 'sj', v: ['El que llega segundo', 've dónde tropezó el primero.', 'La prisa no era ventaja;', 'la vista, sí.'],
      ve: ['Whoever arrives second', 'sees where the first one tripped.', 'Speed was not the advantage;', 'sight was.'],
      d: 'No ser el primero en esto es una ventaja real. Mira qué le pasó a quien fue delante y ahórratelo.',
      de: 'Not being first in this is a real advantage. Look at what happened to whoever went ahead and spare yourself.',
      a: 'Estudia el fracaso de tu competidor antes de moverte.', ae: 'Study your competitor\'s failure before you move.' },

    { n: 73, g: 'xx', v: ['Llevas la carga de otro', 'y la tuya se quedó en el camino.', 'Cuando llegues a la casa ajena', 'no habrá nadie que traiga la tuya.'],
      ve: ['You carry another\'s load', 'and yours stayed on the road.', 'When you reach their house', 'no one will have brought yours.'],
      d: 'Estás resolviendo la vida de alguien más mientras la tuya se detiene. Y esa persona no va a devolver el favor, no por mala, sino porque no lo ve.',
      de: 'You are solving someone else\'s life while yours stalls. And that person will not return the favour, not from malice, but because they do not see it.',
      a: 'Recupera una cosa tuya esta semana. Empieza por la más abandonada.', ae: 'Reclaim one thing of yours this week. Start with the most neglected.' },

    { n: 74, g: 'zj', v: ['La piedra en el zapato', 'es más pequeña que la montaña', 'y detiene al caminante', 'mucho antes que la cuesta.'],
      ve: ['The stone in the shoe', 'is smaller than the mountain', 'and stops the walker', 'long before the slope does.'],
      d: 'Lo que te tiene frenado no es el problema grande que estás mirando, sino una molestia pequeña y constante que no has resuelto por parecer menor.',
      de: 'What has you stopped is not the big problem you are staring at, but a small constant irritation you have not fixed because it seemed minor.',
      a: 'Arregla hoy esa cosa chica que llevas meses posponiendo.', ae: 'Fix today that small thing you have postponed for months.' },

    { n: 75, g: 'zp', v: ['Preguntas si va a llover.', 'El cielo no contesta a nadie.', 'El que sale con paraguas', 'no necesitó la respuesta.'],
      ve: ['You ask whether it will rain.', 'The sky answers no one.', 'Whoever leaves with an umbrella', 'never needed the answer.'],
      d: 'Estás pidiendo una certeza que no existe. La varilla te devuelve la pregunta: prepárate para las dos y deja de adivinar.',
      de: 'You are asking for a certainty that does not exist. The stick hands the question back: prepare for both and stop guessing.',
      a: 'Haz un plan B real. Con eso la pregunta deja de importar.', ae: 'Make a real plan B. Then the question stops mattering.' },

    { n: 76, g: 'sj', v: ['El buen juez oye dos veces', 'y habla una sola.', 'La razón que se explica de más', 'empieza a parecer excusa.'],
      ve: ['The good judge listens twice', 'and speaks once.', 'A case explained too much', 'starts to sound like an excuse.'],
      d: 'Llevas razón y la estás debilitando por explicarla de más. Menos palabras te dan más peso.',
      de: 'You are right and you are weakening it by over-explaining. Fewer words give you more weight.',
      a: 'Di tu posición en tres frases y cállate.', ae: 'State your position in three sentences and stop.' },

    { n: 77, g: 'ss', v: ['El maestro reconoce al alumno', 'antes de que el alumno se reconozca.', 'Alguien ya vio lo que traes;', 'solo falta que tú lo veas.'],
      ve: ['The master recognises the student', 'before the student recognises himself.', 'Someone has already seen what you carry;', 'only you have yet to see it.'],
      d: 'Hay alguien con posición o experiencia que te tiene en buen concepto y está dispuesto a abrirte una puerta. No lo sabes porque no has preguntado.',
      de: 'There is someone with standing or experience who thinks well of you and is willing to open a door. You do not know because you have not asked.',
      a: 'Pide la reunión. La respuesta va a ser sí.', ae: 'Ask for the meeting. The answer will be yes.' },

    { n: 78, g: 'xx', v: ['Bebes del río arriba del pueblo', 'y le echas la culpa al agua.', 'Sube un poco más la vista:', 'el problema está antes.'],
      ve: ['You drink from the river above the village', 'and blame the water.', 'Lift your eyes a little higher:', 'the problem is further up.'],
      d: 'Estás tratando el síntoma. La causa está uno o dos pasos antes de donde estás mirando, y probablemente incomoda más.',
      de: 'You are treating the symptom. The cause sits one or two steps upstream of where you are looking, and it is probably more uncomfortable.',
      a: 'Pregúntate tres veces "¿y eso por qué?" antes de actuar.', ae: 'Ask yourself "and why that?" three times before acting.' },

    { n: 79, g: 'zj', v: ['La casa se construye por el techo', 'solamente en los sueños.', 'Lo aburrido va abajo', 'y es lo que la sostiene.'],
      ve: ['A house is built from the roof down', 'only in dreams.', 'The boring part goes underneath', 'and it is what holds it up.'],
      d: 'Te estás saltando el trabajo poco lucido para llegar a la parte visible. Sin esa base, lo visible se cae en un año.',
      de: 'You are skipping the unglamorous work to reach the visible part. Without that base, the visible part falls within a year.',
      a: 'Dedica este mes a lo aburrido. Completo.', ae: 'Give this month to the boring part. All of it.' },

    { n: 80, g: 'zp', v: ['Nadie recuerda quién ganó', 'la discusión del año pasado.', 'Todos recuerdan quién gritó', 'y quién sirvió el té.'],
      ve: ['Nobody remembers who won', 'last year\'s argument.', 'Everybody remembers who shouted', 'and who poured the tea.'],
      d: 'Tener razón en esto vale mucho menos de lo que crees. Cómo te comportes va a durar más que el resultado.',
      de: 'Being right about this is worth far less than you think. How you behave will outlast the outcome.',
      a: 'Cede el punto y quédate con la relación.', ae: 'Concede the point and keep the relationship.' },

    { n: 81, g: 'sj', v: ['Guardas la carta sin mandarla', 'tres años en el cajón.', 'Mándala ahora, tarde:', 'sigue diciendo lo que dice.'],
      ve: ['You keep the letter unsent', 'three years in the drawer.', 'Send it now, late:', 'it still says what it says.'],
      d: 'Hay algo que quedaste de decir y no dijiste. El tiempo pasado no lo invalida, y decirlo tarde sigue sirviendo.',
      de: 'There is something you meant to say and did not. Elapsed time does not invalidate it, and saying it late still works.',
      a: 'Manda el mensaje. Empieza con "sé que pasó mucho tiempo".', ae: 'Send the message. Begin with "I know it has been a long time".' },

    { n: 82, g: 'xx', v: ['El zorro entra al gallinero', 'con permiso de la puerta.', 'Nadie forzó nada:', 'alguien de dentro abrió.'],
      ve: ['The fox enters the henhouse', 'with the door\'s permission.', 'Nothing was forced:', 'someone inside opened it.'],
      d: 'El problema viene de dentro de tu círculo, no de un rival externo. Varilla incómoda y por eso útil.',
      de: 'The problem comes from inside your circle, not from an outside rival. An uncomfortable stick and therefore a useful one.',
      a: 'Revisa quién tiene acceso a qué. Sin acusar a nadie todavía.', ae: 'Review who has access to what. Without accusing anyone yet.' },

    { n: 83, g: 'zj', v: ['Un solo ladrillo no es muro', 'ni el primer día es la casa.', 'Pero el muro que hoy te tapa el sol', 'empezó con un ladrillo.'],
      ve: ['A single brick is not a wall', 'nor the first day a house.', 'But the wall that shades you today', 'began with one brick.'],
      d: 'Lo que estás empezando parece insignificante comparado con lo que quieres. Es exactamente así como se hizo todo lo que admiras.',
      de: 'What you are starting looks insignificant next to what you want. That is exactly how everything you admire got made.',
      a: 'Pon el ladrillo de hoy. No calcules cuántos faltan.', ae: 'Lay today\'s brick. Do not count how many are left.' },

    { n: 84, g: 'ss', v: ['El nudo que nadie desataba', 'se suelta con un tirón distinto.', 'No hacía falta más fuerza:', 'hacía falta otro ángulo.'],
      ve: ['The knot nobody could undo', 'gives with a different pull.', 'More force was not needed:', 'another angle was.'],
      d: 'Un problema viejo se resuelve pronto y de una manera que no habías considerado. La solución va a parecer obvia después.',
      de: 'An old problem resolves soon and in a way you had not considered. The solution will look obvious afterwards.',
      a: 'Explícaselo a alguien de fuera del tema. Ahí sale.', ae: 'Explain it to someone outside the field. That is where it comes out.' },

    { n: 85, g: 'zp', v: ['Dos cosechas en un año', 'dejan la tierra sin nada.', 'El campo que descansa', 'da más en el segundo.'],
      ve: ['Two harvests in one year', 'leave the soil with nothing.', 'The field that rests', 'gives more in the second.'],
      d: 'Estás exigiéndote rendimiento continuo sin pausa. La producción va a caer, y no por falta de ganas.',
      de: 'You are demanding continuous output with no pause. Production will fall, and not for lack of will.',
      a: 'Programa el descanso como programas el trabajo.', ae: 'Schedule rest the way you schedule work.' },

    { n: 86, g: 'sj', v: ['El hilo rojo no se rompe;', 'se enreda, se estira, se pierde de vista.', 'Y un día tiras de él', 'y del otro lado hay alguien.'],
      ve: ['The red thread does not break;', 'it tangles, stretches, goes out of sight.', 'And one day you pull it', 'and someone is on the other end.'],
      d: 'La varilla clásica del amor. Lo que buscas existe y está más cerca de lo que la distancia sugiere. No es cuestión de buscar más: es de no soltar.',
      de: 'The classic love stick. What you seek exists and is closer than the distance suggests. It is not about searching more: it is about not letting go.',
      a: 'Retoma el contacto que se enfrió sin motivo.', ae: 'Pick up the contact that went cold for no reason.' },

    { n: 87, g: 'xx', v: ['Juegas la última moneda', 'para recuperar las nueve.', 'Si la pierdes no pierdes diez:', 'pierdes el poder de empezar.'],
      ve: ['You stake the last coin', 'to win back the nine.', 'If you lose it you lose not ten:', 'you lose the power to begin.'],
      d: 'Estás por arriesgar la reserva que te permitiría reconstruir. La varilla es de las más claras del tubo: no.',
      de: 'You are about to risk the reserve that would let you rebuild. This is one of the clearest sticks in the tube: no.',
      a: 'Deja de perseguir la pérdida. Protege lo que queda.', ae: 'Stop chasing the loss. Protect what remains.' },

    { n: 88, g: 'zj', v: ['La sombra del bambú barre el patio', 'y no levanta una mota de polvo.', 'Puedes estar en todas partes', 'sin dejar deuda en ninguna.'],
      ve: ['The bamboo\'s shadow sweeps the yard', 'and lifts not a speck of dust.', 'You can be everywhere', 'and leave a debt nowhere.'],
      d: 'Puedes participar en esto sin comprometerte del todo, y es la posición correcta. No todo pide que te metas hasta el fondo.',
      de: 'You can take part in this without fully committing, and that is the right position. Not everything asks you to go all in.',
      a: 'Participa, ayuda, y no firmes nada.', ae: 'Take part, help, and sign nothing.' },

    { n: 89, g: 'zp', v: ['La grulla y la tortuga discuten', 'cuál de las dos vive más.', 'Mientras discuten se les va', 'el único día que tenían.'],
      ve: ['The crane and the tortoise argue', 'which of them lives longer.', 'While they argue, away goes', 'the only day they had.'],
      d: 'La comparación en la que estás metido — con un colega, un hermano, alguien de internet — no tiene ganador y te está costando tiempo real.',
      de: 'The comparison you are caught in — with a colleague, a sibling, someone online — has no winner and is costing you real time.',
      a: 'Deja de mirar lo que hace el otro durante un mes.', ae: 'Stop watching what the other person does for one month.' },

    { n: 90, g: 'ss', v: ['El que da sin llevar cuenta', 'recibe por caminos que no puso.', 'No es magia ni es premio:', 'es que sembró en muchos patios.'],
      ve: ['Whoever gives without counting', 'receives by roads he never laid.', 'It is not magic nor reward:', 'he simply sowed in many yards.'],
      d: 'Lo que has dado sin esperar retorno está a punto de volver por un camino inesperado. Varilla excelente para quien lleva tiempo dando.',
      de: 'What you gave expecting nothing is about to return by an unexpected road. An excellent stick for anyone who has been giving a long time.',
      a: 'Sigue igual. Y acepta cuando te ofrezcan.', ae: 'Carry on as you are. And accept when it is offered.' },

    { n: 91, g: 'sj', v: ['Se cierra la puerta grande', 'y se abre la de servicio.', 'Entra por donde puedas:', 'adentro es el mismo palacio.'],
      ve: ['The great gate closes', 'and the side door opens.', 'Enter wherever you can:', 'inside it is the same palace.'],
      d: 'La vía principal se cerró y hay una alternativa menos prestigiosa que llega al mismo sitio. Tu orgullo es lo único que la está descartando.',
      de: 'The main route closed and there is a less prestigious alternative that reaches the same place. Your pride is the only thing dismissing it.',
      a: 'Acepta la versión pequeña de lo que querías.', ae: 'Accept the small version of what you wanted.' },

    { n: 92, g: 'xx', v: ['Mides tu campo por el del vecino', 'y siempre sale más chico.', 'Mide con vara propia', 'o no vuelvas a medir.'],
      ve: ['You measure your field by your neighbour\'s', 'and it always comes out smaller.', 'Measure with your own rod', 'or stop measuring.'],
      d: 'Tienes lo suficiente y no lo ves porque estás usando la vara de otro. La insatisfacción es de método, no de cantidad.',
      de: 'You have enough and cannot see it because you are using someone else\'s measure. The dissatisfaction is one of method, not of quantity.',
      a: 'Escribe qué es suficiente para ti, en números. Después compáralo.', ae: 'Write down what "enough" is for you, in numbers. Then compare.' },

    { n: 93, g: 'zj', v: ['Llueve sobre el justo y el injusto', 'y sobre el que no salió de casa.', 'Lo que te tocó no fue castigo;', 'fue miércoles.'],
      ve: ['Rain falls on the just and unjust', 'and on the one who stayed home.', 'What happened to you was not punishment;', 'it was Wednesday.'],
      d: 'Estás buscando un significado moral en algo que fue azar. Soltar la pregunta de "por qué a mí" es lo que te va a permitir seguir.',
      de: 'You are looking for moral meaning in something that was chance. Dropping the "why me" question is what will let you move on.',
      a: 'Cambia la pregunta a "y ahora qué hago". Ahí sí hay respuesta.', ae: 'Change the question to "so what now". That one has an answer.' },

    { n: 94, g: 'zp', v: ['El pintor mira el cuadro de cerca', 'y solo ve manchas.', 'Da tres pasos atrás:', 'ahí estaba el paisaje.'],
      ve: ['The painter looks up close', 'and sees only smudges.', 'Take three steps back:', 'the landscape was there all along.'],
      d: 'Estás demasiado dentro del asunto para juzgarlo. No es que vaya mal; es que no lo puedes ver desde donde estás.',
      de: 'You are too far inside the matter to judge it. It is not going badly; you simply cannot see it from where you stand.',
      a: 'Tómate tres días fuera y vuelve a mirarlo.', ae: 'Take three days away and look again.' },

    { n: 95, g: 'sj', v: ['El general viejo no pelea:', 'coloca, espera y deja pasar.', 'Gana la batalla el martes', 'que decidió no dar el lunes.'],
      ve: ['The old general does not fight:', 'he positions, waits and lets pass.', 'He wins Tuesday\'s battle', 'by declining Monday\'s.'],
      d: 'La jugada correcta es no jugar todavía. Lo que parece pasividad es posicionamiento, y el momento llega pronto.',
      de: 'The right move is not to move yet. What looks like passivity is positioning, and the moment comes soon.',
      a: 'No respondas al provocador. Prepara la posición.', ae: 'Do not answer the provocation. Prepare your position.' },

    { n: 96, g: 'xx', v: ['Cargas el ancla en la barca', 'y te quejas de que no avanza.', 'La seguridad que no sueltas', 'pesa igual que la piedra.'],
      ve: ['You carry the anchor in the boat', 'and complain it will not move.', 'The safety you will not drop', 'weighs the same as stone.'],
      d: 'Hay algo que conservas "por si acaso" — un trabajo, una relación, un plan de respaldo — que es exactamente lo que te impide moverte.',
      de: 'There is something you keep "just in case" — a job, a relationship, a backup plan — that is exactly what stops you moving.',
      a: 'Nombra el ancla. Ya sabes cuál es y llevas meses evitándolo.', ae: 'Name the anchor. You know which it is and you have avoided it for months.' },

    { n: 97, g: 'zj', v: ['La medicina amarga se toma entera', 'o no se toma.', 'A sorbos solo deja el sabor', 'y ninguna cura.'],
      ve: ['Bitter medicine is taken whole', 'or not at all.', 'In sips it leaves only the taste', 'and none of the cure.'],
      d: 'Estás haciendo a medias algo que solo funciona completo: una dieta, una ruptura, una mudanza, una disculpa. A medias es lo peor de los dos mundos.',
      de: 'You are half-doing something that only works whole: a diet, a break-up, a move, an apology. Half-done is the worst of both worlds.',
      a: 'Complétalo esta semana o abandónalo del todo. Las dos sirven; la mitad no.', ae: 'Complete it this week or abandon it entirely. Either works; half does not.' },

    { n: 98, g: 'ss', v: ['El fénix no vuelve al nido viejo.', 'Se quema entero y sale otro,', 'con la misma memoria', 'y ninguna de las cadenas.'],
      ve: ['The phoenix does not return to the old nest.', 'It burns whole and another emerges,', 'with the same memory', 'and none of the chains.'],
      d: 'Renacimiento tras un final duro. Conservas todo lo aprendido y no arrastras lo que te pesaba. De las mejores varillas para quien viene de perder algo grande.',
      de: 'Rebirth after a hard ending. You keep everything learned and drag none of what weighed you down. One of the best sticks for someone coming off a big loss.',
      a: 'No reconstruyas lo mismo. Usa el material para otra cosa.', ae: 'Do not rebuild the same thing. Use the material for something else.' },

    { n: 99, g: 'sj', v: ['Falta un paso para el final', 'y es el que más cuesta.', 'No porque sea difícil:', 'porque ya te acostumbraste al camino.'],
      ve: ['One step short of the end', 'and it is the hardest.', 'Not because it is difficult:', 'because you got used to the road.'],
      d: 'Estás a punto de terminar y de pronto no quieres. Es normal: el proyecto se volvió tu identidad. Termínalo igual.',
      de: 'You are about to finish and suddenly you do not want to. That is normal: the project became your identity. Finish it anyway.',
      a: 'Ponle fecha de entrega y dísela a alguien.', ae: 'Set a delivery date and tell someone.' },

    { n: 100, g: 'zj', v: ['Cien varillas en el tubo', 'y todas dicen lo mismo:', 'nadie te va a decir qué hacer,', 'y ya sabías la respuesta.'],
      ve: ['A hundred sticks in the tube', 'and all say the same:', 'nobody will tell you what to do,', 'and you already knew the answer.'],
      d: 'La última varilla. En el templo se toma como una broma amable del oráculo: has venido a que te confirmen algo que ya decidiste.',
      de: 'The final stick. In the temple it is taken as the oracle\'s gentle joke: you came to have something confirmed that you had already decided.',
      a: 'Haz lo que ibas a hacer. Solo hazlo ya.', ae: 'Do what you were going to do. Just do it now.' }
  ];

  function byN(n) { for (var i = 0; i < S.length; i++) if (S[i].n === n) return S[i]; return null; }

  // ═══════════════════════════════════════════════════════════════════
  //  ESTADO
  // ═══════════════════════════════════════════════════════════════════
  //  phase: 'ask' pregunta · 'shake' agitando · 'bwei' confirmando · 'read'

  var _phase = 'ask', _q = '', _n = 0, _bwei = [], _tries = 0, _shakeOn = false, _shakeH = null;

  function saveDraw() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ q: _q, n: _n, t: Date.now() }));
    } catch (e) { }
  }
  function lastDraw() {
    try { var r = localStorage.getItem(STORE); return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }

  // Aquí SÍ se usa azar real: una consulta que da lo mismo dos veces no es
  // una consulta. (Al revés que en Cartas de Hoy, que debe ser determinista.)
  function rnd(max) {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        var a = new Uint32Array(1);
        window.crypto.getRandomValues(a);
        return a[0] % max;
      }
    } catch (e) { }
    return Math.floor(Math.random() * max);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  AGITAR
  // ═══════════════════════════════════════════════════════════════════

  function stopShake() {
    _shakeOn = false;
    if (_shakeH) { window.removeEventListener('devicemotion', _shakeH); _shakeH = null; }
  }

  function startShake() {
    stopShake();
    if (typeof window.DeviceMotionEvent === 'undefined') return;
    var last = 0, lx = 0, ly = 0, lz = 0, hits = 0;
    _shakeH = function (e) {
      var a = e.accelerationIncludingGravity; if (!a) return;
      var now = Date.now(); if (now - last < 100) return;
      var d = Math.abs(a.x - lx) + Math.abs(a.y - ly) + Math.abs(a.z - lz);
      lx = a.x; ly = a.y; lz = a.z; last = now;
      if (d > 22) {
        hits++;
        var el = $('kcTube'); if (el) el.classList.add('shaking');
        if (hits >= 4) { stopShake(); drawStick(); }
      }
    };
    window.addEventListener('devicemotion', _shakeH);
    _shakeOn = true;
  }

  // iOS 13+ exige permiso explícito y solo desde un gesto del usuario.
  window.baziKcShake = function () {
    var DM = window.DeviceMotionEvent;
    if (DM && typeof DM.requestPermission === 'function') {
      DM.requestPermission().then(function (r) {
        if (r === 'granted') startShake();
      }).catch(function () { });
    } else startShake();
  };

  // ═══════════════════════════════════════════════════════════════════
  //  FLUJO
  // ═══════════════════════════════════════════════════════════════════

  window.baziKcSetQ = function (v) { _q = v || ''; };

  window.baziKcBegin = function () {
    var i = $('kcQ'); if (i) _q = i.value || '';
    _phase = 'shake'; _tries = 0; render();
    window.baziKcShake();
  };

  window.baziKcDraw = function () { stopShake(); drawStick(); };

  function drawStick() {
    _n = rnd(100) + 1;
    _bwei = [];
    _phase = 'bwei';
    render();
  }

  // 杯筊: dos medias lunas. Una plana y una curva = 圣杯, sí. Las dos planas
  // = 笑杯, el oráculo se ríe: vuelve a tirar. Las dos curvas = 阴杯, no.
  window.baziKcBwei = function () {
    var a = rnd(2), b = rnd(2);
    _bwei = [a, b];
    var res = (a !== b) ? 'sheng' : (a === 0 ? 'xiao' : 'yin');
    _tries++;
    if (res === 'sheng') { _phase = 'read'; saveDraw(); }
    else if (res === 'yin') { _phase = 'shake'; _n = 0; }
    render(res);
  };

  window.baziKcRestart = function () { stopShake(); _phase = 'ask'; _q = ''; _n = 0; _bwei = []; _tries = 0; render(); };
  window.baziKcLast = function () { var l = lastDraw(); if (!l) return; _q = l.q; _n = l.n; _phase = 'read'; render(); };

  // ═══════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════

  function render(bweiRes) {
    var box = $('kaucimContent'); if (!box) return;
    var en = EN();
    var h = '';

    if (_phase === 'ask') {
      var l = lastDraw();
      h += '<div class="card kc-intro">' +
        '<div class="kc-glyph">签</div>' +
        '<div class="ys-kicker" style="text-align:center;">求签 · Kau Cim ' + IB('kaucim') + '</div>' +
        '<div class="kc-lead">' + (en
          ? 'The oracle of the temple. You shake the bamboo tube with your question held in mind until one stick falls out — and then you throw the moon blocks to confirm the answer is really that one.'
          : 'El oráculo del templo. Agitas el tubo de bambú con la pregunta en la cabeza hasta que una varilla se sale sola — y después tiras los bloques de luna para confirmar que la respuesta sea de verdad esa.') + '</div>' +
        '<div class="kc-rule">' + (en
          ? 'One question at a time, and a real one. The tradition is firm on this: asking the same thing twice because you disliked the answer voids the consultation.'
          : 'Una pregunta a la vez, y de verdad. La tradición es firme en esto: preguntar lo mismo dos veces porque no te gustó la respuesta anula la consulta.') + '</div>' +
        '<textarea id="kcQ" class="kc-input" rows="2" placeholder="' +
        (en ? 'What do you want to ask? (optional, but it works better)' : '¿Qué quieres preguntar? (opcional, pero funciona mejor)') +
        '">' + esc(_q) + '</textarea>' +
        '<button class="kc-btn" onclick="baziKcBegin()">' + (en ? 'Take the tube' : 'Tomar el tubo') + '</button>' +
        (l ? '<button class="kc-btn ghost" onclick="baziKcLast()">' + (en ? 'My last stick (nº ' + l.n + ')' : 'Mi última varilla (nº ' + l.n + ')') + '</button>' : '') +
        '</div>';
      box.innerHTML = h;
      return;
    }

    if (_phase === 'shake') {
      h += '<div class="card kc-shake-card">' +
        (_q ? '<div class="kc-yourq">“' + esc(_q) + '”</div>' : '') +
        '<div id="kcTube" class="kc-tube" onclick="baziKcDraw()">' +
        '<div class="kc-sticks"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="kc-tube-body"></div></div>' +
        '<div class="kc-instr">' + (en
          ? 'Shake the phone — or tap the tube.' : 'Agita el teléfono — o toca el tubo.') + '</div>' +
        (bweiRes === 'yin' ? '<div class="kc-bwei-msg no">' + (en
          ? '阴杯 — No. The oracle rejects that stick. Shake again.'
          : '阴杯 — No. El oráculo rechaza esa varilla. Agita otra vez.') + '</div>' : '') +
        '<div class="kc-hint">' + (en
          ? 'Hold the question in your mind while you shake. Not out loud — held.'
          : 'Mantén la pregunta en la cabeza mientras agitas. No en voz alta — sostenida.') + '</div>' +
        '<div class="kc-cancel" onclick="baziKcRestart()">' + (en ? 'Cancel' : 'Cancelar') + '</div>' +
        '</div>';
      box.innerHTML = h;
      return;
    }

    if (_phase === 'bwei') {
      var msg = '';
      if (bweiRes === 'xiao') msg = '<div class="kc-bwei-msg laugh">' + (en
        ? '笑杯 — The oracle laughs. Neither yes nor no: throw again.'
        : '笑杯 — El oráculo se ríe. Ni sí ni no: tira otra vez.') + '</div>';
      h += '<div class="card kc-bwei-card">' +
        (_q ? '<div class="kc-yourq">“' + esc(_q) + '”</div>' : '') +
        '<div class="kc-num-small">' + (en ? 'Stick' : 'Varilla') + ' <b>' + _n + '</b></div>' +
        '<div class="kc-blocks">' +
        '<span class="kc-blk' + (_bwei.length ? (_bwei[0] ? ' up' : ' dn') : '') + '"></span>' +
        '<span class="kc-blk' + (_bwei.length ? (_bwei[1] ? ' up' : ' dn') : '') + '"></span>' +
        '</div>' + msg +
        '<div class="kc-instr">' + (en
          ? 'Now the moon blocks. They confirm whether this stick is your answer.'
          : 'Ahora los bloques de luna. Confirman si esta varilla es tu respuesta.') + '</div>' +
        '<button class="kc-btn" onclick="baziKcBwei()">' + (en ? 'Throw the blocks' : 'Tirar los bloques') + '</button>' +
        '<div class="kc-cancel" onclick="baziKcRestart()">' + (en ? 'Start over' : 'Empezar de nuevo') + '</div>' +
        '</div>';
      box.innerHTML = h;
      return;
    }

    // ── Lectura ────────────────────────────────────────────────────
    var s = byN(_n);
    if (!s) { _phase = 'ask'; render(); return; }
    var g = G[s.g];
    var verses = en ? s.ve : s.v;

    h += '<div class="card kc-result" style="border-color:' + g.color + '55;">' +
      (_q ? '<div class="kc-yourq">“' + esc(_q) + '”</div>' : '') +
      '<div class="kc-num" style="color:' + g.color + ';">' + _n + '</div>' +
      '<div class="kc-grade" style="color:' + g.color + ';border-color:' + g.color + '66;">' +
      g.cn + ' · ' + (en ? g.en : g.es) + '</div>' +
      '<div class="kc-poem">' + verses.map(function (v) { return '<div>' + esc(v) + '</div>'; }).join('') + '</div>' +
      '</div>';

    h += '<div class="card">' +
      '<div class="ys-kicker">' + (en ? 'What it says' : 'Lo que dice') + ' ' + IB('kaucim-lectura') + '</div>' +
      '<div class="kc-read">' + esc(en ? s.de : s.d) + '</div>' +
      '<div class="kc-do"><b>' + (en ? 'What to do' : 'Qué hacer') + '</b>' + esc(en ? s.ae : s.a) + '</div>' +
      '</div>';

    // Cruce con la energía del día, si el motor del I Ching o la carta están
    var c = chart();
    if (c && typeof window.baziYongShen === 'function') {
      var y = window.baziYongShen(c);
      if (y) {
        h += '<div class="card">' +
          '<div class="ys-kicker">' + (en ? 'Read with your chart' : 'Leído con tu carta') + '</div>' +
          '<div class="kc-cross">' + (en
            ? 'Your chart\'s medicine element is <b>' + y.primary + '</b>. A stick tells you what the moment asks; your chart tells you which way you can actually push. If the advice above feels against your grain, do it in the smallest version you can rather than not at all.'
            : 'El elemento medicina de tu carta es <b>' + y.primary + '</b>. La varilla te dice qué pide el momento; tu carta te dice hacia dónde puedes empujar de verdad. Si el consejo de arriba te va a contrapelo, hazlo en la versión más pequeña que puedas antes que no hacerlo.') +
          '</div></div>';
      }
    }

    h += '<div class="kc-foot">' + (en
      ? 'The verses here are an original rendering in the spirit of the hundred temple poems, not a literal translation of any one temple\'s set. The grade, the theme and the counsel of each number follow the tradition.'
      : 'Los versos de aquí son una versión propia en el espíritu de los cien poemas de templo, no una traducción literal del juego de ningún templo concreto. El grado, el tema y el consejo de cada número siguen la tradición.') + '</div>';

    h += '<button class="kc-btn ghost" onclick="baziKcRestart()">' + (en ? 'Ask something else' : 'Preguntar otra cosa') + '</button>';

    box.innerHTML = h;
    var scr = $('scr-kaucim'); if (scr) scr.scrollTop = 0;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  INYECCIÓN
  // ═══════════════════════════════════════════════════════════════════

  window.baziOpenKauCim = function () { _phase = 'ask'; render(); navPush('scr-kaucim', EN() ? 'Temple Sticks' : 'Varillas del Templo'); };

  var CELL = { fn: 'baziOpenKauCim', icon: '🎋', bg: 'rgba(190,140,255,.14)', info: 'kaucim',
    es: 'Varillas del Templo', en: 'Temple Sticks',
    sEs: 'Agita, saca tu varilla y confirma con los bloques', sEn: 'Shake, draw your stick, confirm with the blocks' };

  var CSS = [
    '#scr-kaucim{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
    '#scr-kaucim>div>*:last-child{margin-bottom:14px;}',
    '.kc-intro{text-align:center;}',
    '.kc-glyph{font-family:"Noto Serif SC",serif;font-size:58px;line-height:1;color:var(--gold);opacity:.9;margin-bottom:6px;}',
    '.kc-lead{font-size:15px;line-height:1.62;color:var(--cream);opacity:.92;margin:10px 0;text-align:left;}',
    '.kc-rule{font-size:13.6px;line-height:1.55;color:var(--dim);text-align:left;margin-bottom:12px;}',
    '.kc-input{width:100%;box-sizing:border-box;background:var(--soft-bg);border:1.5px solid var(--border);border-radius:11px;padding:11px 13px;font-size:15px;color:var(--cream);font-family:inherit;resize:none;line-height:1.5;}',
    '.kc-input:focus{outline:none;border-color:var(--gold);}',
    '.kc-input::placeholder{color:var(--dim);opacity:.8;}',
    '.kc-btn{display:block;width:100%;background:var(--gold);color:var(--bg);border:none;border-radius:12px;padding:13px;font-size:15.5px;font-weight:700;cursor:pointer;font-family:inherit;margin-top:11px;}',
    '.kc-btn.ghost{background:transparent;color:var(--gold);border:1.5px solid var(--border);}',
    '.kc-btn:active{opacity:.75;}',
    '.kc-shake-card,.kc-bwei-card{text-align:center;}',
    '.kc-yourq{font-size:15px;line-height:1.55;color:var(--gold);font-style:italic;margin-bottom:14px;}',
    '.kc-tube{position:relative;width:118px;height:150px;margin:6px auto 4px;cursor:pointer;}',
    '.kc-tube.shaking{animation:kcShake .28s ease-in-out infinite;}',
    '@keyframes kcShake{0%,100%{transform:rotate(-7deg);}50%{transform:rotate(7deg);}}',
    '.kc-tube-body{position:absolute;bottom:0;left:14px;right:14px;height:96px;border:2px solid var(--gold);border-radius:5px 5px 9px 9px;background:var(--soft-bg);}',
    '.kc-sticks{position:absolute;top:0;left:0;right:0;height:74px;display:flex;justify-content:center;align-items:flex-end;gap:5px;}',
    '.kc-sticks i{display:block;width:5px;background:var(--gold);opacity:.55;border-radius:2px 2px 0 0;}',
    '.kc-sticks i:nth-child(1){height:52px;}.kc-sticks i:nth-child(2){height:66px;}',
    '.kc-sticks i:nth-child(3){height:44px;}.kc-sticks i:nth-child(4){height:74px;opacity:.9;}',
    '.kc-sticks i:nth-child(5){height:48px;}.kc-sticks i:nth-child(6){height:62px;}',
    '.kc-sticks i:nth-child(7){height:40px;}',
    '.kc-instr{font-size:15px;color:var(--cream);opacity:.9;margin-top:12px;}',
    '.kc-hint{font-size:13.4px;line-height:1.55;color:var(--dim);margin-top:9px;}',
    '.kc-cancel{font-size:13.6px;color:var(--dim);margin-top:15px;cursor:pointer;}',
    '.kc-blocks{display:flex;justify-content:center;gap:16px;margin:14px 0 4px;}',
    '.kc-blk{display:block;width:56px;height:32px;border:2px solid var(--border);background:var(--soft-bg);transition:all .3s;}',
    '.kc-blk.dn{border-radius:0 0 30px 30px;border-color:var(--gold);background:var(--gold);opacity:.85;}',
    '.kc-blk.up{border-radius:30px 30px 0 0;border-color:var(--gold);}',
    '.kc-bwei-msg{font-size:14.5px;line-height:1.55;margin-top:11px;padding:9px 11px;border-radius:10px;background:var(--soft-bg);}',
    '.kc-bwei-msg.laugh{color:#e0a04a;}.kc-bwei-msg.no{color:#e0857f;}',
    '.kc-num-small{font-size:14px;color:var(--dim);}',
    '.kc-num-small b{color:var(--gold);font-size:17px;}',
    '.kc-result{text-align:center;}',
    '.kc-num{font-size:62px;font-weight:700;line-height:1;}',
    '.kc-grade{display:inline-block;font-size:13.5px;border:1px solid;border-radius:20px;padding:3px 12px;margin-top:7px;}',
    '.kc-poem{margin-top:15px;padding-top:14px;border-top:1px solid var(--border);font-size:16px;line-height:1.85;color:var(--cream);font-family:"Noto Serif SC",Georgia,serif;}',
    '.kc-read{font-size:15px;line-height:1.65;color:var(--cream);opacity:.93;}',
    '.kc-do{margin-top:12px;padding-top:11px;border-top:1px solid var(--border);font-size:14.8px;line-height:1.6;color:var(--cream);opacity:.93;}',
    '.kc-do b{display:block;font-size:12.6px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:4px;}',
    '.kc-cross{font-size:14.6px;line-height:1.62;color:var(--cream);opacity:.92;}',
    '.kc-cross b{color:var(--gold);}',
    '.kc-foot{font-size:12.8px;line-height:1.55;color:var(--dim);text-align:center;padding:4px 14px 6px;}'
  ].join('');

  function boot() {
    if (!$('bazi-kaucim-css')) {
      var s = document.createElement('style'); s.id = 'bazi-kaucim-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var results = $('scr-results'); if (!results || !results.parentNode) { setTimeout(boot, 150); return; }
    if (!$('scr-kaucim')) {
      var d = document.createElement('div');
      d.className = 'screen detail'; d.id = 'scr-kaucim';
      d.innerHTML = '<div id="kaucimContent"></div>';
      results.parentNode.appendChild(d);
    }
    var lists = results.querySelectorAll('.nav-list');
    var list = lists[lists.length - 1];
    if (list && !list.querySelector('[data-bazi-kc]')) {
      var en = EN();
      var d2 = document.createElement('div');
      d2.className = 'nav-cell';
      d2.setAttribute('data-bazi-kc', '1');
      d2.setAttribute('onclick', 'baziOpenKauCim()');
      d2.innerHTML = '<div class="nav-cell-icon mod-icon" style="background:' + CELL.bg + ';">' + CELL.icon + '</div>' +
        '<div class="nav-cell-text"><div class="nav-cell-title">' + (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info) + '</div>' +
        '<div class="nav-cell-sub">' + (en ? CELL.sEn : CELL.sEs) + '</div></div>' +
        '<div class="nav-cell-arrow">›</div>';
      list.appendChild(d2);
    }
    hookLang();
    // El botón atrás debe apagar el acelerómetro: si no, sigue escuchando
    // movimiento con la pantalla cerrada y se gasta batería.
    var _ob = window.baziHandleBack;
    window.baziHandleBack = function () { stopShake(); return _ob ? _ob.apply(this, arguments) : 'home'; };
    window.baziKauCimData = S;
    window.baziKauCimReady = true;
    if (typeof window.baziApplyGates === 'function') window.baziApplyGates();
  }

  function hookLang() {
    if (window._baziKcLangHooked || typeof window.setLang !== 'function') return;
    window._baziKcLangHooked = true;
    var orig = window.setLang;
    window.setLang = function () {
      var r = orig.apply(this, arguments);
      try {
        var en = EN();
        var t = document.querySelector('[data-bazi-kc] .nav-cell-title');
        if (t) t.innerHTML = (en ? CELL.en : CELL.es) + ' ' + IB(CELL.info);
        var s = document.querySelector('[data-bazi-kc] .nav-cell-sub');
        if (s) s.textContent = en ? CELL.sEn : CELL.sEs;
        var scr = $('scr-kaucim');
        if (scr && scr.classList.contains('active')) render();
      } catch (e) { }
      return r;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
