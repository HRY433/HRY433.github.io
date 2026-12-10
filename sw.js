const CACHE_NAME = "hry433-games-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("message", (e) => {
  const msg = e.data || {};
  if (msg.type === "CACHE_GAME" && Array.isArray(msg.urls)) {
    e.waitUntil(
      caches.open(CACHE_NAME).then((cache) =>
        Promise.all(msg.urls.map((u) => cache.add(new Request(u, { cache: "reload" })).catch(() => null)))
      )
    );
  } else if (msg.type === "EVICT_GAME" && Array.isArray(msg.urls)) {
    e.waitUntil(
      caches.open(CACHE_NAME).then((cache) =>
        Promise.all(msg.urls.map((u) => cache.delete(u)))
      )
    );
  }
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/games/")) {
    e.respondWith(
      caches.match(e.request).then((cached) => {
        if (cached) return cached;
        return fetch(e.request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
          }
          return res;
        });
      })
    );
  }
});
