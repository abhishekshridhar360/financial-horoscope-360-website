// Bio Sheet app: keeps the page and its libraries ready offline. Never caches the API.
const C = "biosheet-v1";
const SHELL = ["/biosheet/", "/biosheet/vendor/html2canvas.min.js", "/biosheet/vendor/jspdf.umd.min.js", "/biosheet/icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith("/biosheet/") || u.pathname.startsWith("/biosheet/api")) return;
  if (e.request.mode === "navigate") {
    // Network first, so members always get the latest version; cached page when offline.
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put("/biosheet/", cp)); return r; }).catch(() => caches.match("/biosheet/")));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })));
});
