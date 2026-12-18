/* Cache only the generic demo shell, never authenticated API responses. Scope stays under /jarvis/. */
const CACHE='jarvis-demo-shell-v3';
const ASSETS=['./','./index.html','./style.css?v=3','./demo-data.js','./news-feed.js','./app.js','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jarvis-demo-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.headers.has('authorization'))return;const u=new URL(e.request.url),allowed=ASSETS.map(a=>new URL(a,self.registration.scope).href);if(!allowed.includes(u.href))return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||Response.error())));});

