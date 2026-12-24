// BioPeat · service worker v15 (Cache-First en ?v=NN + SWR en HTML, precache mínimo de arranque y rutas directas a la copia).
const CACHE = 'biopeat-v138';
const PRECACHE = [
  './', 'index.html', 'manifest.json',
  'assets/styles.css?v=138', 'assets/data.js?v=138',
  'assets/app.js?v=138', 'assets/extra.js?v=138', 'assets/i18n-en.js?v=138', 'icon-192.png?v=138'
];
// Lo de PRECACHE sale de la copia local sin esperar a que arranque este archivo (en el móvil, lo más lento al abrir).
// Si falta algo, el navegador va a la red. Donde no existe addRoutes, sigue valiendo el «fetch» de abajo.
function directRoutes(e) {
  try {
    const rules = PRECACHE.map(u => {
      const x = new URL(u, self.registration.scope);
      return { condition: { urlPattern: new URLPattern({ pathname: x.pathname, search: x.search.slice(1), baseURL: x.origin }), requestMethod: 'GET' }, source: { cacheName: CACHE } };
    });
    return Promise.resolve(e.addRoutes(rules)).catch(() => {});
  } catch (err) { return Promise.resolve(); }
}
self.addEventListener('install', e => {
  self.skipWaiting();
  // El HTML, siempre recién bajado: ya no se revisa en cada apertura.
  const get = u => new Request(u, { cache: u.includes('?v=') ? 'default' : 'reload' });
  e.waitUntil(Promise.all([directRoutes(e), caches.open(CACHE).then(c => Promise.allSettled(PRECACHE.map(u => c.add(get(u)))))]));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.(mp4|apk)$/.test(u.pathname) || /\/(terms|privacy|tiktok-studio)\.html$|\/tiktok[^/]*\.txt$/i.test(u.pathname)) return;
  if (u.searchParams.has('u')) {
    e.respondWith(fetch(r, { cache: 'no-store' }).then(res => {
      if (res?.ok && res.type === 'basic' && /\/(index\.html)?$/i.test(u.pathname)) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('index.html', copy)).catch(() => {});
      }
      return res;
    }));
    return;
  }
  const isNav = r.mode === 'navigate', isInicio = /\/inicio\.html$/i.test(u.pathname);
  const isImm = u.searchParams.has('v') && /\.(css|js|png|svg|webp|woff2?)$/i.test(u.pathname);
  e.respondWith(caches.open(CACHE).then(cache =>
    cache.match(r, { ignoreSearch: false }).then(x => x || (isImm ? null : cache.match(r, { ignoreSearch: true }))).then(cached => {
      if (cached && isImm) return cached;
      const net = fetch(r, { cache: isImm ? 'default' : 'no-cache' }).then(async res => {
        if (res?.ok && res.type === 'basic' && !u.searchParams.has('u')) {
          const p = [cache.put(r, res.clone()).catch(() => {})];
          if (isNav) p.push(cache.put(isInicio ? 'inicio.html' : 'index.html', res.clone()).catch(() => {}));
          await Promise.all(p);
        }
        return res;
      }).catch(() => null);
      if (cached) { e.waitUntil(net); return cached; }
      return net.then(res => res || (isNav ? cache.match(isInicio ? 'inicio.html' : 'index.html') : new Response('', { status: 504 })));
    })
  ));
});
