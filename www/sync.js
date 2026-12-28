/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Respaldo de personas en la nube
   Resuelve el problema de que al cambiar de teléfono se pierden los perfiles
   Y la licencia. El token se emite al comprar o al restaurar con código.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var EN = function () { return (typeof _lang !== 'undefined' && _lang !== 'es'); };
  var $ = function (id) { return document.getElementById(id); };

  var LS_TOKEN = 'bazi.sync.token';
  var LS_EMAIL = 'bazi.license.email';
  var LS_LAST = 'bazi.sync.last';
  var LS_AUTO = 'bazi.sync.auto';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  function token() { return get(LS_TOKEN) || ''; }
  function email() { return get(LS_EMAIL) || ''; }
  function autoOn() { return get(LS_AUTO) !== '0'; }
  function canSync() { return !!(token() && email()); }

  window.baziSetSyncToken = function (t) { set(LS_TOKEN, String(t || '')); refreshUI(); };

  function status(msg, kind) {
    var el = $('syncStatus'); if (!el) return;
    el.textContent = msg || '';
    el.className = 'sync-status' + (kind ? ' ' + kind : '');
  }

  function profiles() { return (typeof _profiles !== 'undefined' && Array.isArray(_profiles)) ? _profiles : []; }

  // ── Subir ─────────────────────────────────────────────────────────────
  function backup(silent) {
    var en = EN();
    if (!canSync()) { if (!silent) status(en ? 'Restore or buy first to enable backup.' : 'Restaura o compra primero para activar el respaldo.', 'warn'); return Promise.resolve(false); }
    var list = profiles();
    if (!silent) status(en ? 'Backing up…' : 'Respaldando…');
    return fetch('/api/profiles/backup', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email(), token: token(), profiles: list })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok) {
          // Un token inválido o vencido no debe quedarse guardado fingiendo que sirve.
          if (res.d && res.d.error === 'unauthorized') { set(LS_TOKEN, ''); refreshUI(); }
          if (!silent) status(errText(res.d && res.d.error, en), 'err');
          return false;
        }
        set(LS_LAST, new Date().toISOString());
        if (!silent) status((en ? '✓ Backed up ' : '✓ Respaldadas ') + res.d.count + (en ? ' people.' : ' personas.'), 'ok');
        refreshUI();
        return true;
      }).catch(function () {
        if (!silent) status(en ? 'Network error.' : 'Error de red.', 'err');
        return false;
      });
  }

  // ── Bajar ─────────────────────────────────────────────────────────────
  function restore() {
    var en = EN();
    if (!canSync()) { status(en ? 'Restore your purchase first.' : 'Restaura tu compra primero.', 'warn'); return Promise.resolve(false); }
    status(en ? 'Downloading…' : 'Descargando…');
    return fetch('/api/profiles/restore', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email(), token: token() })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok) {
          if (res.d && res.d.error === 'unauthorized') { set(LS_TOKEN, ''); refreshUI(); }
          status(errText(res.d && res.d.error, en), 'err');
          return false;
        }
        var incoming = res.d.profiles || [];
        if (!incoming.length) { status(en ? 'No backup found for this account.' : 'No hay respaldo para esta cuenta.', 'warn'); return false; }
        var added = merge(incoming);
        status(added.added + (en ? ' added, ' : ' agregadas, ') + added.kept + (en ? ' already here.' : ' ya estaban.'), 'ok');
        refreshUI();
        return true;
      }).catch(function () { status(en ? 'Network error.' : 'Error de red.', 'err'); return false; });
  }

  // Fusiona sin destruir: lo que ya está en el teléfono se respeta, solo se
  // agregan las personas que faltan. Nunca se borra nada del dispositivo.
  function merge(incoming) {
    if (typeof _profiles === 'undefined') return { added: 0, kept: 0 };
    var existing = {};
    _profiles.forEach(function (p) { existing[p.id] = true; });
    var added = 0, kept = 0;
    incoming.forEach(function (raw) {
      var p = typeof cleanProfile === 'function' ? cleanProfile(raw) : raw;
      if (!p || !p.id) return;
      if (existing[p.id]) { kept++; return; }
      _profiles.push(p); added++;
    });
    if (added) {
      if (typeof persistProfiles === 'function') persistProfiles();
      if (typeof renderProfiles === 'function') renderProfiles();
      if (typeof updateProfileCounts === 'function') updateProfileCounts();
    }
    return { added: added, kept: kept };
  }

  function errText(code, en) {
    if (code === 'unauthorized') return en ? 'Your session expired. Restore your purchase again to re-enable backup.' : 'Tu sesión venció. Restaura tu compra de nuevo para reactivar el respaldo.';
    if (code === 'too_large') return en ? 'Too many people to back up.' : 'Demasiadas personas para respaldar.';
    if (code === 'invalid_profiles') return en ? 'Could not read your people.' : 'No se pudieron leer tus personas.';
    return en ? 'Something went wrong.' : 'Algo salió mal.';
  }

  window.baziBackupProfiles = function () { backup(false); };
  window.baziRestoreProfiles = function () { return restore(); };
  window.baziToggleAutoSync = function (on) { set(LS_AUTO, on ? '1' : '0'); refreshUI(); if (on) backup(true); };

  // Respaldo automático tras cambios, con espera para no pegarle al servidor
  // en cada tecleo. Solo si hay token y el usuario lo dejó encendido.
  var timer = null;
  function scheduleBackup() {
    if (!canSync() || !autoOn()) return;
    clearTimeout(timer);
    timer = setTimeout(function () { backup(true); }, 4000);
  }

  function hookPersist() {
    if (window._baziSyncHooked) return;
    if (typeof window.persistProfiles !== 'function') return;
    window._baziSyncHooked = true;
    var orig = window.persistProfiles;
    window.persistProfiles = function () {
      var r = orig.apply(this, arguments);
      try { scheduleBackup(); } catch (e) { }
      return r;
    };
  }

  function refreshUI() {
    var en = EN();
    var card = $('syncCard'); if (!card) return;
    var on = canSync();
    var last = get(LS_LAST);
    var info = $('syncInfo');
    if (info) {
      info.innerHTML = on
        ? '<b>' + email().replace(/[<>&]/g, '') + '</b><br>' + (last
          ? (en ? 'Last backup: ' : 'Último respaldo: ') + new Date(last).toLocaleString()
          : (en ? 'Not backed up yet.' : 'Todavía sin respaldar.'))
        : (en
          ? 'Backup activates automatically when you buy, or when you restore your purchase with the emailed code.'
          : 'El respaldo se activa solo al comprar, o al restaurar tu compra con el código que llega por correo.');
    }
    var t = $('syncAutoToggle'); if (t) { t.checked = autoOn(); t.disabled = !on; }
    ['syncBackupBtn', 'syncRestoreBtn'].forEach(function (id) { var b = $(id); if (b) b.disabled = !on; });
  }

  function injectUI() {
    if ($('syncCard')) return;
    var settings = $('scr-settings'); if (!settings) return;
    var en = EN();
    var card = document.createElement('div');
    card.className = 'card'; card.id = 'syncCard';
    card.innerHTML =
      '<div class="sec-title">' + (en ? 'Backup of your people' : 'Respaldo de tus personas') + ' · 云备份 ' +
      ((typeof ib === 'function') ? ib('respaldo') : '') + '</div>' +
      '<div class="ys-sub" style="text-align:left;">' + (en
        ? 'Your charts live only on this phone. If you lose it or change devices, they go with it. This keeps a copy tied to your purchase email.'
        : 'Tus cartas viven solo en este teléfono. Si lo pierdes o lo cambias, se van con él. Esto guarda una copia ligada al correo de tu compra.') + '</div>' +
      '<div class="sync-info" id="syncInfo"></div>' +
      '<div class="bn-row"><label class="bn-label">' + (en ? 'Back up automatically' : 'Respaldar automáticamente') + '</label>' +
      '<input type="checkbox" id="syncAutoToggle" onchange="baziToggleAutoSync(this.checked)"></div>' +
      '<div class="sync-actions">' +
      '<button class="fs-btn" id="syncBackupBtn" onclick="baziBackupProfiles()">☁ ' + (en ? 'Back up now' : 'Respaldar ahora') + '</button>' +
      '<button class="fs-btn" id="syncRestoreBtn" onclick="baziRestoreProfiles()">↓ ' + (en ? 'Download backup' : 'Bajar respaldo') + '</button>' +
      '</div>' +
      '<div class="sync-status" id="syncStatus"></div>' +
      '<div class="sync-note">' + (en
        ? 'Downloading never deletes anything on this phone — it only adds the people that are missing.'
        : 'Bajar el respaldo nunca borra nada de este teléfono — solo agrega las personas que falten.') + '</div>';
    var notif = $('baziNotifCard');
    if (notif && notif.parentNode === settings) settings.insertBefore(card, notif.nextSibling);
    else settings.appendChild(card);
    refreshUI();
  }

  var CSS = [
    '.sync-info{font-size:14.5px;line-height:1.6;color:var(--dim);background:var(--soft-bg);border:1px solid var(--border);border-radius:9px;padding:9px 10px;margin:10px 0;}',
    '.sync-info b{color:var(--cream);}',
    '.sync-actions{display:flex;gap:8px;margin-top:10px;}',
    '.sync-actions .fs-btn{flex:1;font-size:14.5px;padding:9px 6px;}',
    '.sync-actions .fs-btn:disabled{opacity:.4;}',
    '.sync-status{font-size:14px;line-height:1.55;margin-top:8px;color:var(--dim);min-height:1px;}',
    '.sync-status.ok{color:#5bcc8a;}.sync-status.err{color:#f0907a;}.sync-status.warn{color:var(--gold);}',
    '.sync-note{font-size:13.5px;line-height:1.5;color:var(--dim);margin-top:8px;opacity:.8;}'
  ].join('');

  function boot() {
    // En la app de Android no hay compra: la copia va a Google Drive o a archivo (apoyo.js).
    var C = window.Capacitor;
    if (C && C.isNativePlatform && C.isNativePlatform()) return;
    if (!$('bazi-sync-css')) {
      var s = document.createElement('style'); s.id = 'bazi-sync-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    if (!$('scr-settings')) { setTimeout(boot, 200); return; }
    injectUI();
    hookPersist();
    if (typeof window.setLang === 'function') {
      var origLang = window.setLang;
      window.setLang = function () {
        var r = origLang.apply(this, arguments);
        var card = $('syncCard'); if (card) card.remove();
        injectUI();
        return r;
      };
    }
    window.baziSyncReady = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
