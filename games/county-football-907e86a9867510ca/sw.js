const CACHE="G224-county-football-v1.2.0"
const files=["./","index.html","manifest.webmanifest","icon.svg","style.css","data.js","engine.js","events.js","ui.js","hero.webp","camp.webp","crowd.webp","save.webp","talk.webp","three160.js","arena.js","broadcast.js","duels.js","sky.webp","stands.webp"]
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(x=>x.startsWith("G224-county-football-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})