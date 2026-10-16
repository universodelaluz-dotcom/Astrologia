/* ═══════════════════════════════════════════════════════════════════
   BRÚJULA — motor de rumbo compartido
   ───────────────────────────────────────────────────────────────────
   Antes cada pantalla escuchaba a la vez `deviceorientationabsolute` y
   `deviceorientation` y hacía `360 - alpha`. Eso daba un norte distinto
   cada día por tres motivos:

     1. En Android el evento `deviceorientation` suele ser RELATIVO: su
        alpha arranca en donde estaba el teléfono al abrir la página, no
        en el norte magnético. Al escuchar los dos eventos, el último en
        llegar mandaba, así que el norte cambiaba de sitio.
     2. `360 - alpha` solo vale con el teléfono acostado. En cuanto se
        inclina para leer la pantalla, el rumbo se va decenas de grados.
     3. No se compensaba el giro de la pantalla: en horizontal el norte
        salía 90° corrido.

   Aquí se corrige todo: solo se aceptan lecturas absolutas, el rumbo se
   calcula compensando la inclinación, se le resta el ángulo de la
   pantalla y se suaviza con una media circular para que la aguja no
   tiemble.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var RAD = Math.PI / 180, DEG = 180 / Math.PI;

  /* Rumbo compensado por inclinación a partir de alpha/beta/gamma.
     La orientación del móvil es la rotación Rz(alpha)·Rx(beta)·Ry(gamma)
     que lleva los ejes del teléfono al mundo (x=Este, y=Norte, z=Arriba).

     Lo que interesa es hacia dónde apunta el BORDE SUPERIOR del teléfono
     (así se usa esto: plano en la mano, como un luopan, apuntando la
     punta a la fachada). Ese eje en coordenadas del mundo es la segunda
     columna de la matriz: [-sen(a)·cos(b), cos(a)·cos(b), sen(b)].

     Se degrada solo cuando el teléfono está casi vertical, porque la
     punta mira al cielo y su sombra horizontal se hace cero. Ahí se pasa
     al eje de la cámara (-Z), que en esa postura es el que apunta al
     frente. */
  function rumboDe(alpha, beta, gamma) {
    if (alpha == null || beta == null || gamma == null) return null;
    var a = alpha * RAD, b = beta * RAD, g = gamma * RAD;
    var cA = Math.cos(a), sA = Math.sin(a);
    var cB = Math.cos(b), sB = Math.sin(b);
    var cG = Math.cos(g), sG = Math.sin(g);

    var este, norte;
    if (Math.abs(cB) > 0.25) {          // hasta ~75° de inclinación
      este = -sA * cB;
      norte = cA * cB;
    } else {                            // teléfono de pie: se usa la cámara
      este = -(cA * sG + sA * sB * cG);
      norte = -(sA * sG - cA * sB * cG);
    }

    if (Math.abs(este) < 1e-9 && Math.abs(norte) < 1e-9) return null;

    var h = Math.atan2(este, norte) * DEG;
    return ((h % 360) + 360) % 360;
  }

  function anguloPantalla() {
    if (screen && screen.orientation && typeof screen.orientation.angle === 'number')
      return screen.orientation.angle;
    if (typeof window.orientation === 'number') return window.orientation;
    return 0;
  }

  /* Media móvil circular: promediar grados a secas rompe al cruzar el 0
     (359° y 1° promediarían 180°), así que se promedia en seno/coseno. */
  function Suavizador(factor) {
    var sx = null, sy = null;
    this.push = function (deg) {
      var r = deg * RAD, cx = Math.cos(r), cy = Math.sin(r);
      if (sx == null) { sx = cx; sy = cy; }
      else { sx += (cx - sx) * factor; sy += (cy - sy) * factor; }
      var out = Math.atan2(sy, sx) * DEG;
      return ((out % 360) + 360) % 360;
    };
    this.reset = function () { sx = null; sy = null; };
  }

  var suscriptores = [];
  var escuchando = false;
  var suave = new Suavizador(0.18);
  var ultimoAbsoluto = 0;      // marca de tiempo de la última lectura fiable
  var avisoRelativo = false;   // ya se avisó que el sensor no es absoluto
  var fuente = null;           // 'deviceorientationabsolute' | 'deviceorientation'

  function manejar(e) {
    var rumbo = null, exacto = true;

    // Aquí estaba el fallo gordo: se escuchaban los dos eventos y ganaba
    // el último en llegar. En Android `deviceorientationabsolute` sale del
    // magnetómetro y `deviceorientation` de un sensor fusionado que va a
    // la deriva; sus ceros no coinciden, así que el norte cambiaba de
    // lado según cuál hubiera disparado de último. Ahora manda el primero
    // que aparece y el otro se ignora para siempre.
    if (fuente === null) fuente = e.type;
    else if (e.type !== fuente) {
      // Si aparece el absoluto después, se asciende: es el bueno.
      if (e.type === 'deviceorientationabsolute') { fuente = e.type; suave.reset(); }
      else return;
    }

    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
      // iOS ya entrega el rumbo magnético listo y compensado.
      rumbo = e.webkitCompassHeading;
      if (typeof e.webkitCompassAccuracy === 'number' &&
          (e.webkitCompassAccuracy < 0 || e.webkitCompassAccuracy > 25)) exacto = false;
    } else if (e.absolute === true) {
      rumbo = rumboDe(e.alpha, e.beta, e.gamma);
      // El rumbo se mide contra la pantalla; si está girada hay que
      // devolverlo al marco del teléfono.
      if (rumbo != null) rumbo = ((rumbo + anguloPantalla()) % 360 + 360) % 360;
    } else {
      // Lectura relativa: no sabe dónde está el norte. Se descarta.
      if (!avisoRelativo && Date.now() - ultimoAbsoluto > 2500) {
        avisoRelativo = true;
        emitir(null, { relativo: true });
      }
      return;
    }

    if (rumbo == null || isNaN(rumbo)) return;
    ultimoAbsoluto = Date.now();
    avisoRelativo = false;
    emitir(suave.push(rumbo), { exacto: exacto });
  }

  function emitir(rumbo, info) {
    for (var i = 0; i < suscriptores.length; i++) {
      try { suscriptores[i](rumbo, info); } catch (err) { /* un oyente roto no tumba al resto */ }
    }
  }

  function conectar() {
    if (escuchando) return;
    escuchando = true;
    suave.reset();
    ultimoAbsoluto = 0;
    avisoRelativo = false;
    fuente = null;
    // Se registran los dos, pero `manejar` ignora lo relativo: en los
    // navegadores donde solo existe `deviceorientation` con absolute:true
    // (Chrome de escritorio, algunos Android) sigue funcionando.
    window.addEventListener('deviceorientationabsolute', manejar, true);
    window.addEventListener('deviceorientation', manejar, true);
  }

  function desconectar() {
    if (!escuchando) return;
    escuchando = false;
    window.removeEventListener('deviceorientationabsolute', manejar, true);
    window.removeEventListener('deviceorientation', manejar, true);
    suave.reset();
  }

  /* API pública.
     BaziBrujula.suscribir(cb) -> función para cancelar.
     cb(rumbo, info): rumbo en grados 0-360 (0 = norte), o null si la
     lectura no sirve. info.relativo = el sensor no da norte real;
     info.exacto = false si el magnetómetro pide calibración. */
  window.BaziBrujula = {
    disponible: function () {
      return typeof window.DeviceOrientationEvent !== 'undefined';
    },

    /* Pide permiso (solo iOS lo exige). Devuelve una promesa que
       resuelve a 'granted' | 'denied' | 'unsupported'. */
    permiso: function () {
      if (typeof DeviceOrientationEvent === 'undefined')
        return Promise.resolve('unsupported');
      if (typeof DeviceOrientationEvent.requestPermission !== 'function')
        return Promise.resolve('granted');
      return DeviceOrientationEvent.requestPermission()
        .then(function (s) { return s === 'granted' ? 'granted' : 'denied'; })
        .catch(function () { return 'unsupported'; });
    },

    suscribir: function (cb) {
      suscriptores.push(cb);
      conectar();
      return function () {
        var i = suscriptores.indexOf(cb);
        if (i >= 0) suscriptores.splice(i, 1);
        if (!suscriptores.length) desconectar();
      };
    },

    /* Una sola lectura buena. No devuelve la primera que llega: espera a
       que el valor deje de moverse (el suavizado arrastra el arranque y
       el pulso de la mano añade unos grados), o se rinde al tope. */
    leerUna: function (cb, opciones) {
      opciones = opciones || {};
      var tolerancia = opciones.tolerancia || 2.5;   // grados
      var estables = opciones.estables || 8;         // lecturas seguidas quietas
      var tope = opciones.tope || 90;                // ~1.5 s a 60 Hz
      var n = 0, quietas = 0, previo = null, hecho = false;

      var cancelar = this.suscribir(function (rumbo, info) {
        if (hecho) return;
        if (rumbo == null) { hecho = true; cancelar(); cb(null, info); return; }
        n++;
        if (previo != null) {
          var d = Math.abs(rumbo - previo);
          if (d > 180) d = 360 - d;                  // el salto 359°→1° no es un salto
          quietas = d <= tolerancia ? quietas + 1 : 0;
        }
        previo = rumbo;
        if (quietas >= estables || n >= tope) {
          hecho = true;
          cancelar();
          cb(rumbo, info);
        }
      });
      return function () { hecho = true; cancelar(); };
    }
  };
})();
