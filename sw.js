/* Offline app shell only. API responses, map tiles and other apps stay out of this cache. */
const root=new URL("./",self.registration.scope);
const entry=new URL("index.html",root).href;
const prefix="shingen3d:"+root.href+":";
const cacheName=prefix+"v19.0";
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const response=await fetch(entry,{cache:"reload"});
    if(!response.ok || !response.headers.get("content-type")?.includes("text/html"))throw new Error("App shell unavailable");
    const cache=await caches.open(cacheName);await cache.put(entry,response);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(name=>name.startsWith(prefix)&&name!==cacheName).map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=="GET"||req.mode!=="navigate"||u.origin!==root.origin||!(u.pathname===root.pathname||u.pathname===new URL(entry).pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const response=await fetch(req);
      if(response.ok && !response.redirected && response.headers.get("content-type")?.includes("text/html")){
        try{await cache.put(entry,response.clone());}catch{}
      }
      return response;
    }catch{
      return (await cache.match(entry))||Response.error();
    }
  })());
});
