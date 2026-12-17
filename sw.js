const cache='summer-v1'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./index.html','./ios.js','./fflate.js','./template.js','./icon.png','./manifest.webmanifest'])))
self.onfetch=e=>{let u=new URL(e.request.url);if(e.request.method==='GET'&&u.href.startsWith(self.registration.scope)&&!u.search&&/^\/(index.html|ios.js|fflate.js|template.js|icon.png|manifest.webmanifest)?$/.test('/'+u.href.slice(self.registration.scope.length)))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))}
