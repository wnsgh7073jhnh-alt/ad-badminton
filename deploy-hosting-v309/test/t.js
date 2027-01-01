// 사용: node t.js <새 폴더> <예전 폴더> <기기> [off]  · 실제 서버 설정과 같은 값으로 v306 → v307 이어 쓰기 + 모든 화면
const http=require('http'),fs=require('fs'),path=require('path');const {chromium,devices}=require('playwright');
const [,,NEW,OLD,DV,OFF]=process.argv;const OUT='/tmp/shot';fs.mkdirSync(OUT,{recursive:true});let ROOT=OLD;const ver=d=>fs.readFileSync(d+'/index.html','utf8').match(/APP_VER='(v\d+)'/)[1],VO=ver(OLD),VN=ver(NEW);
const srv=http.createServer((q,s)=>{let u=decodeURI(q.url.split('?')[0]);if(/^\/[a-z]+\/login$/.test(u))u='/start.html';else if(/^\/(addiction|wave|yonex|wings)$/.test(u))u='/index.html';const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'text/javascript':'application/octet-stream'});s.end(fs.readFileSync(f));});
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패',DV,m);}};
const all=(t,o)=>Object.fromEntries(t.split(' ').map(k=>[k,o]));
const SET={addiction:{name:'ADDICTION',status:'active',femaleOffset:1,adminEnabled:true,features:{...all('checkin fines freePlay memberLogin posts roles swap',true),...all('arriveApprove attendTools flowPlay home paid raffle teamMode',false)}},
 wave:{name:'TEAM WAVE',plan:'test',status:'active',femaleOffset:1,adminEnabled:true,features:{...all('arriveApprove attendTools checkin femaleAdj flowPlay freePlay home memberLogin mvp posts push raffle roles swap teamMode',true),...all('deuce fines paid',false)}}};
