// Service worker: makes the site installable and loads pages offline.
// Only same-site GET requests are cached.
const CACHE = "sarthaks-calc-v5";
const SHELL = [
  "./", "index.html", "calculator.html", "pricing.html", "membership.html", "payment-details.html", "about.html", "contact.html",
  "terms.html", "privacy.html", "refund.html", "404.html",
  "assets/css/main.css", "assets/css/calculator.css",
  "assets/js/main.js", "assets/js/calculator.js", "assets/js/contact.js", "assets/js/membership.js", "assets/js/payment-details.js",
  "assets/img/icon.svg", "assets/img/upi-qr.png", "manifest.webmanifest",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first (so updates show at once), cache as fallback when offline.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/")) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("404.html")))
  );
});
