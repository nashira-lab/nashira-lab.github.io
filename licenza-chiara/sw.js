// Licenza Chiara 1.0: la pagina si apre anche senza Internet. A ogni aggiornamento cambia il numero di versione.
const C='licenza-chiara-1.0',F=['./','jspdf.umd.min.js','manifest.webmanifest','icona-180.png','icona-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('licenza-chiara-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  if(e.request.mode!=='navigate'){e.respondWith(caches.open(C).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));return}
  // prima la rete, per avere la versione nuova; se tarda o manca, la copia salvata
  e.respondWith((async()=>{const c=await caches.open(C),rete=fetch(e.request).then(r=>{if(r.ok)c.put('./',r.clone());return r});rete.catch(()=>{});
    try{return await Promise.race([rete,new Promise((_,no)=>setTimeout(no,2500))])}catch{return(await c.match('./'))||rete}})());
});
