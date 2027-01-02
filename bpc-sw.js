const assets=["enemy-scout.png", "enemy-stinger.png", "enemy-crusher.png", "enemy-warden.png", "asteroid-rock.png", "asteroid-iron.png", "asteroid-lava.png", "asteroid-crystal.png", "boss-iron-hydra.png", "boss-leviathan.png", "boss-void-emperor.png", "img/player/bpc_mini.png", "boss-portal.png", "nebula-purple.png", "planet-ringed.png", "ufo_red_sprite.png", "ufo_gray_sprite.png", "bpc_enemy_green_sprite.png", "bpc_enemy_red_sprite.png", "emerald-x.png", "blue-phantom.png", "red-titan.png", "peacock-elite.png", "planet-blue.png", "planet-red.png", "planet-crystal.png", "planet-shattered.png", "nebula-red.png", "boss-solar-devourer.png", "boss-frost-sovereign.png"],sounds=["laser_one.mp3", "laser.mp3", "gem.mp3", "boom.mp3", "boom_one.mp3", "boss-explosion.mp3", "menu-space.mp3", "space_chords.mp3", "blue-phantom-single.mp3", "blue-phantom-multi.mp3", "emerald-x-single.mp3", "emerald-x-multi.mp3", "red-titan-single.mp3", "red-titan-multi.mp3", "peacock-elite-single.mp3", "peacock-elite-multi.mp3"];
const cacheName='bpc33-'+self.registration.scope;
const url=p=>new URL(p,self.registration.scope).href;
const allowed=new Set([...assets,...sounds].map(url));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(['index.html',...assets]);
 await Promise.allSettled(sounds.map(s=>c.add(s)));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);u.search='';
 const home=req.mode==='navigate'&&[url('./'),url('index.html')].includes(u.href);
 if(!home&&!allowed.has(u.href))return;
 event.respondWith((async()=>{
 const c=await caches.open(cacheName),key=home?url('index.html'):u.href;
 const saved=await c.match(key);
 if(saved&&!home)return saved;
 try{
 const res=await fetch(req);
 if(res.status===200)await c.put(key,res.clone()).catch(()=>{});
 return res.ok?res:saved||res
 }catch(e){return saved||Response.error()}
 })())
});
