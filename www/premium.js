/* ============================================================
   Tu Carta BaZi · Sistema Premium (web / iOS · Vercel)
   - $149 USD  → desbloqueo total de la app ("Libre").
   - $10  USD  → PDF completo de UNA configuración.
   Bloquea TODAS las funciones excepto los 4 Pilares.
   Vanilla JS, sin bundler: se carga con <script defer src="premium.js">.
   En el APK nativo los candados son los mismos, pero quien cobra y decide es
   planes.js (Google Play).
   ============================================================ */
(function () {
  'use strict';

  var isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  var isWeb = !isNative;

  // Precios (deben coincidir con api/_paypal.js)
  var PRICE_FULL = '$149 USD';
  var PRICE_PDF = '$10 USD';

  var LS_EMAIL = 'bazi.license.email';
  var LS_PREMIUM = 'bazi.premium';          // desbloqueo total local (respaldo del server)
  var LS_PDF_PAID = 'bazi.pdf.paid';        // configuraciones con PDF ya pagado
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var state = { premium: false, ready: false };
  // Pantalla de pago en PT, FR, DE e IT (clave: el texto en inglés).
  var TR = {
    "← Back to purchase": {pt:"← Voltar à compra", fr:"← Retour à l’achat", de:"← Zurück zum Kauf", it:"← Torna all’acquisto"},
    "6-digit code": {pt:"Código de 6 dígitos", fr:"Code à 6 chiffres", de:"6-stelliger Code", it:"Codice di 6 cifre"},
    "you@email.com": {pt:"voce@email.com", fr:"vous@email.com", de:"du@email.com", it:"tu@email.com"},
    "Checking…": {pt:"Verificando…", fr:"Vérification…", de:"Wird geprüft…", it:"Verifica in corso…"},
    "RESTORE": {pt:"RESTAURAR", fr:"RESTAURER", de:"WIEDERHERSTELLEN", it:"RIPRISTINA"},
    "Restore purchase": {pt:"Restaurar compra", fr:"Restaurer l’achat", de:"Kauf wiederherstellen", it:"Ripristina acquisto"},
    "Enter the PayPal email you used to buy the full app. We will send you a code.": {pt:"Informe o e-mail do PayPal usado na compra do app completo. Enviaremos um código.", fr:"Saisissez l’e-mail PayPal utilisé pour acheter l’application complète. Nous vous enverrons un code.", de:"Gib die PayPal-E-Mail ein, mit der du die Vollversion gekauft hast. Wir senden dir einen Code.", it:"Inserisci l’e-mail PayPal usata per acquistare l’app completa. Ti invieremo un codice."},
    "SEND CODE": {pt:"ENVIAR CÓDIGO", fr:"ENVOYER LE CODE", de:"CODE SENDEN", it:"INVIA CODICE"},
    "🔒 Payment is processed by PayPal. You do not create an account with us.": {pt:"🔒 O pagamento é processado pelo PayPal. Você não cria conta conosco.", fr:"🔒 Le paiement est traité par PayPal. Vous ne créez aucun compte chez nous.", de:"🔒 Die Zahlung läuft über PayPal. Du legst bei uns kein Konto an.", it:"🔒 Il pagamento è gestito da PayPal. Non crei alcun account con noi."},
    "Already bought the app? Restore": {pt:"Já comprou o app? Restaurar", fr:"Déjà acheté ? Restaurer", de:"Schon gekauft? Wiederherstellen", it:"Hai già comprato l’app? Ripristina"},
    "PDF CHART": {pt:"MAPA EM PDF", fr:"THÈME EN PDF", de:"CHART ALS PDF", it:"CARTA IN PDF"},
    "Your complete BaZi chart": {pt:"Seu mapa BaZi completo", fr:"Votre thème BaZi complet", de:"Dein vollständiges BaZi-Chart", it:"La tua carta BaZi completa"},
    "A complete document with ALL the data for this chart: pillars, elements, ten gods, talents, luck cycles, stars and more.": {pt:"Documento completo com TODOS os dados deste mapa: pilares, elementos, dez deuses, talentos, ciclos de sorte, estrelas e mais.", fr:"Un document complet avec TOUTES les données de ce thème : piliers, éléments, dix dieux, talents, cycles de chance, étoiles et plus.", de:"Ein vollständiges Dokument mit ALLEN Daten dieses Charts: Säulen, Elemente, Zehn Götter, Talente, Glückszyklen, Sterne und mehr.", it:"Un documento completo con TUTTI i dati di questa carta: pilastri, elementi, dieci dei, talenti, cicli di fortuna, stelle e altro."},
    "Every section of this chart": {pt:"Todas as seções deste mapa", fr:"Toutes les sections de ce thème", de:"Alle Abschnitte dieses Charts", it:"Tutte le sezioni di questa carta"},
    "Ready to print or share": {pt:"Pronto para imprimir ou compartilhar", fr:"Prêt à imprimer ou partager", de:"Fertig zum Drucken oder Teilen", it:"Pronto da stampare o condividere"},
    "Instant download after payment": {pt:"Download imediato após o pagamento", fr:"Téléchargement immédiat après paiement", de:"Sofortiger Download nach Zahlung", it:"Download immediato dopo il pagamento"},
    "Unlock the whole app": {pt:"Desbloqueie o app inteiro", fr:"Débloquez toute l’application", de:"Die ganze App freischalten", it:"Sblocca tutta l’app"},
    "One payment, lifetime access to every DragonShen feature.": {pt:"Um único pagamento, acesso vitalício a todas as funções do DragonShen.", fr:"Un seul paiement, accès à vie à toutes les fonctions de DragonShen.", de:"Einmal zahlen, lebenslanger Zugriff auf alle Funktionen von DragonShen.", it:"Un solo pagamento, accesso a vita a tutte le funzioni di DragonShen."},
    "Energy calendar and yearly overview": {pt:"Calendário de energias e panorama anual", fr:"Calendrier des énergies et aperçu annuel", de:"Energiekalender und Jahresüberblick", it:"Calendario delle energie e panoramica annuale"},
    "Sign, elements, ten gods and talents": {pt:"Signo, elementos, dez deuses e talentos", fr:"Signe, éléments, dix dieux et talents", de:"Zeichen, Elemente, Zehn Götter und Talente", it:"Segno, elementi, dieci dei e talenti"},
    "Luck cycles, stars and compatibility": {pt:"Ciclos de sorte, estrelas e compatibilidade", fr:"Cycles de chance, étoiles et compatibilité", de:"Glückszyklen, Sterne und Kompatibilität", it:"Cicli di fortuna, stelle e compatibilità"},
    "PDF of all your charts included": {pt:"PDF de todos os seus mapas incluído", fr:"PDF de tous vos thèmes inclus", de:"PDF aller deiner Charts inklusive", it:"PDF di tutte le tue carte incluso"},
    "The payment could not be confirmed.": {pt:"Não foi possível confirmar o pagamento.", fr:"Impossible de confirmer le paiement.", de:"Die Zahlung konnte nicht bestätigt werden.", it:"Impossibile confermare il pagamento."},
    "Something went wrong while confirming the payment.": {pt:"Algo deu errado ao confirmar o pagamento.", fr:"Une erreur est survenue lors de la confirmation du paiement.", de:"Beim Bestätigen der Zahlung ist etwas schiefgelaufen.", it:"Qualcosa è andato storto nella conferma del pagamento."},
    "Premium activated! Everything unlocked ✦": {pt:"Premium ativado! Tudo desbloqueado ✦", fr:"Premium activé ! Tout est débloqué ✦", de:"Premium aktiviert! Alles freigeschaltet ✦", it:"Premium attivato! Tutto sbloccato ✦"},
    "Network error while confirming the payment.": {pt:"Erro de rede ao confirmar o pagamento.", fr:"Erreur réseau lors de la confirmation du paiement.", de:"Netzwerkfehler beim Bestätigen der Zahlung.", it:"Errore di rete nella conferma del pagamento."},
    "PayPal could not load. Check your connection and try again.": {pt:"Não foi possível carregar o PayPal. Verifique a conexão e tente novamente.", fr:"PayPal n’a pas pu se charger. Vérifiez la connexion et réessayez.", de:"PayPal konnte nicht geladen werden. Prüfe die Verbindung und versuche es erneut.", it:"Impossibile caricare PayPal. Controlla la connessione e riprova."},
    "Enter a valid email.": {pt:"Informe um e-mail válido.", fr:"Saisissez un e-mail valide.", de:"Gib eine gültige E-Mail ein.", it:"Inserisci un’e-mail valida."},
    "VERIFY AND RESTORE": {pt:"VERIFICAR E RESTAURAR", fr:"VÉRIFIER ET RESTAURER", de:"PRÜFEN UND WIEDERHERSTELLEN", it:"VERIFICA E RIPRISTINA"},
    "Wait a minute before asking for another code.": {pt:"Aguarde um minuto antes de pedir outro código.", fr:"Attendez une minute avant de demander un autre code.", de:"Warte eine Minute, bevor du einen neuen Code anforderst.", it:"Attendi un minuto prima di chiedere un altro codice."},
    "The code could not be sent. Try again.": {pt:"Não foi possível enviar o código. Tente novamente.", fr:"Impossible d’envoyer le code. Réessayez.", de:"Der Code konnte nicht gesendet werden. Versuche es erneut.", it:"Impossibile inviare il codice. Riprova."},
    "Something went wrong. Try again.": {pt:"Algo deu errado. Tente novamente.", fr:"Une erreur est survenue. Réessayez.", de:"Etwas ist schiefgelaufen. Versuche es erneut.", it:"Qualcosa è andato storto. Riprova."},
    "Enter the 6-digit code.": {pt:"Informe o código de 6 dígitos.", fr:"Saisissez le code à 6 chiffres.", de:"Gib den 6-stelligen Code ein.", it:"Inserisci il codice di 6 cifre."},
    "Purchase restored! Everything unlocked ✦": {pt:"Compra restaurada! Tudo desbloqueado ✦", fr:"Achat restauré ! Tout est débloqué ✦", de:"Kauf wiederhergestellt! Alles freigeschaltet ✦", it:"Acquisto ripristinato! Tutto sbloccato ✦"},
    "Too many attempts. Request a new code.": {pt:"Muitas tentativas. Peça um novo código.", fr:"Trop de tentatives. Demandez un nouveau code.", de:"Zu viele Versuche. Fordere einen neuen Code an.", it:"Troppi tentativi. Richiedi un nuovo codice."},
    "Wrong or expired code, or that email has no purchase.": {pt:"Código incorreto ou vencido, ou esse e-mail não tem compra.", fr:"Code erroné ou expiré, ou aucun achat pour cet e-mail.", de:"Falscher oder abgelaufener Code, oder kein Kauf mit dieser E-Mail.", it:"Codice errato o scaduto, o nessun acquisto con questa e-mail."}
  };
  function T(es, en) {
    var l = (typeof _lang !== 'undefined') ? _lang : 'es';
    if (l === 'es') return es;
    return (TR[en] && TR[en][l]) || en;
  }

  // ---- Estado / almacenamiento -------------------------------------------
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function getEmail() { return lsGet(LS_EMAIL) || ''; }
  function setEmail(e) { lsSet(LS_EMAIL, e); }

  function isPremium() {
    // En el APK nativo manda lo comprado en Google Play (planes.js).
    if (isNative) return !window.baziPlanes || window.baziPlanes.todo();
    return !!state.premium;
  }
  window.baziIsPremium = isPremium;

  function setPremium(on) {
    state.premium = !!on;
    lsSet(LS_PREMIUM, on ? '1' : '0');
    applyGates();
  }

  // ---- Identidad de la configuración actual (para el PDF por config) ------
  function currentChartKey() {
    var c = window._currentChart;
    if (!c || !c.profile) return null;
    var p = c.profile;
    return [c.name || '', p.y, p.m, p.d, (p.hr == null ? '' : p.hr), (p.mn == null ? '' : p.mn)].join('|');
  }
  function pdfPaidKeys() {
    try { return JSON.parse(lsGet(LS_PDF_PAID) || '[]'); } catch (e) { return []; }
  }
  function isPdfPaidForCurrent() {
    if (isNative) return !window.baziPlanes || window.baziPlanes.pdfLibre();
    if (isPremium()) return true;
    var k = currentChartKey();
    // Las compras anteriores se guardaron sin hora ni minutos: se siguen respetando.
    var old = k && k.split('|').slice(0, -2).concat('', '').join('|');
    return !!k && (pdfPaidKeys().indexOf(k) !== -1 || pdfPaidKeys().indexOf(old) !== -1);
  }
  function markPdfPaidForCurrent() {
    var k = currentChartKey();
    if (!k) return;
    var arr = pdfPaidKeys();
    if (arr.indexOf(k) === -1) { arr.push(k); lsSet(LS_PDF_PAID, JSON.stringify(arr)); }
  }

  // ---- Verificación de licencia en el servidor ---------------------------
  function refreshStatus() {
    if (isNative) { state.ready = true; applyGates(); return Promise.resolve(); }
    // Respaldo local inmediato mientras el server responde.
    if (lsGet(LS_PREMIUM) === '1') state.premium = true;
    var email = getEmail();
    if (!email) { state.ready = true; applyGates(); return Promise.resolve(); }
    return fetch('/api/license/verify?email=' + encodeURIComponent(email))
      .then(function (r) { if (!r.ok) throw new Error('verify ' + r.status); return r.json(); })
      .then(function (data) { setPremium(!!data.premium); state.ready = true; })
      .catch(function () { state.ready = true; applyGates(); });
  }

  // ---- PayPal SDK ---------------------------------------------------------
  var paypalSdkPromise = null;
  function loadPaypalSdk() {
    if (paypalSdkPromise) return paypalSdkPromise;
    paypalSdkPromise = fetch('/api/paypal/client-id?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.clientId) throw new Error('no-client-id');
        if (window.paypal) return window.paypal;
        return new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(d.clientId) + '&currency=USD&intent=capture';
          s.onload = function () { resolve(window.paypal); };
          s.onerror = function () { reject(new Error('paypal-sdk-load-failed')); };
          document.head.appendChild(s);
        });
      })
      .catch(function (err) { paypalSdkPromise = null; throw err; });
    return paypalSdkPromise;
  }

  // ---- Modal (inyectado, con el estilo de BaZi) --------------------------
  function injectStylesAndModal() {
    if (document.getElementById('bazi-premium-modal')) return;
    var css = document.createElement('style');
    css.textContent = [
      '#bazi-premium-modal{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(6,3,14,.86);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);}',
      '#bazi-premium-modal.open{display:flex;}',
      '#bazi-premium-modal .bpm-card{position:relative;width:100%;max-width:390px;background:var(--card,#231043);border:1px solid var(--border,rgba(180,140,255,.22));border-radius:20px;padding:22px 20px 18px;box-shadow:0 24px 60px rgba(0,0,0,.5);color:var(--cream,#f0e8ff);max-height:92vh;max-height:92dvh;overflow-y:auto;}',
      '#bazi-premium-modal .bpm-x{position:absolute;top:12px;right:14px;background:none;border:none;color:var(--dim,#c0a8e0);font-size:22px;line-height:1;cursor:pointer;}',
      '#bazi-premium-modal .bpm-kicker{font-family:Cinzel,Georgia,serif;letter-spacing:.3em;font-size:14px;font-weight:600;color:var(--gold,#bd8cff);text-align:center;}',
      '#bazi-premium-modal .bpm-title{font-family:"Noto Serif SC",Georgia,serif;font-weight:700;font-size:22px;text-align:center;margin:8px 0 4px;color:var(--gold-lt,#dcbcff);}',
      '#bazi-premium-modal .bpm-sub{font-size:15px;line-height:1.5;text-align:center;color:var(--dim,#c0a8e0);margin-bottom:14px;}',
      '#bazi-premium-modal .bpm-price{font-family:Cinzel,Georgia,serif;font-size:26px;font-weight:700;text-align:center;color:var(--cream,#f0e8ff);margin:2px 0 12px;}',
      '#bazi-premium-modal .bpm-feat{font-size:15px;line-height:1.6;color:var(--cream,#f0e8ff);margin:2px 0;display:flex;gap:8px;}',
      '#bazi-premium-modal .bpm-feat span:first-child{color:var(--gold,#bd8cff);}',
      '#bazi-premium-modal .bpm-feats{margin:0 0 16px;}',
      '#bazi-premium-modal #bazi-paypal{min-height:46px;margin-bottom:6px;}',
      '#bazi-premium-modal .bpm-field{width:100%;border:1px solid var(--border,rgba(180,140,255,.3));background:var(--field-bg,rgba(8,4,20,.6));color:var(--cream,#f0e8ff);border-radius:12px;padding:11px 12px;font-size:15.5px;margin-bottom:10px;}',
      '#bazi-premium-modal .bpm-btn{width:100%;border:none;border-radius:12px;padding:13px;font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:.12em;font-size:15px;cursor:pointer;background:linear-gradient(180deg,var(--gold-lt,#dcbcff),var(--gold,#bd8cff));color:#2C1348;}',
      '#bazi-premium-modal .bpm-link{display:block;width:100%;background:none;border:none;color:var(--gold,#bd8cff);text-decoration:underline;font-size:14.5px;letter-spacing:.04em;margin-top:12px;cursor:pointer;text-align:center;}',
      '#bazi-premium-modal .bpm-err{display:none;color:#ff9b9b;font-size:14.5px;text-align:center;margin:6px 0;line-height:1.4;}',
      '#bazi-premium-modal .bpm-loading{display:none;font-size:14.5px;text-align:center;color:var(--dim,#c0a8e0);margin:6px 0;}',
      '#bazi-premium-modal .bpm-note{font-size:13.5px;line-height:1.5;text-align:center;color:var(--dim,#c0a8e0);opacity:.75;margin-top:12px;}',
      /* Candados en los tiles bloqueados */
      '.bazi-lock-badge{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;background:linear-gradient(180deg,var(--gold-lt,#dcbcff),var(--gold,#bd8cff));color:#2C1348;font-size:14.5px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.4);z-index:3;pointer-events:none;}',
      '.nav-cell-icon{position:relative;}'
    ].join('\n');
    document.head.appendChild(css);

    var modal = document.createElement('div');
    modal.id = 'bazi-premium-modal';
    modal.innerHTML =
      '<div class="bpm-card">' +
      '<button class="bpm-x" aria-label="Cerrar" onclick="baziCloseModal()">&times;</button>' +
      '<div class="bpm-kicker" id="bpm-kicker">PREMIUM</div>' +
      '<div class="bpm-title" id="bpm-title">Desbloquear</div>' +
      '<div class="bpm-sub" id="bpm-sub"></div>' +
      '<div class="bpm-price" id="bpm-price"></div>' +
      '<div class="bpm-feats" id="bpm-feats"></div>' +
      '<div id="bpm-email-wrap" style="display:none;">' +
      '<input id="bpm-email" class="bpm-field" type="email" inputmode="email" autocomplete="email" placeholder="tu@correo.com">' +
      '</div>' +
      '<div id="bpm-code-wrap" style="display:none;">' +
      '<input id="bpm-code" class="bpm-field" type="text" inputmode="numeric" maxlength="6" placeholder="Código de 6 dígitos" style="text-align:center;letter-spacing:.3em;">' +
      '</div>' +
      '<div class="bpm-err" id="bpm-err"></div>' +
      '<div id="bazi-paypal"></div>' +
      '<button id="bpm-restore-btn" class="bpm-btn" style="display:none;" onclick="baziSubmitRestore()">ENVIAR CÓDIGO</button>' +
      '<div class="bpm-loading" id="bpm-loading">Verificando…</div>' +
      '<div class="bpm-note" id="bpm-note">🔒 El pago se procesa en PayPal. No creas ninguna cuenta con nosotros.</div>' +
      '<button class="bpm-link" id="bpm-to-restore" onclick="baziOpenModal(\'restore\')">¿Ya compraste la app? Restaurar</button>' +
      '<button class="bpm-link" id="bpm-to-buy" style="display:none;" onclick="baziOpenModal(\'full\')">&larr; Volver a comprar</button>' +
      '</div>';
    document.body.appendChild(modal);
  }

  function $(id) { return document.getElementById(id); }
  function showErr(msg) { var e = $('bpm-err'); if (e) { e.textContent = msg; e.style.display = 'block'; } }
  function hideErr() { var e = $('bpm-err'); if (e) e.style.display = 'none'; }
  function setLoading(on) { var e = $('bpm-loading'); if (e) e.style.display = on ? 'block' : 'none'; }

  // mode: 'full' (comprar app) | 'pdf' (comprar PDF) | 'restore'
  var currentMode = 'full';
  var paypalRenderState = 'idle';

  function baziOpenModal(mode) {
    // En Android no hay PayPal: los candados llevan a la pantalla de planes.
    if (isNative) { if (window.baziPlanes) window.baziPlanes.abrir(); return; }
    injectStylesAndModal();
    currentMode = mode || 'full';
    var modal = $('bazi-premium-modal');
    modal.classList.add('open');
    hideErr(); setLoading(false);
    $('bpm-to-buy').textContent = T('← Volver a comprar', '← Back to purchase');
    $('bpm-code').placeholder = T('Código de 6 dígitos', '6-digit code');
    $('bpm-email').placeholder = T('tu@correo.com', 'you@email.com');
    $('bpm-loading').textContent = T('Verificando…', 'Checking…');

    var emailWrap = $('bpm-email-wrap'), codeWrap = $('bpm-code-wrap');
    var paypalBox = $('bazi-paypal'), restoreBtn = $('bpm-restore-btn');
    var toRestore = $('bpm-to-restore'), toBuy = $('bpm-to-buy'), note = $('bpm-note');

    // Paso 'boton' del panel de embudos: se le abrió la ventana de pago.
    if (currentMode !== 'restore' && window.baziPaso) window.baziPaso('boton');

    if (currentMode === 'restore') {
      restoreStep = 'email';
      $('bpm-kicker').textContent = T('RESTAURAR', 'RESTORE');
      $('bpm-title').textContent = T('Restaurar compra', 'Restore purchase');
      $('bpm-sub').textContent = T('Ingresa el correo de PayPal que usaste al comprar la app completa. Te enviaremos un código.', 'Enter the PayPal email you used to buy the full app. We will send you a code.');
      $('bpm-price').style.display = 'none';
      $('bpm-feats').innerHTML = '';
      emailWrap.style.display = 'block';
      codeWrap.style.display = 'none';
      $('bpm-email').value = getEmail();
      $('bpm-email').disabled = false;
      paypalBox.style.display = 'none';
      restoreBtn.style.display = 'block';
      restoreBtn.textContent = T('ENVIAR CÓDIGO', 'SEND CODE');
      note.style.display = 'none';
      toRestore.style.display = 'none';
      toBuy.style.display = 'block';
      return;
    }

    $('bpm-price').style.display = 'block';
    note.textContent = T('🔒 El pago se procesa en PayPal. No creas ninguna cuenta con nosotros.', '🔒 Payment is processed by PayPal. You do not create an account with us.');
    $('bpm-to-restore').textContent = T('¿Ya compraste la app? Restaurar', 'Already bought the app? Restore');
    emailWrap.style.display = 'none';
    codeWrap.style.display = 'none';
    paypalBox.style.display = 'block';
    restoreBtn.style.display = 'none';
    note.style.display = 'block';

    if (currentMode === 'pdf') {
      $('bpm-kicker').textContent = T('CARTA EN PDF', 'PDF CHART');
      $('bpm-title').textContent = T('Tu Carta BaZi completa', 'Your complete BaZi chart');
      $('bpm-sub').textContent = T('Documento completo con TODOS los datos de esta configuración: pilares, elementos, diez dioses, talentos, ciclos de fortuna, estrellas y más.', 'A complete document with ALL the data for this chart: pillars, elements, ten gods, talents, luck cycles, stars and more.');
      $('bpm-price').textContent = PRICE_PDF;
      $('bpm-feats').innerHTML = feat(T('Todas las secciones de esta carta', 'Every section of this chart')) + feat(T('Listo para imprimir o compartir', 'Ready to print or share')) + feat(T('Descarga inmediata al pagar', 'Instant download after payment'));
      toRestore.style.display = 'none';
      toBuy.style.display = 'none';
    } else {
      $('bpm-kicker').textContent = 'PREMIUM · LIBRE';
      $('bpm-title').textContent = T('Desbloquea toda la app', 'Unlock the whole app');
      $('bpm-sub').textContent = T('Un solo pago, acceso de por vida a todas las funciones de DragonShen.', 'One payment, lifetime access to every DragonShen feature.');
      $('bpm-price').textContent = PRICE_FULL;
      $('bpm-feats').innerHTML = feat(T('Calendario de energías y panorama anual', 'Energy calendar and yearly overview')) +
        feat(T('Signo, elementos, diez dioses y talentos', 'Sign, elements, ten gods and talents')) +
        feat(T('Ciclos de fortuna, estrellas y compatibilidad', 'Luck cycles, stars and compatibility')) +
        feat(T('PDF de todas tus cartas incluido', 'PDF of all your charts included'));
      toRestore.style.display = 'block';
      toBuy.style.display = 'none';
    }
    renderPaypalButtons(currentMode === 'pdf' ? 'pdf' : 'full');
  }
  function feat(txt) { return '<div class="bpm-feat"><span>✦</span><span>' + txt + '</span></div>'; }

  function baziCloseModal() {
    var modal = $('bazi-premium-modal');
    if (modal) modal.classList.remove('open');
    paypalRenderState = 'idle';
  }
  window.baziOpenModal = baziOpenModal;
  window.baziCloseModal = baziCloseModal;

  function renderPaypalButtons(product) {
    if (paypalRenderState !== 'idle') return;
    paypalRenderState = 'rendering';
    var container = $('bazi-paypal');
    if (!container) { paypalRenderState = 'idle'; return; }
    container.innerHTML = '';
    loadPaypalSdk().then(function (paypal) {
      return paypal.Buttons({
        style: { color: 'gold', shape: 'pill', label: 'pay', height: 44 },
        createOrder: function () {
          hideErr();
          return fetch('/api/paypal/create-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-no-medir': window.__baziYo ? '1' : '0' },
            body: JSON.stringify({ product: product })
          }).then(function (r) { return r.json(); }).then(function (d) {
            if (!d.orderId) throw new Error(d.error || 'create-order-failed');
            return d.orderId;
          });
        },
        onApprove: function (data) {
          setLoading(true);
          return fetch('/api/paypal/capture-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-no-medir': window.__baziYo ? '1' : '0' },
            body: JSON.stringify({ orderId: data.orderID, product: product })
          }).then(function (r) { return r.json(); }).then(function (result) {
            if (!result.success) { showErr(result.error === 'payment_not_completed' ? T('No se pudo confirmar el pago.', 'The payment could not be confirmed.') : T('Algo salió mal al confirmar el pago.', 'Something went wrong while confirming the payment.')); return; }
            if (result.email) setEmail(result.email);
            if (result.syncToken && window.baziSetSyncToken) window.baziSetSyncToken(result.syncToken);
            if (product === 'pdf') {
              markPdfPaidForCurrent();
              baziCloseModal();
              if (typeof window._baziRealExportPDF === 'function') {
                window._baziRealExportPDF(pendingPdfAction || 'download');
              }
            } else {
              setPremium(true);
              baziCloseModal();
              if (window.showToast) window.showToast(T('¡Premium activado! Todo desbloqueado ✦', 'Premium activated! Everything unlocked ✦'));
            }
          }).catch(function () { showErr(T('Error de red al confirmar el pago.', 'Network error while confirming the payment.')); })
            .then(function () { setLoading(false); });
        },
        onCancel: function () { hideErr(); },
        onError: function (err) { console.warn('[premium] paypal error', err); }
      }).render(container);
    }).then(function () { paypalRenderState = 'done'; })
      .catch(function (err) {
        console.warn('[premium] paypal sdk failed', err);
        showErr(T('No se pudo cargar PayPal. Revisa tu conexión e intenta de nuevo.', 'PayPal could not load. Check your connection and try again.'));
        paypalRenderState = 'idle';
      });
  }

  // ---- Restaurar compra (2 pasos: correo -> código) ----------------------
  var restoreStep = 'email';
  function baziSubmitRestore() {
    var email = ($('bpm-email').value || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) { showErr(T('Ingresa un correo válido.', 'Enter a valid email.')); return; }
    if (restoreStep === 'email') {
      hideErr(); setLoading(true);
      fetch('/api/license/request-restore-code', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.sent) {
          restoreStep = 'code';
          $('bpm-email').disabled = true;
          $('bpm-code-wrap').style.display = 'block';
          $('bpm-restore-btn').textContent = T('VERIFICAR Y RESTAURAR', 'VERIFY AND RESTORE');
        } else { showErr(d.error === 'rate_limited' ? T('Espera un minuto antes de pedir otro código.', 'Wait a minute before asking for another code.') : T('No se pudo enviar el código. Intenta de nuevo.', 'The code could not be sent. Try again.')); }
      }).catch(function () { showErr(T('Algo salió mal. Intenta de nuevo.', 'Something went wrong. Try again.')); })
        .then(function () { setLoading(false); });
      return;
    }
    var code = ($('bpm-code').value || '').trim();
    if (!/^\d{6}$/.test(code)) { showErr(T('Ingresa el código de 6 dígitos.', 'Enter the 6-digit code.')); return; }
    hideErr(); setLoading(true);
    fetch('/api/license/confirm-restore', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, code: code })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.premium) {
        setEmail(email); setPremium(true); baziCloseModal();
        if (d.syncToken && window.baziSetSyncToken) window.baziSetSyncToken(d.syncToken);
        // Al restaurar en un teléfono nuevo, bajar también las personas guardadas.
        if (window.baziRestoreProfiles) window.baziRestoreProfiles();
        if (window.showToast) window.showToast(T('¡Compra restaurada! Todo desbloqueado ✦', 'Purchase restored! Everything unlocked ✦'));
      } else if (d.error === 'too_many_attempts') { showErr(T('Demasiados intentos. Pide un código nuevo.', 'Too many attempts. Request a new code.')); }
      else { showErr(T('Código incorrecto o vencido, o ese correo no tiene compra.', 'Wrong or expired code, or that email has no purchase.')); }
    }).catch(function () { showErr(T('Algo salió mal. Intenta de nuevo.', 'Something went wrong. Try again.')); })
      .then(function () { setLoading(false); });
  }
  window.baziSubmitRestore = baziSubmitRestore;

  // ---- Candados sobre la navegación --------------------------------------
  // "Mi energía hoy" (openDaily / scr-daily) queda LIBRE, junto con los 4 Pilares.
  // En la web TODO lo nuevo va con candado (en el APK nativo nada bloquea).
  var LOCKED_SCREENS = {
    // Pantallas originales
    'scr-estrellas': 1, 'scr-zodiac': 1, 'scr-elements': 1, 'scr-ten-gods': 1,
    'scr-talent-map': 1, 'scr-luck': 1, 'scr-compat': 1, 'scr-energy-calendar': 1,
    'scr-annual-review': 1,
    // Módulos nuevos
    'scr-yongshen': 1, 'scr-fengshui': 1, 'scr-zeri': 1, 'scr-flying': 1,
    'scr-composite': 1, 'scr-team': 1, 'scr-hourclock': 1, 'scr-ziwei': 1,
    'scr-nayin': 1, 'scr-iching': 1, 'scr-taisui': 1, 'scr-fscarta': 1
  };
  var LOCKED_OPENERS = [
    'openEnergyCalendar', 'openAnnualReview', 'openTenGods', 'openTalentMap',
    'baziOpenYongShen', 'baziOpenFengShui', 'baziOpenZeRi', 'baziOpenFlying',
    'baziOpenComposite', 'baziOpenTeam', 'baziOpenHourClock', 'baziOpenZiWei',
    'baziOpenNaYin', 'baziOpenIChing', 'baziOpenTaiSui', 'baziOpenFSCarta'
  ];
  // Regex derivado de las listas de arriba: antes estaba escrito a mano y era
  // fácil bloquear una pantalla y olvidar ponerle el candado visible.
  var LOCKED_OPENER_RE = new RegExp(LOCKED_OPENERS.join('|'));
  var LOCKED_NAVPUSH_RE = new RegExp('navPush\\(\\s*[\'"](' +
    Object.keys(LOCKED_SCREENS).join('|') + ')[\'"]');
  var pendingPdfAction = 'download';

  function installGates() {
    if (window._baziGatesInstalled) return;
    window._baziGatesInstalled = true;

    if (typeof window.navPush === 'function') {
      var _navPush = window.navPush;
      window.navPush = function (screenId, title, withSound) {
        if (!isPremium() && LOCKED_SCREENS[screenId]) { baziOpenModal('full'); return; }
        return _navPush.apply(this, arguments);
      };
    }
    LOCKED_OPENERS.forEach(function (name) {
      var orig = window[name];
      if (typeof orig === 'function') {
        window[name] = function () {
          if (!isPremium()) { baziOpenModal('full'); return; }
          return orig.apply(this, arguments);
        };
      }
    });
    // PDF de una configuración: $10 (o gratis si es premium / ya pagado).
    if (typeof window.exportChartPDF === 'function') {
      window._baziRealExportPDF = window.exportChartPDF;
      window.exportChartPDF = function (action) {
        var self = this;
        if (isNative && window.baziPlanes) return window.baziPlanes.pdf('c', function () { return window._baziRealExportPDF.call(self, action); });
        if (isPdfPaidForCurrent()) { return window._baziRealExportPDF.call(this, action); }
        pendingPdfAction = action || 'download';
        baziOpenModal('pdf');
      };
    }
  }

  // ---- Candados visuales sobre los tiles ---------------------------------
  function applyGates() {
    var locked = !isPremium();
    // Badges en los nav-cell bloqueados
    var cells = document.querySelectorAll('.nav-cell');
    cells.forEach(function (cell) {
      var oc = cell.getAttribute('onclick') || '';
      var isLockedCell = LOCKED_OPENER_RE.test(oc) || LOCKED_NAVPUSH_RE.test(oc);
      var iconBox = cell.querySelector('.nav-cell-icon');
      var existing = cell.querySelector('.bazi-lock-badge');
      if (isLockedCell && locked) {
        if (!existing && iconBox) { var b = document.createElement('span'); b.className = 'bazi-lock-badge'; b.textContent = '🔒'; iconBox.appendChild(b); }
      } else if (existing) { existing.remove(); }
    });
    // Botón de PDF ($10 por carta si no es premium)
    var pdfBtn = document.getElementById('downloadPdfBtn');
    if (pdfBtn) {
      var pdfLocked = !isPdfPaidForCurrent();
      var pb = pdfBtn.querySelector('.bazi-lock-badge');
      if (pdfLocked && !pb) { pdfBtn.style.position = pdfBtn.style.position || 'relative'; var b3 = document.createElement('span'); b3.className = 'bazi-lock-badge'; b3.textContent = '🔒'; pdfBtn.appendChild(b3); }
      else if (!pdfLocked && pb) pb.remove();
    }
  }
  window.baziApplyGates = applyGates;

  // ---- Restaurar desde ajustes (enlace público) --------------------------
  window.baziOpenRestore = function () { baziOpenModal('restore'); };
  window.baziOpenBuy = function () { baziOpenModal('full'); };

  // ---- Arranque -----------------------------------------------------------
  // Oculta en web los elementos marcados como solo-nativos (ej. hora solar,
  // borrar datos) — en el APK sí se muestran.
  function hideNativeOnlyOnWeb() {
    if (isNative) return;
    var els = document.querySelectorAll('.bazi-web-hide');
    for (var i = 0; i < els.length; i++) els[i].style.display = 'none';
  }

  function boot() {
    injectStylesAndModal();
    hideNativeOnlyOnWeb();
    installGates();
    // Google Play no admite un cobro ajeno: en Android la tarjeta muestra los planes de Play.
    if (isNative && window.baziPlanes) window.baziPlanes.iniciar();
    refreshStatus();
    // Reaplica candados tras render de la app (perfiles/resultados que crean tiles).
    setTimeout(applyGates, 400);
    setTimeout(applyGates, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