const ON={addiction:{...SET.addiction,features:{...SET.addiction.features,...all('arriveApprove attendTools flowPlay home paid dayPaid raffle teamMode mvp push',true)}},wave:{...SET.wave,features:{...SET.wave.features,paid:true,dayPaid:true}}};
const ROOM={addiction:'addiction-crew',wave:'team-wave'},KP={addiction:'badminton-',wave:'wave-badminton-'};
const N=['케로로','기로로','김자강','나이스','김철수','홍길동','삐에로','이준호','김준호','어로어','거서어','호로로'];
const DEV={pc:{viewport:{width:1280,height:900}},galaxy:devices['Galaxy S9+'],tab:devices['Galaxy Tab S4'],iphone:devices['iPhone 14']}[DV];
(async()=>{await new Promise(r=>srv.listen(0,r));const PORT=srv.address().port,B=await chromium.launch();const {defaultBrowserType,...o}=DEV;
await Promise.all(['addiction','wave'].map(async c=>{for(const who of ['admin','member']){
 const DEC=new Date(2026,11,2,10).getTime();const DB={clubs:{[c]:{settings:SET[c]}},rooms:{[ROOM[c]]:{paid:{names:{'케로로':DEC,'기로로':DEC},since:DEC}}}},writes=[],calls=[];let role=who==='admin'?'a':'m';
 const x=await B.newContext({...o,deviceScaleFactor:1,serviceWorkers:'block'});
 await x.route(/^https?:\/\/(?!localhost)/,async r=>{const q=r.request(),u=new URL(q.url()),J=b=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:JSON.stringify(b)});
  if(/firebasedatabase/.test(u.host)){const ps=decodeURIComponent(u.pathname).replace(/\.json$/,'').split('/').filter(Boolean);if(q.method()==='GET'){if((q.headers().accept||'').includes('event-stream'))return r.fulfill({status:204,body:''});let v=DB;for(const k of ps)v=v==null?null:v[k];return J(v??null);}
   if(q.method()==='OPTIONS')return J(null);writes.push(q.method()+' '+ps.join('/'));let v=DB;for(const k of ps.slice(0,-1))v=v[k]=v[k]&&typeof v[k]==='object'?v[k]:{};if(q.method()==='DELETE')delete v[ps.at(-1)];else{let b=JSON.parse(q.postData()||'null');v[ps.at(-1)]=q.method()==='PATCH'?{...(v[ps.at(-1)]||{}),...b}:b;}return J(v[ps.at(-1)]??null);}
  if(/securetoken|identitytoolkit/.test(u.host))return J({idToken:'t',refreshToken:'r',expiresIn:'36000',localId:'u1',id_token:'t',refresh_token:'r',expires_in:'36000',user_id:'u1'});
  if(/cloudfunctions/.test(u.host)){let b={};try{b=JSON.parse(q.postData()||'{}');}catch(e){}calls.push(b);if(b.a==='me')return J({ok:true,locked:false,role,n:role==='m'?'이준호':null});if(b.a==='reqs')return J({ok:true,inv:null,reqs:[]});if(b.a==='recover')return J({ok:true,list:[]});
   if(b.a==='feats'){DB.clubs[c].settings={...DB.clubs[c].settings,features:{...DB.clubs[c].settings.features,...b.on}};return J({ok:true,settings:DB.clubs[c].settings});}return J({ok:true});}
  return r.fulfill({status:200,contentType:/\.js/.test(u.pathname)?'text/javascript':'text/css',body:''});});
 await x.addInitScript(({k,who,N})=>{if(localStorage.getItem('seeded'))return;localStorage.setItem('seeded','1');if(who==='admin'){localStorage.setItem(k+'adminsess-v1',Date.now()+'|0');localStorage.setItem(k+'pass-v1','1');}else localStorage.setItem(k+'me-v1',JSON.stringify({n:'이준호',at:Date.now()}));const R={};N.forEach((n,i)=>R[n]={lv:'NDCBAS'[i%6],g:i%3?'M':'F',fixed:true,ph:'0100000'+(1000+i)});localStorage.setItem(k+'roster-v1',JSON.stringify(R));},{k:KP[c],who,N});
 const p=await x.newPage();const er=[],dl=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',a=>{dl.push(a.message());a.accept();});const T=c+' '+who,go=async()=>{await p.goto(`http://localhost:${PORT}/${c}?c=${c}`);await p.waitForTimeout(900);};
 ROOT=OLD;await go();await p.waitForTimeout(500);ok((await p.evaluate(()=>APP_VER))===VO,T+' 예전 시작');
 // 예전 버전에서 경기 진행 중 (한 라운드 저장 + 두 번째 진행)
 if(who==='admin')await p.evaluate(N=>{S.attend=N.slice();S.players=N.slice();N.forEach((n,i)=>S.info[n]={...ROSTER[n],tm:i%2?'A':'B'});S.phase='play';try{draw();}catch(e){console.log(e);}save();},N);
 const before=await p.evaluate(()=>({S:JSON.stringify({p:S.players,ph:S.phase,c:S.current,r:S.rounds}),me:JSON.stringify(ME),adm:UI.admin,ro:Object.keys(ROSTER).length}));
 if(!p._w)p._w=1;await new Promise(r=>setTimeout(r,OLDWAIT()));ROOT=NEW;await go();await p.waitForTimeout(400);
 const after=await p.evaluate(()=>({v:APP_VER,S:JSON.stringify({p:S.players,ph:S.phase,c:S.current,r:S.rounds}),me:JSON.stringify(ME),adm:UI.admin,ro:Object.keys(ROSTER).length,url:location.pathname}));
 ok(after.v===VN,T+' 새 버전');ok(after.S===before.S,T+' 경기 이어짐');ok(after.me===before.me&&after.adm===before.adm&&after.url==='/'+c,T+' 로그인 유지 '+JSON.stringify([before.adm,after.adm,after.url]));ok(after.ro===before.ro&&after.ro===12,T+' 명단 유지');
 if(who==='admin')ok(JSON.parse(after.S).ph==='play'&&!!JSON.parse(after.S).c,T+' 진행 중 상태');
 const scan=async(tag)=>{const views=await p.evaluate(()=>{const L=[];L.push(['main','court']);if(UI.admin)L.push(['main','ops']);L.push(['main','people']);if(feat('home'))L.push(['home']);L.push(['posts']);if(feat('raffle'))L.push(['raffle']);if(UI.admin)L.push(['notice'],...['pay','members','data','feats'].filter(t=>t!=='pay'||feat('paid')).map(t=>['admin',t]));return L;});
  for(const [v,t] of views){await p.evaluate(([v,t])=>{UI.view=v;if(v==='main'){UI.mtab=t;try{setMainTab(t);}catch(e){}}if(v==='admin')UI.adminTab=t;render();scrollTo(0,0);},[v,t||'']);await p.waitForTimeout(150);
   const r=await p.evaluate(()=>({w:document.documentElement.scrollWidth-innerWidth,l:document.getElementById('app').innerText.length}));ok(r.w<=1,`${T} ${tag} ${v}/${t||''} 가로 넘침 ${r.w}`);ok(r.l>20,`${T} ${tag} ${v}/${t||''} 빈 화면`);
   if(DV==='galaxy'||DV==='pc')await p.screenshot({path:`${OUT}/${DV}-${c}-${who}-${tag}-${v}${t||''}.png`});}};
 await scan('지금');
 if(who==='admin'){const f=await p.evaluate(()=>{UI.view='admin';UI.adminTab='feats';render();return {t:document.getElementById('app').innerText,skin:skinSelf(),bg:getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),fo:F_OFFSET};});ok(f.t.includes('대회 대진표')&&f.t.includes('월 회비 + 참석비')&&f.t.includes('홈 게시판')&&f.t.includes('모임 로고 · 테마'),T+' 기능 설정');ok(f.bg===(c==='wave'?'#0b5394':'#6e1233'),T+' 원래 테마 색 '+f.bg);
  await p.evaluate(()=>skinOpen());await p.waitForTimeout(400);ok((await p.evaluate(()=>document.getElementById('skinPick').innerText)).includes('원래 테마'),T+' 테마 창');await p.evaluate(()=>skinClose());
  await p.evaluate(()=>{UI.view='admin';UI.adminTab='members';render();});await p.waitForTimeout(500);ok(calls.some(b=>b.a==='recover'),T+' 찾기용 이메일');if(c==='wave')ok(calls.some(b=>b.a==='reqs'),T+' 초대 카드');
  ok(!writes.some(w=>/dues/.test(w)&&!/dues/.test('')&&/2027-01/.test(w)),T+' 1월로 안 옮김');}
 // 모두 켠 상태
 DB.clubs[c].settings=ON[c];await go();await p.waitForTimeout(1200);await scan('모두켬');
 const g=await p.evaluate(()=>({home:feat('home'),paid:feat('paid'),day:feat('dayPaid'),cup:CUP_ON(),team:feat('teamMode'),flow:feat('flowPlay'),raf:feat('raffle'),mvp:feat('mvp'),push:feat('push'),sb:feat('scoreboard'),ck:feat('arriveApprove')}));ok(Object.values(g).every(Boolean),T+' 모두 켜짐 '+JSON.stringify(g));
 if(who==='admin'){const D=DB.rooms[ROOM[c]].dues||{};ok(D['2026-12']&&Object.keys(D['2026-12']).length===2&&!D['2027-01']&&D._mig,T+' 예전 입금 12월로 '+JSON.stringify(Object.keys(D)));ok(Object.keys(DB.rooms[ROOM[c]].paid.names).length===2,T+' 예전 입금 기록 그대로');
  await p.evaluate(()=>toggleDues('케로로',ymKey()));await p.waitForTimeout(200);ok(DB.rooms[ROOM[c]].dues[await p.evaluate(()=>ymKey())],T+' 월 회비 누르기');}
 ok(!er.length,T+' 오류 '+er.slice(0,3));const odd=dl.filter(d=>/못했|실패/.test(d));ok(!odd.length,T+' 안내 '+odd.slice(0,2));await x.close();}}));
console.log(DV,`${n-bad}/${n} 통과`);await B.close();srv.close();process.exit(bad?1:0);})();
// 두 모임이 한 서버 폴더를 바꿔 가며 쓰므로 둘 다 예전 버전 화면을 연 뒤에 새 폴더로
function OLDWAIT(){return 1500;}
