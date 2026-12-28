/* ═══════════════════════════════════════════════════════════════════════
   DragonShen — Guía Feng Shui Personal (PDF) 风水指南
   ───────────────────────────────────────────────────────────────────────
   El PDF de la Carta Feng Shui. No es el resumen de la pantalla: es la guía
   completa que alguien se lleva y usa durante un mes — con su perfil de
   colores, su brújula, un capítulo por cada rincón y por cada objetivo,
   cuarto por cuarto con diagramas, elementos a fondo, el año, un reto de 30
   días, lista de compras, preguntas frecuentes y glosario.

   Todo sale de los motores que ya tiene la app (fscarta.js → BaziFSC):
   elementos, Kua, estrellas voladoras y objetos. Aquí solo hay maquetación
   y texto. Siempre en español, igual que el PDF del BaZi.

   Se apoya en el motor de documentos de index.html (_PdfDoc, páginas en
   canvas → JPEG → PDF). Sin números sueltos: cada dato lleva su explicación.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var F, TB;   // BaziFSC y sus tablas, se asignan al construir

  // ═══════════════════════════════════════════════════════════════════
  //  UTILIDADES DE MAQUETACIÓN
  // ═══════════════════════════════════════════════════════════════════

  var GOOD = '#2f9e63', BAD = '#c43a48', WARN = '#c0652a';

  function svgToImg(svg, w, h) {
    return new Promise(function (res) {
      // El texto de los dibujos no pasa por el canvas: se traduce aquí.
      if (window.baziTr) svg = svg.replace(/(<(?:text|tspan)\b[^>]*>)([^<]+)/g, function (m, tag, txt) {
        var tr = window.baziTr(txt);
        return tr === txt ? m : tag + tr.replace(/&(?!\w+;|#)/g, '&amp;').replace(/</g, '&lt;');
      });
      var s = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" ');
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { res(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  function drawImg(doc, img, w, h) {
    if (!img) return;
    doc.custom(h + 8, function (g, x0, y0, pw) { g.drawImage(img, x0 + (pw - w) / 2, y0, w, h); });
  }
  function lighten(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(c) { return Math.round(c + (255 - c) * k); }
    return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1);
  }
  function title(doc, text, color) {
    doc.para(text, { size: 25, lh: 34, color: color || P_GOLD, font: '700 25px Cinzel,Georgia,serif', after: 3 });
  }
  function kicker(doc, text, color) {
    doc.para(text.toUpperCase(), { size: 19, lh: 28, color: color || P_FAINT, font: '700 19px Cinzel,Georgia,serif', after: 4 });
  }
  function P(doc, text, opt) { doc.para(text, opt || { color: P_INK }); }
  function Sub(doc, text) { doc.para(text, { size: 22, lh: 32, color: P_SUB }); }

  // Recuadro de color con título y texto
  function callout(doc, o) {
    var size = o.size || 22, lh = Math.round(size * 1.5), pad = 22, col = o.color || P_RULE;
    var g = doc.ctx; g.font = size + 'px Georgia,serif';
    var lines = _pdfWrap(g, o.text, PDF_CW - 2 * pad - 14);
    var th = o.title ? 42 : 0, h = pad + th + lines.length * lh + pad - 6;
    doc.ensure(h + 14);
    var c = doc.ctx, x = PML, y = doc.y;
    c.fillStyle = _pdfHexA(col, .10); _rr(c, x, y, PDF_CW, h, 16); c.fill();
    c.strokeStyle = _pdfHexA(col, .55); c.lineWidth = 1.6; _rr(c, x, y, PDF_CW, h, 16); c.stroke();
    c.fillStyle = col; _rr(c, x, y + 12, 6, h - 24, 3); c.fill();
    c.textAlign = 'left';
    if (o.title) { c.fillStyle = col; c.font = '700 24px Cinzel,Georgia,serif'; c.fillText(o.title, x + 32, y + pad + 22); }
    c.fillStyle = P_INK; c.font = size + 'px Georgia,serif';
    lines.forEach(function (l, i) { c.fillText(l, x + 32, y + pad + th + size * 0.85 + i * lh); });
    doc.y = y + h + 18;
  }

  // Casilla para marcar
  function check(doc, text, color) {
    var g = doc.ctx; g.font = '23px Georgia,serif';
    var lines = _pdfWrap(g, text, PDF_CW - 64), lh = 34, h = lines.length * lh + 8;
    doc.ensure(h + 4);
    var c = doc.ctx, x = PML + 6, y = doc.y;
    c.strokeStyle = color || P_RULE; c.lineWidth = 2.6; _rr(c, x, y + 5, 25, 25, 6); c.stroke();
    c.fillStyle = P_SUB; c.font = '23px Georgia,serif'; c.textAlign = 'left';
    lines.forEach(function (l, i) { c.fillText(l, x + 46, y + 25 + i * lh); });
    doc.y = y + h + 6;
  }

  // Fila de círculos de color con su nombre
  function swatches(doc, items) {
    doc.custom(150, function (g, x0, y0, w) {
      var n = items.length, slot = w / n;
      items.forEach(function (it, i) {
        var cx = x0 + slot * (i + .5);
        g.fillStyle = it.hex; g.beginPath(); g.arc(cx, y0 + 46, 40, 0, Math.PI * 2); g.fill();
        g.strokeStyle = _pdfHexA('#000000', .18); g.lineWidth = 2; g.stroke();
        g.textAlign = 'center'; g.fillStyle = P_INK; g.font = '600 21px Georgia,serif';
        _pdfWrap(g, it.label, slot - 16).slice(0, 2).forEach(function (l, k) { g.fillText(l, cx, y0 + 112 + k * 26); });
      });
      g.textAlign = 'left';
    });
  }

  // Barras de elementos
  function elementBars(doc, x) {
    var rows = TB.ELS.map(function (el) {
      var p = x.pct[el] || 0, lvl = p < 8 ? 'Poco' : (p > 30 ? 'Mucho' : 'Justo');
      return { el: el, p: p, lvl: lvl };
    });
    doc.custom(rows.length * 58 + 6, function (g, x0, y0, w) {
      rows.forEach(function (r, i) {
        var y = y0 + i * 58;
        g.textAlign = 'left'; g.fillStyle = TB.EL_INK[r.el]; g.font = '700 25px Cinzel,Georgia,serif'; g.fillText(r.el, x0, y + 34);
        var bx = x0 + 190, bw = w - 190 - 150;
        g.fillStyle = _pdfHexA(P_RULE, .22); _rr(g, bx, y + 14, bw, 22, 11); g.fill();
        g.fillStyle = TB.EL_HEX[r.el]; _rr(g, bx, y + 14, Math.max(22, bw * Math.min(r.p * 2.4, 100) / 100), 22, 11); g.fill();
        g.textAlign = 'right'; g.fillStyle = r.lvl === 'Justo' ? P_SUB : (r.lvl === 'Poco' ? WARN : BAD); g.font = '700 23px Georgia,serif';
        g.fillText(r.lvl, x0 + w, y + 34);
      });
      g.textAlign = 'left';
    });
  }

  // Mapa de nueve rincones
  function drawMap(g, px, py, pw, x) {
    var gap = 14, cw = (pw - 2 * gap) / 3, ch = 170;
    TB.GRID_ORDER.forEach(function (d, i) {
      var col = i % 3, row = Math.floor(i / 3), cx0 = px + col * (cw + gap), cy0 = py + row * (ch + gap);
      var s = x.sec[d], t = F.tl(s.score), meta = TB.SECT[d];
      g.fillStyle = _pdfHexA(t.ink, .12); _rr(g, cx0, cy0, cw, ch, 16); g.fill();
      g.strokeStyle = t.ink; g.lineWidth = 2.2; _rr(g, cx0, cy0, cw, ch, 16); g.stroke();
      g.fillStyle = t.ink; g.fillRect(cx0 + 16, cy0, cw - 32, 7);
      g.textAlign = 'center';
      g.fillStyle = P_FAINT; g.font = '600 18px Cinzel,Georgia,serif'; g.fillText(F.dirN(d).toUpperCase(), cx0 + cw / 2, cy0 + 38);
      g.fillStyle = P_INK; g.font = '700 24px Georgia,serif';
      _pdfWrap(g, meta.es, cw - 16).slice(0, 2).forEach(function (l, k) { g.fillText(l, cx0 + cw / 2, cy0 + 82 + k * 30); });
      g.fillStyle = t.ink; g.font = '600 20px Georgia,serif'; g.fillText(t.es, cx0 + cw / 2, cy0 + 148);
    });
    g.textAlign = 'left';
  }

  // Cuadrícula de estrellas del año
  var STAR_SHORT = { 1: 'Trabajo', 2: 'Salud delicada', 3: 'Discusiones', 4: 'Romance y estudio', 5: 'Accidentes', 6: 'Apoyo', 7: 'Robos y gastos', 8: 'Dinero', 9: 'Alegría y éxito' };
  function drawStarGrid(g, px, py, pw, grid) {
    var gap = 12, cw = (pw - 2 * gap) / 3, ch = 150;
    TB.GRID_ORDER.forEach(function (d, i) {
      var col = i % 3, row = Math.floor(i / 3), cx0 = px + col * (cw + gap), cy0 = py + row * (ch + gap), n = grid[d];
      var good = TB.STAR_D[n] > 0, ink = good ? GOOD : (n === 5 ? BAD : WARN);
      g.fillStyle = _pdfHexA(ink, .11); _rr(g, cx0, cy0, cw, ch, 14); g.fill();
      g.strokeStyle = ink; g.lineWidth = 2; _rr(g, cx0, cy0, cw, ch, 14); g.stroke();
      g.textAlign = 'center';
      g.fillStyle = P_FAINT; g.font = '600 17px Cinzel,Georgia,serif'; g.fillText(F.dirN(d).toUpperCase(), cx0 + cw / 2, cy0 + 30);
      g.fillStyle = ink; g.font = '700 62px Cinzel,Georgia,serif'; g.fillText(String(n), cx0 + cw / 2, cy0 + 92);
      g.fillStyle = P_INK; g.font = '600 20px Georgia,serif'; g.fillText(STAR_SHORT[n], cx0 + cw / 2, cy0 + 130);
    });
    g.textAlign = 'left';
  }

  // Posición de mando: cama y escritorio, "así sí / así no"
  function commandSVG(kind) {
    var tc = '#2a2a33', bed = kind === 'cama', svg = '<svg viewBox="0 0 660 300">';
    function panel(ox, ok) {
      var c = ok ? '#2f9e63' : '#c43a48', s = '';
      s += '<text x="' + (ox + 155) + '" y="22" text-anchor="middle" style="fill:' + c + ';font:700 20px Georgia,serif">' + (ok ? 'Así sí' : 'Así no') + '</text>';
      s += '<rect x="' + (ox + 10) + '" y="34" width="290" height="220" rx="10" style="fill:#faf6ec;stroke:' + tc + ';stroke-width:2.5"/>';
      s += '<rect x="' + (ox + 28) + '" y="251" width="56" height="7" style="fill:#c0652a"/>';
      s += '<text x="' + (ox + 56) + '" y="278" text-anchor="middle" style="fill:' + tc + ';font:600 14px Georgia,serif">Puerta</text>';
      if (bed) {
        if (ok) {
          s += '<rect x="' + (ox + 190) + '" y="38" width="86" height="140" rx="8" style="fill:#e9dcc0;stroke:' + tc + ';stroke-width:2"/>';
          s += '<rect x="' + (ox + 190) + '" y="38" width="86" height="12" style="fill:' + tc + '"/>';
          s += '<line x1="' + (ox + 226) + '" y1="70" x2="' + (ox + 66) + '" y2="244" style="stroke:' + c + ';stroke-width:3;stroke-dasharray:7 6"/>';
        } else {
          s += '<rect x="' + (ox + 24) + '" y="38" width="86" height="140" rx="8" style="fill:#e9dcc0;stroke:' + tc + ';stroke-width:2"/>';
          s += '<rect x="' + (ox + 24) + '" y="38" width="86" height="12" style="fill:' + tc + '"/>';
          s += '<line x1="' + (ox + 67) + '" y1="180" x2="' + (ox + 67) + '" y2="246" style="stroke:' + c + ';stroke-width:3;stroke-dasharray:7 6"/>';
        }
      } else {
        if (ok) {
          s += '<rect x="' + (ox + 170) + '" y="84" width="110" height="46" rx="6" style="fill:#e9dcc0;stroke:' + tc + ';stroke-width:2"/>';
          s += '<circle cx="' + (ox + 225) + '" cy="62" r="17" style="fill:' + c + '"/>';
          s += '<line x1="' + (ox + 214) + '" y1="76" x2="' + (ox + 66) + '" y2="244" style="stroke:' + c + ';stroke-width:3;stroke-dasharray:7 6"/>';
        } else {
          s += '<rect x="' + (ox + 30) + '" y="84" width="110" height="46" rx="6" style="fill:#e9dcc0;stroke:' + tc + ';stroke-width:2"/>';
          s += '<circle cx="' + (ox + 85) + '" cy="196" r="17" style="fill:' + c + '"/>';
          s += '<line x1="' + (ox + 85) + '" y1="176" x2="' + (ox + 85) + '" y2="136" style="stroke:' + c + ';stroke-width:3;stroke-dasharray:7 6"/>';
        }
      }
      var cap = bed ? (ok ? 'Cabecera a la pared, ves la puerta en diagonal' : 'Pies hacia la puerta, en línea con ella')
        : (ok ? 'Espalda a la pared, ves la puerta en diagonal' : 'Espalda hacia la puerta');
      s += '<text x="' + (ox + 155) + '" y="296" text-anchor="middle" style="fill:' + tc + ';font:600 13px Georgia,serif">' + cap + '</text>';
      return s;
    }
    return svg + panel(0, true) + panel(340, false) + '</svg>';
  }

  // ═══════════════════════════════════════════════════════════════════
  //  TEXTOS
  // ═══════════════════════════════════════════════════════════════════

  var DM_STYLE = {
    Madera: [
      'Eres de los que siempre empiezan algo. Tu espacio necesita salidas: lugares donde moverte, estirarte y proyectar. Cuando la Madera sobra te vuelves inquieto o terco, así que dale orden y límites (Metal) y una vía de expresión (Fuego: luz, arte, música).',
      'Tu energía crece con apoyo. Necesitas agua y madera a tu alrededor: plantas, descanso real y gente que te cuide. Evita los ambientes fríos, metálicos y de mucha exigencia: te quitan impulso.'],
    Fuego: [
      'Tu energía es mucha y a veces quema. Tu casa debe ayudarte a enfriar y a descargar: Tierra (calma, orden, cosas sencillas) y un poco de Agua. Evita el exceso de rojos, luces fuertes y ruido, que te aceleran más.',
      'Te falta chispa y calor. Tu casa debe ser cálida y viva: Madera (plantas) y Fuego (luz, velas) te alimentan. Evita los ambientes fríos, grises y húmedos: te apagan.'],
    Tierra: [
      'Eres sólido y confiable, y a veces terco. Necesitas movimiento y ligereza: Metal (orden, espacios despejados) y Agua (fluir, descansar). Evita acumular cosas y los colores pesados y oscuros en exceso.',
      'Necesitas sentirte sostenido. Fuego (calor) y Tierra (estabilidad) te hacen bien: tapetes, cerámica, amarillos suaves, rutinas. Evita el exceso de Madera y los cambios bruscos.'],
    Metal: [
      'Eres firme, ordenado y exigente. Necesitas suavizar: Agua (descanso, fluir) y Madera (vida, plantas). Evita el exceso de orden estéril, la frialdad y el perfeccionismo en tu espacio.',
      'Necesitas apoyo y claridad. Tierra (estabilidad) y Metal (orden) te sostienen. Evita el exceso de fuego y calor intenso, que te desgasta.'],
    Agua: [
      'Piensas y sientes mucho, y a veces te desbordas. Necesitas cauce: Madera (proyectos, plantas) y Tierra (estructura, rutina). Evita el exceso de azul oscuro, espejos y humedad.',
      'Necesitas respaldo. Metal (orden, recursos) y Agua (descanso) te sostienen. Evita lo muy seco y los ambientes que te exigen más de lo que tienes.']
  };

  var ELD2 = {
    Madera: { sig: 'crecimiento, comienzos, flexibilidad y creatividad', epoca: 'primavera y las mañanas', emo: 'Sana: motivación y ganas de empezar. Cuando sobra: enojo e impaciencia.',
      plantas: 'pothos, helecho, bambú, palma areca, planta de jade', formas: 'columnas, rayas verticales, muebles altos', luz: 'luz natural y tonos frescos', tela: 'lino y algodón en verdes',
      falta: 'te cuesta empezar cosas; la casa no tiene plantas y todo es gris o blanco.', sobra: 'tienes mil proyectos y terminas pocos; la casa parece selva o está llena de madera pesada.' },
    Fuego: { sig: 'pasión, alegría, visibilidad y calor humano', epoca: 'verano y el mediodía', emo: 'Sano: alegría y entusiasmo. Cuando sobra: ansiedad e irritabilidad.',
      plantas: 'anturio, flor de nochebuena, plantas de hoja puntiaguda con flor roja', formas: 'triángulos, pirámides, formas en punta', luz: 'luz cálida abundante y velas (con cuidado)', tela: 'terciopelo, cuero, rojos y naranjas suaves',
      falta: 'la casa es fría y oscura; hay poca vida social y poca alegría.', sobra: 'cuesta descansar, hay mucha luz fuerte, rojo o ruido, y estás irritable.' },
    Tierra: { sig: 'estabilidad, cuidado, confianza y sentirse en casa', epoca: 'el final de cada estación y después de comer', emo: 'Sana: seguridad y confianza. Cuando sobra: preocupación y apego.',
      plantas: 'suculentas en macetas de barro, violeta africana', formas: 'cuadrados, superficies planas y bajas', luz: 'luz cálida y suave', tela: 'lana, tapetes gruesos, tonos tierra y amarillos suaves',
      falta: 'sientes que no tienes raíz; casa sin tapetes ni cerámica; muchas mudanzas.', sobra: 'estancamiento y apego a las cosas: acumulas y cuesta soltar.' },
    Metal: { sig: 'orden, claridad, límites y precisión', epoca: 'otoño y las tardes', emo: 'Sano: claridad y capacidad de decidir. Cuando sobra: frialdad y tristeza.',
      plantas: 'plantas de hoja redonda en macetas blancas o metálicas, bonsái', formas: 'círculos, óvalos, cúpulas', luz: 'luz blanca y limpia', tela: 'satín, blancos, grises y dorados',
      falta: 'desorden crónico, cuesta decidir, la casa no tiene límites claros.', sobra: 'rigidez y perfeccionismo; la casa se siente fría y estéril.' },
    Agua: { sig: 'descanso, intuición, fluir y sabiduría', epoca: 'invierno y la noche', emo: 'Sana: calma e intuición. Cuando sobra: miedo e indecisión.',
      plantas: 'lirio de paz, plantas de hoja oscura, plantas de agua', formas: 'curvas irregulares, espejos, vidrio', luz: 'luz tenue y azulada, lámparas de noche', tela: 'seda, terciopelo en azul y negro',
      falta: 'casa seca y sin pausas; no hay espacio real para descansar.', sobra: 'indecisión e inseguridad; demasiado espejo, vidrio o azul oscuro.' }
  };

  var HOUSE_TEXT = {
    sq: { nombre: 'Éxito y dinero', texto: 'Tu dirección más poderosa. Trae reconocimiento, ascensos, clientes y ánimo.',
      haz: 'Siéntate mirando hacia aquí al trabajar o decidir. Que tu sillón favorito o tu puerta de entrada miren hacia aquí. Quien cocina: que se pare mirando hacia aquí.' },
    ty: { nombre: 'Salud', texto: 'Salud, recuperación, buenos médicos y buenos mentores.',
      haz: 'Duerme con la cabeza hacia aquí, sobre todo si estás cansado/a, enfermo/a o saliendo de una mala racha.' },
    yn: { nombre: 'Pareja y familia', texto: 'Relaciones, matrimonio, armonía familiar y vida larga.',
      haz: 'Cabecera hacia aquí si buscas pareja o quieres mejorar la relación. Orienta ahí la mesa del comedor o el sillón donde se reúne la familia.' },
    fw: { nombre: 'Calma y estudio', texto: 'Claridad mental, estudio, meditación y paz.',
      haz: 'Escritorio de estudio o de lectura mirando hacia aquí. También sirve para tu rincón de meditación o descanso.' },
    hh: { nombre: 'Contratiempos menores', texto: 'La menos dañina de las cuatro malas: discusiones pequeñas, retrasos y chismes.',
      haz: 'Úsala para lugares donde no te quedas: baño, bodega, lavadero.' },
    wg: { nombre: 'Pérdidas', texto: 'Gastos inesperados, robos, enredos.',
      haz: 'Si ahí cae la cocina, mejor: el fuego "quema" esa energía. No pongas ahí tu cama ni tu escritorio.' },
    ls: { nombre: 'Obstáculos', texto: 'Trabas, retrasos y problemas de pareja o legales.',
      haz: 'Buena para pasillos de paso, baños o cuartos que se usan poco.' },
    jm: { nombre: 'Lo más pesado', texto: 'La más fuerte de las malas: desgaste y tropiezos serios.',
      haz: 'Que ahí caigan zonas de paso: pasillo, escalera, baño, lavandería, bodega. Nunca la cabecera ni el escritorio mirando hacia aquí.' }
  };

  var GOAL_X = {
    amor: { signs: ['Te sientes más atractivo/a y recibes más invitaciones o mensajes.', 'Hay menos discusiones tontas en casa; la conversación fluye.', 'Te dan ganas de arreglarte y de cuidar tu recámara.'],
      intent: 'Hago espacio para el amor y lo recibo con calma.', error: 'Llenar el rincón de objetos "de amor" y dejarlo sucio. El orden pesa más que el adorno.' },
    dinero: { signs: ['Tienes más claridad al decidir en qué gastas.', 'Se destraban cobros pendientes o aparecen oportunidades.', 'Gastas menos en cosas que "se fugan": reparaciones, multas, compras impulsivas.'],
      intent: 'Cuido lo que tengo y dejo que el dinero circule con orden.', error: 'Comprar muchos amuletos de riqueza sin limpiar primero. El desorden los anula.' },
    salud: { signs: ['Duermes más profundo y despiertas con más energía.', 'Se te antoja caminar, ventilar y cocinar en casa.', 'Te enfermas menos o te recuperas más rápido.'],
      intent: 'Mi casa me recarga y mi cuerpo responde.', error: 'Ignorar un síntoma serio. El feng shui acompaña, no sustituye al médico.' },
    casa: { signs: ['La gente se queda más tiempo en la sala o el comedor.', 'Hay menos pleitos por cosas pequeñas.', 'La casa se siente más ligera al entrar.'],
      intent: 'Mi casa es un lugar seguro y alegre para todos.', error: 'Querer cambiarlo todo en un fin de semana sin que nadie colabore. Avancen un rincón a la vez.' },
    carrera: { signs: ['Te llegan mensajes o llamadas de trabajo con más frecuencia.', 'Terminas más tareas con menos esfuerzo.', 'Alguien con experiencia te echa la mano.'],
      intent: 'Avanzo con claridad y me apoya la gente correcta.', error: 'Mover el escritorio hacia el lado correcto pero dejar la espalda a la puerta.' },
    mente: { signs: ['Te concentras más tiempo seguido.', 'Recuerdas mejor lo que lees.', 'Procrastinas menos y te distraes menos.'],
      intent: 'Mi mente está clara y mi atención va a donde yo quiero.', error: 'Estudiar en la cama o con la tele prendida.' },
    fama: { signs: ['Te mencionan, te recomiendan o te invitan con más frecuencia.', 'Tu trabajo se nota y recibes comentarios positivos.', 'Te sientes más seguro/a al mostrarte.'],
      intent: 'Muestro con confianza lo que hago bien.', error: 'Exagerar con rojo y luces. El equilibrio funciona mejor que el exceso.' },
    crea: { signs: ['Se te ocurren ideas con más facilidad.', 'Terminas proyectos que estaban pausados.', 'Se siente juego y alegría en el espacio.'],
      intent: 'Creo con libertad y termino lo que empiezo.', error: 'Guardar proyectos a medias en cajas. Terminarlos o soltarlos libera energía.' }
  };
  var FAM_OF = { amor: ['amor', 'armonia'], dinero: ['riqueza'], salud: ['salud'], casa: ['armonia', 'proteccion'], carrera: ['carrera'], mente: ['estudio'], fama: ['carrera', 'riqueza'], crea: ['amor', 'armonia'] };

  var STAR_ACTION = {
    1: 'Oportunidades de trabajo y buenos contactos. Úsala: escritorio, reuniones, ideas nuevas. Un poco de agua en movimiento o algo azul la activa.',
    2: 'Cansancio y salud delicada. Mantenla tranquila, con metal (campana, esfera metálica) y sin rojo ni velas. Si ahí está la recámara: ventila y descansa de verdad.',
    3: 'Discusiones y malentendidos. No pelees ahí; una luz roja suave la calma. Sin plantas ni agua en esa zona.',
    4: 'Romance y estudio. Buena para escritorio de estudio o recámara de pareja; plantas verdes o bambú la activan.',
    5: 'La más delicada: accidentes y pérdidas. Sin obras, ruido ni excavar; pon metal pesado (una campana). Mejor no dormir ahí por largo tiempo.',
    6: 'Apoyo de gente importante y liderazgo. Buena para la oficina; metal, blanco y dorado la activan.',
    7: 'Robos y gastos. Buenas cerraduras; agua quieta la calma. No la actives con metal.',
    8: 'Dinero y bienes. Úsala a diario: sala u oficina. Cristales, tonos tierra y presencia diaria la activan.',
    9: 'Alegría, éxito y celebración. Luz brillante, rojo o morado la activan; ideal para reunirse.'
  };


  // Alimentos que nutren a cada elemento (dietética tradicional china, en palabras simples)
  var FOODS = {
    Madera: { sabor: 'ácido y fresco', hora: 'las mañanas',
      lista: 'verduras de hoja verde, brotes, pepino, brócoli, chícharos, kiwi, limón y cítricos, vinagre suave, té verde',
      ideas: ['Desayuno: jugo de limón con agua tibia y fruta verde.', 'Comida: ensalada de hojas verdes con brotes y limón.', 'Cena: verduras salteadas al vapor.'] },
    Fuego: { sabor: 'amargo y templado', hora: 'el mediodía',
      lista: 'jitomate, fresas, sandía, cerezas, pimientos rojos, betabel, cacao puro, alimentos cocidos y calientes, especias suaves',
      ideas: ['Desayuno: fruta roja con yogurt.', 'Comida: sopa caliente de jitomate o caldo con especias suaves.', 'Cena: verduras rojas asadas y un chocolate amargo.'] },
    Tierra: { sabor: 'dulce natural', hora: 'después de comer y a media tarde',
      lista: 'calabaza, camote, zanahoria, maíz, avena, arroz integral, garbanzo, plátano, papaya, miel',
      ideas: ['Desayuno: avena con plátano y miel.', 'Comida: crema de calabaza o camote al horno.', 'Cena: garbanzos con zanahoria y arroz integral.'] },
    Metal: { sabor: 'picante suave', hora: 'las tardes',
      lista: 'cebolla, ajo, jengibre, rábano, pera, manzana, coliflor, arroz blanco, nabo, almendras',
      ideas: ['Desayuno: pera o manzana con almendras.', 'Comida: arroz blanco con cebolla, ajo y jengibre.', 'Cena: sopa clara de coliflor y rábano.'] },
    Agua: { sabor: 'salado suave y profundo', hora: 'la noche',
      lista: 'frijol negro, lentejas, algas, pescado, arándanos, uvas moradas, ajonjolí negro, nueces, caldos y sopas',
      ideas: ['Desayuno: arándanos con nueces y semillas.', 'Comida: lentejas o frijoles negros.', 'Cena: caldo ligero o pescado al vapor con algas.'] }
  };

  var FAQ = [
    ['¿Tengo que mover todos mis muebles?', 'No. Casi siempre basta con girar la cama o el escritorio, despejar un rincón y sumar tu color amigo. Empieza por lo más fácil y sigue solo si quieres.'],
    ['Rento y no puedo hacer obras. ¿Sirve?', 'Sí. Todo lo de esta guía se hace con limpieza, orden, orientación de muebles, colores en textiles y objetos. Nada requiere pintar ni romper paredes.'],
    ['Comparto cuarto o casa. ¿Cómo lo hago?', 'Elige el espacio que controlas (tu cama, tu escritorio, tu lado del cuarto) y trabaja ahí. Para las áreas comunes, propón un rincón a la vez y que cada quien decida el suyo.'],
    ['¿Cuánto tarda en notarse?', 'Lo primero que se nota es el ánimo: despejar y ventilar se siente en días. Los cambios en dinero, trabajo o relaciones suelen verse en semanas o meses. Revisa las "señales de que funciona" de cada objetivo.'],
    ['Vivo en un departamento y no sé dónde queda el norte. ¿Qué hago?', 'Usa la brújula del celular parado en el centro. Si el espacio es largo o de forma rara, toma solo la zona que más usas (la sala, tu recámara, tu escritorio).'],
    ['¿Y si mi cuarto, o mi baño, cae en un rincón "rojo"?', 'No pasa nada. Cada rincón tiene un remedio: en el capítulo de los nueve rincones verás qué hacer si ahí tienes baño o cocina. Y el rojo no es sentencia: es el lugar donde un cambio pequeño más se nota.'],
    ['¿Necesito comprar amuletos?', 'No. Lo más poderoso es gratis: limpiar, despejar, arreglar lo roto y orientar bien. Los objetos son un empujón opcional; ninguno funciona sobre el desorden.'],
    ['¿Esto sustituye al médico, abogado o asesor financiero?', 'No. Es una guía para sentirte mejor en tu espacio y tomar decisiones con calma. Para temas de salud, legales o dinero, consulta siempre a un profesional.'],
    ['¿Qué pasa si tengo plantas, pero se me mueren?', 'Una planta muerta pesa más que ninguna. Elige plantas resistentes (pothos, lengua de suegra, jade) o usa plantas artificiales de buena calidad y límpialas. Si se seca una, retírala pronto.'],
    ['¿Cuándo debo revisar esta guía otra vez?', 'Cada 4 de febrero (Li Chun), cuando cambia la energía del año, y cada vez que hagas un cambio grande en casa. Con mantener la rutina de 10 minutos diarios, ya vas ganando.']
  ];

  // ═══════════════════════════════════════════════════════════════════
  //  PORTADAS (la principal y una por año)
  // ═══════════════════════════════════════════════════════════════════

  var GOLD_L = '#e6c870', GOLD_D = '#b8902f';
  var ANIMALS = ['Rata', 'Buey', 'Tigre', 'Conejo', 'Dragón', 'Serpiente', 'Caballo', 'Cabra', 'Mono', 'Gallo', 'Perro', 'Cerdo'];
  var BR_CH = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ST_CH = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var ST_EL = ['Madera', 'Madera', 'Fuego', 'Fuego', 'Tierra', 'Tierra', 'Metal', 'Metal', 'Agua', 'Agua'];

  // Franja superior oscura con degradado y filete dorado
  function hero(g, h, c1, c2) {
    var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fillRect(0, 0, PDFW, h);
    var rg = g.createRadialGradient(PDFW / 2, h * 0.5, 40, PDFW / 2, h * 0.5, 620);
    rg.addColorStop(0, 'rgba(230,200,112,.20)'); rg.addColorStop(1, 'rgba(230,200,112,0)');
    g.fillStyle = rg; g.fillRect(0, 0, PDFW, h);
    g.fillStyle = GOLD_L; g.fillRect(0, h, PDFW, 6);
    g.fillStyle = GOLD_D; g.fillRect(0, h + 6, PDFW, 2);
  }
  function frame(g) {
    g.strokeStyle = GOLD_L; g.lineWidth = 3; g.strokeRect(34, 34, PDFW - 68, PDFH - 68);
    g.strokeStyle = _pdfHexA(GOLD_L, .5); g.lineWidth = 1.2; g.strokeRect(48, 48, PDFW - 96, PDFH - 96);
  }

  // Trigramas dibujados a mano (líneas llenas y partidas)
  var TRI = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]];
  function trigram(g, cx, cy, ang, bits, col) {
    g.save(); g.translate(cx, cy); g.rotate(ang + Math.PI / 2);
    g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = 11;
    bits.forEach(function (b, i) {
      var y = -22 + i * 22;
      g.beginPath();
      if (b) { g.moveTo(-44, y); g.lineTo(44, y); }
      else { g.moveTo(-44, y); g.lineTo(-9, y); g.moveTo(9, y); g.lineTo(44, y); }
      g.stroke();
    });
    g.restore();
  }
  function taiji(g, cx, cy, r) {
    g.fillStyle = '#f3e3b0'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241a4a'; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2); g.fill();
    g.beginPath(); g.arc(cx, cy - r / 2, r / 2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f3e3b0'; g.beginPath(); g.arc(cx, cy + r / 2, r / 2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx, cy - r / 2, r / 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241a4a'; g.beginPath(); g.arc(cx, cy + r / 2, r / 7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = GOLD_L; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  }
  function baguaRing(g, cx, cy) {
    g.strokeStyle = GOLD_L; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 218, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = _pdfHexA(GOLD_L, .45); g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, 150, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx, cy, 236, 0, Math.PI * 2); g.stroke();
    for (var i = 0; i < 8; i++) {
      var a = (-90 + i * 45) * Math.PI / 180;
      trigram(g, cx + 184 * Math.cos(a), cy + 184 * Math.sin(a), a, TRI[i], GOLD_L);
    }
    taiji(g, cx, cy, 84);
  }
  // Cinco puntos de elementos alrededor
  function elementDots(g, cx, cy, R, r) {
    var els = ['Fuego', 'Tierra', 'Metal', 'Agua', 'Madera'], chs = { Madera: '木', Fuego: '火', Tierra: '土', Metal: '金', Agua: '水' };
    els.forEach(function (el, i) {
      var a = (-90 + i * 72) * Math.PI / 180, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      g.fillStyle = TB.EL_HEX[el]; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
      g.fillStyle = (el === 'Metal' || el === 'Tierra') ? '#2b2438' : '#ffffff';
      g.font = '700 ' + Math.round(r * 0.95) + 'px "Noto Serif SC",serif'; g.textAlign = 'center'; g.fillText(chs[el], x, y + r * 0.33);
    });
  }

  function fitText(g, text, font, maxW, startSize, minSize) {
    var sz = startSize; g.font = font.replace('%s', sz);
    while (g.measureText(text).width > maxW && sz > minSize) { sz -= 3; g.font = font.replace('%s', sz); }
    return sz;
  }

  // ── Portada principal ──
  function cover(x, areasSorted) {
    var cv = _pdfPageCanvas(), g = cv.getContext('2d'), w = PDFW, b = x.b, pr = x.ys.primary, wr = x.ys.worst;
    var worst = areasSorted[0];
    g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, w, PDFH);
    hero(g, 880, '#1c1540', '#3b2a72');
    frame(g);
    g.textAlign = 'center';
    g.fillStyle = GOLD_L; g.font = '700 62px "Noto Serif SC",serif'; g.fillText('风水', w / 2, 150);
    g.fillStyle = '#ffffff'; g.font = '700 88px Cinzel,Georgia,serif'; g.fillText('FENG SHUI', w / 2, 238);
    g.fillStyle = GOLD_L; g.font = '600 24px Cinzel,Georgia,serif'; g.fillText('TU GUÍA PERSONAL PARA ACOMODAR TU ESPACIO', w / 2, 284);
    var cx = w / 2, cy = 612;
    baguaRing(g, cx, cy);
    elementDots(g, cx, cy, 262, 34);

    // Nombre y datos
    g.textAlign = 'center';
    var nm = x.c.name || '';
    fitText(g, nm, '700 %spx Cinzel,Georgia,serif', 1000, 84, 40);
    g.fillStyle = '#2b2438'; g.fillText(nm, w / 2, 980);
    g.fillStyle = P_SUB; g.font = '28px Georgia,serif';
    g.fillText(typeof _pdfDateLabel === 'function' ? _pdfDateLabel(x.c) : '', w / 2, 1030);
    g.fillStyle = GOLD_D; g.fillRect(w / 2 - 90, 1058, 180, 3);

    // Perfil de un vistazo
    var cards = [
      ['TU ELEMENTO AMIGO', pr, 'El que más te nutre: úsalo en colores y objetos.', TB.EL_INK[pr]],
      ['TU NÚMERO PERSONAL', 'Kua ' + x.kua.k, 'Grupo ' + (b.group === 'E' ? 'Este' : 'Oeste') + ': cuatro direcciones buenas y cuatro por evitar.', GOLD_D],
      ['TU MEJOR DIRECCIÓN', F.dirN(b.sq), 'Para trabajar, decidir y atraer dinero.', GOOD],
      ['EMPIEZA POR', worst.a.es, 'Donde un cambio sencillo se nota más.', WARN]
    ];
    var cw = 520, chh = 200, gx = 36, x0 = (w - 2 * cw - gx) / 2;
    cards.forEach(function (c, i) {
      var qx = x0 + (i % 2) * (cw + gx), qy = 1100 + Math.floor(i / 2) * (chh + 24);
      g.fillStyle = '#ffffff'; _rr(g, qx, qy, cw, chh, 18); g.fill();
      g.strokeStyle = _pdfHexA(c[3], .6); g.lineWidth = 2; _rr(g, qx, qy, cw, chh, 18); g.stroke();
      g.fillStyle = c[3]; _rr(g, qx, qy + 16, 8, chh - 32, 4); g.fill();
      g.textAlign = 'left';
      g.fillStyle = P_FAINT; g.font = '600 18px Cinzel,Georgia,serif'; g.fillText(c[0], qx + 34, qy + 40);
      var sz = fitText(g, c[1], '700 %spx Cinzel,Georgia,serif', cw - 70, 50, 26);
      g.fillStyle = c[3]; g.fillText(c[1], qx + 34, qy + 100);
      g.fillStyle = P_SUB; g.font = '21px Georgia,serif';
      _pdfWrap(g, c[2], cw - 70).slice(0, 3).forEach(function (l, k) { g.fillText(l, qx + 34, qy + 140 + k * 28); });
    });

    // Paleta + dos años
    var py = 1560;
    g.textAlign = 'center';
    TB.ELD[pr].hex.forEach(function (hx, i) {
      var qx = w / 2 - 480 + i * 66;
      g.fillStyle = hx; g.beginPath(); g.arc(qx, py, 24, 0, Math.PI * 2); g.fill();
      g.strokeStyle = _pdfHexA('#000000', .2); g.lineWidth = 2; g.stroke();
    });
    g.textAlign = 'left'; g.fillStyle = P_SUB; g.font = '600 20px Georgia,serif'; g.fillText('Tu paleta amiga', w / 2 - 520 + 0, py + 56);
    g.textAlign = 'center';
    g.fillStyle = '#241a4a'; _rr(g, w / 2 - 20, py - 30, 460, 60, 30); g.fill();
    g.fillStyle = GOLD_L; g.font = '700 22px Cinzel,Georgia,serif';
    g.fillText('INCLUYE LOS AÑOS ' + x.year + ' Y ' + (x.year + 1), w / 2 + 210, py + 8);
    g.fillStyle = P_FAINT; g.font = '20px Georgia,serif';
    var now = new Date();
    g.fillText('Documento generado el ' + now.getDate() + ' de ' + PDF_MES[now.getMonth()] + ' de ' + now.getFullYear(), w / 2, PDFH - 96);
    g.textAlign = 'left';
    return cv;
  }

  // ── Portada de cada año ──
  function yearCover(x, prev, byScore) {
    var cv = _pdfPageCanvas(), g = cv.getContext('2d'), w = PDFW, y = x.year;
    var si = ((y - 4) % 10 + 10) % 10, bi = ((y - 4) % 12 + 12) % 12, el = ST_EL[si];
    var part = prev ? 3 : 2;
    var c1 = prev ? '#0f3a3a' : '#4e1424', c2 = prev ? '#1d6a5e' : '#8a2c34';
    g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, w, PDFH);
    hero(g, 1010, c1, c2);
    frame(g);
    g.textAlign = 'center';
    g.fillStyle = GOLD_L; g.font = '600 26px Cinzel,Georgia,serif'; g.fillText('PARTE ' + part + ' · TU GUÍA DEL AÑO', w / 2, 140);
    g.fillStyle = '#ffffff'; g.font = '700 230px Cinzel,Georgia,serif'; g.fillText(String(y), w / 2, 350);
    g.fillStyle = GOLD_L; g.font = '600 38px Georgia,serif';
    var fem = ['Rata', 'Cabra', 'Serpiente'].indexOf(ANIMALS[bi]) > -1;
    g.fillText('Año ' + (fem ? 'de la ' : 'del ') + ANIMALS[bi] + ' de ' + el + '  ·  ' + ST_CH[si] + BR_CH[bi], w / 2, 416);
    g.fillStyle = '#ffffff'; g.font = '24px Georgia,serif';
    g.fillText('Del 4 de febrero de ' + y + ' al 3 de febrero de ' + (y + 1), w / 2, 462);
    g.fillStyle = GOLD_L; g.fillRect(w / 2 - 90, 488, 180, 3);

    // Mapa de estrellas del año dibujado en la franja
    var gx0 = (w - 3 * 168 - 2 * 14) / 2, gy0 = 530, cw = 168, ch = 142;
    TB.GRID_ORDER.forEach(function (d, i) {
      var col = i % 3, row = Math.floor(i / 3), qx = gx0 + col * (cw + 14), qy = gy0 + row * (ch + 14), n = x.grid[d];
      var good = TB.STAR_D[n] > 0, ink = good ? '#8be8b0' : (n === 5 ? '#ff7a7a' : '#ffb27a');
      g.fillStyle = 'rgba(255,255,255,.10)'; _rr(g, qx, qy, cw, ch, 14); g.fill();
      g.strokeStyle = _pdfHexA(ink, .8); g.lineWidth = 2; _rr(g, qx, qy, cw, ch, 14); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '600 15px Cinzel,Georgia,serif'; g.fillText(F.dirN(d).toUpperCase(), qx + cw / 2, qy + 26);
      g.fillStyle = ink; g.font = '700 60px Cinzel,Georgia,serif'; g.fillText(String(n), qx + cw / 2, qy + 86);
      g.fillStyle = '#ffffff'; g.font = '600 18px Georgia,serif'; g.fillText(STAR_SHORT[n], qx + cw / 2, qy + 120);
    });

    // Tres tarjetas
    var worst = byScore[0];
    var lucky = TB.GRID_ORDER.filter(function (d) { return x.grid[d] === 8 || x.grid[d] === 9; }).map(F.dirN).join(' y ');
    var care = [x.taiSui, x.sanSha].filter(function (v, i, a) { return a.indexOf(v) === i; }).map(F.dirN).join(' y ');
    var cards = [
      ['ZONAS DE SUERTE', lucky || '—', 'Dinero y alegría. Úsalas a diario.', GOOD],
      ['ZONAS DE CUIDADO', care, 'Sin obras ni ruido fuerte hacia ahí.', BAD],
      ['TU PRIORIDAD', worst.a.es, 'Su plan está en esta parte.', WARN]
    ];
    var cw2 = 330, gap = 30, x0 = (w - 3 * cw2 - 2 * gap) / 2;
    cards.forEach(function (c, i) {
      var qx = x0 + i * (cw2 + gap), qy = 1070;
      g.fillStyle = '#ffffff'; _rr(g, qx, qy, cw2, 210, 18); g.fill();
      g.strokeStyle = _pdfHexA(c[3], .6); g.lineWidth = 2; _rr(g, qx, qy, cw2, 210, 18); g.stroke();
      g.fillStyle = c[3]; g.fillRect(qx + 22, qy, cw2 - 44, 7);
      g.textAlign = 'center';
      g.fillStyle = P_FAINT; g.font = '600 17px Cinzel,Georgia,serif'; g.fillText(c[0], qx + cw2 / 2, qy + 46);
      fitText(g, c[1], '700 %spx Cinzel,Georgia,serif', cw2 - 40, 34, 20);
      g.fillStyle = c[3]; g.fillText(c[1], qx + cw2 / 2, qy + 104);
      g.fillStyle = P_SUB; g.font = '20px Georgia,serif';
      _pdfWrap(g, c[2], cw2 - 50).slice(0, 2).forEach(function (l, k) { g.fillText(l, qx + cw2 / 2, qy + 148 + k * 27); });
    });

    // Contenido de la parte
    g.fillStyle = GOLD_D; g.font = '700 22px Cinzel,Georgia,serif'; g.fillText('EN ESTA PARTE', w / 2, 1350);
    var items = ['Tu hoja rápida' + (prev ? ' y lo que cambia desde ' + prev.year : ''), 'Mapa de estrellas de ' + y, 'El color de tus nueve rincones', 'Plan de tus ocho objetivos', 'Tu reto de 30 días', 'Tu lista de compras'];
    g.textAlign = 'left'; g.font = '23px Georgia,serif';
    items.forEach(function (t, i) {
      var qx = i < 3 ? 190 : 680, qy = 1400 + (i % 3) * 46;
      g.fillStyle = GOLD_D; g.fillText('◆', qx, qy); g.fillStyle = P_SUB; g.fillText(t, qx + 36, qy);
    });
    g.textAlign = 'center'; g.fillStyle = '#2b2438'; g.font = '700 30px Cinzel,Georgia,serif';
    g.fillText(x.c.name || '', w / 2, 1620);
    g.fillStyle = P_FAINT; g.font = '600 18px Cinzel,Georgia,serif'; g.fillText('GUÍA FENG SHUI PERSONAL', w / 2, 1658);
    g.textAlign = 'left';
    cv._noFooter = true;
    return cv;
  }

  // Pie de página igual que el del resto del PDF, salvo en las portadas
  function finalize(doc) {
    var total = doc.pages.length + 1;
    doc.pages.forEach(function (cv, i) {
      if (cv._noFooter) return;
      var ctx = cv.getContext('2d');
      _pdfWatermark(ctx, .075);
      ctx.strokeStyle = P_LINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(PML, PDFH - PMB + 6); ctx.lineTo(PDFW - PMR, PDFH - PMB + 6); ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = P_FAINT; ctx.font = '19px Georgia,serif';
      ctx.fillText((doc.name ? doc.name + ' · ' : '') + 'DragonShen · 四柱八字', PML, PDFH - PMB + 38);
      ctx.textAlign = 'right'; ctx.fillStyle = P_GOLD2; ctx.font = '600 19px Cinzel,Georgia,serif';
      ctx.fillText((i + 2) + ' / ' + total, PDFW - PMR, PDFH - PMB + 38);
      ctx.textAlign = 'left';
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  //  CAPÍTULOS
  // ═══════════════════════════════════════════════════════════════════

  function allObjects() {
    var seen = {}, out = [];
    if (typeof window.baziObjectsFor !== 'function') return out;
    TB.ELS.forEach(function (el) {
      (window.baziObjectsFor(el) || []).forEach(function (o) { if (!seen[o.id]) { seen[o.id] = 1; out.push(o); } });
    });
    return out;
  }
  function goalObjects(id, x, n) {
    var fams = FAM_OF[id] || [], pr = x.ys.primary;
    return allObjects().filter(function (o) { return fams.indexOf(o.fam) > -1 && o.el !== x.ys.worst; }).sort(function (a, b) {
      return ((b.el === pr ? 1 : 0) - (a.el === pr ? 1 : 0)) || (b.pow - a.pow);
    }).slice(0, n || 3);
  }
  function objBlock(doc, o) {
    doc.para(o.es + ' (' + o.el + ')', { size: 23, lh: 32, color: TB.EL_INK[o.el], font: '700 23px Georgia,serif', after: 2 });
    doc.para(o.esQ, { size: 21, lh: 30, color: P_SUB, after: 3 });
    doc.para('Dónde y cómo: ' + o.esD, { size: 21, lh: 30, color: P_SUB, after: o.esN ? 3 : 12 });
    if (o.esN) doc.para('Ojo: ' + o.esN, { size: 21, lh: 30, color: WARN, after: 12 });
  }


  function yearSpan(y) { return 'del 4 de febrero de ' + y + ' al 3 de febrero de ' + (y + 1); }

  // Mapa de estrellas de un año, con su lectura por zona y las zonas de cuidado
  function yearBlock(doc, c, intro) {
    doc.h2('Año ' + c.year + ' · ' + yearSpan(c.year));
    if (intro) Sub(doc, intro);
    doc.custom(3 * 150 + 2 * 12 + 8, function (g, x0, y0, w) { drawStarGrid(g, x0, y0, w, c.grid); });
    doc.gap(8);
    TB.GRID_ORDER.slice().sort(function (p, q) { return TB.STAR_D[c.grid[p]] - TB.STAR_D[c.grid[q]]; }).forEach(function (d) {
      var n = c.grid[d], good = TB.STAR_D[n] > 0, col = good ? GOOD : (n === 5 ? BAD : WARN);
      doc.ensure(130);
      doc.para(F.dirN(d) + ' · ' + STAR_SHORT[n], { size: 24, lh: 33, color: col, font: '700 24px Cinzel,Georgia,serif', after: 2 });
      doc.para(STAR_ACTION[n], { size: 21, lh: 30, color: P_SUB, after: 11 });
    });
    kicker(doc, 'Zonas de cuidado de ' + c.year, BAD);
    doc.bullet('Tai Sui: ' + F.dirN(c.taiSui) + '. Sin obras, taladros ni ruido fuerte y seguido hacia esa dirección.', BAD);
    doc.bullet('San Sha: ' + F.dirN(c.sanSha) + '. No remodeles ni muevas tierra de ese lado durante el año.', BAD);
    doc.gap(8);
  }

  // Cómo cambia cada rincón y cada área de un año al siguiente
  function changeTable(doc, a, b) {
    function pill(g, x, y, w, sc) {
      var t = F.tl(sc);
      g.fillStyle = _pdfHexA(t.ink, .14); _rr(g, x, y, w, 38, 19); g.fill();
      g.strokeStyle = t.ink; g.lineWidth = 1.6; _rr(g, x, y, w, 38, 19); g.stroke();
      g.fillStyle = t.ink; g.font = '700 18px Georgia,serif'; g.textAlign = 'center'; g.fillText(t.es, x + w / 2, y + 26); g.textAlign = 'left';
    }
    var corners = TB.GRID_ORDER, areas = a.areas;
    var rowH = 54;
    doc.custom((corners.length + 1) * rowH + 12, function (g, x0, y0, w) {
      g.fillStyle = P_FAINT; g.font = '700 18px Cinzel,Georgia,serif';
      g.fillText('RINCÓN', x0 + 6, y0 + 30); g.textAlign = 'center';
      g.fillText(String(a.year), x0 + w - 330, y0 + 30); g.fillText(String(b.year), x0 + w - 110, y0 + 30); g.textAlign = 'left';
      corners.forEach(function (d, i) {
        var y = y0 + (i + 1) * rowH;
        g.fillStyle = i % 2 ? '#ffffff' : P_PANEL; _rr(g, x0, y, w, rowH - 6, 10); g.fill();
        g.fillStyle = P_INK; g.font = '700 22px Georgia,serif'; g.fillText(TB.SECT[d].es + ' · ' + F.dirN(d), x0 + 14, y + 31);
        pill(g, x0 + w - 440, y + 4, 220, a.sec[d].score);
        pill(g, x0 + w - 215, y + 4, 205, b.sec[d].score);
      });
    });
    doc.gap(10);
    var changed = TB.GRID_ORDER.filter(function (d) { return F.tl(a.sec[d].score).k !== F.tl(b.sec[d].score).k; });
    if (changed.length) {
      kicker(doc, 'Lo que cambia de color');
      changed.forEach(function (d) {
        var ta = F.tl(a.sec[d].score), tb = F.tl(b.sec[d].score), better = ['r', 'y', 'g'].indexOf(tb.k) > ['r', 'y', 'g'].indexOf(ta.k);
        doc.bullet(TB.SECT[d].es + ' (' + F.dirN(d) + '): de "' + ta.es.toLowerCase() + '" a "' + tb.es.toLowerCase() + '". ' + (better ? 'Mejora: aprovéchalo.' : 'Empeora: refuérzalo antes del cambio.'), better ? GOOD : WARN);
      });
    } else {
      doc.para('Ningún rincón cambia de color de un año al otro: lo que construyas ahora te sirve en ambos.', { size: 22, lh: 32, color: P_SUB });
    }
  }

  function relEl(room, corner) {
    if (room === corner) return 'same';
    if (TB.GEN[room] === corner) return 'roomFeeds';
    if (TB.GEN[corner] === room) return 'cornerFeeds';
    if (TB.CTL[room] === corner) return 'roomControls';
    if (TB.CTL[corner] === room) return 'cornerControls';
    return 'same';
  }
  function roomInCorner(label, roomEl, corner) {
    var r = relEl(roomEl, corner), bridge, msg;
    if (r === 'same') msg = 'Se duplica ese elemento y pesa demasiado. Equilíbralo con ' + F.elN(F.inv(TB.CTL, corner)) + ' (' + F.cols(F.inv(TB.CTL, corner), 2) + ').';
    else if (r === 'roomFeeds') msg = 'El ' + label.toLowerCase() + ' alimenta a ese rincón: suele ayudarle. Solo mantenlo limpio y ordenado.';
    else if (r === 'cornerFeeds') msg = 'El rincón alimenta al ' + label.toLowerCase() + ' y se desgasta. Refuerza el rincón con ' + F.elN(F.inv(TB.GEN, corner)) + ' (' + F.cols(F.inv(TB.GEN, corner), 2) + ').';
    else if (r === 'roomControls') { bridge = TB.GEN[roomEl]; msg = 'El ' + label.toLowerCase() + ' frena a ese rincón: es el caso más común. Pon de puente ' + F.elN(bridge) + ' (' + F.cols(bridge, 2) + ') entre ambos.'; }
    else msg = 'El rincón domina al ' + label.toLowerCase() + ': no suele ser problema. Solo ventílalo.';
    return msg;
  }

  function general(doc, x, imgs) {
    var b = x.b, pr = x.ys.primary, wr = x.ys.worst, ED = TB.ELD[pr];
    var byScore = x.areas.slice().sort(function (p, q) { return p.score - q.score; });
    var worst = byScore[0];
    var dd = function (k) { return F.dirN(b[k]); };
    var lk = F.luckRows(x);

    // ── 2 · CÓMO USAR ──
    doc.startChapter('Cómo usar esta guía', '指南');
    P(doc, 'No necesitas saber nada de feng shui. Esta guía te dice qué hacer, dónde y por qué, en pasos pequeños. Casi todo es limpiar, despejar y mover cosas; comprar es opcional.');
    title(doc, 'Los tres pasos');
    callout(doc, { title: '1 · Párate en el centro', text: 'Párate en el centro de tu casa, oficina o cuarto. Si es muy grande o de forma rara, toma solo la zona que más usas.', color: P_RULE });
    callout(doc, { title: '2 · Busca el norte', text: 'Abre la brújula de tu celular. En iPhone: la app "Brújula". En Android: la app "Brújula" o Google Maps con el icono de la flecha. Quédate quieto 5 segundos y, si te lo pide, calibra moviendo el teléfono en forma de 8. Aléjate de imanes, bocinas y estructuras de metal.', color: P_RULE });
    callout(doc, { title: '3 · Marca los rincones', text: 'Con cinta o notas adhesivas marca en el piso o la pared dónde cae cada rincón: Norte, Noreste, Este, Sureste, Sur, Suroeste, Oeste, Noroeste y el Centro. Así no tendrás que volver a medir.', color: P_RULE });
    title(doc, 'Qué significan los colores');
    callout(doc, { title: 'Verde · Te apoya', text: 'Ese rincón o área ya trabaja a tu favor. Solo mantenlo limpio.', color: GOOD });
    callout(doc, { title: 'Amarillo · Se puede mejorar', text: 'Está parejo. Un cambio pequeño ayuda.', color: '#a8841f' });
    callout(doc, { title: 'Rojo · Atiende primero', text: 'No es una mala noticia ni una predicción: es el lugar donde un arreglo sencillo se nota más.', color: BAD });
    title(doc, 'Lo que necesitas para empezar');
    ['Tu celular con brújula.', 'Cinta de papel o notas adhesivas.', 'Bolsas de basura y una caja para donar.', 'Un trapo y un limpiador suave.', 'Una libreta para anotar lo que notes en tus ánimos y en tu casa.'].forEach(function (t) { check(doc, t); });
    title(doc, 'Cinco reglas de oro');
    ['Primero limpiar y despejar, después colocar objetos. Ningún objeto funciona sobre el desorden.',
      'Arregla lo roto: lo que gotea, parpadea o no funciona se lleva energía.',
      'Avanza un rincón a la vez. Cambiar todo de golpe cansa y no se sostiene.',
      'Menos es más: un objeto bien puesto vale más que diez dispersos.',
      'Cuida la luz y el aire: ventila a diario y cambia los focos fundidos.'].forEach(function (t) { doc.bullet(t, P_RULE); });

    // ── 1 · HOJA RÁPIDA ──
    doc.startChapter('Tu hoja base', '速览');
    P(doc, 'Esta página resume lo que no cambia con los años: tu elemento, tus direcciones y tus rincones de suerte. Tómale una foto o imprímela y pégala donde la veas. Cada año tiene además su propia hoja en su sección.');
    title(doc, 'Tu elemento amigo: ' + pr, TB.EL_INK[pr]);
    swatches(doc, ED.hex.map(function (h, i) { return { hex: h, label: ED.col[i] }; }));
    Sub(doc, 'Úsalo en ' + ED.mat + '. Con poquito basta.');
    title(doc, 'Tus direcciones');
    doc.bullet('Para dormir: cabeza hacia ' + dd('ty') + ' (salud) o ' + dd('yn') + ' (pareja).', GOOD);
    doc.bullet('Para trabajar: siéntate mirando ' + dd('sq') + ' (éxito) o ' + dd('fw') + ' (concentración).', GOOD);
    doc.bullet('Evita dormir o trabajar mirando ' + dd('jm') + ' (tu dirección más pesada).', BAD);
    title(doc, 'Tus rincones de suerte');
    F.luckRows(x).forEach(function (r) { doc.bullet(r[1] + ': ' + r[2] + '.', P_RULE); });

    // ── 3 · QUIÉN ERES ──
    doc.startChapter('Quién eres en tu espacio', '命');
    var dmName = (typeof MASTER_INFO !== 'undefined' && MASTER_INFO[x.c.dp.si]) ? MASTER_INFO[x.c.dp.si] : null;
    if (dmName) {
      title(doc, 'Tu Maestro del Día: ' + dmName[0], TB.EL_INK[x.dm]);
      Sub(doc, dmName[1]);
    }
    title(doc, 'Tu estilo de espacio');
    P(doc, DM_STYLE[x.dm][x.ys.strong ? 0 : 1]);
    title(doc, 'Tu mezcla de elementos');
    Sub(doc, 'Todo tiene cinco tipos de energía. Esto es lo que hay en tu carta: lo que está "poco" necesita ayuda; lo que está "mucho" no debe cargarse más.');
    elementBars(doc, x);
    callout(doc, { title: 'Tu elemento amigo: ' + pr, text: 'Es el que más te nutre, aunque tengas poco de él en la carta. Lo que te cansa más es ' + wr + ': no hace falta quitarlo, solo no abuses de él.', color: GOOD });
    title(doc, 'Tu paleta de colores');
    Sub(doc, 'Regla 60 · 30 · 10: el 60% de lo que ves en un cuarto, neutro y suave; el 30%, tu color amigo; el 10%, un acento.');
    var second = x.ys.favorable.filter(function (e) { return e !== pr; })[0] || pr;
    swatches(doc, [
      { hex: lighten(ED.hex[0], .72), label: 'Base · paredes (60%)' },
      { hex: ED.hex[0], label: 'Tu color amigo (30%)' },
      { hex: TB.ELD[second].hex[0], label: 'Acento: ' + TB.ELD[second].col[0] + ' (10%)' },
      { hex: TB.ELD[wr].hex[0], label: 'Con medida: ' + TB.ELD[wr].col[0] }
    ]);
    title(doc, 'Materiales, formas y luz que te convienen');
    var E2 = ELD2[pr];
    doc.bullet('Materiales: ' + ED.mat + '.', TB.EL_INK[pr]);
    doc.bullet('Plantas: ' + E2.plantas + '.', TB.EL_INK[pr]);
    doc.bullet('Formas: ' + E2.formas + '.', TB.EL_INK[pr]);
    doc.bullet('Luz: ' + E2.luz + '.', TB.EL_INK[pr]);
    doc.bullet('Telas: ' + E2.tela + '.', TB.EL_INK[pr]);
    title(doc, 'Alimentos que te nutren');
    Sub(doc, 'Según la dietética tradicional china, cada elemento tiene sus alimentos. Estos son los de tus elementos favorables: inclúyelos con frecuencia y en comidas sencillas.');
    x.ys.favorable.forEach(function (el, i) {
      var fd = FOODS[el]; if (!fd) return;
      doc.ensure(260);
      doc.para(el + (el === pr ? ' · tu elemento amigo' : ''), { size: 24, lh: 33, color: TB.EL_INK[el], font: '700 24px Cinzel,Georgia,serif', after: 2 });
      doc.para('Sabor: ' + fd.sabor + '. Mejor momento: ' + fd.hora + '.', { size: 21, lh: 30, color: P_SUB, after: 3 });
      doc.para(fd.lista.charAt(0).toUpperCase() + fd.lista.slice(1) + '.', { size: 22, lh: 32, color: P_INK, after: 4 });
      fd.ideas.forEach(function (t) { doc.bullet(t, TB.EL_INK[el]); });
      doc.gap(6);
    });

    // ── 4 · BRÚJULA ──
    doc.startChapter('Tu brújula personal', '八宅');
    P(doc, 'Tu número personal (Kua) es el ' + x.kua.k + ' y sale de tu año de nacimiento y sexo. Con él, cuatro direcciones te sientan bien (verde) y cuatro conviene evitarlas al dormir o trabajar (rojo). Es lo más fácil de aplicar: basta con girar la cama o el escritorio.');
    drawImg(doc, imgs.compass, 600, 600);
    var order = ['sq', 'ty', 'yn', 'fw', 'hh', 'wg', 'ls', 'jm'];
    order.forEach(function (k) {
      var h = HOUSE_TEXT[k], good = TB.HOUSE[k].good;
      doc.ensure(150);
      title(doc, F.dirN(b[k]) + ' · ' + h.nombre, good ? GOOD : BAD);
      doc.para(h.texto, { size: 22, lh: 32, color: P_INK, after: 3 });
      doc.para((good ? 'Cómo usarla: ' : 'Qué hacer: ') + h.haz, { size: 22, lh: 32, color: P_SUB, after: 12 });
    });
    title(doc, 'La posición de mando');
    P(doc, 'Más importante que la dirección es la posición: tu cama y tu escritorio deben tener una pared sólida atrás y ver la puerta sin quedar en línea con ella. Así tu cuerpo se siente seguro y descansas mejor.');
    drawImg(doc, imgs.cmdBed, 520, 236);
    drawImg(doc, imgs.cmdDesk, 520, 236);
    doc.gap(4);
    title(doc, 'Cómo aplicarlo, paso a paso');
    [['Cama', 'Cabeza hacia ' + dd('ty') + ', ' + dd('yn') + ' o ' + dd('fw') + '. Nunca hacia ' + dd('jm') + '.'],
      ['Escritorio', 'Mirando ' + dd('sq') + ' para dinero o ' + dd('fw') + ' para concentrarte.'],
      ['Sillón principal', 'Mirando ' + dd('sq') + ' o ' + dd('yn') + '.'],
      ['Puerta de entrada', 'Si puedes, que abra hacia ' + dd('sq') + ' o ' + dd('yn') + '. Si no, no pasa nada: pesa menos que el orden.'],
      ['Estufa', 'Quien cocina mira hacia ' + dd('sq') + '.']].forEach(function (r) { doc.bullet(r[0] + ': ' + r[1], P_RULE); });

    // ── LOS NUEVE RINCONES (general) ──
    doc.startChapter('Los nueve rincones', '九宫');
    P(doc, 'Cualquier espacio —tu casa entera, tu oficina o un solo cuarto— se divide en nueve rincones, con el norte arriba. Cada rincón cuida un área de tu vida y tiene un elemento. Aquí aprendes qué es cada uno; el color de cada rincón (cómo te va en él) cambia con los años, así que lo verás en la sección de cada año.');
    doc.custom(3 * 150 + 2 * 14 + 8, function (g, x0, y0, w) {
      var gap = 14, cw = (w - 2 * gap) / 3, ch = 150;
      TB.GRID_ORDER.forEach(function (d, i2) {
        var col = i2 % 3, row = Math.floor(i2 / 3), cx0 = x0 + col * (cw + gap), cy0 = y0 + row * (ch + gap), meta = TB.SECT[d];
        g.fillStyle = _pdfHexA(TB.EL_HEX[meta.el], .16); _rr(g, cx0, cy0, cw, ch, 16); g.fill();
        g.strokeStyle = TB.EL_INK[meta.el]; g.lineWidth = 2; _rr(g, cx0, cy0, cw, ch, 16); g.stroke();
        g.textAlign = 'center';
        g.fillStyle = P_FAINT; g.font = '600 18px Cinzel,Georgia,serif'; g.fillText(F.dirN(d).toUpperCase(), cx0 + cw / 2, cy0 + 36);
        g.fillStyle = P_INK; g.font = '700 25px Georgia,serif';
        _pdfWrap(g, meta.es, cw - 16).slice(0, 2).forEach(function (l, k2) { g.fillText(l, cx0 + cw / 2, cy0 + 82 + k2 * 30); });
        g.fillStyle = TB.EL_INK[meta.el]; g.font = '600 20px Georgia,serif'; g.fillText(meta.el, cx0 + cw / 2, cy0 + 132);
      });
      g.textAlign = 'left';
    });
    doc.gap(8);
    TB.GRID_ORDER.forEach(function (d) {
      var meta = TB.SECT[d], area = x.areaById[meta.area].a, fav = x.ys.favorable.indexOf(meta.el) > -1, tired = x.ys.unfavorable.indexOf(meta.el) > -1;
      doc.ensure(240);
      doc.h2(meta.es + ' · ' + F.dirN(d), TB.EL_INK[meta.el]);
      Sub(doc, 'Cuida: ' + area.what[0]);
      doc.bullet('Su elemento es ' + meta.el + ' (' + F.cols(meta.el, 2) + ').', TB.EL_INK[meta.el]);
      if (meta.el === pr) doc.bullet('Para ti es tu elemento amigo: refuérzalo con sus colores y mantenlo limpio.', GOOD);
      else if (fav) doc.bullet('Para ti es un elemento favorable: úsalo con confianza.', GOOD);
      else if (tired) doc.bullet('A ti este elemento te cansa: no lo sobrecargues; suma tu elemento amigo (' + pr + ': ' + F.cols(pr, 2) + ') en dosis pequeñas.', WARN);
      else doc.bullet('Para ti es neutro: mantenlo limpio y en equilibrio.', P_RULE);
      doc.gap(6);
    });

    // ── 7 · RINCONES DE SUERTE ──
    doc.startChapter('Tus rincones de suerte', '福');
    P(doc, 'Salen de tu día de nacimiento, así que son tuyos aunque cambies de casa. Son cuatro direcciones: una para el amor, una para recibir ayuda, una para estudiar y una para el dinero.');
    var lk = F.luckRows(x);
    var how = [
      ['Pon flores frescas en pares (si buscas pareja) y una luz cálida. Si ya tienes pareja, mejor sin flores ni agua ahí.', 'Úsalo en la recámara o la sala.'],
      ['Mantenlo limpio y con luz. Trabajar o sentarte mirando hacia ahí ayuda a que aparezca quien te echa la mano.', 'Úsalo en la oficina o el escritorio.'],
      ['Haz ahí tu rincón de estudio o lectura: mesa limpia, buena luz, un libro que sí leas.', 'Úsalo para estudiar, escribir o planear.'],
      ['Pon ahí tu caja, cartera o escritorio mirando hacia esa dirección. Mantén el espacio ordenado.', 'Úsalo para tu dinero del día a día.']
    ];
    lk.forEach(function (r, i) {
      doc.ensure(240);
      title(doc, r[1] + ' · ' + r[2]);
      doc.para(r[3], { size: 22, lh: 32, color: P_SUB, after: 3 });
      doc.bullet('Cómo activarlo: ' + how[i][0], GOOD);
      doc.bullet(how[i][1], P_RULE);
      doc.gap(8);
    });

    // ── 8 · CUARTO POR CUARTO ──
    doc.startChapter('Cuarto por cuarto', '房');
    P(doc, 'Aquí se aplica todo lo anterior en cada espacio de tu casa. Antes de mover muebles pesados, prueba girar la cama o el escritorio: suele bastar.');
    var c2 = F.cols(pr, 2);
    var rooms = [
      ['Recámara', ['Cabecera hacia ' + dd('ty') + ' (salud), ' + dd('yn') + ' (pareja) o ' + dd('fw') + ' (calma).', 'Cama con pared sólida atrás, sin ventana grande sobre la cabecera, viendo la puerta en diagonal.', 'Dos burós, uno a cada lado, y lámparas en pares si buscas pareja.', 'Colores suaves de tu paleta (' + c2 + ') y luz cálida y tenue por la noche.', 'Espacio libre bajo la cama: ahí duermen las preocupaciones.'],
        ['Dormir con la cabeza hacia ' + dd('jm') + '.', 'Espejo frente a la cama o que refleje tu cuerpo dormido.', 'Tele, computadora y cables junto a la cabeza.', 'Pies de la cama apuntando a la puerta.', 'Plantas muy grandes o agua (pecera, fuente) en la recámara.']],
      ['Cocina', ['Quien cocina mira hacia ' + dd('sq') + '.', 'Estufa limpia, usando todos los quemadores por turnos: son símbolo de dinero.', 'Separa estufa y fregadero (fuego y agua) con una tabla de madera o una planta.', 'Cuchillos guardados y un frutero con fruta fresca a la vista.'],
        ['Basura sin tapa o comida caducada.', 'Estufa pegada a la puerta o debajo de una ventana.', 'Cocinar con la estufa sucia o con quemadores sin usar.']],
      ['Sala', ['Tu asiento favorito mirando ' + dd('sq') + ' o ' + dd('yn') + '.', 'Sillón con respaldo sólido atrás y la puerta a la vista.', 'Un punto de luz cálida por rincón y plantas sanas.', 'Fotos felices y detalles en ' + c2 + '.'],
        ['Sillón de espaldas a la puerta.', 'Esquinas de muebles apuntando a donde te sientas.', 'Una tele enorme apagada frente al sillón: cúbrela o ponle un gabinete.']],
      ['Comedor', ['Mesa redonda u ovalada, orientada hacia ' + dd('yn') + ' para la armonía familiar.', 'Una comida a la semana sin pantallas.', 'Un frutero o flores al centro.'],
        ['Mesa vacía o llena de papeles.', 'Un espejo que refleje la puerta.']],
      ['Entrada', ['Despejada y luminosa, con un foco que funcione.', 'Si puedes, que la puerta abra hacia ' + dd('sq') + ' o ' + dd('yn') + '.', 'Tapete en ' + F.cols(pr, 1) + ' y zapatos guardados.', 'Una planta sana o buena luz que invite a entrar.'],
        ['Espejo frente a la puerta: rechaza la energía que entra.', 'Escalera frente a la puerta: la energía se escapa; pon una planta o una cortina.', 'Basura, bicicletas o cajas estorbando.']],
      ['Baño', ['Tapa abajo y puerta cerrada siempre.', 'Ideal que caiga en ' + dd('wg') + ' o ' + dd('hh') + ': ahí "tira" lo malo.', 'Planta o luz que lo ventile; un cuenco de sal gruesa que cambies cada mes.'],
        ['Baño en el centro de la casa o frente a la puerta de entrada.', 'Goteras y fugas.']],
      ['Escritorio u oficina', ['Siéntate mirando ' + dd('sq') + ' (éxito) o ' + dd('fw') + ' (concentración).', 'Espalda a pared sólida y la puerta a la vista en diagonal.', 'Escritorio ordenado: solo lo del día.', 'Una planta, cristal u objeto de ' + pr + ' a un lado.'],
        ['Espalda a la puerta o a una ventana grande.', 'Mirar directo a una pared a pocos centímetros.', 'Cables enredados y cajones atascados.']],
      ['Cuarto de niños o estudio', ['Escritorio de estudio mirando ' + dd('fw') + ' o en el rincón de estudio personal (' + F.dirN(x.stars.wen) + ').', 'Cama con cabecera sólida y colores suaves.', 'Un lugar fijo para guardar juguetes.'],
        ['Tele y videojuegos en el cuarto.', 'Cama bajo una viga o debajo de una ventana.']]
    ];
    rooms.forEach(function (r) {
      doc.ensure(330);
      doc.h2(r[0]);
      kicker(doc, 'Haz', GOOD);
      r[1].forEach(function (t) { doc.bullet(t, GOOD); });
      kicker(doc, 'Evita', BAD);
      r[2].forEach(function (t) { doc.bullet(t, BAD); });
      doc.gap(6);
    });

    // ── 9 · ELEMENTOS ──
    doc.startChapter('Los cinco elementos a fondo', '五行');
    P(doc, 'Madera, Fuego, Tierra, Metal y Agua. Cada uno se alimenta del anterior y alimenta al siguiente, en círculo. Si te falta uno, lo sumas; si te sobra, no lo cargues más. Aquí tienes cada uno con su significado, cómo se ve en tu casa y qué hacer en tu caso.');
    drawImg(doc, imgs.elements, 560, 572);
    TB.ELS.forEach(function (el) {
      var p = x.pct[el] || 0, d = TB.ELD[el], e2 = ELD2[el], st = p < 8 ? 'low' : (p > 30 ? 'high' : 'mid'), fav = x.ys.favorable.indexOf(el) > -1;
      doc.ensure(300);
      doc.h2(el + ' · ' + (st === 'low' ? 'tienes poco' : (st === 'high' ? 'tienes mucho' : 'tienes lo justo')), TB.EL_INK[el]);
      doc.bullet('Significa: ' + e2.sig + '.', TB.EL_INK[el]);
      doc.bullet('Época: ' + e2.epoca + '. Emociones: ' + e2.emo, TB.EL_INK[el]);
      doc.bullet('Se ve en tu casa como: colores ' + d.col.join(', ') + '; materiales: ' + d.mat + '; formas: ' + e2.formas + '; plantas: ' + e2.plantas + '.', TB.EL_INK[el]);
      doc.bullet('Cuida: ' + d.organ + '.', TB.EL_INK[el]);
      kicker(doc, 'En tu caso');
      if (st === 'low') {
        doc.bullet('Te falta' + (fav ? ' y te conviene' : '') + '. Señales en casa: ' + e2.falta, WARN);
        doc.bullet('Cómo sumarlo: ' + d.col.join(', ') + ' en textiles y detalles; ' + d.mat + '.', GOOD);
      } else if (st === 'high') {
        doc.bullet('Te sobra. Señales en casa: ' + e2.sobra, WARN);
        doc.bullet('Cómo bajarlo: drénalo con ' + F.elN(TB.GEN[el]) + ' (' + F.cols(TB.GEN[el], 2) + ') o contenlo con ' + F.elN(F.inv(TB.CTL, el)) + ' (' + F.cols(F.inv(TB.CTL, el), 2) + ').', GOOD);
      } else {
        doc.bullet(fav ? 'En equilibrio y de tu lado: úsalo con confianza.' : 'En equilibrio: déjalo como está y no lo sobrecargues.', GOOD);
      }
      doc.gap(8);
    });

  }

  function yearSection(doc, x, imgs, prev) {
    var b = x.b, pr = x.ys.primary, wr = x.ys.worst, ED = TB.ELD[pr];
    var byScore = x.areas.slice().sort(function (p, q) { return p.score - q.score; });
    var worst = byScore[0];
    var dd = function (k) { return F.dirN(b[k]); };
    var lk = F.luckRows(x);

    var nowD = new Date(), liChun = new Date(x.year + 1, 1, 4);
    var daysLeft = Math.ceil((liChun - nowD) / 86400000), weeksLeft = Math.floor(daysLeft / 7);
    doc.pages.push(yearCover(x, prev, byScore));
    doc.startChapter('Año ' + x.year, '流年');
    P(doc, 'Esta parte es tu guía completa del año de feng shui ' + x.year + ', ' + yearSpan(x.year) + '. Todo lo que ves aquí está calculado para ese año: sus estrellas, el color de tus nueve rincones, el plan de tus ocho objetivos, tu reto de 30 días y tus compras.');
    if (!prev) {
      if (daysLeft > 0 && daysLeft <= 150) callout(doc, { title: 'Estás cerca del cambio de año', color: WARN, text: 'Faltan unas ' + weeksLeft + ' semanas para que empiece ' + (x.year + 1) + ' (alrededor del 4 de febrero). Usa esta parte hasta entonces y empieza a preparar la siguiente: casi todo lo que hagas ahora te sirve también para el próximo año.' });
      else callout(doc, { title: 'Dónde estás en el año', color: P_RULE, text: 'Este año de feng shui termina alrededor del 3 de febrero de ' + (x.year + 1) + '. Usa esta parte hasta entonces; después pasa a la sección de ' + (x.year + 1) + '.' });
    } else {
      callout(doc, { title: 'Empieza alrededor del 4 de febrero de ' + x.year, color: P_RULE, text: 'Puedes leer esta parte desde ahora para preparar el cambio y aplicarla completa a partir de esa fecha. Mientras llega, sigue con la sección de ' + prev.year + '.' });
    }
    title(doc, 'Tu hoja rápida ' + x.year);
    doc.bullet('No hagas obras ni ruido fuerte hacia: ' + [x.taiSui, x.sanSha].filter(function (v, i2, a2) { return a2.indexOf(v) === i2; }).map(F.dirN).join(' y ') + '.', BAD);
    var lucky = Object.keys(x.grid).filter(function (d) { return x.grid[d] === 8 || x.grid[d] === 9; }).map(F.dirN);
    if (lucky.length) doc.bullet('Zonas de suerte (dinero y alegría): ' + lucky.join(' y ') + '. Úsalas a diario.', GOOD);
    doc.bullet('Tus tres prioridades en ' + x.year + ': ' + byScore.slice(0, 3).map(function (r) { return r.a.es.toLowerCase(); }).join(', ') + '.', WARN);
    title(doc, 'Empieza hoy: ' + worst.a.es + ' (' + x.year + ')');
    worst.a.hoy.forEach(function (q) { check(doc, F.fill(q[0], x, worst.main, 'casa'), WARN); });
    kicker(doc, 'En esta parte');
    ['Mapa de estrellas de ' + x.year + ' y sus zonas de cuidado', 'El color de tus nueve rincones en ' + x.year, 'El plan de tus ocho objetivos en ' + x.year, 'Tu reto de 30 días ' + x.year, 'Tu lista de compras ' + x.year].forEach(function (t) { doc.bullet(t, P_RULE); });
    if (prev) {
      doc.ensure(700);
      title(doc, 'Qué cambia de ' + prev.year + ' a ' + x.year);
      Sub(doc, 'El color de cada rincón y cada área en los dos años, con tus elementos y tus direcciones ya incluidos. Donde cambia de color es donde conviene ajustar.');
      changeTable(doc, prev, x);
      title(doc, 'Tus ocho áreas, antes y después');
      doc.ensure(520);
      doc.custom(prev.areas.length * 54 + 6, function (g, x0, y0, w) {
        prev.areas.forEach(function (r, i2) {
          var y = y0 + i2 * 54, t1 = F.tl(r.score), t2 = F.tl(x.areaById[r.a.id].score);
          g.fillStyle = i2 % 2 ? '#ffffff' : P_PANEL; _rr(g, x0, y, w, 48, 10); g.fill();
          g.textAlign = 'left'; g.fillStyle = P_INK; g.font = '700 22px Georgia,serif'; g.fillText(r.a.es, x0 + 14, y + 31);
          [[t1, w - 440, 220], [t2, w - 215, 205]].forEach(function (q) {
            g.fillStyle = _pdfHexA(q[0].ink, .14); _rr(g, x0 + q[1], y + 5, q[2], 38, 19); g.fill();
            g.strokeStyle = q[0].ink; g.lineWidth = 1.6; _rr(g, x0 + q[1], y + 5, q[2], 38, 19); g.stroke();
            g.fillStyle = q[0].ink; g.font = '700 18px Georgia,serif'; g.textAlign = 'center'; g.fillText(q[0].es, x0 + q[1] + q[2] / 2, y + 31); g.textAlign = 'left';
          });
        });
      });
      doc.gap(8);
      title(doc, 'Tu ajuste en Li Chun (alrededor del 4 de febrero de ' + x.year + ')');
      ['Limpia a fondo la casa y tira lo que no uses.', 'Retira los remedios del año que termina y coloca los del nuevo, según su mapa.', 'Calma las zonas delicadas del nuevo año con su elemento y activa las de suerte.', 'Revisa que tus direcciones de cama y escritorio sigan siendo las correctas.', 'Anota tu intención del nuevo año.'].forEach(function (t) { check(doc, t, P_RULE); });
    }

    doc.startChapter('Estrellas de ' + x.year, '九星');
    yearBlock(doc, x, 'Estas son las nueve estrellas de ' + x.year + ': verde son zonas de apoyo; naranja y rojo, zonas para cuidar.');

    // ── 5 · NUEVE RINCONES ──
    doc.startChapter('Tus nueve rincones en ' + x.year, '九宫');
    P(doc, 'Este es el color de cada uno de tus nueve rincones durante el año ' + x.year + ' (' + yearSpan(x.year) + '). Ya está cruzado con tus elementos, tu número personal, tus rincones de suerte y las estrellas de ese año. Es el que debes usar mientras dure el año.');
    doc.custom(3 * 170 + 2 * 14 + 8, function (g, x0, y0, w) { drawMap(g, x0, y0, w, x); });
    doc.gap(6);
    var cornerOrder = TB.GRID_ORDER.slice().sort(function (p, q) { return x.sec[p].score - x.sec[q].score; });
    cornerOrder.forEach(function (d) {
      var s = x.sec[d], meta = TB.SECT[d], t = F.tl(s.score), area = x.areaById[meta.area].a, n = s.star;
      doc.ensure(300);
      doc.h2(meta.es + ' · ' + F.dirN(d) + ' · ' + t.es, t.ink);
      Sub(doc, 'Este rincón cuida: ' + area.what[0] + ' Su elemento es ' + meta.el + ' (' + F.cols(meta.el, 2) + ').');
      kicker(doc, 'Por qué sale así');
      s.parts.forEach(function (p) { doc.bullet(p.es, p.d > 0 ? GOOD : (p.d < 0 ? BAD : P_FAINT)); });
      kicker(doc, 'Qué hacer');
      var o = F.objFor(pr, d);
      if (meta.el === pr || x.ys.favorable.indexOf(meta.el) > -1) doc.bullet('Refuérzalo con ' + F.cols(meta.el, 2) + ' y mantenlo limpio y con luz.', GOOD);
      else doc.bullet('Súmale tu elemento amigo (' + pr + ': ' + F.cols(pr, 2) + ') en pequeñas dosis y no añadas más ' + meta.el + '.', GOOD);
      if (o) doc.bullet('Un objeto que ayuda: ' + o.es + '. ' + o.esD, GOOD);
      if (TB.STAR_CURE[n]) doc.bullet('Este año recibe energía delicada (' + TB.STAR_NAME[n][0] + '). Calma con ' + F.cols(TB.STAR_CURE[n], 2) + ' y evita obras o ruido ahí.', WARN);
      kicker(doc, 'Si ahí tienes…');
      doc.bullet('Baño: ' + roomInCorner('Baño', 'Agua', meta.el) + ' Tapa abajo y puerta cerrada siempre.', P_RULE);
      doc.bullet('Cocina: ' + roomInCorner('Cocina', 'Fuego', meta.el), P_RULE);
      doc.gap(10);
    });

    // ── 6 · OBJETIVOS ──
    doc.startChapter('Tus ocho objetivos en ' + x.year, '目标');
    P(doc, 'Un capítulo por cada área para el año ' + x.year + ', empezando por las que más ayuda necesitan este año. Cada plan sigue el mismo orden: qué significa, por qué sale así, pasos para hoy, esta semana y este mes, qué evitar y cómo sabrás que funciona.');
    title(doc, 'Tu orden de prioridad');
    doc.custom(byScore.length * 64 + 8, function (g, x0, y0, w) {
      byScore.forEach(function (r, i) {
        var t = F.tl(r.score), y = y0 + i * 64;
        g.fillStyle = i % 2 ? '#ffffff' : P_PANEL; _rr(g, x0, y, w, 56, 12); g.fill();
        g.textAlign = 'left'; g.fillStyle = P_FAINT; g.font = '700 24px Cinzel,Georgia,serif'; g.fillText(String(i + 1), x0 + 18, y + 37);
        g.fillStyle = P_INK; g.font = '700 25px Georgia,serif'; g.fillText(r.a.es, x0 + 64, y + 37);
        g.fillStyle = _pdfHexA(t.ink, .14); _rr(g, x0 + w - 300, y + 8, 290, 40, 20); g.fill();
        g.strokeStyle = t.ink; g.lineWidth = 1.8; _rr(g, x0 + w - 300, y + 8, 290, 40, 20); g.stroke();
        g.fillStyle = t.ink; g.font = '700 21px Georgia,serif'; g.textAlign = 'center'; g.fillText(t.es, x0 + w - 155, y + 35); g.textAlign = 'left';
      });
    });
    byScore.forEach(function (r, idx) {
      var a = r.a, dir = r.main, t = F.tl(r.score), gx = GOAL_X[a.id];
      doc.startChapter(a.es + ' · ' + x.year, '目标');
      doc.custom(54, function (g, x0, y0) {
        g.fillStyle = _pdfHexA(t.ink, .14); _rr(g, x0, y0 + 4, 380, 44, 22); g.fill();
        g.strokeStyle = t.ink; g.lineWidth = 2; _rr(g, x0, y0 + 4, 380, 44, 22); g.stroke();
        g.fillStyle = t.ink; g.font = '700 23px Georgia,serif'; g.textAlign = 'center'; g.fillText(t.es, x0 + 190, y0 + 34); g.textAlign = 'left';
      });
      P(doc, a.what[0]);
      Sub(doc, 'Tu rincón: ' + F.dirN(dir) + '. Ubícalo parándote en el centro de tu espacio y mirando con la brújula.');
      if (imgs.rooms[x.year] && imgs.rooms[x.year][a.id]) drawImg(doc, imgs.rooms[x.year][a.id], 400, 435);
      kicker(doc, 'Por qué sale así');
      x.sec[dir].parts.slice(0, 5).forEach(function (p) { doc.bullet(p.es, p.d > 0 ? GOOD : (p.d < 0 ? BAD : P_FAINT)); });
      doc.bullet(r.adj.es, r.adj.d > 0 ? GOOD : BAD);
      kicker(doc, 'Hoy · 10 minutos y gratis', GOOD);
      a.hoy.forEach(function (q) { check(doc, F.fill(q[0], x, dir, 'casa'), GOOD); });
      kicker(doc, 'Esta semana', P_GOLD);
      a.sem.forEach(function (q) { check(doc, F.fill(q[0], x, dir, 'casa'), P_GOLD); });
      kicker(doc, 'Este mes · opcional', P_GOLD);
      doc.bullet(F.fill(a.mes[0], x, dir, 'casa'), P_GOLD);
      goalObjects(a.id, x, 3).forEach(function (o) { objBlock(doc, o); });
      callout(doc, { title: 'En la oficina', text: F.fill(a.of[0], x, dir, 'oficina'), color: '#2e7fc4', size: 21 });
      kicker(doc, 'Evita', BAD);
      a.evita.forEach(function (q) { doc.bullet(F.fill(q[0], x, dir, 'casa'), BAD); });
      doc.bullet('Error común: ' + gx.error, BAD);
      kicker(doc, 'Señales de que está funcionando', GOOD);
      gx.signs.forEach(function (s) { doc.bullet(s, GOOD); });
      callout(doc, { title: 'Tu intención', text: '«' + gx.intent + '» Repítela en voz alta cuando termines tus pasos.', color: P_RULE, size: 22 });
    });

    // ── 11 · RETO 30 DÍAS ──
    doc.startChapter('Tu reto de 30 días · ' + x.year, '三十天');
    var w1 = F.dirN(byScore[0].main), w2 = F.dirN(byScore[1].main), g1 = byScore[0].a.es.toLowerCase(), g2 = byScore[1].a.es.toLowerCase();
    P(doc, 'Un plan diario de 10 a 20 minutos para transformar tu espacio en un mes, ordenado de lo más fácil a lo más profundo. Marca cada casilla al terminar. Está pensado para las dos áreas que más ayuda necesitan en ' + x.year + ': ' + g1 + ' + ' + g2 + '.');
    var weeks = [
      ['Semana 1 · Despeja', ['Día 1: la entrada y la puerta principal. Barre, limpia y quita lo que estorbe.', 'Día 2: el centro de la casa. Nada pesado, roto ni acumulado.', 'Día 3: el rincón ' + w1 + ' (' + g1 + '). Limpia a fondo y tira lo que no uses.', 'Día 4: cajones y closets, 15 minutos. Dona lo que no usas hace un año.', 'Día 5: baño. Revisa tapas, puertas, fugas y pon tu planta o luz.', 'Día 6: cocina. Limpia la estufa y revisa la caducidad de lo guardado.', 'Día 7: descanso. Camina por tu casa y anota tres cosas que se sienten pesadas.']],
      ['Semana 2 · Orienta', ['Día 8: marca los nueve rincones con cinta usando la brújula.', 'Día 9: gira la cama hacia ' + dd('ty') + ', ' + dd('yn') + ' o ' + dd('fw') + ' si puedes.', 'Día 10: acomoda el escritorio mirando ' + dd('sq') + ' o ' + dd('fw') + ' con pared atrás.', 'Día 11: sillón principal y mesa del comedor.', 'Día 12: quien cocina, mirando ' + dd('sq') + '.', 'Día 13: revisa la puerta de entrada: luz, tapete y libre de estorbos.', 'Día 14: descanso. Anota cómo te sientes.']],
      ['Semana 3 · Activa', ['Día 15: suma tu color amigo (' + F.cols(pr, 2) + ') en la recámara.', 'Día 16: ' + F.fill(byScore[0].a.hoy[1][0], x, byScore[0].main, 'casa'), 'Día 17: ' + F.fill(byScore[1].a.hoy[1][0], x, byScore[1].main, 'casa'), 'Día 18: activa tus cuatro rincones de suerte (' + lk.map(function (r) { return r[2].split(' · ')[0]; }).join(', ') + ').', 'Día 19: cambia focos fundidos y suma luz cálida donde falte.', 'Día 20: revisa tus plantas: poda, limpia hojas, retira las secas.', 'Día 21: calma las zonas delicadas del año con su elemento.']],
      ['Semana 4 · Sostén y mide', ['Día 22: empieza la rutina diaria de 10 minutos (ver "Mantenimiento").', 'Día 23: anota las señales que notes en tus áreas prioritarias.', 'Día 24: ajusta lo que no te convenza; mueve, quita o suma.', 'Día 25: ' + F.fill(byScore[2].a.hoy[0][0], x, byScore[2].main, 'casa'), 'Día 26: ventila y haz una limpieza ligera de toda la casa.', 'Día 27: revisa el mapa de rincones: ¿alguno cambió de color?', 'Día 28-30: celebra. Elige el siguiente objetivo y empieza su plan.']]
    ];
    weeks.forEach(function (wk) {
      doc.ensure(300);
      doc.h2(wk[0]);
      wk[1].forEach(function (t) { check(doc, t, P_RULE); });
      doc.gap(8);
    });

    // ── 12 · COMPRAS ──
    doc.startChapter('Lista de compras · ' + x.year, '清单');
    P(doc, 'Comprar es opcional y siempre viene después de limpiar. Esta lista va de lo gratis a lo que puedes invertir, y está hecha para tus necesidades de ' + x.year + '.');
    title(doc, 'Gratis · empieza aquí', GOOD);
    ['Limpiar, despejar y ventilar a diario.', 'Arreglar lo que gotea, parpadea o está roto.', 'Girar la cama o el escritorio a tu dirección buena.', 'Poner todo en pares donde buscas amor.', 'Una planta que ya tengas, en el rincón correcto.', 'Mover tus fotos felices al rincón de la familia.'].forEach(function (t) { doc.bullet(t, GOOD); });
    title(doc, 'Económico · pocos pesos', P_GOLD);
    ['Focos cálidos y una lámpara pequeña.', 'Una planta resistente (pothos, jade, lengua de suegra).', 'Un tapete o textil en tu color amigo (' + F.cols(pr, 2) + ').', 'Un cuenco de sal gruesa para el baño.', 'Velas, un cuarzo o una piedra de tu elemento.'].forEach(function (t) { doc.bullet(t, P_GOLD); });
    title(doc, 'Para tus dos objetivos prioritarios', P_GOLD);
    [byScore[0], byScore[1]].forEach(function (r) {
      doc.para(r.a.es + ' · rincón ' + F.dirN(r.main), { size: 22, lh: 32, color: P_INK, font: '700 22px Georgia,serif', after: 3 });
      goalObjects(r.a.id, x, 2).forEach(function (o) { objBlock(doc, o); });
    });
    [x].forEach(function (c) {
      title(doc, 'Para calmar las zonas delicadas de ' + c.year, WARN);
      Object.keys(c.grid).forEach(function (d) {
        var n = c.grid[d], cure = TB.STAR_CURE[n]; if (!cure || d === 'centro') return;
        var o = F.objFor(cure, d);
        doc.bullet(F.dirN(d) + ' (' + STAR_SHORT[n] + '): ' + F.cols(cure, 2) + (o ? ' · ' + o.es : '') + '.', WARN);
      });
    });
    title(doc, 'Mejor no compres', BAD);
    ['Muchos amuletos de golpe: uno bien puesto vale más que diez dispersos.', 'Objetos de metal en una zona con estrella 7, o rojo y velas en una zona con estrella 2 o 5.', 'Plantas artificiales sucias o polvosas; si son de plástico, límpialas.', 'Cualquier cosa que prometa resultados milagrosos o que reemplace a un médico, abogado o asesor.'].forEach(function (t) { doc.bullet(t, BAD); });
  }

  function closing(doc, x) {
    var b = x.b, pr = x.ys.primary, wr = x.ys.worst, ED = TB.ELD[pr];
    var byScore = x.areas.slice().sort(function (p, q) { return p.score - q.score; });
    var worst = byScore[0];
    var dd = function (k) { return F.dirN(b[k]); };
    var lk = F.luckRows(x);

    // ── 13 · MANTENIMIENTO ──
    doc.startChapter('Mantenimiento', '保养');
    P(doc, 'Un espacio equilibrado se sostiene con hábitos pequeños, no con grandes cambios. Esta es tu rutina.');
    title(doc, 'Cada día · 10 minutos', GOOD);
    ['Abre ventanas y ventila.', 'Recoge lo que quedó fuera de lugar.', 'Haz la cama.', 'Lava los trastes antes de dormir.'].forEach(function (t) { check(doc, t, GOOD); });
    title(doc, 'Cada semana', P_GOLD);
    ['Limpia pisos y polvo.', 'Revisa tus plantas.', 'Una comida en la mesa, sin pantallas.', 'Revisa que no haya cajones o rincones atascándose.'].forEach(function (t) { check(doc, t, P_GOLD); });
    title(doc, 'Cada mes', P_GOLD);
    ['Cambia el cuenco de sal del baño.', 'Revisa focos, fugas y cosas rotas.', 'Mueve de lugar algún objeto para que la energía no se estanque.', 'Repasa tu mapa: ¿cambió algún rincón?'].forEach(function (t) { check(doc, t, P_GOLD); });
    title(doc, 'Cada estación', P_GOLD);
    ['Limpieza profunda y cambio de textiles.', 'Dona lo que no usaste en tres meses.', 'Renueva las flores o las plantas que se apagaron.'].forEach(function (t) { check(doc, t, P_GOLD); });
    title(doc, 'Cada Li Chun · 4 de febrero', P_RULE);
    ['Repite el ajuste del año de esta guía.', 'Revisa tus direcciones personales y tu paleta.', 'Elige tus objetivos del año.'].forEach(function (t) { check(doc, t, P_RULE); });

    // ── 14 · PREGUNTAS ──
    doc.startChapter('Preguntas frecuentes', '问答');
    FAQ.forEach(function (q) {
      doc.ensure(150);
      doc.para(q[0], { size: 24, lh: 33, color: P_GOLD, font: '700 24px Georgia,serif', after: 3 });
      doc.para(q[1], { size: 22, lh: 32, color: P_SUB, after: 14 });
    });

    // ── 15 · GLOSARIO ──
    doc.startChapter('Glosario', '词汇');
    P(doc, 'Las palabras que vas a encontrar, en palabras simples.');
    TB.GLOS.forEach(function (gl) {
      doc.ensure(110);
      doc.para(gl[0][0], { size: 25, lh: 34, color: P_GOLD, font: '700 25px Cinzel,Georgia,serif', after: 2 });
      doc.para(gl[1][0], { size: 22, lh: 32, color: P_SUB, after: 12 });
    });
  }

  function chapters(doc, x, imgs) {
    general(doc, x, imgs);
    yearSection(doc, x, imgs, null);
    if (x.next) yearSection(doc, x.next, imgs, x);
    closing(doc, x);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  CONSTRUCCIÓN
  // ═══════════════════════════════════════════════════════════════════

  async function build(x) {
    F = window.BaziFSC; TB = F.T;
    x.next = F.contextYear(x.year + 1);
    var roomImgs = {};
    var ctxs = [x, x.next].filter(Boolean);
    for (var ci = 0; ci < ctxs.length; ci++) {
      var cx = ctxs[ci], bs = cx.areas.slice().sort(function (p, q) { return p.score - q.score; });
      roomImgs[cx.year] = {};
      for (var i = 0; i < bs.length; i++) roomImgs[cx.year][bs[i].a.id] = await svgToImg(F.roomSVG(cx, bs[i].main, '#2a2a33'), 400, 435);
    }
    var byScore = x.areas.slice().sort(function (p, q) { return p.score - q.score; });
    var imgs = {
      compass: await svgToImg(F.compassSVG(x, '#2a2a33'), 600, 600),
      elements: await svgToImg(F.elementsSVG(x, '#2a2a33'), 560, 572),
      cmdBed: await svgToImg(commandSVG('cama'), 640, 290),
      cmdDesk: await svgToImg(commandSVG('escritorio'), 640, 290),
      rooms: roomImgs
    };
    var doc = new _PdfDoc(x.c.name);
    chapters(doc, x, imgs);
    finalize(doc);
    return [cover(x, byScore)].concat(doc.pages);
  }

  window.BaziFSPdf = { build: build };
})();
