/* Never cache authenticated documents, API responses or RSC payloads. */
const CACHE='academy-public-assets-v4';
const ASSETS=['/kaye','/offline.html','/manifest.webmanifest','/icon-192.png','/icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)))});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE&&(key.startsWith('ta-haiti-')||key.startsWith('academy-public-assets-'))).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname==='/kaye'&&req.mode==='navigate'){event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match('/kaye'))||fetch(req)));return}
 if(req.mode==='navigate'){event.respondWith(fetch(req).catch(()=>caches.match('/offline.html')));return}
 if(!url.pathname.startsWith('/_next/static/')&&!ASSETS.includes(url.pathname))return;
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const saved=await cache.match(req);if(saved)return saved;
  const response=await fetch(req);
  if(response.ok&&response.type==='basic'&&!/private|no-store/i.test(response.headers.get('Cache-Control')||''))await cache.put(req,response.clone());
  return response;
 }));
});

self.addEventListener('push',event=>{event.waitUntil(self.registration.showNotification('Trading Academy Haïti',{body:'Ou gen yon nouvo notifikasyon. Louvri akademi an.',icon:'/icon-192.png',tag:'academy-notice',data:{path:'/app/espace-eleve'}}))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async clients=>{const existing=clients.find(c=>new URL(c.url).origin===self.location.origin);if(existing){await existing.navigate('/notifications');return existing.focus()}return self.clients.openWindow('/notifications')}))});
