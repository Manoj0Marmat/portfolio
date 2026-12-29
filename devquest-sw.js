/* global version */
const name = "dq-static-" + version;
const shell = "/devquest-runtime/offline.html";
const files = [
  shell,
  "/devquest-runtime/offline.js",
  "/devquest-runtime/offline.css",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      await cache.addAll(
        files.map(
          (url) => new Request(url, { cache: "reload", credentials: "omit" }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("dq-static-") && k !== name) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || e.request.method !== "GET") return;
  if (files.includes(url.pathname)) {
    e.respondWith(
      caches
        .open(name)
        .then((c) => c.match(url.pathname))
        .then((r) => r || fetch(e.request)),
    );
  } else if (
    e.request.mode === "navigate" &&
    url.pathname === "/admin/studio/devquest"
  ) {
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.open(name).then((c) => c.match(shell)),
      ),
    );
  }
});
