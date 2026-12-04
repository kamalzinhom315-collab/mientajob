const CACHE='mienta-v3';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
// يفتح فوراً من الكاش، ويحدّث نفسه في الخلفية (النسخة الجديدة تظهر في الفتحة اللي بعدها)
const CDN=/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)$/;
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin&&!CDN.test(u.hostname))return; // Supabase وغيره مش بيتكاش
  e.respondWith(caches.open(CACHE).then(cache=>cache.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))cache.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    return net.then(res=>res||cache.match('./index.html')||new Response('',{status:504}));
  })));
});
