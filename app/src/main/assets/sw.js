// İnternet varken her zaman sunucudaki güncel sayfa; yoksa son kayıtlı sayfa.
const C='fithocam-v5',CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png','thumbs.webp','kas.webp','kaslar.webp'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 const ks=await caches.keys(),old=ks.includes('fithocam-v2');
 await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
 await self.clients.claim();
 // eski sürümden geçiş: açık kalan eski sayfayı bir kez yenile
 if(old)for(const w of await self.clients.matchAll({type:'window'}))try{w.navigate(w.url).catch(()=>{})}catch(x){}
})())});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname.endsWith('/version.json'))return;
 // robot dosyası içerik damgalı (?v=...): kayıtlıysa indirme, yenisi gelince eskisini sil
 if(u.search&&u.pathname.endsWith('/fig3d.js'))return e.respondWith((async()=>{const c=await caches.open(C),m=await c.match(r.url);if(m)return m;
  try{const res=await fetch(r.url);if(res&&res.ok){for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname)await c.delete(k);await c.put(r.url,res.clone())}return res}catch(x){return(await c.match(r,{ignoreSearch:true}))||Response.error()}})());
 const page=r.mode==='navigate'||/\.(html|json|js)$/.test(u.pathname);
 e.respondWith((page?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))))});
