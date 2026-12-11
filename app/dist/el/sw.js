const CACHE = "v20261211201325";
const ARCHIVOS = ["./","index.html","mapa.html","itinerario.html","codigos.html","manifest.webmanifest","icon-180.png","icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const mismo = new URL(e.request.url).origin === location.origin;
  // Propios: red primero (para ver cambios), caché si no hay señal. Externos (teselas, Leaflet): caché si ya se vieron.
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && (mismo || r.type === "cors" || r.type === "opaque")) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: mismo }).then(r => r || (mismo ? caches.match("./") : Response.error()))));
});
