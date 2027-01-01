const CACHE_NAME = 'skyrocket-shell-v50-7-video-intro';
const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest?v=review-2026-6',
  './style.css?v=skyrocket-v50-7-mobile',
  './v50.5-review.css?v=skyrocket-v50-5-review-r6',
  './apple-touch-icon.png',
  './apple-touch-icon-precomposed.png',
  './assets/apple-touch-icon-v45.png',
  './assets/skyrocket-mark-180.png',
  './assets/skyrocket-mark-192.png',
  './assets/skyrocket-mark-512.png',
  './assets/skyrocket-mark-768.png',
  './assets/skyrocket-rounded-180.png',
  './assets/skyrocket-rounded-192.png',
  './assets/skyrocket-rounded-512.png',
  './assets/skyrocket-rounded-768.png',
  './assets/skyrocket-rounded.ico',
  './assets/skyrocket-app-v45-180.png',
  './assets/skyrocket-app-v45-192.png',
  './assets/skyrocket-app-v45-512.png',
  './assets/skyrocket-app-v45-768.png',
  './assets/skyrocket-app-v45-maskable-768.png',
  './assets/skyrocket-app-v45.ico',
  './assets/skyrocket-brand.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/skyrocket-opening.mp4')) return;
  if (url.pathname.startsWith('/api') || url.pathname === '/health') return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(request).then((hit) => hit || caches.match('./index.html')))
  );
});
