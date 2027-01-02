/* فكة (Fakka) — offline shell. Bump CACHE when the build changes. */
const CACHE = 'folosi-simple-v53';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-fakka-v40-192.png', './icon-fakka-v40-512.png', './icon-fakka-v40-maskable-512.png', './milleem-v33-192.png', './milleem-head-v33-96.png', './visa.svg', './mastercard.svg', './meeza.png', './bank-nbe.svg', './bank-bm.svg', './bank-qnb.svg', './faces/arab-shabab.png', './faces/bdc-orange.png', './faces/bm-blue.png', './faces/bm-gold.png', './faces/bm-titanium.png', './faces/bm-yellow.png', './faces/cash-egp200.png', './faces/wallet-cash.png', './faces/instapay.png', './faces/nbe-gold.png', './faces/nbe-green.png', './faces/qnb-prepaid.png', './faces/united-silver.png', './faces/vodafone.png'];

self.addEventListener('install', e => {
  /* always pull the new files from the network, never from the browser's HTTP cache */
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u =>
    fetch(new Request(u, {cache: 'no-store'})).then(r => { if (r && r.ok) return c.put(u, r); }).catch(() => {})
  ))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* the page asks for the new build when the user taps تحديث */
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, {cache: 'no-store'}).then(r => {
        const cp = r.clone();
        caches.open(CACHE).then(c => c.put('./index.html', cp));
        return r;
      }).catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r && r.ok && r.type === 'basic') {
        const cp = r.clone();
        caches.open(CACHE).then(c => c.put(req, cp));
      }
      return r;
    }).catch(() => hit))
  );
});
