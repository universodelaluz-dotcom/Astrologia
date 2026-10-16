/* ═══════════════════════════════════════════════════════════════════════
   Tu Carta BaZi — Motor de calendario lunar chino 农历
   ───────────────────────────────────────────────────────────────────────
   El BaZi usa términos solares; Zi Wei Dou Shu usa el calendario LUNAR
   (mes y día lunar), que la app no tenía. Esto lo calcula desde cero:

     · Lunas nuevas por el algoritmo de Meeus (Astronomical Algorithms, c.49)
     · Longitud solar aparente para ubicar los zhongqi (c.25)
     · Reglas del calendario chino:
         - el mes empieza el día que contiene la luna nueva (hora de China)
         - el mes 11 es el que contiene el solsticio de invierno
         - si entre dos meses 11 hay 13 lunaciones, el primer mes SIN
           zhongqi es bisiesto (闰月)

   Todo en huso +8 (hora legal de China), que es como se define el 农历.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var PI = Math.PI, RAD = PI / 180;
  function sin(d) { return Math.sin(d * RAD); }
  function norm360(d) { return ((d % 360) + 360) % 360; }

  // ── ΔT: diferencia entre Tiempo Dinámico y Tiempo Universal ──────────
  // Polinomios de Espenak & Meeus. Importa porque una luna nueva a segundos
  // de la medianoche puede caer en otro día y correr todo el mes.
  function deltaT(year) {
    var t, u;
    if (year >= 2005 && year < 2050) {
      t = year - 2000;
      return 62.92 + 0.32217 * t + 0.005589 * t * t;
    }
    if (year >= 1986 && year < 2005) {
      t = year - 2000;
      return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t +
        0.000651814 * Math.pow(t, 4) + 0.00002373599 * Math.pow(t, 5);
    }
    if (year >= 1961 && year < 1986) {
      t = year - 1975;
      return 45.45 + 1.067 * t - t * t / 260 - t * t * t / 718;
    }
    if (year >= 1941 && year < 1961) {
      t = year - 1950;
      return 29.07 + 0.407 * t - t * t / 233 + t * t * t / 2547;
    }
    if (year >= 1920 && year < 1941) {
      t = year - 1920;
      return 21.20 + 0.84493 * t - 0.076100 * t * t + 0.0020936 * t * t * t;
    }
    if (year >= 1900 && year < 1920) {
      t = year - 1900;
      return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t * t * t - 0.000197 * Math.pow(t, 4);
    }
    if (year >= 2050 && year <= 2150) {
      u = (year - 1820) / 100;
      return -20 + 32 * u * u - 0.5628 * (2150 - year);
    }
    u = (year - 1820) / 100;
    return -20 + 32 * u * u;
  }

  // ── Luna nueva número k desde la del 2000-01-06 (Meeus c.49) ─────────
  function newMoonJDE(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    var jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.000000150 * T3 + 0.00000000073 * T4;
    var E = 1 - 0.002516 * T - 0.0000074 * T2;
    var M = 2.5534 + 29.10535670 * k - 0.0000014 * T2 - 0.00000011 * T3;
    var Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
    var F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
    var Om = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3;

    jde += -0.40720 * sin(Mp)
      + 0.17241 * E * sin(M)
      + 0.01608 * sin(2 * Mp)
      + 0.01039 * sin(2 * F)
      + 0.00739 * E * sin(Mp - M)
      - 0.00514 * E * sin(Mp + M)
      + 0.00208 * E * E * sin(2 * M)
      - 0.00111 * sin(Mp - 2 * F)
      - 0.00057 * sin(Mp + 2 * F)
      + 0.00056 * E * sin(2 * Mp + M)
      - 0.00042 * sin(3 * Mp)
      + 0.00042 * E * sin(M + 2 * F)
      + 0.00038 * E * sin(M - 2 * F)
      - 0.00024 * E * sin(2 * Mp - M)
      - 0.00017 * sin(Om)
      - 0.00007 * sin(Mp + 2 * M)
      + 0.00004 * sin(2 * Mp - 2 * F)
      + 0.00004 * sin(3 * M)
      + 0.00003 * sin(Mp + M - 2 * F)
      + 0.00003 * sin(2 * Mp + 2 * F)
      - 0.00003 * sin(Mp + M + 2 * F)
      + 0.00003 * sin(Mp - M + 2 * F)
      - 0.00002 * sin(Mp - M - 2 * F)
      - 0.00002 * sin(3 * Mp + M)
      + 0.00002 * sin(4 * Mp);

    var A = [
      [299.77 + 0.107408 * k - 0.009173 * T2, 0.000325],
      [251.88 + 0.016321 * k, 0.000165],
      [251.83 + 26.651886 * k, 0.000164],
      [349.42 + 36.412478 * k, 0.000126],
      [84.66 + 18.206239 * k, 0.000110],
      [141.74 + 53.303771 * k, 0.000062],
      [207.14 + 2.453732 * k, 0.000060],
      [154.84 + 7.306860 * k, 0.000056],
      [34.52 + 27.261239 * k, 0.000047],
      [207.19 + 0.121824 * k, 0.000042],
      [291.34 + 1.844379 * k, 0.000040],
      [161.72 + 24.198154 * k, 0.000037],
      [239.56 + 25.513099 * k, 0.000035],
      [331.55 + 3.592518 * k, 0.000023]
    ];
    for (var i = 0; i < A.length; i++) jde += A[i][1] * sin(A[i][0]);
    return jde;
  }

  // ── Longitud solar aparente (Meeus c.25, precisión ~0.01°) ───────────
  function sunLongitude(jde) {
    var T = (jde - 2451545.0) / 36525, T2 = T * T;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T2;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T2;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T2) * sin(M)
      + (0.019993 - 0.000101 * T) * sin(2 * M)
      + 0.000289 * sin(3 * M);
    var trueLong = L0 + C;
    var Om = 125.04 - 1934.136 * T;
    return norm360(trueLong - 0.00569 - 0.00478 * sin(Om));
  }

  // ── Conversión de fechas ─────────────────────────────────────────────
  function gregToJD(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
  }

  function jdToGreg(jd) {
    var z = Math.floor(jd + 0.5), f = jd + 0.5 - z, a = z;
    if (z >= 2299161) {
      var alpha = Math.floor((z - 1867216.25) / 36524.25);
      a = z + 1 + alpha - Math.floor(alpha / 4);
    }
    var b = a + 1524, c = Math.floor((b - 122.1) / 365.25),
      d = Math.floor(365.25 * c), e = Math.floor((b - d) / 30.6001);
    var day = b - d - Math.floor(30.6001 * e) + f;
    var month = e < 14 ? e - 1 : e - 13;
    var year = month > 2 ? c - 4716 : c - 4715;
    return { y: year, m: month, d: Math.floor(day) };
  }

  // Día local de China (+8) que contiene un instante dado en JDE (tiempo dinámico).
  // Devuelve el "número de día" entero, que es lo que define a qué jornada pertenece.
  function jdeToChinaDayNumber(jde, year) {
    var jdUT = jde - deltaT(year) / 86400;   // TD → UT
    var jdChina = jdUT + 8 / 24;             // UT → hora de China
    return Math.floor(jdChina + 0.5);        // día civil chino
  }

  // ── Solsticio de invierno (longitud solar 270°) del año dado ─────────
  function winterSolsticeDay(year) {
    // Búsqueda: parte del 21 de diciembre y ajusta por bisección sobre la longitud
    var lo = gregToJD(year, 12, 15), hi = gregToJD(year, 12, 27);
    for (var i = 0; i < 60; i++) {
      var mid = (lo + hi) / 2;
      // Distancia angular con signo a 270°
      var diff = norm360(sunLongitude(mid) - 270);
      if (diff > 180) diff -= 360;
      if (diff < 0) lo = mid; else hi = mid;
    }
    return jdeToChinaDayNumber((lo + hi) / 2, year);
  }

  // ── Zhongqi (términos mayores): longitud solar múltiplo de 30° ───────
  // Devuelve los días (número de día chino) de los 14 zhongqi a partir del
  // solsticio de invierno del año anterior.
  function zhongqiDays(year) {
    var out = [];
    for (var i = 0; i < 15; i++) {
      var targetLong = norm360(270 + i * 30);
      var approx = gregToJD(year, 12, 21) + i * 30.44;
      var lo = approx - 10, hi = approx + 10;
      for (var j = 0; j < 60; j++) {
        var mid = (lo + hi) / 2;
        var diff = norm360(sunLongitude(mid) - targetLong);
        if (diff > 180) diff -= 360;
        if (diff < 0) lo = mid; else hi = mid;
      }
      var mj = (lo + hi) / 2;
      out.push(jdeToChinaDayNumber(mj, jdToGreg(mj).y));
    }
    return out;
  }

  // ── Construcción del año lunar ───────────────────────────────────────
  // Devuelve la lista de meses lunares que cubren el año solicitado.
  var _cache = {};

  function buildYear(year) {
    if (_cache[year]) return _cache[year];

    // Mes 11 del año anterior: la luna nueva en o antes del solsticio de invierno
    var wsPrev = winterSolsticeDay(year - 1);

    // Índice k aproximado de la luna nueva cercana al solsticio anterior
    var jdWs = wsPrev;
    var kApprox = Math.round((jdWs - 2451550.09766) / 29.530588861);

    // Reunimos lunas nuevas desde antes del solsticio hasta pasado el siguiente
    var moons = [];
    for (var k = kApprox - 2; k <= kApprox + 16; k++) {
      var jde = newMoonJDE(k);
      var g = jdToGreg(jde);
      moons.push({ k: k, day: jdeToChinaDayNumber(jde, g.y) });
    }

    // Primer mes 11: última luna nueva con día <= solsticio de invierno previo
    var i11 = -1;
    for (var i = 0; i < moons.length; i++) { if (moons[i].day <= wsPrev) i11 = i; }
    if (i11 < 0) i11 = 0;

    // Siguiente mes 11 (solsticio del año en curso)
    var wsCur = winterSolsticeDay(year);
    var i11next = -1;
    for (var n = 0; n < moons.length; n++) { if (moons[n].day <= wsCur) i11next = n; }

    var monthCount = i11next - i11;   // lunaciones entre los dos meses 11
    var hasLeap = (monthCount === 13);

    // Zhongqi para detectar el mes bisiesto
    var zq = zhongqiDays(year - 1);

    var months = [];
    var leapAssigned = false;
    var monthNum = 11;

    for (var idx = i11; idx <= i11next && idx < moons.length - 1; idx++) {
      var start = moons[idx].day, end = moons[idx + 1].day;
      var isLeap = false;

      if (hasLeap && !leapAssigned && idx > i11) {
        // ¿Contiene este mes algún zhongqi? Si no, es bisiesto.
        var contains = false;
        for (var z = 0; z < zq.length; z++) {
          if (zq[z] >= start && zq[z] < end) { contains = true; break; }
        }
        if (!contains) { isLeap = true; leapAssigned = true; }
      }

      months.push({ num: monthNum, leap: isLeap, start: start, end: end, days: end - start });

      if (!isLeap) { monthNum++; if (monthNum > 12) monthNum = 1; }
    }

    _cache[year] = { year: year, months: months, hasLeap: hasLeap };
    return _cache[year];
  }

  // ── API pública: gregoriano → lunar ──────────────────────────────────
  function toLunar(y, m, d) {
    var jdn = Math.floor(gregToJD(y, m, d) + 0.5);
    // El año lunar que contiene esta fecha puede ser el anterior
    for (var probe = 0; probe <= 1; probe++) {
      var data = buildYear(y + 1 - probe);
      for (var i = 0; i < data.months.length; i++) {
        var mo = data.months[i];
        if (jdn >= mo.start && jdn < mo.end) {
          // Año lunar: el mes 1 marca el inicio del año
          var lunarYear = y;
          if (mo.num >= 11 && m <= 2) lunarYear = y - 1;
          else if (mo.num >= 11 && m >= 11) lunarYear = y;
          if (mo.num <= 10 && m <= 2) lunarYear = y - 1;
          // Corrección: comparar contra el inicio del mes 1 de este año
          var m1 = null;
          for (var j = 0; j < data.months.length; j++) { if (data.months[j].num === 1 && !data.months[j].leap) { m1 = data.months[j]; break; } }
          if (m1) lunarYear = (jdn >= m1.start) ? data.year : data.year - 1;

          return {
            year: lunarYear,
            month: mo.num,
            day: jdn - mo.start + 1,
            isLeap: mo.leap,
            monthDays: mo.days
          };
        }
      }
    }
    return null;
  }

  // Año Nuevo Chino: inicio del mes 1 no bisiesto
  function chineseNewYear(year) {
    var data = buildYear(year);
    for (var i = 0; i < data.months.length; i++) {
      var mo = data.months[i];
      if (mo.num === 1 && !mo.leap) return jdToGreg(mo.start - 0.5);
    }
    return null;
  }

  window.baziLunar = {
    toLunar: toLunar,
    chineseNewYear: chineseNewYear,
    buildYear: buildYear,
    sunLongitude: sunLongitude,
    newMoonJDE: newMoonJDE,
    gregToJD: gregToJD,
    jdToGreg: jdToGreg
  };
  window.baziLunarReady = true;

})();
