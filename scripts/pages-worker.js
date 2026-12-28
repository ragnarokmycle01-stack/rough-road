const base=self.registration.scope
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','manifest.webmanifest','icon.svg'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('rough-road-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
async function load(url){
  const cache=await caches.open(key)
  const found=await cache.match(url)
  if(found)return found
  const result=await fetch(url)
  if(result.ok)await cache.put(url,result.clone())
  return result
}
self.onfetch=e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(base))return
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match(base)))
  else if(e.request.url.startsWith(base+'assets/'))e.respondWith(load(e.request.url))
}
self.onmessage=e=>e.waitUntil((async()=>{
 const queue=(e.data.keep||files.filter(f=>e.data.vehicles||!f.endsWith('.glb'))).map(f=>new URL(f,base).href).filter(f=>f.startsWith(base+'assets/'))
 await Promise.all(Array.from({length:4},async()=>{while(queue.length)await load(queue.pop()).catch(()=>{})}))
 e.ports[0]?.postMessage(true)
})())
