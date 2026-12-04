/* EKATO Service Reports - keeps every page on the device so the app works with no signal. */
const CACHE = 'ekato-reports-e557f773a2';
const FILES = ["exp.html", "home.html", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "pdf-lib.js", "pto.html", "rfe.html", "rmt.html", "sdy.html", "sst.html", "sys.html", "tc.html", "./"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* pages come from the device first (instant, offline); a fresh copy is fetched in the background when online */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r && r.ok && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Offline', { status: 503 });
  }));
});
