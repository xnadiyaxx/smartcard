// EnglishCoach SmartCard – sivun rungon välimuisti, jotta sovellus avautuu ilman verkkoa.
// Korttipaketit (k/*.enc) tallentaa sivu itse; tämä tiedosto ei koske niihin.
var SHELL = "smartcard-shell-v2";
var FILES = ["./", "index.html", "icon-180.png", "hakemisto.enc"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(FILES); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf("smartcard-shell-") === 0 && n !== SHELL; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (/\/k\/[^\/]+\.enc$/.test(url.pathname)) return;
  // Verkko ensin, jotta päivitykset tulevat heti; ilman verkkoa käytetään tallennettua versiota.
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(SHELL).then(function (c) { c.put(e.request, copy); }); }
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || Response.error(); });
  }));
});
