// Offline cache for the app shell. Cache name changes with every build, so a new push replaces the old copy.
// Pages are fetched network-first (new versions arrive on the next open); the cached copy is used offline or if the network is slow.
// Price / NAV requests go to other origins and are never intercepted.
const C = 'pk-35520a9c6f';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-192.png', './icons/maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    const cached = () => caches.match('./index.html');
    const net = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r && r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put('./index.html', cp)); } return r; });
    const slow = new Promise((res) => setTimeout(() => res(null), 4000));
    e.respondWith(Promise.race([net.catch(() => null), slow]).then((r) => r || cached().then((c) => c || net)).catch(() => cached()));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
