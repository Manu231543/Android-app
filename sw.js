/* Shakki: välimuisti, jotta peli aukeaa myös ilman nettiyhteyttä ensimmäisen käynnin jälkeen. */
var V='shakki-v70';
var CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-192.png','./icon-maskable-512.png'];
var CDN=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
self.addEventListener('install',function(e){
  e.waitUntil((async function(){
    var c=await caches.open(V);
    await c.addAll(CORE);
    for(var i=0;i<CDN.length;i++){
      try{ await c.put(CDN[i],await fetch(CDN[i],{mode:'no-cors'})); }catch(err){}
    }
    self.skipWaiting();
  })());
});
self.addEventListener('activate',function(e){
  e.waitUntil((async function(){
    var ks=await caches.keys();
    for(var i=0;i<ks.length;i++) if(ks[i]!==V) await caches.delete(ks[i]);
    await self.clients.claim();
  })());
});
function remember(r,res){
  if(res&&(res.ok||res.type==='opaque')){ var cp=res.clone(); caches.open(V).then(function(c){ c.put(r,cp); }); }
  return res;
}
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET') return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(function(res){ return remember(r,res); }).catch(function(){
      return caches.match(r).then(function(m){ return m||caches.match('./index.html'); });
    }));
  } else if(/cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.host)){
    e.respondWith(caches.match(r).then(function(m){
      return m||fetch(r).then(function(res){ return remember(r,res); });
    }));
  }
});
