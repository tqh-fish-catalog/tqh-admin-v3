const PREFIX='qh-admin-',CACHE=PREFIX+'v321-'+encodeURIComponent(self.registration.scope);
const SHELL=['./','index.html','preview.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await Promise.allSettled(SHELL.map(url=>cache.add(new Request(url,{cache:'reload'}))));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!SHELL.some(f=>new URL(f,self.registration.scope).href===r.url))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{const res=await fetch(r);if(res.ok)await c.put(r,res.clone()).catch(()=>{});return res}
  catch{return await c.match(r)||Response.error()}
 })())
});
self.addEventListener('push',e=>{
 let d={};try{d=e.data.json()||{}}catch{d={body:e.data?.text()}}
 e.waitUntil(self.registration.showNotification(d.title||'New reservation',{body:d.body||'',tag:d.tag||'reservation',icon:'icon-192.png',badge:'icon-192.png',data:{job:d.job}}))
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil((async()=>{const scope=self.registration.scope;
 const id=e.notification.data?.job;
 const job=typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id)?id:'';
 const url=new URL(scope);if(job)url.searchParams.set('job',job);
 for(const w of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
  if(w.url.startsWith(scope)&&['','index.html'].includes(w.url.slice(scope.length).split(/[?#]/)[0])){
   if(job)w.postMessage({type:'qh-open',job});return w.focus()
  }
 }
 return self.clients.openWindow(url.href)})())
});
