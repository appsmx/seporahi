// Service Worker de "Calles Reales".
// Estrategia Fase 1:
//  - App shell (HTML/CSS/JS/iconos): cache-first (funciona offline).
//  - Teselas del mapa: stale-while-revalidate (offline parcial donde ya navegaste).
//  - Overpass (POIs) y demás: network-first.

const VERSION = "v3";
const SHELL_CACHE = `cr-shell-${VERSION}`;
const TILE_CACHE = `cr-tiles-${VERSION}`;

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./js/config.js",
  "./js/app.js",
  "./js/map.js",
  "./js/player.js",
  "./js/poi.js",
  "./js/geo.js",
  "./js/world.js",
  "./js/mission.js",
  "./js/vehicles.js",
  "./js/game.js",
  "./js/notes.js",
  "./icons/icon.svg",
  "./icons/icon-maskable.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== TILE_CACHE)
          .map((k) => caches.delete(k)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Teselas del mapa (CARTO/OSM): stale-while-revalidate.
  if (/basemaps\.cartocdn\.com|tile\.openstreetmap\.org/.test(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request, TILE_CACHE));
    return;
  }

  // Overpass (POIs): network-first, no se cachea pesado.
  if (/overpass/.test(url.hostname)) {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }

  // App shell y mismo origen: cache-first.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request)),
    );
    return;
  }
});

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res && res.status === 200) cache.put(request, res.clone());
      return res;
    })
    .catch(() => cached);
  return cached || network;
}
