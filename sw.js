const CACHE='mienta-v4';
const CORE=['./','./index.html'];
self.addEventListener('install',e=>{
  // نحفظ الصفحة نفسها فوراً علشان تفتح بدون نت حتى لو أول مرة بعد التحديث
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>fetch(u,{cache:'reload'}).then(r=>r.ok?c.put(u,r):0).catch(()=>0)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.match('./index.html')).then(ok=>ok?caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))):0).then(()=>self.clients.claim()));
});
const CDN=/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)$/;
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin&&!CDN.test(u.hostname))return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(CACHE).then(ch=>ch.put(r,c))}return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    return net.then(res=>res||caches.match('./index.html')||caches.match('./')||new Response('',{status:504}));
  }));
});
