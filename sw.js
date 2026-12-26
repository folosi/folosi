/* فلوسي — service worker: كل حاجة cached، والتطبيق يفتح من غير نت */
const CACHE = 'folosi-v5';
const ASSETS = [
  './', './index.html', './manifest.json',
  './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png',
  './icon-maskable-192.png', './icon-maskable-512.png',
  './fonts/plex-arabic-400.woff2', './fonts/plex-arabic-500.woff2',
  './fonts/plex-arabic-600.woff2', './fonts/plex-arabic-700.woff2',
  './fonts/plex-latin-400.woff2', './fonts/plex-latin-500.woff2',
  './fonts/plex-latin-600.woff2', './fonts/plex-latin-700.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(resp => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
