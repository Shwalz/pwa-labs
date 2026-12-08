const CACHE = 'wydatki-v1';
const POWLOKA = ['/', '/index.html', '/manifest.json', '/icons/ikona-192.png', '/icons/ikona-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(POWLOKA)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((klucze) => Promise.all(klucze.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/index.html')));
    return;
  }

  event.respondWith(
    caches.match(request).then((zCache) => {
      if (zCache) {
        return zCache;
      }
      return fetch(request).then((odpowiedz) => {
        if (odpowiedz.ok) {
          const kopia = odpowiedz.clone();
          caches.open(CACHE).then((cache) => cache.put(request, kopia));
        }
        return odpowiedz;
      });
    }),
  );
});
