/* مساعد ورشة المحركات والطلمبات — service worker
   كل ملف بيتخزن لوحده: لو واحد رجع 404 الباقي بيفضل شغال.
   النسخة الجديدة بتستنى لحد ما المستخدم يدوس «حدّث» (أو يقفل البرنامج ويفتحه). */
const C='workshop-v2-4-0';
const F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./icon-180.png'];

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(C);
    await Promise.all(F.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message',e=>{
  if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();
});

/* الشبكة أولًا عشان التحديثات توصل، ولو مفيش نت من الكاش */
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const res=await fetch(r);
      if(res&&res.ok){const c=await caches.open(C);c.put(r,res.clone()).catch(()=>{})}
      return res;
    }catch(err){
      const hit=await caches.match(r,{ignoreSearch:true});
      if(hit)return hit;
      if(r.mode==='navigate')return (await caches.match('./index.html'))||Response.error();
      throw err;
    }
  })());
});
