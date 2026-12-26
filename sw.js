var C='auto-v2';
var SHELL=['./','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  // একটা ফাইল না পেলেও বাকিগুলো সেভ হবে
  e.waitUntil(caches.open(C).then(function(c){
    return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}));
  }));
});
self.addEventListener('activate',function(e){
  // পুরোনো ভার্সনের ক্যাশ মুছে ফেলা
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){return n.indexOf('auto-')===0&&n!==C}).map(function(n){return caches.delete(n)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // আগে ইন্টারনেট থেকে (সবসময় নতুন কিনা যাচাই করে), না পেলে ক্যাশ থেকে
  e.respondWith(fetch(r,{cache:'no-cache'}).then(function(res){
    if(res.ok){var copy=res.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(r,copy)}))}
    return res;
  }).catch(function(){
    return caches.match(r).then(function(hit){
      return hit||(r.mode==='navigate'?caches.match('./'):undefined);
    }).then(function(x){return x||Response.error()});
  }));
});
