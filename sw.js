/* Yggdrasil service worker: the app shell works offline; live data is fetched fresh when online. */
const V = "ygg-v43";
const SHELL = [
  "./", "index.html", "world.html", "mimir.html", "riddles.html",
  "planet.html", "deeptime.html", "sea.html", "quake.html", "radar.html",
  "aurora.html", "links.html", "sky.html", "orbit.html", "voyage.html",
  "ragnarok.html", "outbreak.html", "hazards.html", "drift.html", "drift86.html",
  "studio.html", "flight.html", "lab.html", "credits.html", "tree.html",
  "worldstate.js", "orbit.js", "genesis.html", "earth.html", "thalassa.html",
  "forecast.html", "discover.html", "reality.html", "connections.html", "compare.html",
  "xray.html", "constellation.html", "skymachine.html", "quality.html", "companions.html",
  "companions.js", "creatures.html", "creatures.js", "reader.html", "worldplus.js",
  "worldfriends.js", "creatures3d.js", "menagerie.html", "unicornbus.html", "skim.html",
  "protect.html", "satview.html", "accretion.html", "slingshot.html", "data/astronomy.js",
  "core.js", "core.css", "sci.js", "manifest.webmanifest", "icons/icon-192.png",
  "icons/icon-512.png", "data/land.js", "data/cities.js", "data/textures.js", "data/model.js",
  "data/sky.js", "data/deep.js", "data/exo.js", "data/edda.js", "data/hardq.js",
  "vendor/three/three.min.js", "vendor/satellite.min.js", "terminal.html", "observatory.css", "scenery.js",
  "observatory.js", "trails.js", "icons/tree.svg", "data/clouds.jpg", "vendor/fonts/sora.woff2",
  "vendor/fonts/inter.woff2", "vendor/d3.min.js", "vendor/three/examples/CopyShader.js", "vendor/three/examples/EffectComposer.js", "vendor/three/examples/LuminosityHighPassShader.js",
  "vendor/three/examples/Pass.js", "vendor/three/examples/RenderPass.js", "vendor/three/examples/ShaderPass.js", "vendor/three/examples/UnrealBloomPass.js"
];
// The maps for high-resolution displays are cached on demand. Install the small
// maps, fonts, local libraries and last available feed for offline travel.
const LIVE = ["data/feeds.js", "data/today.js", "data/health.json"];
self.addEventListener("install", event => event.waitUntil((async()=>{
  const cache=await caches.open(V);
  await Promise.all(["index.html","core.js","core.css","observatory.js","observatory.css","scenery.js","trails.js"]
    .map(path=>cache.add(new Request(path,{cache:"reload"}))));
  await Promise.allSettled([...SHELL,...LIVE].map(async path=>{
    if(!await cache.match(path))await cache.add(path);
  }));
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(/^ygg-v\d+$/.test(name)&&name!==V)await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET" || !req.url.startsWith(self.registration.scope))return;
  const path=req.url.slice(self.registration.scope.length).split("?")[0];
  if(path==="sw.js")return; // Do not cache timestamped update checks.
  const live=LIVE.includes(path);
  const immutable=/^(vendor|icons|data)\//.test(path)&&!live;
  // The same HTML serves every chapter and location. Ignore query parameters
  // for the cached file, while the browser still sees the complete deep link.
  const key=live||path.endsWith(".html") ? new URL(path,self.registration.scope).href : req;
  event.respondWith((async()=>{
    const cache=await caches.open(V),hit=await cache.match(key);
    if(immutable&&hit)return hit;
    const controller=new AbortController();
    const timer=hit?setTimeout(()=>controller.abort(),6000):null;
    try{
      const response=await fetch(req,{cache:"no-cache",signal:controller.signal});
      if(!response.ok)return hit||response;
      // Quota failures must never prevent showing a successful response.
      try{await cache.put(key,response.clone())}catch{}
      return response;
    }catch{
      return hit||Response.error();
    }finally{clearTimeout(timer)}
  })());
});
