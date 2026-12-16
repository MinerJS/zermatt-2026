/**
 * SERVICE WORKER — offline-first app shell for GitHub Pages (works under any sub-path).
 *
 *  • Install: downloads every app file below into a cache named after VERSION.
 *  • Requests for app files are answered from that cache, so the app opens instantly and
 *    works with no signal. Files are never refreshed one by one: an update arrives as a
 *    complete new set when VERSION changes, so old and new modules are never mixed.
 *  • Navigations get the cached index.html (hash routing does the rest).
 *  • Cross-origin requests (Open-Meteo, Frankfurter, transport.opendata.ch, maps) are NOT
 *    intercepted — the app caches their JSON itself in localStorage with timestamps.
 *
 *  ⚠️ After changing any file, bump VERSION. Phones then download the new set in the
 *     background and show an "Update" button.
 */
const VERSION = 'z26-v2.1.0';
const SHELL = `${VERSION}-shell`;

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/base.css',
  './css/components.css',
  './css/tokens.css',
  './css/views.css',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/icon.svg',
  './js/app.js',
  './js/core/html.js',
  './js/core/icons.js',
  './js/core/net.js',
  './js/core/store.js',
  './js/core/time.js',
  './js/core/ui.js',
  './js/data/extras.js',
  './js/data/guides.js',
  './js/data/links.js',
  './js/data/timeline.js',
  './js/data/trip.js',
  './js/services/docs.js',
  './js/services/fx.js',
  './js/services/sbb.js',
  './js/services/weather.js',
  './js/views/checklist.js',
  './js/views/clock.js',
  './js/views/converter.js',
  './js/views/emergency.js',
  './js/views/food.js',
  './js/views/journal.js',
  './js/views/more.js',
  './js/views/now.js',
  './js/views/peaks.js',
  './js/views/photos.js',
  './js/views/places.js',
  './js/views/plan.js',
  './js/views/schematics.js',
  './js/views/settings.js',
  './js/views/shared.js',
  './js/views/transport.js',
  './js/views/wallet.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL).then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('z26-') && !k.startsWith(VERSION)).map((k) => caches.delete(k)));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.disable().catch(() => {});
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data?.type === 'PRECACHE') {
    event.waitUntil(caches.open(SHELL).then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })))).catch(() => {}));
  }
});

const offlinePage = () => new Response(
  '<!doctype html><meta name="viewport" content="width=device-width"><title>Offline</title><body style="font:18px system-ui;padding:24px">'
  + '<h1>Offline</h1><p>Open the app once with a connection so it can save itself for offline use.</p>',
  { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
);

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const scope = new URL(self.registration.scope);
  if (!url.pathname.startsWith(scope.pathname)) return;

  // App launches and reloads: the cached shell, whatever the query string (?source=pwa, ?now=…).
  if (request.mode === 'navigate') {
    if (url.pathname !== scope.pathname && !url.pathname.endsWith('/index.html')) return;
    event.respondWith((async () => {
      const cache = await caches.open(SHELL);
      const shell = await cache.match(new URL('./index.html', scope).href);
      if (shell) return shell;
      try { return await fetch(request); } catch { return offlinePage(); }
    })());
    return;
  }

  // App files: cache first; anything not precached goes to the network.
  event.respondWith((async () => {
    const cache = await caches.open(SHELL);
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(request); } catch { return new Response('', { status: 504, statusText: 'Offline' }); }
  })());
});
