// Network first, so updates show; saved copy when offline.
const C="party-v5",FILES=["./","index.html","manifest.json","icon-192.png","icon-512.png","art/princess-1.jpg","art/princess-2.jpg","art/princess-3.jpg","art/princess-4.jpg","art/princess-5.jpg","art/princess-6.jpg","art/dinosaur-4.jpg","art/dinosaur-5.jpg","art/superhero-1.jpg","art/superhero-2.jpg","art/unicorn-1.jpg","art/unicorn-2.jpg","art/football-1.jpg","art/football-2.jpg","art/space-1.jpg","art/space-2.jpg","art/blocks-1.jpg","art/dinosaur-1.jpg","art/dinosaur-2.jpg","art/dinosaur-3.jpg","art/jungle-1.jpg","art/jungle-2.jpg"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)))});
