// 오프라인 지원: 한 번 열면 인터넷 없이도 실행돼요. 파일을 고치면 VERSION 숫자를 올려 주세요 (index.html의 APP_VER도 같이).
const VERSION='ad-badminton-v210';
// 미리 받아 두는 건 첫 화면 두 개만 (아이콘·운영자 앱·다른 모임 파일은 쓸 때 저장돼요). 배포 때마다 모든 폰이 2MB씩 다시 받던 것 줄임
const FILES=['./start.html','./index.html'];
// 파일 하나가 실패해도 새 버전 설치는 끝나게 (아이폰에서 설치 실패로 예전 버전에 머무는 것 방지)
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(VERSION).then(c=>Promise.all(FILES.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const U=new URL(e.request.url);
  if(e.request.method!=='GET'||U.origin!==self.location.origin)return; // 실시간 서버 요청은 건드리지 않아요
  if(U.pathname==='/sw.js')return; // 버전 확인용 파일은 늘 서버에서 (저장본을 주면 새 버전을 못 알아채요, v198)
  // 서버에서 최신 파일을 먼저 받아요. 다만 신호가 약해 3초 넘게 걸리면 저장본을 먼저 보여 주고, 새 파일은 받는 대로 저장해 둬요
  const nav=e.request.mode==='navigate';
  const req=nav?new Request(e.request.url,{cache:'no-store',credentials:'same-origin'}):new Request(e.request,{cache:'no-cache'});
  const net=fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(VERSION).then(c=>c.put(e.request,cp)).catch(()=>{});}return r;});
  const saved=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(nav?caches.match(new URL(e.request.url).pathname.endsWith('start.html')?'./start.html':'./index.html'):undefined));
  e.respondWith(new Promise(done=>{
    let over=false;const fin=r=>{if(!over&&r){over=true;done(r);}};
    // 새 버전으로 다시 열 때(?_v=)는 저장본(예전 버전)을 먼저 보여 주지 않고 서버 응답을 기다려요 (v198)
    const t=nav&&U.searchParams.has('_v')?null:setTimeout(()=>saved().then(fin),3000);
    net.then(r=>{clearTimeout(t);fin(r);}).catch(()=>{clearTimeout(t);saved().then(r=>{if(r)fin(r);else if(!over){over=true;done(Response.error());}});});
  }));
  e.waitUntil(net.catch(()=>{}));
});
// 휴대폰 알림: 서버가 보낸 알림을 띄우고, 누르면 앱을 열어요
// v201: 알림 아이콘도 갤럭시·아이폰 똑같이 공통 셔틀콕 (아이폰은 원래 앱 아이콘을 써요)
const ICONS={};
self.addEventListener('push',e=>{
  let m={};try{m=e.data?e.data.json():{};}catch(_){m={t:'알림',b:e.data?e.data.text():''};}
  const code=String(m.u||'').split(/[/?]/)[1]||'';
  e.waitUntil(self.registration.showNotification(m.t||'알림',{body:m.b||'',icon:ICONS[code]||'/icon-app-192.png',badge:ICONS[code]||'/icon-app-192.png',tag:m.tag||undefined,renotify:!!m.tag,data:{u:m.u||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=new URL(e.notification.data&&e.notification.data.u||'./',self.location.origin).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{
    const c=L.find(w=>w.url.startsWith(self.location.origin));
    if(c){return c.navigate?c.navigate(url).then(w=>(w||c).focus()).catch(()=>c.focus()):c.focus();}
    return self.clients.openWindow(url);
  }));
});
