/* SuiviLead magasin : garde une copie des pages pour qu'elles s'ouvrent même sans internet */
const C = 'suivilead-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./index.html', './scanner.html']).catch(() => {})
    .then(() => c.add('https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js').catch(() => {}))));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin && u.hostname !== 'unpkg.com') return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true })
    .then(m => m || (r.mode === 'navigate' ? caches.match(u.pathname.indexOf('scanner') > -1 ? './scanner.html' : './index.html') : Response.error()))));
});
