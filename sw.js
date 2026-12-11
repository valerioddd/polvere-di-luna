// Service worker minimo: rende il gioco installabile e giocabile offline.
// Rete prima di tutto (così ogni nuova versione arriva subito), copia locale come riserva.
const CACHE='pdl-v3';
const FILES=['./','./index.html','./lib/three.r187.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.startsWith('/api/'))return; // le stanze online vanno sempre lette dalla rete, mai dalla copia locale
  e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});return res;}).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
});
