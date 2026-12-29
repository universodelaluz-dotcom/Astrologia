/* Planes y cartas en PDF de la app de Android (Google Play). En la web no hace
   nada: allí cobra premium.js con PayPal.
   - Mensual: todas las pantallas. Las cartas en PDF se compran aparte.
   - Anual: todas las pantallas + 1 carta BaZi y 1 Feng Shui por año.
   - Completo (un pago): todo, con las cartas liberadas.
   - Sueltas: carta BaZi, carta Feng Shui o las dos, por persona. */
(function () {
  'use strict';
  var cap = window.Capacitor;
  if (!(cap && cap.isNativePlatform && cap.isNativePlatform())) return;

  var UNICOS = ['completo', 'carta_pdf', 'fs_pdf', 'paquete_pdf'];
  var SUBS = ['plan_mensual', 'plan_anual'];
  var CUBRE = { carta_pdf: ['c'], fs_pdf: ['f'], paquete_pdf: ['c', 'f'] };
  var TIENDA_SUBS = 'https://play.google.com/store/account/subscriptions?package=com.bazi.astro';

  var IDI = ['es', 'en', 'pt', 'fr', 'de', 'it'];
  var TXT = {
    titulo: ['Planes y cartas', 'Plans and charts', 'Planos e mapas', 'Offres et thèmes', 'Pläne und Charts', 'Piani e carte'],
    cartaDe: ['Cartas en PDF de {n}', 'PDF charts for {n}', 'Mapas em PDF de {n}', 'Thèmes PDF de {n}', 'PDF-Charts für {n}', 'Carte in PDF di {n}'],
    sinCarta: ['Abre la carta de una persona para comprar su PDF.', "Open someone's chart to buy their PDF.", 'Abra o mapa de uma pessoa para comprar o PDF.', "Ouvrez le thème d'une personne pour acheter son PDF.", 'Öffne das Chart einer Person, um ihr PDF zu kaufen.', 'Apri la carta di una persona per comprare il PDF.'],
    c: ['Carta BaZi en PDF', 'BaZi chart PDF', 'Mapa BaZi em PDF', 'Thème BaZi en PDF', 'BaZi-Chart als PDF', 'Carta BaZi in PDF'],
    f: ['Carta Feng Shui en PDF', 'Feng Shui chart PDF', 'Mapa Feng Shui em PDF', 'Thème Feng Shui en PDF', 'Feng-Shui-Chart als PDF', 'Carta Feng Shui in PDF'],
    paquete: ['Las dos cartas', 'Both charts', 'Os dois mapas', 'Les deux thèmes', 'Beide Charts', 'Entrambe le carte'],
    usar: ['Usar la de tu plan anual', 'Use your annual plan copy', 'Usar a do plano anual', 'Utiliser celle de l’offre annuelle', 'Aus dem Jahresplan nutzen', 'Usa quella del piano annuale'],
    bajar: ['✓ Tuya · Descargar', '✓ Yours · Download', '✓ Sua · Baixar', '✓ À vous · Télécharger', '✓ Deine · Laden', '✓ Tua · Scarica'],
    unaVez: ['Un pago por persona.', 'One payment per person.', 'Um pagamento por pessoa.', 'Un paiement par personne.', 'Einmalzahlung pro Person.', 'Un pagamento per persona.'],
    mensual: ['Mensual', 'Monthly', 'Mensal', 'Mensuel', 'Monatlich', 'Mensile'],
    anual: ['Anual', 'Yearly', 'Anual', 'Annuel', 'Jährlich', 'Annuale'],
    completo: ['Completo', 'Complete', 'Completo', 'Complet', 'Komplett', 'Completo'],
    mensualDe: ['Todas las pantallas. Las cartas en PDF se compran aparte.', 'Every screen. PDF charts are sold separately.', 'Todas as telas. Os mapas em PDF são comprados à parte.', 'Tous les écrans. Les PDF sont vendus à part.', 'Alle Ansichten. PDF-Charts kosten extra.', 'Tutte le schermate. Le carte PDF si comprano a parte.'],
    anualDe: ['Todas las pantallas, más 1 carta BaZi y 1 Feng Shui en PDF cada año.', 'Every screen, plus 1 BaZi and 1 Feng Shui PDF each year.', 'Todas as telas, mais 1 mapa BaZi e 1 Feng Shui em PDF por ano.', 'Tous les écrans, plus 1 PDF BaZi et 1 Feng Shui par an.', 'Alle Ansichten plus je 1 BaZi- und Feng-Shui-PDF pro Jahr.', 'Tutte le schermate, più 1 PDF BaZi e 1 Feng Shui all’anno.'],
    completoDe: ['Un solo pago, para siempre: todas las pantallas y las cartas en PDF de todas tus personas.', 'One payment, forever: every screen and PDF charts for all your people.', 'Um só pagamento, para sempre: todas as telas e os mapas em PDF de todas as suas pessoas.', 'Un seul paiement, à vie : tous les écrans et les PDF de toutes vos personnes.', 'Einmal zahlen, für immer: alle Ansichten und PDF-Charts für alle deine Personen.', 'Un solo pagamento, per sempre: tutte le schermate e le carte PDF di tutte le tue persone.'],
    alMes: ['al mes', 'per month', 'por mês', 'par mois', 'pro Monat', 'al mese'],
    alAno: ['al año', 'per year', 'por ano', 'par an', 'pro Jahr', 'all’anno'],
    elegir: ['Elegir', 'Choose', 'Escolher', 'Choisir', 'Wählen', 'Scegli'],
    activo: ['Tu plan', 'Your plan', 'Seu plano', 'Votre offre', 'Dein Plan', 'Il tuo piano'],
    cambiar: ['Cambiar a este', 'Switch to this', 'Mudar para este', 'Passer à celle-ci', 'Wechseln', 'Passa a questo'],
    renueva: ['El mensual y el anual se renuevan solos hasta que los canceles en Google Play.', 'Monthly and yearly renew automatically until you cancel in Google Play.', 'O mensal e o anual se renovam até você cancelar no Google Play.', "Le mensuel et l'annuel se renouvellent jusqu'à résiliation dans Google Play.", 'Monats- und Jahresplan verlängern sich, bis du sie in Google Play kündigst.', 'Mensile e annuale si rinnovano finché non li annulli su Google Play.'],
    administrar: ['Administrar suscripción', 'Manage subscription', 'Gerenciar assinatura', "Gérer l'abonnement", 'Abo verwalten', 'Gestisci abbonamento'],
    cancela: ['Ya tienes Completo: cancela tu suscripción para que no se vuelva a cobrar.', 'You have Complete: cancel your subscription so it is not charged again.', 'Você já tem o Completo: cancele a assinatura para não ser cobrado de novo.', 'Vous avez Complet : résiliez votre abonnement pour ne plus être débité.', 'Du hast Komplett: Kündige dein Abo, damit nicht erneut abgebucht wird.', 'Hai Completo: annulla l’abbonamento per non pagare di nuovo.'],
    restaurar: ['Restaurar compras', 'Restore purchases', 'Restaurar compras', 'Restaurer les achats', 'Käufe wiederherstellen', 'Ripristina acquisti'],
    restaurado: ['Compras revisadas.', 'Purchases checked.', 'Compras verificadas.', 'Achats vérifiés.', 'Käufe geprüft.', 'Acquisti controllati.'],
    gracias: ['¡Gracias! Compra lista.', 'Thank you! Purchase complete.', 'Obrigado! Compra concluída.', 'Merci ! Achat terminé.', 'Danke! Kauf abgeschlossen.', 'Grazie! Acquisto completato.'],
    pendiente: ['El pago está pendiente. Se activa solo cuando Google lo confirme.', 'Payment pending. It activates once Google confirms it.', 'Pagamento pendente. Ativa quando o Google confirmar.', 'Paiement en attente. Activation après confirmation de Google.', 'Zahlung ausstehend. Wird nach Googles Bestätigung aktiv.', 'Pagamento in attesa. Si attiva quando Google conferma.'],
    fallo: ['Google Play no pudo completar la operación. Inténtalo más tarde.', "Google Play couldn't complete this. Try again later.", 'O Google Play não conseguiu concluir. Tente mais tarde.', "Google Play n'a pas pu terminer. Réessayez plus tard.", 'Google Play konnte das nicht abschließen. Versuche es später.', 'Google Play non è riuscito a completare. Riprova più tardi.'],
    ajustes: ['Desbloquea toda la app o compra la carta en PDF de una persona.', "Unlock the whole app or buy someone's PDF chart.", 'Desbloqueie o app inteiro ou compre o mapa em PDF de uma pessoa.', "Débloquez toute l'application ou achetez le PDF d'une personne.", 'Schalte die ganze App frei oder kaufe das PDF-Chart einer Person.', 'Sblocca tutta l’app o compra la carta PDF di una persona.'],
    heroT: ['Tu {a} completo', 'Your whole {a}', 'O seu {a} completo', 'Tout votre {a}', 'Dein ganzes {a}', 'Il tuo {a} completo'],
    heroS: ['Abre todas las pantallas y mira lo que tu carta dice de ti.', 'Open every screen and see what your chart says about you.', 'Abra todas as telas e veja o que o seu mapa diz sobre você.', 'Ouvrez tous les écrans et découvrez ce que votre thème dit de vous.', 'Öffne alle Ansichten und sieh, was dein Chart über dich sagt.', 'Apri tutte le schermate e scopri cosa dice di te la tua carta.'],
    v1: ['📅 Calendario y año', '📅 Calendar and year', '📅 Calendário e ano', '📅 Calendrier et année', '📅 Kalender und Jahr', '📅 Calendario e anno'],
    v2: ['✨ Talentos y diez dioses', '✨ Talents and ten gods', '✨ Talentos e dez deuses', '✨ Talents et dix dieux', '✨ Talente und zehn Götter', '✨ Talenti e dieci dèi'],
    v3: ['💞 Compatibilidad', '💞 Compatibility', '💞 Compatibilidade', '💞 Compatibilité', '💞 Partnervergleich', '💞 Compatibilità'],
    v4: ['🚫 Sin anuncios', '🚫 No ads', '🚫 Sem anúncios', '🚫 Sans publicité', '🚫 Keine Werbung', '🚫 Senza pubblicità'],
    mejor: ['★ Mejor valor', '★ Best value', '★ Melhor valor', '★ Meilleure offre', '★ Bester Wert', '★ Più conveniente'],
    siempre: ['∞ Para siempre', '∞ Forever', '∞ Para sempre', '∞ À vie', '∞ Für immer', '∞ Per sempre'],
    ver: ['Ver planes', 'See plans', 'Ver planos', 'Voir les offres', 'Pläne ansehen', 'Vedi i piani']
  };
  function lang() { return typeof _lang !== 'undefined' ? _lang : 'es'; }
  function L(k) { var i = IDI.indexOf(lang()); return TXT[k][i < 0 ? 1 : i]; }

  var $ = function (id) { return document.getElementById(id); };
  function plugin() { return cap.Plugins && cap.Plugins.Compras; }
  function aviso(m) { if (typeof showToast === 'function') showToast(m); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leer(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  // Lo último que dijo Play (sirve sin conexión) y las cartas sueltas ya pagadas.
  var estado = leer('bazi_plan', { completo: false, sub: null });
  var pagados = leer('bazi_cartas', []);
  var usadas = leer('bazi_anual_usadas', []);
  var precios = {};

  // ── Qué persona es la carta abierta ───────────────────────────────────
  // Huella de los datos de nacimiento: cambiar el nombre no pierde lo pagado.
  function huella(s) {
    var a = 0xdeadbeef, b = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  function persona() {
    var c = typeof _currentChart !== 'undefined' ? _currentChart : null;
    if (!c || !c.profile) return null;
    var p = c.profile;
    return { id: huella([p.y, p.m, p.d, p.hr == null ? '' : p.hr, p.mn == null ? '' : p.mn, p.gender || ''].join('|')), nombre: c.name || '' };
  }

  // ── Derechos ──────────────────────────────────────────────────────────
  function todasLasPantallas() { return !!(estado.completo || estado.sub); }
  function tiene(tipo, id) { return !!estado.completo || (!!id && pagados.indexOf(tipo + ':' + id) !== -1); }
  // El anual da una carta de cada tipo por cada año cumplido desde la compra.
  function cupo(tipo) {
    var s = estado.sub;
    if (!s || s.id !== 'plan_anual') return null;
    var clave = tipo + ':' + s.token + ':' + Math.floor((Date.now() - s.tiempo) / 31557600000);
    return usadas.indexOf(clave) === -1 ? clave : null;
  }
  function anotar(tipos, id) {
    tipos.forEach(function (t) { if (pagados.indexOf(t + ':' + id) === -1) pagados.push(t + ':' + id); });
    guardar('bazi_cartas', pagados);
  }

  function refrescarVista() {
    if (window.baziApplyGates) window.baziApplyGates();
    pintar();
    pintarAjustes();
  }

  // ── Play ──────────────────────────────────────────────────────────────
  // Lee lo comprado, lo aplica, y confirma o consume lo que falte.
  function sincronizar() {
    var P = plugin();
    if (!P) return Promise.reject(new Error('sin_plugin'));
    return P.compras().then(function (r) {
      var nuevo = { completo: false, sub: null }, tareas = [], enEspera = false;
      (r.compras || []).forEach(function (c) {
        if (!c.pagada) { enEspera = true; return; }
        c.productos.forEach(function (id) {
          if (CUBRE[id]) {
            if (!c.perfil) return;
            anotar(CUBRE[id], c.perfil);
            tareas.push(P.consumir({ token: c.token }));
            return;
          }
          if (id === 'completo') nuevo.completo = true;
          else if (SUBS.indexOf(id) !== -1) nuevo.sub = { id: id, token: c.token, tiempo: c.tiempo };
          else return;
          if (!c.reconocida) tareas.push(P.reconocer({ token: c.token }));
        });
      });
      estado = nuevo;
      guardar('bazi_plan', estado);
      refrescarVista();
      // Un fallo al confirmar se reintenta en la siguiente apertura.
      return Promise.all(tareas.map(function (t) { return t.catch(function () { }); })).then(function () { return enEspera; });
    });
  }

  function cargarPrecios() {
    var P = plugin();
    if (!P) return;
    P.productos({ inapp: UNICOS, subs: SUBS }).then(function (r) {
      (r.productos || []).forEach(function (p) { precios[p.id] = p.precio; });
      pintar();
    }).catch(function () { });
  }

  var comprando = false, alPagar = null;
  function comprar(id) {
    var P = plugin();
    if (!P || comprando) return;
    var quien = CUBRE[id] ? persona() : null;
    if (CUBRE[id] && !quien) return;
    var viejo = SUBS.indexOf(id) !== -1 && estado.sub ? estado.sub.token : '';
    comprando = true;
    P.comprar({ id: id, perfil: quien ? quien.id : '', viejo: viejo }).then(function (r) {
      if (r.estado !== 'ok') return null;
      return sincronizar().then(function (enEspera) {
        if (enEspera) { aviso(L('pendiente')); return; }
        aviso(L('gracias'));
        if (window.baziSonido) window.baziSonido('visto');
        seguir();
      });
    }).catch(function () {
      // "Ya lo tienes" y otros fallos: se vuelve a leer lo comprado.
      aviso(L('fallo'));
      return sincronizar().catch(function () { });
    }).then(function () { comprando = false; });
  }

  // Tras pagar la carta que se había pedido, se genera sin volver a tocar el botón.
  function seguir() {
    var a = alPagar, q = persona();
    if (!a || !q || q.id !== a.persona || !tiene(a.tipo, q.id)) return;
    alPagar = null;
    cerrar();
    a.correr();
  }

  // ── Pantalla ──────────────────────────────────────────────────────────
  function pantalla() {
    var sc = $('scr-planes');
    if (!sc) {
      sc = document.createElement('div');
      sc.className = 'screen detail'; sc.id = 'scr-planes';
      var ref = $('scr-settings');
      ref.parentNode.insertBefore(sc, ref.nextSibling);
    }
    return sc;
  }
  function abierta() { return typeof _detailStack !== 'undefined' && _detailStack[_detailStack.length - 1] === 'scr-planes'; }
  function abrir() {
    pantalla();
    cargarPrecios();
    pintar();
    if (!abierta()) navPush('scr-planes', L('titulo'));
  }
  function cerrar() { if (abierta()) navPop(); }

  function boton(texto, accion, id, principal, apagado) {
    return '<button type="button" class="bt ' + (principal ? 'principal' : '') + '" data-a="' + accion + '" data-id="' + id + '"' + (apagado ? ' disabled' : '') + '>' + texto + '</button>';
  }
  function precio(id) { return precios[id] ? esc(precios[id]) : '…'; }

  function cartas() {
    var q = persona();
    if (!q) return '<div class="card"><div class="ap-nota">' + L('sinCarta') + '</div></div>';
    var filas = ['c', 'f'].map(function (t) {
      var id = t === 'c' ? 'carta_pdf' : 'fs_pdf', botones;
      if (tiene(t, q.id)) botones = boton(L('bajar'), 'bajar', t);
      else {
        botones = cupo(t) ? boton(L('usar'), 'cupo', t, true) : '';
        botones += boton(precio(id), 'comprar', id, !cupo(t), !precios[id]);
      }
      return '<div class="plan-fila"><span>' + L(t) + '</span>' + botones + '</div>';
    }).join('');
    var dos = !tiene('c', q.id) && !tiene('f', q.id) && !cupo('c') && !cupo('f')
      ? '<div class="plan-fila"><span>' + L('paquete') + '</span>' + boton(precio('paquete_pdf'), 'comprar', 'paquete_pdf', true, !precios.paquete_pdf) + '</div>' : '';
    return '<div class="card"><div class="sec-title">' + esc(L('cartaDe').replace('{n}', q.nombre)) + '</div>' + filas + dos +
      (estado.completo ? '' : '<div class="ap-nota">' + L('unaVez') + '</div>') + '</div>';
  }

  function plan(id, nombre, detalle, cada) {
    var mio = id === 'completo' ? estado.completo : !!(estado.sub && estado.sub.id === id);
    var pie;
    if (mio) pie = '<div class="plan-hecho">✓ ' + L('activo') + '</div>';
    else if (estado.completo) pie = '';
    else pie = '<div class="ap-fila">' + boton(id !== 'completo' && estado.sub ? L('cambiar') : L('elegir'), 'comprar', id, true, !precios[id]) + '</div>';
    var cinta = id === 'plan_anual' ? L('mejor') : id === 'completo' ? L('siempre') : '';
    var icono = id === 'plan_mensual' ? '🌙' : id === 'plan_anual' ? '🐉' : '👑';
    return '<div class="card promo ' + id + '">' + (cinta ? '<div class="promo-cinta">' + cinta + '</div>' : '') +
      '<div class="promo-nombre"><span aria-hidden="true">' + icono + '</span>' + nombre + '</div>' +
      '<div class="plan-precio">' + precio(id) + (cada ? ' <small>' + cada + '</small>' : '') + '</div>' +
      '<div class="ap-nota">' + detalle + '</div>' + pie + '</div>';
  }

  // Cabecera promocional: el año que viene a partir de septiembre, si no el actual.
  function portada() {
    var h = new Date(), ano = h.getFullYear() + (h.getMonth() >= 8 ? 1 : 0);
    return '<div class="promo-hero"><img src="iconos/icon-192.png" alt="" width="84" height="84">' +
      '<div class="promo-titulo">' + L('heroT').replace('{a}', ano) + '</div><p>' + L('heroS') + '</p>' +
      '<div class="promo-chips">' + ['v1', 'v2', 'v3', 'v4'].map(function (k) { return '<span>' + L(k) + '</span>'; }).join('') + '</div></div>';
  }

  var primeroCartas = false;
  function pintar() {
    var sc = $('scr-planes');
    if (!sc) return;
    var planes = plan('plan_mensual', L('mensual'), L('mensualDe'), L('alMes')) +
      plan('plan_anual', L('anual'), L('anualDe'), L('alAno')) +
      plan('completo', L('completo'), L('completoDe'), '');
    var sobra = estado.completo && estado.sub ? '<div class="card"><div class="plan-hecho">' + L('cancela') + '</div></div>' : '';
    sc.innerHTML = sobra + (primeroCartas ? cartas() + planes : (todasLasPantallas() ? '' : portada()) + planes + cartas()) +
      '<div class="ap-nota">' + L('renueva') + '</div>' +
      (estado.sub ? '<div class="ap-fila">' + boton(L('administrar'), 'administrar', '') + '</div>' : '') +
      '<div class="ap-fila">' + boton(L('restaurar'), 'restaurar', '') + '</div>';
    sc.querySelectorAll('[data-a]').forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.a, id = b.dataset.id;
        if (a === 'comprar') comprar(id);
        else if (a === 'bajar') (id === 'c' ? window.exportChartPDF : window.baziFSPdf)('download');
        else if (a === 'administrar') window.open(TIENDA_SUBS, '_system');
        else if (a === 'restaurar') sincronizar().then(function () { aviso(L('restaurado')); }).catch(function () { aviso(L('fallo')); });
        else {
          var q = persona(), clave = cupo(id);
          if (!q || !clave) return;
          usadas.push(clave); guardar('bazi_anual_usadas', usadas);
          anotar([id], q.id);
          pintar();
          if (window.baziApplyGates) window.baziApplyGates();
          seguir();
        }
      };
    });
  }

  // En Ajustes, la tarjeta Premium (la de PayPal en la web) lleva a los planes.
  function pintarAjustes() {
    var card = $('premiumSettingsCard');
    if (!card) return;
    card.style.removeProperty('display');
    card.innerHTML = '<div class="sec-title">' + L('titulo') + '</div><div class="ap-nota">' + L('ajustes') + '</div>' +
      '<div class="ap-fila"><button type="button" class="bt principal" id="verPlanes">' + L('ver') + '</button></div>';
    $('verPlanes').onclick = function () { primeroCartas = false; alPagar = null; abrir(); };
  }

  // ── PDF ───────────────────────────────────────────────────────────────
  function pdf(tipo, correr) {
    var q = persona();
    if (q && tiene(tipo, q.id)) return correr();
    alPagar = q ? { tipo: tipo, persona: q.id, correr: correr } : null;
    primeroCartas = true;
    abrir();
  }

  window.baziPlanes = {
    todo: todasLasPantallas,
    abrir: function () { primeroCartas = false; alPagar = null; abrir(); },
    pdf: pdf,
    pdfLibre: function () { var q = persona(); return !!q && tiene('c', q.id); },
    // Para la copia de Drive: las cartas sueltas no se pueden recuperar desde Play.
    pagados: function () { return pagados.slice(); },
    sumarPagados: function (lista) {
      (Array.isArray(lista) ? lista : []).forEach(function (k) { if (/^[cf]:\w{1,20}$/.test(k) && pagados.indexOf(k) === -1) pagados.push(k); });
      guardar('bazi_cartas', pagados);
    },
    iniciar: function () {
      var fs = window.baziFSPdf;
      if (fs) window.baziFSPdf = function (action) { return pdf('f', function () { return fs(action); }); };
      var origLang = window.setLang;
      window.setLang = function () { var r = origLang.apply(this, arguments); pintarAjustes(); pintar(); return r; };
      pintarAjustes();
      sincronizar().catch(function () { });
      cargarPrecios();
      // Al volver a la app (cancelación, pago pendiente, compra en otro equipo).
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && !comprando) sincronizar().catch(function () { });
      });
    }
  };
})();
