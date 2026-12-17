const CACHE='giostacchio-hub-v10';
const CORE=['./','./index.html','./cna-lampo.html','./arbitro-assente.html','./asm70-training-lab.html','./asm70-training-lab.html?rev=4','./manifest.webmanifest','./icon.svg'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;

  // Per le pagine HTML usa sempre la rete per prendere subito gli aggiornamenti.
  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(e.request,{cache:'no-store'})
        .then(r=>{
          const copy=r.clone();
          caches.open(CACHE).then(c=>c.put(e.request,copy));
          return r;
        })
        .catch(()=>caches.match(e.request).then(r=>r||((new URL(e.request.url)).pathname.endsWith('/asm70-training-lab.html')?caches.match('./asm70-training-lab.html'):caches.match('./index.html'))))
    );
    return;
  }

  // Per gli altri file: rete prima, cache solo come fallback offline.
  e.respondWith(
    fetch(e.request,{cache:'no-store'})
      .then(r=>{
        const copy=r.clone();
        caches.open(CACHE).then(c=>c.put(e.request,copy));
        return r;
      })
      .catch(()=>caches.match(e.request))
  );
});
