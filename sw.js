/* Snack & Moi — Gestion : fonctionnement hors ligne (copie de l'outil, des photos et des bibliothèques) */
const V='ba41fab6d2';
const CORE=["./", "index.html", "manifest.webmanifest", "g-icon-180.png", "g-icon-192.png", "g-icon-512.png", "img/A-00028.jpg", "img/A-00033.jpg", "img/A-00038.jpg", "img/A-00043.jpg", "img/A-00057.jpg", "img/A-00105.jpg", "img/A-00126.jpg", "img/A-00127.jpg", "img/A-00128.jpg", "img/A-00129.jpg", "img/A-00130.jpg", "img/A-00157.jpg", "img/A-00158.jpg", "img/A-00176.jpg", "img/A-00193.jpg", "img/A-00199.jpg", "img/A-00202.jpg", "img/A-00203.jpg", "img/A-00204.jpg", "img/A-00205.jpg", "img/A-00206.jpg", "img/A-00222.jpg", "img/A-00223.jpg", "img/A-00224.jpg", "img/A-00225.jpg", "img/A-00226.jpg", "img/A-00227.jpg", "img/A-00228.jpg", "img/A-00231.jpg", "img/A-00232.jpg", "img/A-00233.jpg", "img/A-00234.jpg", "img/A-00235.jpg", "img/A-00236.jpg", "img/A-00237.jpg", "img/A-00239.jpg", "img/entete.jpg"];
const LIBS=["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js", "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js", "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js", "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js", "https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.9/html5-qrcode.min.js", "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", "https://cdnjs.cloudflare.com/ajax/libs/pdf.js", "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/2.0.4/qrcode.min.js", "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap"];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open('sm-'+V);
  await c.addAll(CORE);
  await Promise.all(LIBS.map(u=>c.add(new Request(u,{mode:'cors'})).catch(()=>{})));
  self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!=='sm-'+V&&k.startsWith('sm-'))await caches.delete(k);await self.clients.claim()})())});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,ko)=>setTimeout(()=>ko(new Error('timeout')),ms))]);
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.hostname.endsWith('supabase.co'))return; // la base : jamais en cache
  if(r.mode==='navigate'&&!/\/(index\.html)?$/.test(u.pathname))return; // autres pages (formulaire d'ouverture) : réseau seul
  if(r.mode==='navigate'){ // la page : réseau d'abord, copie si pas de réseau
    e.respondWith((async()=>{const c=await caches.open('sm-'+V);try{const n=await timeout(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}),6000);if(n.ok)c.put('index.html',n.clone());return n}catch(err){return (await c.match('index.html'))||(await c.match('./'))||Response.error()}})());return}
  // photos, bibliothèques, polices : copie d'abord, mise à jour en arrière-plan
  e.respondWith((async()=>{const c=await caches.open('sm-'+V);const hit=await c.match(r,{ignoreSearch:u.origin===location.origin});
    const net=fetch(r).then(n=>{if(n&&(n.ok||n.type==='opaque'))c.put(r,n.clone());return n}).catch(()=>null);
    return hit||(await net)||Response.error()})());
});
