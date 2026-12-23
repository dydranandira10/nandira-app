/* BabyOS service worker: receives push alerts and shows them.
   It keeps the page pictures (photos/) on the phone. It does not touch the app's data. */
var PICS = 'babyos-photos-v1';
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || !/\/photos\/v\d+\/[\w-]+\.(webp|json)$/.test(new URL(e.request.url).pathname)) return;
  e.respondWith(caches.open(PICS).then(function (c) {
    return c.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; });
    });
  }));
});
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (err) { data = { title: 'BabyOS', body: event.data ? event.data.text() : '' }; }
  var title = data.title || 'BabyOS';
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    tag: data.tag || undefined,
    icon: 'icon-192.png',
    data: { url: data.url || './' }
  }));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) return list[i].focus();
      }
      return self.clients.openWindow(target);
    })
  );
});
