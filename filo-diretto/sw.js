// Filo diretto 1.0: la pagina si apre anche senza Internet.
const C='filo-diretto-1.0';
const F=['./','icona-180.png','icona-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('filo-diretto-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  // prima la rete, per avere la versione nuova; se tarda o manca, la copia salvata
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const rete=fetch(e.request).then(r=>{if(r.ok)c.put('./',r.clone());return r});
    rete.catch(()=>{});
    const attesa=new Promise((_,no)=>setTimeout(no,2500));
    try{return await Promise.race([rete,attesa])}catch{return (await c.match('./'))||rete}
  })());
});
