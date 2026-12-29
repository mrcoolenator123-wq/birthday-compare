// Network first, so updates show; saved copy when offline.
const C="party-v3",FILES=["./","index.html","manifest.json","icon-192.png","icon-512.png","art/dinosaur-1.jpg","art/dinosaur-2.jpg","art/dinosaur-3.jpg","art/jungle-1.jpg","art/jungle-2.jpg"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)))});
