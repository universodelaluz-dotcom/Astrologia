// Service Worker para cachear assets y permitir uso offline (PWA iOS/Android)
const CACHE = 'bazi-v22';   // v8: los dos PDF en cinco idiomas
const DATA_CACHE = 'bazi-data';   // texto del recordatorio; sobrevive a cada versión
const ASSETS = [
  '/',
  '/apoyo.js',
  '/portada.js',
  '/portada.css',
  '/estilo.css',
  '/brujula.js',
  '/cartashoy.js',
  '/diccionario.js',
  '/fscarta.js',
  '/fspdf.js',
  '/iching.js',
  '/idiomas/pt.js',
  '/idiomas/fr.js',
  '/idiomas/de.js',
  '/idiomas/it.js',
  '/lecturas/pt.js',
  '/lecturas/fr.js',
  '/lecturas/de.js',
  '/lecturas/it.js',
  '/lecturas/pdf-en.js',
  '/lecturas/pdf-pt.js',
  '/lecturas/pdf-fr.js',
  '/lecturas/pdf-de.js',
  '/lecturas/pdf-it.js',
  '/traductor.js',
  '/infocards.js',
  '/infocards2.js',
  '/kaucim.js',
  '/lugares.js',
  '/lunar.js',
  '/mano.js',
  '/medir.js',
  '/mejoras.js',
  '/modulos.js',
  '/modulos2.js',
  '/modulos3.js',
  '/objetos.js',
  '/premium.js',
  '/planes.js',
  '/anuncios.js',
  '/rostro.js',
  '/secciones.js',
  '/sync.js',
  '/taisui.js',
  '/tema.js',
  '/ziwei.js',
  '/Sonidos/Boton%201.wav',
  '/Sonidos/Boton%202.wav',
  '/Sonidos/Boton%203.wav'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE && k !== DATA_CACHE).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

// Recordatorio diario en segundo plano (Android/Chrome con la PWA instalada).
// El texto exacto lo deja la app en IndexedDB/caché; aquí solo se dispara.
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'bazi-daily') return;
  e.waitUntil(
    caches.open(DATA_CACHE)
      .then(c => c.match('bazi-daily-text'))
      .then(r => (r ? r.json() : null))
      .then(data => self.registration.showNotification(
        (data && data.title) || 'DragonShen',
        {
          body: (data && data.body) || 'Abre para ver tu energía de hoy.',
          icon: '/iconos/icon-192.png',
          badge: '/iconos/icon-192.png',
          tag: 'bazi-daily'
        }
      ))
      .catch(() => {})
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) { if ('focus' in c) return c.focus(); }
      return clients.openWindow('/');
    })
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  // El documento HTML va SIEMPRE primero a la red para que cada nuevo deploy
  // sea visible de inmediato; solo se usa la copia en caché si no hay conexión.
  // El HTML y los scripts propios van SIEMPRE primero a la red para que cada
  // deploy sea visible de inmediato; la caché solo entra si no hay conexión.
  const url = new URL(e.request.url);
  // La licencia y los pagos se consultan siempre al servidor, nunca a la caché.
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) return;
  const isOwnScript = url.origin === self.location.origin && url.pathname.endsWith('.js');
  const isDocument = e.request.mode === 'navigate' || e.request.url.endsWith('/index.html');
  if (isDocument || isOwnScript) {
    e.respondWith(
      fetch(e.request)
        .then(resp => {
          // Un 404 o 500 pasajero no debe pisar la copia buena.
          if (resp.ok) {
            const clone = resp.clone();
            caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
          }
          return resp;
        })
        .catch(() => caches.match(e.request).then(cached => cached || (isDocument ? caches.match('/') : undefined)))
    );
    return;
  }

  // Resto de assets: cache-first con relleno de red.
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(resp => {
        if (resp.status === 200 && !e.request.url.includes('googleapis')) {
          const clone = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
        }
        return resp;
      });
    })
  );
});
