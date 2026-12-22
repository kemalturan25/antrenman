// İnternet varken her zaman sunucudaki güncel sayfa; yoksa son kayıtlı sayfa.
const C='fithocam-v3',CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 const ks=await caches.keys(),old=ks.includes('fithocam-v2');
 await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
 await self.clients.claim();
 // eski sürümden geçiş: açık kalan eski sayfayı bir kez yenile
 if(old)for(const w of await self.clients.matchAll({type:'window'}))try{w.navigate(w.url).catch(()=>{})}catch(x){}
})())});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname.endsWith('/version.json'))return;
 const page=r.mode==='navigate'||/\.(html|json|js)$/.test(u.pathname);
 e.respondWith((page?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))))});
