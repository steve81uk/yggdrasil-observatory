/* Yggdrasil service worker: the app shell works offline; live data is fetched fresh when online. */
const V = "ygg-v33";
const SHELL = ["./", "index.html", "world.html", "mimir.html", "riddles.html", "planet.html", "deeptime.html", "sea.html", "quake.html", "radar.html",
  "aurora.html", "links.html", "sky.html", "orbit.html", "voyage.html", "ragnarok.html", "outbreak.html", "hazards.html", "drift.html", "drift86.html", "studio.html", "flight.html", "lab.html", "credits.html", "tree.html", "worldstate.js", "orbit.js", "genesis.html", "earth.html", "thalassa.html", "forecast.html", "discover.html", "reality.html", "connections.html", "compare.html", "xray.html", "constellation.html", "skymachine.html", "quality.html", "companions.html", "companions.js", "creatures.html", "creatures.js", "reader.html", "worldplus.js", "worldfriends.js", "creatures3d.js", "menagerie.html", "unicornbus.html", "skim.html", "protect.html", "satview.html", "accretion.html", "slingshot.html", "data/astronomy.js",
  "core.js", "core.css", "sci.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
  "data/land.js", "data/cities.js", "data/textures.js", "data/model.js", "data/sky.js", "data/astronomy.js", "data/deep.js", "data/exo.js", "data/edda.js", "data/hardq.js", "vendor/three/three.min.js", "vendor/satellite.min.js"];
const LIVE = ["data/feeds.js", "data/today.js", "data/health.json"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const live = LIVE.some(p => url.pathname.endsWith(p));
  if (url.origin === location.origin && live) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
  } else if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r; })));
  }
});
