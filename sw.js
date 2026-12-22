/* Ventas Group: приложение на телефоне. Страницы берутся из сети, без интернета показываются последние открытые. */
var V = 'vg-1', PAGES = V + '-pages', STATIC = V + '-static', OFFLINE = '/offline/';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(STATIC).then(function (c) { return c.addAll([OFFLINE, '/images/logo.png', '/images/app-icon-192.png']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf(V + '-') !== 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function trim(name, max) {
  caches.open(name).then(function (c) { c.keys().then(function (ks) { if (ks.length > max) c.delete(ks[0]).then(function () { trim(name, max); }); }); });
}
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/^\/(api|stats)\//.test(u.pathname) || /\.(mp4|webm)$/i.test(u.pathname) || r.headers.has('range')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(PAGES).then(function (c) { c.put(u.pathname, copy); trim(PAGES, 40); }); }
      return res;
    }).catch(function () {
      return caches.match(u.pathname, { cacheName: PAGES }).then(function (m) { return m || caches.match(OFFLINE); });
    }));
    return;
  }
  if (/^\/(assets|images|partners)\//.test(u.pathname)) {
    e.respondWith(caches.match(r).then(function (m) {
      var net = fetch(r).then(function (res) {
        if (res.ok) { var copy = res.clone(); caches.open(STATIC).then(function (c) { c.put(r, copy); trim(STATIC, 160); }); }
        return res;
      });
      return m || net;
    }));
  }
});
