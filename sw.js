var C="mobilite-v1";
var SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
var VIDS=["hip-circles","90-90-hip-external-rotations","active-pigeon","active-frog","kneeling-hamstring-stretch","thread-the-needle","prone-shoulder-external-rotations","overhead-squat","hip-hurdles","walking-good-mornings","hamstrings-sweep","the-knight-to-hamstring-stretch","alternating-frog-rotation","standing-book","standing-hip-rotations","90-90-rotation","t-hip-opener","adductor-thread-the-needle","standing-knight-to-hamstring-stretch","seated-wall-slides","overhead-squat-on-wall"].map(function(s){return "videos/"+s+".mp4"});
self.addEventListener("install",function(e){
 e.waitUntil(caches.open(C).then(function(c){
  return c.addAll(SHELL).then(function(){return Promise.all(VIDS.map(function(v){return c.add(v).catch(function(){})}))});
 }).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
 e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
function ranged(req){
 return caches.open(C).then(function(c){return c.match(req.url)}).then(function(r){
  if(!r)return fetch(req);
  return r.arrayBuffer().then(function(b){
   var m=/bytes=(\d+)-(\d*)/.exec(req.headers.get("range")),s=+m[1],e=m[2]?+m[2]:b.byteLength-1;
   return new Response(b.slice(s,e+1),{status:206,headers:{"Content-Type":"video/mp4","Content-Range":"bytes "+s+"-"+e+"/"+b.byteLength,"Content-Length":String(e-s+1)}});
  });
 });
}
self.addEventListener("fetch",function(e){
 var req=e.request;if(req.method!=="GET")return;
 if(req.headers.get("range")){e.respondWith(ranged(req));return}
 e.respondWith(caches.match(req).then(function(r){return r||fetch(req).then(function(n){var cp=n.clone();caches.open(C).then(function(c){c.put(req,cp)});return n})}));
});
