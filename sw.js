// 오프라인 지원: 한 번 열면 인터넷 없이도 실행돼요. 파일을 고치면 VERSION 숫자를 올려 주세요 (index.html의 APP_VER도 같이).
const VERSION='ad-badminton-v129';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./manifest-wave.json','./icon-wave-192.png','./icon-wave-512.png','./apple-touch-icon-wave.png','./manifest-yonex.json','./icon-yonex-192.png','./icon-yonex-512.png','./apple-touch-icon-yonex.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return; // 실시간 서버 요청은 건드리지 않아요
  // 항상 서버에서 최신 파일을 먼저 받아요 (브라우저 캐시도 건너뜀). 인터넷이 없을 때만 저장본 사용
  const req=e.request.mode==='navigate'?new Request(e.request.url,{cache:'no-store',credentials:'same-origin'}):new Request(e.request,{cache:'no-cache'});
  e.respondWith(fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(VERSION).then(c=>c.put(e.request,cp)).catch(()=>{});}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
