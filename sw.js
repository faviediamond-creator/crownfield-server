const V='cfa-v115-seo',CDN='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',UNPKG='https://unpkg.com/three@0.128.0/build/three.min.js';
const A=['/cfa-config.js','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png','/icons/maskable-512.png','/icons/apple-touch-icon.png','/cover.png','/song.wav','/splash.png'];
// Cloudflare redirects /index.html -> /. A redirected response can't be served to a navigation, so rebuild it as a clean 200.
async function clean(r){if(!r||!r.ok)return r;if(!r.redirected&&r.type!='opaqueredirect')return r;const b=await r.blob();return new Response(b,{status:200,statusText:'OK',headers:{'Content-Type':'text/html; charset=utf-8'}})}
async function shell(c){let r=await fetch('/',{cache:'reload',redirect:'follow'});r=await clean(r);if(r&&r.ok)await c.put('/',r.clone());return r}
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);try{await shell(c)}catch(x){}
for(const u of A){try{await c.add(u)}catch(x){}}
for(const u of [CDN,UNPKG]){try{const q=new Request(u,{mode:'no-cors'});await c.put(q,await fetch(q))}catch(x){}}})());self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;const u=new URL(q.url);if(u.origin==location.origin&&/^\/(health|peer|match)$/.test(u.pathname))return;
if(q.mode=='navigate'&&u.pathname!='/'&&u.pathname!='/index.html')return;
if(q.mode=='navigate'){e.respondWith((async()=>{const c=await caches.open(V);const hit=await c.match('/');
const hc=hit&&hit.clone();const net=shell(c).catch(()=>null);if(hit){e.waitUntil((async()=>{const r=await net;try{if(r&&r.ok){const a=await r.clone().text(),b=await hc.text();if(a!==b)(await self.clients.matchAll()).forEach(k=>k.postMessage({t:'upd'}))}}catch(x){}})());return hit}const r=await net;return r||new Response('<meta name=viewport content="width=device-width"><body style="background:#0b1a14;color:#f3efe6;font:16px system-ui;padding:24px;text-align:center">Connect to the internet once to finish setting up Crownfield Arena.',{headers:{'Content-Type':'text/html'}})})());return}
if(u.origin!=location.origin&&!/cdnjs\.cloudflare\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.host))return;
e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q).then(res=>{if(res&&(res.ok||res.type=='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(q,cp))}return res}).catch(()=>new Response('',{status:504}))))});
