/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Lectura diaria más variada, semana y compartir un signo
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var EN = function () { return _lang === 'en'; };

  // Variantes por tipo de día. La primera de cada tipo es la de DAILY_GUIDANCE.
  // Cada entrada: [mensaje, a favor, cuidado] en español y en inglés.
  var EXTRA = {
    resource: [
      { es: ['Hoy el día juega de tu lado sin que tengas que empujar. Aprovecha para llenar el tanque.', 'Estudiar, dormir bien, dejarte ayudar.', 'La comodidad puede convertirse en pereza.'],
        en: ['Today works in your favor without much pushing. Use it to refill your tank.', 'Studying, resting well, accepting help.', 'Comfort can turn into laziness.'] },
      { es: ['Llega apoyo: una idea, un consejo o una persona. Mantente disponible para recibirlo.', 'Consultar a quien sabe más, leer, planear.', 'No prometas devolver todo hoy mismo.'],
        en: ['Support arrives: an idea, advice or a person. Stay open to receive it.', 'Asking someone who knows more, reading, planning.', 'Don\'t promise to give it all back today.'] },
      { es: ['Buen día para entender antes que para correr. Lo que aprendes ahora se queda.', 'Ordenar pendientes, repasar, pedir una segunda opinión.', 'Pensar demasiado sin decidir nada.'],
        en: ['A good day to understand rather than rush. What you learn now stays.', 'Sorting tasks, reviewing, getting a second opinion.', 'Overthinking without deciding.'] }
    ],
    expression: [
      { es: ['Tienes la palabra fácil. Di lo que llevas tiempo guardando, con buen tono.', 'Conversaciones pendientes, escribir, presentar ideas.', 'Hablar de más por entusiasmo.'],
        en: ['Words come easily. Say what you have been holding back, kindly.', 'Pending conversations, writing, pitching ideas.', 'Saying too much out of excitement.'] },
      { es: ['El día pide sacar algo fuera: un proyecto, un dibujo, una receta, un mensaje.', 'Crear, enseñar, mostrar tu trabajo.', 'Gastar toda la energía y quedarte sin nada en la noche.'],
        en: ['The day asks you to put something out: a project, a drawing, a recipe, a message.', 'Creating, teaching, showing your work.', 'Burning all your energy before evening.'] },
      { es: ['Se te ocurren salidas que ayer no veías. Anótalas antes de que se vayan.', 'Lluvia de ideas, probar algo nuevo, jugar.', 'Criticar en voz alta lo que aún puede mejorar.'],
        en: ['You see ways out you missed yesterday. Write them down.', 'Brainstorming, trying something new, playing.', 'Voicing criticism too sharply.'] }
    ],
    power: [
      { es: ['Buen día para lo concreto: números, acuerdos y cosas que se pueden tocar.', 'Cobrar, pagar, cerrar un trato, ordenar cuentas.', 'Comprar por impulso.'],
        en: ['A good day for concrete things: numbers, agreements, tangible results.', 'Collecting, paying, closing a deal, sorting accounts.', 'Impulse buying.'] },
      { es: ['Lo que empieces con método hoy tiene con qué sostenerse.', 'Avanzar el proyecto que da de comer, negociar.', 'Tratar a la gente como si fuera un pendiente más.'],
        en: ['What you start methodically today can hold up.', 'Advancing the work that pays, negotiating.', 'Treating people like one more task.'] },
      { es: ['Se presenta una oportunidad práctica. Mírala con calma y decide.', 'Vender, pedir lo que vale tu trabajo, revisar gastos.', 'Querer abarcar más de lo que puedes cumplir.'],
        en: ['A practical opportunity shows up. Look calmly, then decide.', 'Selling, asking what your work is worth, reviewing expenses.', 'Taking on more than you can deliver.'] }
    ],
    pressure: [
      { es: ['Hoy conviene hacer una cosa a la vez y hacerla bien.', 'Cumplir un compromiso, ordenar, terminar.', 'Tomar como ataque lo que solo es prisa ajena.'],
        en: ['Do one thing at a time today, and do it well.', 'Keeping a commitment, tidying, finishing.', 'Reading other people\'s hurry as an attack.'] },
      { es: ['Puede haber exigencias de fuera. Tu calma vale más que tu respuesta rápida.', 'Escuchar, respetar plazos, cuidar el cuerpo.', 'Firmar o contestar en caliente.'],
        en: ['Outside demands may show up. Calm beats a quick reply.', 'Listening, meeting deadlines, caring for your body.', 'Signing or replying while upset.'] },
      { es: ['La disciplina de hoy te ahorra problemas de mañana.', 'Revisar detalles, trámites, poner límites claros.', 'Exigirte más de lo razonable.'],
        en: ['Today\'s discipline saves tomorrow\'s trouble.', 'Checking details, paperwork, setting clear limits.', 'Demanding too much of yourself.'] }
    ],
    peer: [
      { es: ['Hay compañía para lo que quieras mover. Invita a alguien.', 'Trabajo en equipo, deporte, retomar amistades.', 'Gastar de más por quedar bien.'],
        en: ['There is company for what you want to move. Invite someone.', 'Teamwork, sport, reconnecting with friends.', 'Overspending to impress.'] },
      { es: ['Te sientes firme en lo tuyo. Buen momento para sostener tu postura sin pelear.', 'Decidir por ti, defender una idea.', 'La terquedad disfrazada de seguridad.'],
        en: ['You feel firm in yourself. Hold your position without fighting.', 'Deciding for yourself, standing by an idea.', 'Stubbornness dressed as confidence.'] },
      { es: ['Las alianzas pesan hoy: con quién haces las cosas importa tanto como qué haces.', 'Acordar reparto de tareas, apoyar a un par.', 'Competir con quien está de tu lado.'],
        en: ['Alliances matter today: who you work with counts as much as what you do.', 'Splitting tasks, backing a peer.', 'Competing with your own side.'] }
    ]
  };

  function dayNumber(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 86400000); }

  function guideFor(type, y, m, d) {
    var list = EXTRA[type], i = ((dayNumber(y, m, d) % 4) + 4) % 4;
    if (!i) return _dg()[type];
    var v = list[i - 1][EN() ? 'en' : 'es'];
    return { title: _dg()[type].title, message: v[0], favor: v[1], care: v[2] };
  }

  window.baziDayTip = function (chart, day, date) {
    var type = dailyRelation(day.stemEl, STEM_EL[chart.dp.si]);
    return guideFor(type, date.getFullYear(), date.getMonth() + 1, date.getDate()).message;
  };

  // ── Animales y colores del día ────────────────────────────────────────
  var COLORS = {
    Madera: [['Verde', 'Green', '#3fae6a']],
    Fuego: [['Rojo', 'Red', '#d9433d'], ['Morado', 'Purple', '#8a4fc0']],
    Tierra: [['Amarillo', 'Yellow', '#e0b52f'], ['Café', 'Brown', '#8d6141']],
    Metal: [['Blanco', 'White', '#f4f4f6'], ['Dorado', 'Gold', '#c9a23c']],
    Agua: [['Azul', 'Blue', '#2f74c0'], ['Negro', 'Black', '#22202a']]
  };

  // El color que acompaña el día: su elemento y el que lo alimenta.
  function colorsFor(el) {
    var feeds = Object.keys(EL_GENERATES).filter(function (k) { return EL_GENERATES[k] === el; })[0];
    return COLORS[el].concat(COLORS[feeds].slice(0, 1));
  }

  function friendsOf(bi) {
    var out = [];
    LIU_HE.forEach(function (p) { if (p.indexOf(bi) >= 0) out.push(p[0] === bi ? p[1] : p[0]); });
    SAN_HE.forEach(function (g) { if (g.indexOf(bi) >= 0) g.forEach(function (x) { if (x !== bi) out.push(x); }); });
    return out;
  }

  function animalChips(list) {
    return list.map(function (b) {
      return '<span class="mj-chip"><img src="assets/' + BRANCH_IMG[b] + '.png" alt="">' + animalName(BRANCH_ANIMAL[b]) + '</span>';
    }).join('');
  }

  function dayExtras(r) {
    var en = EN(), bi = r.dp.bi, mine = _currentChart.dp.bi;
    var rel = (bi + 6) % 12 === mine
      ? (en ? 'The day clashes with your Day branch: leave margin and avoid forcing things.' : 'El día choca con la rama de tu Día: deja margen y no fuerces las cosas.')
      : friendsOf(bi).indexOf(mine) >= 0
        ? (en ? 'The day is in harmony with your Day branch: agreements flow better.' : 'El día armoniza con la rama de tu Día: los acuerdos fluyen mejor.')
        : '';
    return (rel ? '<div class="mj-rel">' + rel + '</div>' : '') +
      '<div class="guidance-label mj-label">' + (en ? 'Colors of the day' : 'Colores del día') + '</div><div class="mj-row">' +
      colorsFor(r.dayEl).map(function (c) { return '<span class="mj-chip"><i style="background:' + c[2] + '"></i>' + c[en ? 1 : 0] + '</span>'; }).join('') +
      '</div><div class="guidance-label mj-label">' + (en ? 'Compatible animals today' : 'Animales compatibles hoy') + '</div><div class="mj-row">' +
      animalChips(friendsOf(bi)) + '</div><div class="mj-clash">' + (en ? 'Clashes today: ' : 'Hoy choca: ') + animalName(BRANCH_ANIMAL[(bi + 6) % 12]) + '</div>';
  }

  // ── Semana ────────────────────────────────────────────────────────────
  function renderWeek() {
    var box = $('weekCard'); if (!box || !_currentChart) return;
    var en = EN(), head = '<div class="guidance-label">' + (en ? 'Your next 7 days' : 'Tus próximos 7 días') + '</div>';
    if (window.baziIsPremium && !window.baziIsPremium()) {
      box.innerHTML = head + '<button class="small-btn primary mj-wide" onclick="baziOpenBuy()">🔒 ' + (en ? 'Unlock the weekly view' : 'Desbloquear la vista semanal') + '</button>';
      return;
    }
    var fmt = new Intl.DateTimeFormat(en ? 'en-US' : 'es-MX', { weekday: 'short' });
    var days = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i);
      days.push({ date: d, e: buildEnergyDay(_currentChart, d.getFullYear(), d.getMonth() + 1, d.getDate()) });
    }
    var best = days.reduce(function (a, b) { return b.e.overall > a.e.overall ? b : a; });
    var low = days.reduce(function (a, b) { return b.e.overall < a.e.overall ? b : a; });
    var long = new Intl.DateTimeFormat(en ? 'en-US' : 'es-MX', { weekday: 'long', day: 'numeric' });
    box.innerHTML = head + '<div class="mj-week">' + days.map(function (x) {
      return '<div class="mj-day' + (x === best ? ' best' : '') + '"><span>' + fmt.format(x.date).replace('.', '') + '</span><b style="color:' +
        energyScoreColor(x.e.overall) + '">' + x.e.overall + '</b><img src="assets/' + BRANCH_IMG[x.e.dp.bi] + '.png" alt="' + animalName(x.e.animal) + '"></div>';
    }).join('') + '</div><div class="mj-clash">' + (en ? 'Best day: ' : 'Mejor día: ') + long.format(best.date) +
      ' · ' + (en ? 'Take it easy: ' : 'Con calma: ') + long.format(low.date) + '</div>';
  }

  // ── Compartir un signo ────────────────────────────────────────────────
  var _sign = null;

  function renderSignShare() {
    var box = $('signShareCard'); if (!box) return;
    var en = EN();
    if (_sign === null) _sign = _currentChart ? (_currentChart.sp || _currentChart.yp).bi : 0;
    box.innerHTML = '<div class="guidance-label">' + (en ? 'Share a sign' : 'Comparte un signo') + '</div>' +
      '<div class="mj-clash">' + (en ? 'Pick the animal of a friend or relative and send them their card.' : 'Elige el animal de un amigo o familiar y mándale su ficha.') + '</div>' +
      '<select class="mj-wide" id="signSelect" aria-label="' + (en ? 'Animal' : 'Animal') + '">' + BRANCH_ANIMAL.map(function (a, i) {
        return '<option value="' + i + '"' + (i === _sign ? ' selected' : '') + '>' + animalName(a) + '</option>';
      }).join('') + '</select><button class="small-btn primary mj-wide" id="signShareBtn">' + (en ? 'Share card' : 'Compartir ficha') + '</button>';
    $('signSelect').onchange = function () { _sign = Number(this.value); };
    $('signShareBtn').onclick = function () {
      var name = animalName(BRANCH_ANIMAL[_sign]);
      shareGeneratedCard('sign', (en ? 'The ' : 'Signo ') + name, (en ? 'Your Chinese sign: ' : 'Tu signo chino: ') + name);
    };
  }

  window.baziDrawSign = async function (ctx) {
    var en = EN(), bi = _sign, name = animalName(BRANCH_ANIMAL[bi]);
    var info = (en ? ANIMAL_INFO_EN : ANIMAL_INFO)[BRANCH_ANIMAL[bi]];
    cardBase(ctx, name, en ? 'Chinese zodiac' : 'Zodíaco chino');
    var img = await loadCardImage('assets/' + BRANCH_IMG[bi] + '.png');
    if (img) ctx.drawImage(img, 300, 320, 480, 480);
    var y = 900;
    [[t('zodiac.character'), info[0]], [t('zodiac.strength'), info[1]], [t('zodiac.challenge'), info[2]]].forEach(function (row) {
      ctx.fillStyle = '#bd8cff'; ctx.font = '600 30px Cinzel,Georgia,serif'; ctx.fillText(row[0].toUpperCase(), 540, y);
      ctx.fillStyle = '#f0e8ff'; ctx.font = '36px Georgia,serif';
      y = canvasWrap(ctx, row[1], 540, y + 56, 860, 50, 4) + 56;
    });
    ctx.fillStyle = '#c0a8e0'; ctx.font = '32px Georgia,serif';
    canvasWrap(ctx, (en ? 'Gets along with: ' : 'Se lleva bien con: ') + friendsOf(bi).map(function (b) { return animalName(BRANCH_ANIMAL[b]); }).join(', '), 540, y + 20, 860, 46, 2);
  };

  // ── Enganches ─────────────────────────────────────────────────────────
  var CSS = [
    '.mj-label{margin-top:14px;}',
    '.mj-row{display:flex;flex-wrap:wrap;gap:7px;margin-top:7px;}',
    '.mj-chip{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;border:1px solid var(--border);background:var(--soft-bg);font-size:14px;color:var(--cream);}',
    '.mj-chip img{width:22px;height:22px;}',
    '.mj-chip i{width:14px;height:14px;border-radius:50%;border:1px solid var(--border);}',
    '.mj-clash{font-size:13.5px;line-height:1.5;color:var(--dim);margin-top:9px;}',
    '.mj-rel{margin-top:12px;font-size:14.5px;line-height:1.5;color:var(--cream);}',
    '.mj-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:9px;}',
    '.mj-day{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0;border-radius:10px;border:1px solid var(--border);background:var(--soft-bg);font-size:12px;color:var(--dim);text-transform:capitalize;}',
    '.mj-day b{font-size:16px;}',
    '.mj-day img{width:24px;height:24px;}',
    '.mj-day.best{border-color:var(--gold);border-width:2px;}',
    '.mj-wide{display:block;width:100%;margin-top:10px;min-height:42px;}',
    'select.mj-wide{padding:0 12px;border-radius:10px;border:1px solid var(--border);background:var(--soft-bg);color:var(--cream);font-size:15px;}'
  ].join('');

  function boot() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);

    var build = window.buildDailyReading;
    window.buildDailyReading = function (chart) {
      var r = build.apply(this, arguments);
      if (r) r.guide = guideFor(r.type, r.y, r.m, r.d);
      return r;
    };
    var daily = window.renderDaily;
    window.renderDaily = function () {
      var out = daily.apply(this, arguments);
      var card = $('dailyCard');
      if (card && _dailyReading && _currentChart) {
        card.insertAdjacentHTML('beforeend', dayExtras(_dailyReading));
        renderWeek();
        _sign = null;
        renderSignShare();
      }
      return out;
    };
    window.renderDaily();
    renderSignShare();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
