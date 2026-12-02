// الضرائب: service worker علشان السيستم يتنزل كـ App ويفتح بسرعة.
// البيانات دايمًا لايف من Firebase؛ ملفات السيستم بس اللي بتتخزن.
const CACHE = 'wd-taxes-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('wd-taxes-') || k === 'taxes-v1') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/WD-Taxes/')) return;
  const fresh = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/') || url.pathname.endsWith('sw.js');
  e.respondWith(fetch(fresh ? new Request(req, {cache: 'no-store'}) : req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
    .catch(() => caches.open(CACHE).then(c => c.match(req, {ignoreSearch: true}).then(r => r || c.match('./index.html')))));
});
