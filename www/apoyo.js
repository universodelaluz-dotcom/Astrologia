/* Sonidos de visto y tacha, hoja de confirmación, Acerca de (compartir, calificar,
   donar, soporte) y la copia en Google Drive o en archivo. */
(function () {
  'use strict';

  var VERSION = '2.2.0', BUILD = '43';
  var CORREO = 'alainsh@gmail.com';
  var TIENDA = 'https://play.google.com/store/apps/details?id=com.bazi.astro';

  // ── Textos ────────────────────────────────────────────────────────────
  var IDI = ['es', 'en', 'pt', 'fr', 'de', 'it'];
  var TXT = {
    compartir: ['Compartir', 'Share', 'Compartilhar', 'Partager', 'Teilen', 'Condividi'],
    calificar: ['Calificar', 'Rate', 'Avaliar', 'Noter', 'Bewerten', 'Valuta'],
    donar: ['Donar', 'Donate', 'Doar', 'Don', 'Spenden', 'Dona'],
    soporte: ['Soporte', 'Support', 'Suporte', 'Aide', 'Hilfe', 'Aiuto'],
    textoCompartir: ['Estoy usando DragonShen, astrología china en tu teléfono. Pruébala:', "I'm using DragonShen, Chinese astrology on your phone. Try it:", 'Estou usando o DragonShen, astrologia chinesa no celular. Experimente:', "J'utilise DragonShen, l'astrologie chinoise sur mon téléphone. Essayez-la :", 'Ich nutze DragonShen, chinesische Astrologie auf dem Handy. Probier es:', 'Uso DragonShen, astrologia cinese sul telefono. Provala:'],
    copiado: ['Enlace copiado.', 'Link copied.', 'Link copiado.', 'Lien copié.', 'Link kopiert.', 'Link copiato.'],
    acerca: ['Acerca de', 'About', 'Sobre', 'À propos', 'Über die App', 'Informazioni'],
    version: ['Versión', 'Version', 'Versão', 'Version', 'Version', 'Versione'],
    compilacion: ['compilación', 'build', 'compilação', 'compilation', 'Build', 'build'],
    bienvenida: ['Ver la bienvenida', 'Show the welcome', 'Ver as boas-vindas', "Revoir l'accueil", 'Begrüßung ansehen', 'Rivedi il benvenuto'],
    cancelar: ['Cancelar', 'Cancel', 'Cancelar', 'Annuler', 'Abbrechen', 'Annulla'],
    eliminar: ['Eliminar', 'Delete', 'Excluir', 'Supprimer', 'Löschen', 'Elimina'],
    seguro: ['¿Seguro?', 'Are you sure?', 'Tem certeza?', 'Confirmer ?', 'Sicher?', 'Sicuro?'],
    apoyar: ['Apoyar la app', 'Support the app', 'Apoiar o app', "Soutenir l'app", 'App unterstützen', "Sostieni l'app"],
    donIntro: ['Tu apoyo significa muchísimo. ¡Gracias de corazón!', 'Your support means the world. Thank you!', 'Seu apoio significa muito. Obrigado!', 'Votre soutien compte énormément. Merci !', 'Deine Unterstützung bedeutet uns viel. Danke!', 'Il tuo sostegno conta moltissimo. Grazie!'],
    don1: ['Para que no me digan que solo pierdo mi tiempo.', "So nobody says I'm wasting my time.", 'Para não dizerem que só perco meu tempo.', "Pour qu'on ne dise pas que je perds mon temps.", 'Damit keiner sagt, ich verschwende Zeit.', 'Perché non dicano che perdo tempo.'],
    don2: ['¡Gracias! No me lo van a creer.', "Thanks! They won't believe it.", 'Obrigado! Ninguém vai acreditar.', 'Merci ! Personne ne va me croire.', 'Danke! Das glaubt mir keiner.', 'Grazie! Non ci crederanno.'],
    don3: ['¡Genial! Hoy no cocino gracias a ti.', 'Great! No cooking today, thanks to you.', 'Ótimo! Hoje não cozinho graças a você.', 'Génial ! Pas de cuisine ce soir grâce à vous.', 'Super! Heute wird nicht gekocht, dank dir.', 'Fantastico! Oggi non cucino grazie a te.'],
    don4: ['Para seguir soñando que llegaremos lejos.', "So we keep dreaming we'll go far.", 'Para continuar sonhando em ir longe.', "Pour continuer à rêver d'aller loin.", 'Damit wir weiter groß träumen.', 'Per continuare a sognare in grande.'],
    calificaTitulo: ['Calificar la app', 'Rate the app', 'Avaliar o app', "Noter l'app", 'App bewerten', "Valuta l'app"],
    comparteTitulo: ['Compartir la app', 'Share the app', 'Compartilhar o app', "Partager l'app", 'App teilen', "Condividi l'app"],
    donNo: ['Los donativos no están disponibles todavía. Inténtalo más tarde.', "Donations aren't available yet. Try again later.", 'As doações ainda não estão disponíveis.', 'Les dons ne sont pas encore disponibles.', 'Spenden sind noch nicht verfügbar.', 'Le donazioni non sono ancora disponibili.'],
    gracias: ['¡Gracias de corazón!', 'Thank you from the heart!', 'Obrigado de coração!', 'Merci du fond du cœur !', 'Von Herzen danke!', 'Grazie di cuore!'],
    copia: ['Copia de tus personas', 'Backup of your people', 'Cópia das suas pessoas', 'Copie de vos personnes', 'Sicherung deiner Personen', 'Copia delle tue persone'],
    copiaNota: ['Se guarda en tu propio Google Drive. La app solo ve el archivo que ella crea.', 'Saved in your own Google Drive. The app only sees the file it creates.', 'Fica no seu próprio Google Drive. O app só vê o arquivo que cria.', "Enregistrée dans votre Google Drive. L'app ne voit que le fichier qu'elle crée.", 'Liegt in deinem Google Drive. Die App sieht nur ihre eigene Datei.', "Salvata nel tuo Google Drive. L'app vede solo il file che crea."],
    conectar: ['Conectar Google Drive', 'Connect Google Drive', 'Conectar o Google Drive', 'Connecter Google Drive', 'Google Drive verbinden', 'Collega Google Drive'],
    guardar: ['Guardar ahora', 'Save now', 'Salvar agora', 'Enregistrer', 'Jetzt sichern', 'Salva ora'],
    recuperar: ['Recuperar', 'Restore', 'Recuperar', 'Restaurer', 'Laden', 'Ripristina'],
    desconectar: ['Desconectar', 'Disconnect', 'Desconectar', 'Déconnecter', 'Trennen', 'Scollega'],
    manual: ['Modo manual (archivo)', 'Manual mode (file)', 'Modo manual (arquivo)', 'Mode manuel (fichier)', 'Manuell (Datei)', 'Modalità manuale (file)'],
    exportar: ['Exportar', 'Export', 'Exportar', 'Exporter', 'Exportieren', 'Esporta'],
    importar: ['Importar', 'Import', 'Importar', 'Importer', 'Importieren', 'Importa'],
    ultimo: ['Última copia: ', 'Last backup: ', 'Última cópia: ', 'Dernière copie : ', 'Letzte Sicherung: ', 'Ultima copia: '],
    trabajando: ['Un momento…', 'One moment…', 'Um momento…', 'Un instant…', 'Einen Moment…', 'Un momento…'],
    guardado: ['Copia guardada en Drive.', 'Backup saved to Drive.', 'Cópia salva no Drive.', 'Copie enregistrée sur Drive.', 'In Drive gesichert.', 'Copia salvata su Drive.'],
    agregadas: ['Personas agregadas: ', 'People added: ', 'Pessoas adicionadas: ', 'Personnes ajoutées : ', 'Personen hinzugefügt: ', 'Persone aggiunte: '],
    sinCopia: ['Todavía no hay copia en ese Drive.', 'There is no backup in that Drive yet.', 'Ainda não há cópia nesse Drive.', 'Aucune copie sur ce Drive.', 'Noch keine Sicherung in diesem Drive.', 'Nessuna copia in quel Drive.'],
    falloDrive: ['Google Drive no pudo completar la copia.', "Google Drive couldn't complete this.", 'O Google Drive não conseguiu concluir.', "Google Drive n'a pas pu terminer.", 'Google Drive konnte das nicht abschließen.', 'Google Drive non è riuscito a completare.'],
    soloApp: ['Google Drive funciona en la app del teléfono.', 'Google Drive works in the phone app.', 'O Google Drive funciona no app do celular.', "Google Drive fonctionne dans l'app du téléphone.", 'Google Drive funktioniert in der Handy-App.', "Google Drive funziona nell'app del telefono."]
  };
  function lang() { return typeof _lang !== 'undefined' ? _lang : 'es'; }
  function L(k) { var i = IDI.indexOf(lang()); return TXT[k][i < 0 ? 1 : i]; }

  var $ = function (id) { return document.getElementById(id); };
  function plugin(n) { var c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() ? c.Plugins[n] : null; }
  function aviso(m) { if (typeof showToast === 'function') showToast(m); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function icono(d, size, grueso) {
    return '<svg width="' + (size || 22) + '" height="' + (size || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (grueso || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var I = {
    visto: '<path d="M4 12.5l5 5L20 6.5"/>',
    tacha: '<path d="M6 6l12 12M18 6L6 18"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    basura: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',
    estrella: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.8 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>',
    regalo: '<path d="M3 8h18v4H3zM12 8v13M5 12v9h14v-9M12 8S10.5 3 7.8 3.6C5.6 4.2 6.4 8 12 8zm0 0s1.5-5 4.2-4.4C18.4 4.2 17.6 8 12 8z"/>',
    ayuda: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 015.4 1c0 1.9-2.7 2.3-2.7 4M12 17.5v.01"/>'
  };
  window.baziIcono = function (n, size) { return icono(I[n], size, n === 'visto' || n === 'tacha' ? 3.4 : 2.2); };

  // ── Sonidos (generados, no pesan nada) ────────────────────────────────
  var ctx = null;
  function nota(f, t0, dur, vol, tipo) {
    var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
    o.type = tipo || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  // Microvibración al moverse por la app: entrar o salir de un menú y cambiar de pestaña.
  window.baziVibra = function () {
    var c = window.Capacitor;
    if (c && c.isNativePlatform && c.isNativePlatform() && navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { } }
  };

  window.baziSonido = function (cual) {
    try {
      if (typeof _soundEnabled !== 'undefined' && !_soundEnabled) return;
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume();
      if (cual === 'visto') { nota(784, 0, .16, .14); nota(1175, .08, .34, .12); }
      else if (cual === 'tacha') { nota(330, 0, .14, .14, 'triangle'); nota(220, .09, .26, .13, 'triangle'); }
      else nota(660, 0, .07, .07);
    } catch (e) { }
  };

  // ── Hojas inferiores ──────────────────────────────────────────────────
  var abierta = null;
  function cerrarHoja() { if (!abierta) return false; var a = abierta; abierta = null; a.el.remove(); if (a.alCerrar) a.alCerrar(); return true; }
  function hoja(html, alCerrar) {
    cerrarHoja();
    var velo = document.createElement('div'); velo.className = 'hoja-velo';
    velo.innerHTML = '<div class="hoja" role="dialog" aria-modal="true">' + html + '</div>';
    velo.addEventListener('click', function (e) { if (e.target === velo) cerrarHoja(); });
    document.body.appendChild(velo);
    abierta = { el: velo, alCerrar: alCerrar };
    return velo;
  }

  window.baziConfirmar = function (mensaje, etiqueta) {
    return new Promise(function (resolver) {
      var ok = false;
      var el = hoja('<h3>' + L('seguro') + '</h3><p>' + esc(mensaje) + '</p><div class="hoja-par">' +
        '<button class="bt" data-r="no">' + window.baziIcono('tacha', 18) + L('cancelar') + '</button>' +
        '<button class="bt peligro" data-r="si">' + window.baziIcono('visto', 18) + esc(etiqueta || L('eliminar')) + '</button></div>',
        function () { window.baziSonido(ok ? 'tacha' : 'toque'); resolver(ok); });
      el.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = function () { ok = b.dataset.r === 'si'; cerrarHoja(); }; });
    });
  };

  // ── Idioma: tarjetas con bandera y visto, como en AfirmaFlow ──────────
  var NOMBRES = { es: 'Español', en: 'English', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano' };
  var BANDERAS = { auto: '🌐', es: '🇪🇸', en: '🇺🇸', pt: '🇧🇷', fr: '🇫🇷', de: '🇩🇪', it: '🇮🇹' };
  var AUTO = ['Automático', 'Automatic', 'Automático', 'Automatique', 'Automatisch', 'Automatico'];
  window.baziPintaIdioma = function () {
    var caja = $('idiCaja'); if (!caja) return;
    var p = typeof _langPref !== 'undefined' ? _langPref : 'auto';
    caja.innerHTML = ['auto'].concat(IDI).map(function (id) {
      var n = id === 'auto' ? AUTO[Math.max(0, IDI.indexOf(lang()))] : NOMBRES[id];
      return '<button type="button" role="radio" aria-checked="' + (id === p) + '" data-id="' + id + '"><i aria-hidden="true">' + BANDERAS[id] + '</i><span>' + n + '</span>' + (id === p ? window.baziIcono('visto', 16) : '') + '</button>';
    }).join('');
    caja.querySelectorAll('[data-id]').forEach(function (b) {
      b.onclick = function () { setLang(b.dataset.id); window.baziSonido('visto'); };
    });
  };
  document.addEventListener('DOMContentLoaded', window.baziPintaIdioma);
  setTimeout(window.baziPintaIdioma, 0);

  // ── Compartir, calificar, soporte ─────────────────────────────────────
  function compartir() {
    var texto = L('textoCompartir'), S = plugin('Share');
    var p = S ? S.share({ title: 'DragonShen', text: texto, url: TIENDA })
      : navigator.share ? navigator.share({ title: 'DragonShen', text: texto, url: TIENDA })
        : navigator.clipboard.writeText(texto + ' ' + TIENDA).then(function () { aviso(L('copiado')); });
    Promise.resolve(p).catch(function () { });
  }
  function calificar() { try { localStorage.setItem('bazi_rated', '1'); } catch (e) { } window.open(TIENDA, '_system'); pintarDos(); }
  function soporte() {
    window.open('mailto:' + CORREO + '?subject=' + encodeURIComponent('DragonShen ' + VERSION + ' (' + BUILD + ')'), '_system');
  }

  // ── Donativos (Google Play, se pueden repetir) ────────────────────────
  var NIVELES = ['donativo_5', 'donativo_10', 'donativo_20', 'donativo_50'], CARAS = ['😂', '🤩', '🍕', '❤️'];
  function donar() {
    var el = hoja('<h3>' + L('apoyar') + '</h3><p>' + L('donIntro') + '</p>' + NIVELES.map(function (id, i) {
      return '<button class="bt don-nivel" data-id="' + id + '" disabled><i>' + CARAS[i] + '</i><span>' + L('don' + (i + 1)) + '</span><b>…</b></button>';
    }).join('') + '<p class="ap-estado" role="status"></p>');
    var estado = el.querySelector('.ap-estado'), D = plugin('Donativos');
    function sin() { el.querySelectorAll('.don-nivel b').forEach(function (b) { if (b.textContent === '…') b.textContent = '—'; }); estado.textContent = L('donNo'); }
    if (!D) { sin(); return; }
    D.productos({ ids: NIVELES }).then(function (r) {
      var lista = (r && r.productos) || [];
      lista.forEach(function (p) {
        var b = el.querySelector('[data-id="' + p.id + '"]'); if (!b) return;
        b.querySelector('b').textContent = p.precio; b.disabled = false;
        b.onclick = function () {
          D.comprar({ id: p.id }).then(function (res) {
            if (res.estado !== 'ok') return;
            window.baziSonido('visto'); estado.textContent = L('gracias');
          }).catch(sin);
        };
      });
      if (lista.length < NIVELES.length) sin();
    }).catch(sin);
  }

  var ACCIONES = { compartir: [compartir, 'compartir'], calificar: [calificar, 'estrella'], donar: [donar, 'regalo'], soporte: [soporte, 'ayuda'] };
  window.baziApoyo = function (k) { window.baziSonido('toque'); ACCIONES[k][0](); };
  function cuatro(cuales) {
    return cuales.map(function (k) {
      return '<button type="button" onclick="baziApoyo(\'' + k + '\')">' + window.baziIcono(ACCIONES[k][1]) + '<span>' + L(k) + '</span></button>';
    }).join('');
  }
  window.baziBienvenida = function () {
    var el = $('onboardingOverlay'); if (!el) return;
    el.style.opacity = '1'; el.style.display = 'flex'; obGoTo(0);
  };

  // Calificar y compartir: a media portada y, en la carta, debajo de los signos y la lectura diaria.
  function pintarDos() {
    ['scr-home', 'scr-results'].forEach(function (id) {
      var sc = $(id); if (!sc) return;
      var box = sc.querySelector(':scope > .ap-dos');
      if (!box) {
        box = document.createElement('div'); box.className = 'ap-dos';
        sc.insertBefore(box, sc.querySelector(':scope > .ap-cuatro'));
      }
      // En la portada, "Calificar" solo se muestra mientras no lo hayan tocado; en Ajustes se queda.
      var cuales = localStorage.getItem('bazi_rated') ? ['compartir'] : ['calificar', 'compartir'];
      box.style.gridTemplateColumns = cuales.length === 1 ? '1fr' : '';
      box.innerHTML = cuales.map(function (k) {
        return '<button type="button" onclick="baziApoyo(\'' + k + '\')">' + window.baziIcono(ACCIONES[k][1], 20) + '<span>' + L(k === 'calificar' ? 'calificaTitulo' : 'comparteTitulo') + '</span></button>';
      }).join('');
    });
    colocarDos();
  }
  window.baziPintarDos = pintarDos;
  // En la carta van justo debajo de la lectura diaria y del pulso, que se agregan después.
  function colocarDos() {
    var sc = $('scr-results'), box = sc && sc.querySelector(':scope > .ap-dos'), ancla = $('baziPulse') || $('dailyPreview');
    if (box && ancla && ancla.parentNode === sc && ancla.nextElementSibling !== box) sc.insertBefore(box, ancla.nextSibling);
  }

  function pintarApoyo() {
    ['scr-home', 'scr-results', 'scr-settings'].forEach(function (id) {
      var sc = $(id); if (!sc) return;
      var box = sc.querySelector(':scope > .ap-cuatro');
      if (!box) {
        box = document.createElement('div'); box.className = 'ap-cuatro';
        if (id === 'scr-settings') sc.insertBefore(box, sc.querySelector('.card')); else sc.appendChild(box);
      }
      // En resultados se agrega contenido después: el bloque se queda al final.
      if (id !== 'scr-settings' && sc.lastElementChild !== box) sc.appendChild(box);
      // En portada y carta, calificar y compartir ya tienen su propia fila.
      box.innerHTML = cuatro(id === 'scr-settings' ? Object.keys(ACCIONES) : ['donar', 'soporte']);
      box.style.gridTemplateColumns = id === 'scr-settings' ? '' : 'repeat(2, 1fr)';
    });
    pintarDos();
    var v = $('settingsVersion'); if (v) v.textContent = L('version') + ' ' + VERSION + ' · ' + L('compilacion') + ' ' + BUILD;
    var b = $('welcomeBtn'); if (b) b.textContent = L('bienvenida');
  }

  // ── Copia: Google Drive y archivo ─────────────────────────────────────
  var ARCHIVO = 'tu-carta-bazi-copia.json', SCOPE = 'https://www.googleapis.com/auth/drive.file';
  var token = '', vence = 0;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function conectado() { return ls('bazi_drive') === '1'; }
  function pedirToken(conVentana) {
    if (token && Date.now() < vence) return Promise.resolve(token);
    var A = plugin('DriveAuth'); if (!A) return Promise.reject(new Error('solo_app'));
    return A.authorize({ scope: SCOPE, interactive: conVentana }).then(function (r) {
      if (!r.token) throw new Error('sin_permiso');
      token = r.token; vence = Date.now() + 45 * 60000; return token;
    });
  }
  function drive(url, init, conVentana) {
    return pedirToken(conVentana).then(function (tk) {
      init = init || {}; init.cache = 'no-store';
      init.headers = Object.assign({ Authorization: 'Bearer ' + tk }, init.headers || {});
      return fetch(url, init).then(function (r) {
        if (r.status === 401) token = '';
        if (!r.ok) throw new Error('drive_' + r.status);
        return r.json();
      });
    });
  }
  function buscar(conVentana) {
    return drive('https://www.googleapis.com/drive/v3/files?orderBy=modifiedTime desc&fields=files(id)&q=' +
      encodeURIComponent("name='" + ARCHIVO + "' and trashed=false"), null, conVentana)
      .then(function (r) { return r.files && r.files[0] ? r.files[0].id : null; });
  }
  function subir(conVentana) {
    // Una lista vacía nunca pisa la copia: es lo que hay en un teléfono recién instalado.
    if (!_profiles.length) return Promise.resolve(false);
    return buscar(conVentana).then(function (id) {
      var sep = 'bazi' + Date.now();
      var meta = JSON.stringify(id ? {} : { name: ARCHIVO });
      var datos = JSON.stringify({ app: 'bazi', fecha: new Date().toISOString(), profiles: _profiles, pagados: window.baziPlanes ? window.baziPlanes.pagados() : [] });
      var body = '--' + sep + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta +
        '\r\n--' + sep + '\r\nContent-Type: application/json\r\n\r\n' + datos + '\r\n--' + sep + '--';
      return drive('https://www.googleapis.com/upload/drive/v3/files' + (id ? '/' + id : '') + '?uploadType=multipart&fields=id',
        { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + sep }, body: body }, conVentana);
    }).then(function () { ls('bazi_drive_last', new Date().toISOString()); return true; });
  }
  // Solo agrega las personas que faltan; nunca borra ni pisa las del teléfono.
  function bajar(conVentana) {
    return buscar(conVentana).then(function (id) {
      if (!id) return null;
      return drive('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media', null, conVentana).then(function (d) {
        var ya = {}, n = 0;
        _profiles.forEach(function (p) { ya[p.id] = true; });
        (d.profiles || []).forEach(function (raw) {
          var p = cleanProfile(raw);
          if (p && p.id && !ya[p.id]) { _profiles.push(p); n++; }
        });
        if (n) { persistProfiles(); renderProfiles(); }
        if (window.baziPlanes) window.baziPlanes.sumarPagados(d.pagados);
        return n;
      });
    });
  }

  function estado(m) { var e = $('driveEstado'); if (e) e.textContent = m || ''; }
  function trabajo(fn) {
    estado(L('trabajando'));
    fn().then(function (m) { window.baziSonido('visto'); pintarCopia(); estado(m); }).catch(function (e) {
      window.baziSonido('tacha');
      var raw = String((e && e.message) || e);
      estado(raw === 'solo_app' ? L('soloApp') : L('falloDrive') + ' (' + raw.slice(0, 60) + ')');
    });
  }
  window.baziDrive = function (op) {
    if (op === 'conectar') trabajo(function () {
      return bajar(true).then(function (n) { ls('bazi_drive', '1'); return subir(true).then(function () { return n ? L('agregadas') + n : L('guardado'); }); });
    });
    else if (op === 'guardar') trabajo(function () { return subir(true).then(function () { return L('guardado'); }); });
    else if (op === 'recuperar') trabajo(function () { return bajar(true).then(function (n) { return n === null ? L('sinCopia') : L('agregadas') + n; }); });
    else { ls('bazi_drive', null); ls('bazi_drive_last', null); token = ''; pintarCopia(); }
  };

  function bt(txt, js, cls) { return '<button type="button" class="bt ' + (cls || '') + '" onclick="' + js + '">' + txt + '</button>'; }
  function pintarCopia() {
    var settings = $('scr-settings'); if (!settings) return;
    var card = $('copiaCard');
    if (!card) {
      card = document.createElement('div'); card.className = 'card'; card.id = 'copiaCard';
      settings.insertBefore(card, $('premiumSettingsCard'));
    }
    var last = ls('bazi_drive_last');
    card.innerHTML = '<div class="sec-title">' + L('copia') + '</div><div class="ap-nota">' + L('copiaNota') + '</div>' +
      (conectado()
        ? (last ? '<div class="ap-nota">' + L('ultimo') + new Date(last).toLocaleString(lang()) + '</div>' : '') +
        '<div class="ap-fila">' + bt(L('guardar'), "baziDrive('guardar')", 'si') + bt(L('recuperar'), "baziDrive('recuperar')") + '</div>' +
        '<div class="ap-fila">' + bt(L('desconectar'), "baziDrive('salir')") + '</div>'
        : '<div class="ap-fila">' + bt(L('conectar'), "baziDrive('conectar')", 'si') + '</div>') +
      '<div class="ap-estado" id="driveEstado" role="status"></div>' +
      '<div class="ap-nota">' + L('manual') + '</div><div class="ap-fila">' + bt(L('exportar'), 'exportPersonas()') + bt(L('importar'), 'importPersonas()') + '</div>';
  }

  // ── Ayuda: preguntas frecuentes ───────────────────────────────────────
  var TITULO_AYUDA = ['Ayuda', 'Help', 'Ajuda', 'Aide', 'Hilfe', 'Aiuto'];
  var FAQ = [
   [
    [
     "¿Cómo hago mi carta?",
     "Toca «Nueva carta» abajo, escribe fecha, hora y lugar de nacimiento y calcula."
    ],
    [
     "How do I make my chart?",
     "Tap “New chart” at the bottom, enter birth date, time and place, then calculate."
    ],
    [
     "Como faço o meu mapa?",
     "Toque em “Novo mapa” embaixo, informe data, hora e local de nascimento e calcule."
    ],
    [
     "Comment créer mon thème ?",
     "Touchez « Nouveau » en bas, saisissez date, heure et lieu de naissance, puis calculez."
    ],
    [
     "Wie erstelle ich mein Chart?",
     "Tippe unten auf „Neu“, gib Geburtsdatum, -zeit und -ort ein und berechne."
    ],
    [
     "Come creo la mia carta?",
     "Tocca «Nuova» in basso, inserisci data, ora e luogo di nascita e calcola."
    ]
   ],
   [
    [
     "No sé a qué hora nací",
     "Deja la hora vacía: se usa el mediodía. El pilar de la hora puede no ser exacto."
    ],
    [
     "I don’t know my birth time",
     "Leave it empty: noon is used. The hour pillar may not be exact."
    ],
    [
     "Não sei a que horas nasci",
     "Deixe em branco: usa-se o meio-dia. O pilar da hora pode não ser exato."
    ],
    [
     "Je ne connais pas mon heure de naissance",
     "Laissez-la vide : midi est utilisé. Le pilier de l’heure peut être inexact."
    ],
    [
     "Ich kenne meine Geburtszeit nicht",
     "Lass das Feld leer: Es gilt 12 Uhr. Die Stundensäule ist dann evtl. ungenau."
    ],
    [
     "Non so a che ora sono nato",
     "Lascia vuoto: si usa mezzogiorno. Il pilastro dell’ora può non essere esatto."
    ]
   ],
   [
    [
     "¿Qué significa algo de mi carta?",
     "Toca los botones «?» de cada sección: explican cada término en palabras sencillas."
    ],
    [
     "What does something in my chart mean?",
     "Tap the “?” buttons in each section: they explain every term in plain words."
    ],
    [
     "O que significa algo no meu mapa?",
     "Toque nos botões “?” de cada seção: explicam cada termo em palavras simples."
    ],
    [
     "Que signifie un élément de mon thème ?",
     "Touchez les boutons « ? » de chaque section : ils expliquent chaque terme simplement."
    ],
    [
     "Was bedeutet etwas in meinem Chart?",
     "Tippe auf die „?“-Tasten: Sie erklären jeden Begriff in einfachen Worten."
    ],
    [
     "Cosa significa un elemento della carta?",
     "Tocca i pulsanti «?» di ogni sezione: spiegano ogni termine in parole semplici."
    ]
   ],
   [
    [
     "¿Cómo paso mis datos a otro teléfono?",
     "Arriba, en «Copia de seguridad», conecta Google Drive o exporta un archivo y ábrelo en el otro teléfono."
    ],
    [
     "How do I move my data to another phone?",
     "Above, in the backup card, connect Google Drive or export a file and open it on the other phone."
    ],
    [
     "Como passo os meus dados para outro celular?",
     "Acima, na cópia de segurança, conecte o Google Drive ou exporte um arquivo e abra no outro celular."
    ],
    [
     "Comment transférer mes données ?",
     "Ci-dessus, dans la sauvegarde, connectez Google Drive ou exportez un fichier et ouvrez-le sur l’autre téléphone."
    ],
    [
     "Wie übertrage ich meine Daten?",
     "Verbinde oben bei der Sicherung Google Drive oder exportiere eine Datei und öffne sie auf dem anderen Handy."
    ],
    [
     "Come passo i dati a un altro telefono?",
     "Qui sopra, nel backup, collega Google Drive o esporta un file e aprilo sull’altro telefono."
    ]
   ],
   [
    [
     "¿Cómo pongo el aviso diario y el widget?",
     "El aviso se activa en «Recordatorio diario». Para el widget, mantén presionada la pantalla de inicio, toca «Widgets» y elige DragonShen."
    ],
    [
     "How do I set the daily reminder and widget?",
     "Turn the reminder on in “Daily reminder”. For the widget, long-press your home screen, tap “Widgets” and pick DragonShen."
    ],
    [
     "Como ativo o lembrete diário e o widget?",
     "Ative em “Lembrete diário”. Para o widget, segure a tela inicial, toque em “Widgets” e escolha DragonShen."
    ],
    [
     "Comment activer le rappel et le widget ?",
     "Activez le rappel quotidien. Pour le widget, maintenez l’écran d’accueil, touchez « Widgets » et choisissez DragonShen."
    ],
    [
     "Wie richte ich Erinnerung und Widget ein?",
     "Aktiviere die tägliche Erinnerung. Für das Widget den Startbildschirm gedrückt halten, „Widgets“ antippen und DragonShen wählen."
    ],
    [
     "Come attivo il promemoria e il widget?",
     "Attiva il promemoria giornaliero. Per il widget, tieni premuta la schermata Home, tocca «Widget» e scegli DragonShen."
    ]
   ],
   [
    [
     "Compré y no me aparece",
     "En Ajustes toca «Ver planes» y luego «Restaurar compras», con la misma cuenta de Google. Si sigue igual, escribe a Soporte."
    ],
    [
     "I bought it and it isn’t showing",
     "In Settings tap “See plans”, then “Restore purchases”, with the same Google account. If it still fails, contact Support."
    ],
    [
     "Comprei e não aparece",
     "Nos Ajustes toque em “Ver planos” e depois em “Restaurar compras”, com a mesma conta Google. Se persistir, fale com o Suporte."
    ],
    [
     "J’ai acheté et rien n’apparaît",
     "Dans les réglages, touchez « Voir les offres » puis « Restaurer les achats », avec le même compte Google. Sinon, contactez l’aide."
    ],
    [
     "Gekauft, aber nichts zu sehen",
     "Tippe in den Einstellungen auf „Pläne ansehen“, dann auf „Käufe wiederherstellen“ (gleiches Google-Konto). Sonst schreib der Hilfe."
    ],
    [
     "Ho comprato ma non compare",
     "Nelle Impostazioni tocca «Vedi i piani» e poi «Ripristina acquisti», con lo stesso account Google. Se non va, scrivi all’Aiuto."
    ]
   ]
  ];
  function pintarAyuda() {
    var settings = $('scr-settings'); if (!settings) return;
    var card = $('ayudaCard');
    if (!card) {
      card = document.createElement('div'); card.className = 'card'; card.id = 'ayudaCard';
      settings.insertBefore(card, $('premiumSettingsCard'));
    }
    var i = IDI.indexOf(lang()); if (i < 0) i = 1;
    card.innerHTML = '<div class="sec-title">' + TITULO_AYUDA[i] + '</div>' + FAQ.map(function (q) {
      return '<details class="ap-faq"><summary>' + q[i][0] + '</summary><div class="ap-nota">' + q[i][1] + '</div></details>';
    }).join('') + '<div class="ap-fila">' + bt(L('soporte'), "baziApoyo('soporte')") + '</div>';
  }

  // Copia automática unos segundos después de cada cambio, solo si ya se conectó.
  var espera = null;
  function engancharGuardado() {
    var orig = window.persistProfiles;
    window.persistProfiles = function () {
      var r = orig.apply(this, arguments);
      if (conectado()) { clearTimeout(espera); espera = setTimeout(function () { subir(false).catch(function () { }); }, 5000); }
      return r;
    };
  }

  function iniciar() {
    engancharGuardado();
    var origLang = window.setLang;
    window.setLang = function () { var r = origLang.apply(this, arguments); pintarApoyo(); pintarCopia(); pintarAyuda(); return r; };
    var origBack = window.baziHandleBack;
    window.baziHandleBack = function () { return cerrarHoja() ? 'sheet' : origBack.apply(this, arguments); };
    pintarApoyo(); pintarCopia(); pintarAyuda(); renderProfiles();
    var res = $('scr-results');
    if (res) new MutationObserver(function () {
      colocarDos();
      var box = res.querySelector(':scope > .ap-cuatro');
      if (box && res.lastElementChild !== box) res.appendChild(box);
    }).observe(res, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
