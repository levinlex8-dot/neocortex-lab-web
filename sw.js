// Cache only this site's own static files. Leave video range requests to the browser.
const prefix='neocortex-web-'+self.registration.scope+'-'
const version=prefix+'3'
const root=new URL('./',self.location.href)
const shell=['./','index.html','site.js?v=3','site.css?v=3','logo.svg','site.webmanifest','icon-192.png','icon-512.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||!u.href.startsWith(root.href)||req.headers.has('Range')||u.pathname.endsWith('.mp4'))return
 if(!/\.(js|css|html|webp|svg|png|webmanifest)$/.test(u.pathname)&&req.mode!=='navigate')return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  try{
   const response=await fetch(req)
   if(response.ok&&(!u.search||u.search==='?v=3')&&!response.redirected)await cache.put(req,response.clone()).catch(()=>{})
   return response
  }catch(error){
   const fallback=await cache.match(req,{ignoreSearch:true})||(req.mode==='navigate'&&await cache.match('./'))
   if(fallback)return fallback
   throw error
  }
 })())
})
