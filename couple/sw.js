// Uygulama kabuğunu önbelleğe alır: internet yavaşken bile sayfa hızlı açılır.
// Her zaman önce ağdan dener (güncel kalır), ağ yoksa son kopyayı gösterir. /api istekleri önbelleğe alınmaz.
const CACHE = "biz-v3";
const SHELL = ["/couple/index.html", "/couple/couple.css", "/couple/couple.js", "/couple/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  const isPage = req.mode === "navigate" && url.pathname.startsWith("/s/");
  const isShell = url.pathname.startsWith("/couple/");
  if (!isPage && !isShell) return;
  e.respondWith((async () => {
    try {
      const fresh = await fetch(req);
      if (fresh.ok) {
        const c = await caches.open(CACHE);
        c.put(isPage ? "/couple/index.html" : req, fresh.clone());
      }
      return fresh;
    } catch {
      return (await caches.match(isPage ? "/couple/index.html" : req)) || Response.error();
    }
  })());
});
