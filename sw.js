// BioPeat · service worker v12 (Stale-While-Revalidate).
// Responde al instante desde caché (<50 ms) y actualiza los archivos en segundo plano cuando hay red.
const CACHE = 'biopeat-v19';
const PRECACHE = [
  './',
  'index.html',
  'inicio.html',
  'manifest.json',
  'assets/styles.css?v=87',
  'assets/data.js?v=87',
  'assets/app.js?v=87',
  'assets/i18n-en.js?v=87',
  'icon-192.png?v=87',
  'icon-512.png?v=87',
  'icon-maskable-512.png?v=87'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(PRECACHE.map(u => c.add(u)))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(terms|privacy|tiktok-studio)\.html$|\/tiktok[^/]*\.txt$/i.test(u.pathname)) return;
  if (u.searchParams.has('u')) {
    e.respondWith(
      fetch(r, { cache: 'no-store' }).then(res => {
        if (res && res.ok && res.type === 'basic' && /\/(index\.html)?$/i.test(u.pathname)) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('index.html', copy)).catch(() => {});
        }
        return res;
      })
    );
    return;
  }
  const isNav = r.mode === 'navigate';
  const isInicio = /\/inicio\.html$/i.test(u.pathname);

  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(r, { ignoreSearch: false }).then(exact =>
        exact || cache.match(r, { ignoreSearch: true })
      ).then(cached => {
        const netFetch = fetch(r, { cache: 'no-cache' }).then(async res => {
          if (res && res.ok && res.type === 'basic' && !u.searchParams.has('u')) {
            const copy = res.clone();
            const puts = [cache.put(r, copy.clone()).catch(() => {})];
            if (isNav) puts.push(cache.put(isInicio ? 'inicio.html' : 'index.html', copy).catch(() => {}));
            await Promise.all(puts);
          }
          return res;
        }).catch(() => null);

        if (cached) {
          e.waitUntil(netFetch);
          return cached;
        }
        return netFetch.then(res => {
          if (res) return res;
          if (isNav) return cache.match(isInicio ? 'inicio.html' : 'index.html');
          return new Response('', { status: 504 });
        });
      })
    )
  );
});
