const prefix = "ascend-" + self.registration.scope,
  cache = prefix + "-2";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cache)
      .then((c) =>
        c.addAll(
          [
            "./",
            "index.html",
            "style.css",
            "app.js",
            "art.js",
            "manifest.webmanifest",
            "180.png",
            "192.png",
            "512.png",
          ].map((url) => new Request(url, { cache: "reload" })),
        ),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix + "-") && k !== cache)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(cache)
        .then((c) => c.match(e.request, { ignoreSearch: true }))
        .then((r) => r || fetch(e.request)),
    );
});
