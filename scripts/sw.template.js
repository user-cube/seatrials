// Offline support. The build fills in the version and the list of files: see scripts/offline.ts.
const CACHE = 'sea-trials-__VERSION__';
const FILES = __FILES__;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sea-trials-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    // Every page is the same app, which reads the address. So one saved copy is enough for all of them.
    const page = e.request.mode === 'navigate';
    const cache = await caches.open(CACHE), saved = await cache.match(page ? './' : e.request, { ignoreSearch: true, ignoreVary: true });
    // Files in assets/ have their content in the name, so a saved copy is always right.
    if (saved && url.pathname.includes('/assets/')) return saved;
    if (!saved) return fetch(e.request);
    // Everything else: the network when it answers quickly, otherwise the saved copy.
    const net = fetch(e.request).then(r => { if (r.ok && !page) cache.put(e.request, r.clone()); return r.ok || page ? r : saved; }, () => saved);
    return Promise.race([net, new Promise(r => setTimeout(r, 2500, saved))]);
  })());
});
