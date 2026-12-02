// Cart'O'Montage – garde l'application dans la tablette pour qu'elle s'ouvre même sans réseau
const CACHE="cartomontage-v1";
const FILES=["./","index.html","manifest.webmanifest","logo.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==self.location.origin)return; // les envois au Google Sheet ne passent pas par le cache
  // réseau d'abord (pour recevoir les mises à jour), cache si pas de réseau
  const cache=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"));
  const net=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return r;});
  // si le réseau ne répond pas en 4 s (Wi-Fi faible), on ouvre la version gardée dans la tablette
  const lent=new Promise(ok=>setTimeout(ok,4000)).then(cache);
  e.respondWith(Promise.race([net.catch(cache),lent]).then(r=>r||net).catch(cache));
});
