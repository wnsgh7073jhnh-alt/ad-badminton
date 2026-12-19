// 오프라인 지원: 한 번 열면 인터넷 없이도 실행돼요. 파일을 고치면 VERSION 숫자를 올려 주세요 (index.html의 APP_VER도 같이).
const VERSION='ad-badminton-v245';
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
  // v226: 화면 주소는 ?뒤를 뗀 주소로 저장해요 (새로고침용 ?_v=마다 550KB씩 쌓이던 문제)
  const key=nav?new Request(U.origin+U.pathname):e.request;
  // v241: 화면 파일(HTML)은 끝(</html>)까지 다 받았는지 확인한 뒤에만 보여 주고 저장해요.
  // 배포 순간이나 신호가 끊겨 중간까지만 받은 파일은 버리고 저장본(또는 한 번 더 받기)으로 열어요 (빈 화면·'ADDICTION' 머리만 나오던 문제)
  const whole=r=>{if(!nav||!r||!r.ok||!/text\/html/i.test(r.headers.get('content-type')||''))return Promise.resolve(r);
    return r.text().then(t=>{if(!/<\/html>\s*$/i.test(t))throw new Error('incomplete html');
      const h=new Headers();['content-type','cache-control','last-modified','etag'].forEach(k=>{const v=r.headers.get(k);if(v)h.set(k,v);});
      return new Response(t,{status:r.status,statusText:r.statusText,headers:h});});};
  const get=()=>fetch(req).then(whole);
  const net=get().catch(err=>nav?get():Promise.reject(err)).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(VERSION).then(c=>c.put(key,cp)).catch(()=>{});}return r;});
  const saved=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(nav?caches.match(new URL(e.request.url).pathname.endsWith('start.html')?'./start.html':'./index.html'):undefined));
  e.respondWith(new Promise(done=>{
    let over=false;const fin=r=>{if(!over&&r){over=true;done(r);}};
    // 새 버전으로 다시 열 때(?_v=)는 저장본(예전 버전)을 먼저 보여 주지 않고 서버 응답을 기다려요 (v198)
    const t=nav&&U.searchParams.has('_v')?null:setTimeout(()=>saved().then(fin),3000);
    // v226: 서버가 오류 화면(5xx 등)을 주면 저장해 둔 앱을 먼저 보여 줘요
    net.then(r=>{clearTimeout(t);if(nav&&r&&!r.ok)return saved().then(x=>fin(x||r));fin(r);}).catch(()=>{clearTimeout(t);saved().then(r=>{if(r)fin(r);else if(!over){over=true;done(Response.error());}});});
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
    // v226: 알림이 가리키는 모임 화면을 먼저 찾고, 없으면 운영자 앱이 아닌 창을 써요 (열려 있던 운영자 앱 창이 바뀌던 문제)
    const path=new URL(url).pathname,mine=L.filter(w=>w.url.startsWith(self.location.origin));
    const c=mine.find(w=>new URL(w.url).pathname===path)||mine.find(w=>!/\/admin(\.html)?$/.test(new URL(w.url).pathname));
    if(c){return c.navigate?c.navigate(url).then(w=>(w||c).focus()).catch(()=>c.focus()):c.focus();}
    return self.clients.openWindow(url);
  }));
});
