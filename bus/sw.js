const CACHE='bus-roadbook-v7';
const SHELL=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(SHELL.map(f=>c.add(f)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bus-')&&n!==CACHE&&n!=='bus-tiles').map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 // 地圖圖磚：先用快取（看過的地方離線也能看）
 if(u.hostname==='tile.openstreetmap.org'){
  e.respondWith(caches.open('bus-tiles').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
 const keep=res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res};
 // App 本體：每次都向伺服器確認有沒有新版（cache:'no-cache'，不吃手機的 10 分鐘舊快取），離線才用快取
 if(u.origin===self.location.origin){
  e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(keep).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));return}
 // Leaflet（固定版本）：有網路用網路，離線用快取
 if(u.hostname==='cdnjs.cloudflare.com'){
  e.respondWith(fetch(r).then(keep).catch(()=>caches.match(r)))}
});
