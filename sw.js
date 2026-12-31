/* Service worker for Arab (Arabcha–O‘zbekcha lug‘at) */
const VERSION = "v762b92713e5b";
const DATA_VERSION = "ve350f73db255";
const SHELL_CACHE = "arab-shell-" + VERSION;
const DATA_CACHE = "arab-data-" + DATA_VERSION;

const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.png",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon.svg",
];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(PRECACHE).catch(() => {})));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, DATA_CACHE]);
    const names = await caches.keys();
    await Promise.all(names.filter(n => !keep.has(n)).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

const isData = url => /\/data\//.test(url.pathname);
const isNavigation = req => req.mode === "navigate"
  || (req.headers.get("Accept") || "").includes("text/html");

async function networkFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const r = await fetch(req);
    if (r && r.ok) cache.put(req, r.clone());
    return r;
  } catch (err) {
    const hit = await cache.match(req)
      || await cache.match(new URL("./", location).href)
      || await cache.match(new URL("./index.html", location).href);
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r && r.ok) cache.put(req, r.clone());
  return r;
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const fetcher = fetch(req)
    .then(r => { if (r && r.ok) cache.put(req, r.clone()); return r; })
    .catch(() => hit);
  return hit || fetcher;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (isNavigation(req)) {
    e.respondWith(networkFirst(req, SHELL_CACHE));
  } else if (isData(url)) {
    e.respondWith(cacheFirst(req, DATA_CACHE));
  } else {
    e.respondWith(staleWhileRevalidate(req, SHELL_CACHE));
  }
});
