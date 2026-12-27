/**
 * Offline-first Service Worker for Ramadhan Kit (Stale-While-Revalidate).
 * Instant offline loading with seamless background updates.
 */

const CACHE_NAME = 'ramadhan-kit-v7';
const APP_SHELL = [
  './',
  './index.html',
  './css/styles.css',
  './manifest.json',
  './og-image.svg',
  './js/app.js',
  './js/data.js',
  './js/storage.js',
  './js/prayerApi.js',
  './js/audio.js',
  './js/shareCard.js',
  './js/quranView.js',
  './js/dzikirView.js',
  './js/toolkit.js',
  './js/settingsModal.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;

  if (isSameOrigin) {
    // Stale-While-Revalidate for app shell
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.status === 200) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => cached || caches.match('./index.html'));
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  // Network-first with cache fallback for API & fonts
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
