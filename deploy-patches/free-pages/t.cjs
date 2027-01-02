// 사용: node t.cjs <새 폴더> <옛 폴더>  · 가짜 서버로 화면을 실제로 눌러서 시험 (DEV=이름,… 으로 나눠 돌리기)
const http=require('http'),fs=require('fs'),path=require('path');const {chromium,webkit}=require('playwright');
const [NEW,OLD]=process.argv.slice(2),OUT=process.env.SHOT||'/tmp/v321/shots';fs.mkdirSync(OUT,{recursive:true});
const serve=R=>new Promise(r=>{const s=http.createServer((q,w)=>{let u=decodeURI(q.url.split('?')[0]);if(/^\/(addiction|wave|yonex|wings|demo)$/.test(u))u='/index.html';const f=path.join(R,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){w.writeHead(404);return w.end();}w.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});w.end(fs.readFileSync(f));});s.listen(0,()=>r(s.address().port));});
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패',m);}};
const D={galaxy:[360,740],s9:[320,658],iphone:[390,664],fold_out:[412,1000],fold7_p:[656,728],duo_out:[466,678],duo_in:[626,890],tabp:[712,1138],land:[844,390],fold7_l:[800,720],tabl:[1138,712],ipad:[810,1080],pc:[1280,900]};
const SEED=()=>{const N=['케로로','기로로','김자강','나이스','김철수','홍길동','삐에로','이준호','김준호','어로어','거서어','호로로','가나','다라','마바','사아','자차','카타','파하','구일'];UI.mpass=true;UI.admin=true;UI.view='main';UI.mtab='court';N.forEach((k,i)=>ROSTER[k]={lv:'D',g:i%4===3?'F':'M'});
 const as=k=>({[N[k]]:1,[N[k+1]]:1,[N[k+2]]:2,[N[k+3]]:2});S=newState();S.play='free';S.players=N.slice();S.courts=3;S.phase='play';S.rounds=[0,4,8].map((k,i)=>({assign:as(k),rest:[],scores:{1:25,2:12+i},at:1798900000000,court:i}));
 S.fq=[N.slice(12,16),['이준호','자차',null,null]];S.fqc=[null,1];const A={};for(let i=0;i<12;i++)A[N[i]]=Math.floor(i/2)+1;S.current={assign:A,cn:[0,1,2],nc:3,rest:[],scores:{}};save();render();};
(async()=>{const pn=await serve(NEW),po=await serve(OLD),c=await chromium.launch(),w=await webkit.launch().catch(()=>null);
const open=async(port,d,club)=>{const [W,H]=D[d],x=await c.newContext({viewport:{width:W,height:H},hasTouch:W<1200,isMobile:W<1200,serviceWorkers:'block'});
 await x.route(/^https?:\/\/(?!localhost)/,r=>r.fulfill({status:200,contentType:/\.js(\?|$)/.test(r.request().url())?'text/javascript':'application/json',body:/clubs\/wings\/settings/.test(r.request().url())?JSON.stringify({name:'WINGS',plan:'pro'}):r.request().url().includes('.json')?'null':''}));await x.route(/start\.html|\/login/,r=>r.fulfill({status:204,body:''}));
 const p=await x.newPage();p.er=[];p.on('pageerror',e=>{if(e.message!=='club settings loading')p.er.push(e.message);});await p.goto(`http://localhost:${port}/${club}?c=${club}`,{waitUntil:'commit'});await p.waitForFunction(()=>window.__APPOK===1,null,{polling:100,timeout:15000}).catch(async e=>{throw new Error(d+club+' '+p.url()+' '+p.er+await p.evaluate(()=>document.readyState))});await p.waitForTimeout(400);await p.evaluate(SEED);return p;};
const yes=async p=>{const b=p.locator('#udlg button').last();await b.waitFor({timeout:1500}).catch(()=>{});await p.waitForTimeout(350);if(await b.isVisible().catch(()=>false))await b.click();await p.waitForTimeout(60);};
await Promise.all(Object.keys(D).filter(d=>!process.env.DEV||process.env.DEV.split(',').includes(d)).map(async d=>{for(const club of (process.env.CLUBS||'yonex,addiction,wave,wings').split(',')){
 const t=d+' '+club,[W,H]=D[d],nar=W<760||H<=500,p=await open(pn,d,club);
 const see=()=>p.evaluate(()=>{const v=s=>[...document.querySelectorAll(s)].some(e=>e.offsetParent);return {nav:v('.fcp-nav'),end:v('.fc-end button'),q:v('.qcourt'),add:[...document.querySelectorAll('.fq button')].some(e=>e.offsetParent&&e.textContent.includes('대기 게임 만들기')),at:v('.fwaits'),rk:v('.fc-rk table'),pic:v('.live-box'),fin:v('.edit-rounds'),n:document.querySelectorAll('.fwaits .fwait').length,wide:document.documentElement.scrollWidth-innerWidth,clip:[...document.querySelectorAll('.fcp-nav button')].some(b=>b.scrollWidth>b.clientWidth+1),h:document.documentElement.scrollHeight};});
 const tab=k=>p.locator('.fcp-nav button').nth(k-1).click();
 let s=await see();ok(s.wide<=1,t+' 가로 넘침');
 if(!nar){ok(!s.nav&&s.end&&s.q&&s.at&&s.rk&&s.pic,t+' 넓은 화면은 한 화면 '+JSON.stringify(s));
  const o=await open(po,d,club);for(const [k,f] of Object.entries({fc:()=>{},free:()=>fcModify(),mid:()=>{S.current=null;save();render();},none:()=>{S.rounds=[];S.fq=[];SETCUR();}})){
   for(const q of [p,o]){await q.evaluate(()=>{window.SETCUR=()=>{const N=S.players,A={};for(let i=0;i<12;i++)A[N[i]]=Math.floor(i/2)+1;S.current={assign:A,cn:[0,1,2],nc:3,rest:[],scores:{}};save();render();};});await q.evaluate(f);await q.addStyleTag({content:'.cloud,#cloudState{visibility:hidden}*{animation:none!important;transition:none!important}'});}
   const g=q=>q.evaluate(()=>[...document.querySelectorAll('#app .card,#app .live-box,#app .fwaits,#app .fcourt,#app .court,#app h2,#app button,#app table')].filter(e=>e.offsetParent&&!e.closest('.fc-rk.none')).map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top+scrollY,r.width,r.height].map(Math.round).join()}).join(' '));
   const a=(await g(p)).split(' '),b=(await g(o)).split(' '),i=a.findIndex((v,i)=>v!==b[i]);ok(a.length===b.length&&i<0,`${t} ${k} 예전과 같은 자리 ${a.length}/${b.length} ${i}: ${a[i]} / ${b[i]}`);}
  await o.context().close();}
 else{
  ok(s.nav&&s.end&&!s.q&&!s.add&&s.at&&!s.rk&&s.pic&&s.fin&&s.n===20,t+' 1페이지 '+JSON.stringify(s));ok(!s.clip,t+' 버튼 글자 잘림');
  if(club==='yonex')await p.screenshot({path:`${OUT}/${d}_1.png`});
  ok(await p.evaluate(()=>{const n=document.querySelector('.fcp-nav').getBoundingClientRect(),c=document.querySelector('.fc-main').getBoundingClientRect(),l=document.querySelector('.live-box').getBoundingClientRect();return n.bottom<=c.top&&c.bottom<=l.top;}),t+' 순서');
  await p.evaluate(()=>scrollTo(0,900));await p.waitForTimeout(80);ok(await p.evaluate(()=>Math.abs(document.querySelector('.fcp-nav').getBoundingClientRect().top)<=1),t+' 내려도 버튼 보임');
  await tab(2);s=await see();ok(s.q&&s.add&&s.at&&!s.end&&!s.rk&&!s.pic&&!s.fin&&s.n===20,t+' 2페이지 '+JSON.stringify(s));ok(s.wide<=1,t+' 2 넘침');ok(await p.evaluate(()=>{const r=document.querySelector('.fc-main h2').getBoundingClientRect(),q=document.querySelector('.fq h2').getBoundingClientRect();return q.top>=0&&q.top<innerHeight;}),t+' 넘기면 처음부터');
  if(club==='yonex')await p.screenshot({path:`${OUT}/${d}_2.png`});
  await p.locator('.fwait:visible',{hasText:'카타'}).click();ok(await p.evaluate(()=>S.fq[1][2]==='카타'),t+' 2페이지에서 대기 넣기');
  await tab(3);s=await see();ok(s.rk&&!s.at&&!s.end&&!s.q&&!s.pic,t+' 3페이지 '+JSON.stringify(s));ok(s.wide<=1,t+' 3 넘침');ok(await p.evaluate(()=>[...document.querySelectorAll('.fc-rk h2')].map(e=>e.textContent).join()==='현재 순위,개인별 점수'),t+' 순위 두 표');
  if(club==='yonex')await p.screenshot({path:`${OUT}/${d}_3.png`});
  // 1페이지에서 참석자 누르기: 쉬는 사람은 들어가며 2페이지로, 이미 대기 중이면 자리 그대로
  await tab(1);await p.locator('.fwait:visible',{hasText:'파하'}).click();ok(await p.evaluate(()=>S.fq[1][3]==='파하'&&UI.fcp===2),t+' 1페이지에서 누르면 2페이지');
  await tab(1);const q0=await p.evaluate(()=>JSON.stringify(S.fq));await p.locator('.fwait:visible',{hasText:'가나'}).click();ok(await p.evaluate(q=>JSON.stringify(S.fq)===q&&UI.fcp===2,q0),t+' 대기 중인 사람은 그대로');
  // 밀어서 넘기기
  const sw=(a,b,dy=0)=>p.evaluate(([a,b,dy])=>{const e=document.querySelector('.fcp-nav'),T=(x,y)=>new Touch({identifier:1,target:e,clientX:x,clientY:y});e.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(a,300)],changedTouches:[T(a,300)]}));e.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(b,300+dy)]}));return UI.fcp;},[a,b,dy]);
  ok(await sw(250,100)===3&&await sw(250,100)===3&&await sw(100,250)===2&&await sw(100,250)===1&&await sw(250,150,90)===1&&await sw(10,200)===1,t+' 밀어 넘기기');
  // 게임 종료 → 대기 게임이 들어가고 페이지 유지
  await p.locator('button:visible',{hasText:'A코트 게임 종료'}).click();await yes(p);ok(await p.evaluate(()=>S.rounds.length===4&&S.current.assign['가나']===1&&UI.fcp===1),t+' 게임 종료');
  // 점수 수정은 통째로, 닫으면 돌아옴
  await p.evaluate(()=>openEdit(0));ok(!(await see()).nav,t+' 수정 화면');await p.evaluate(()=>closeEdit());ok((await see()).nav,t+' 수정 닫기');
  // 배정 화면
  await p.locator('button:visible',{hasText:'코트 배정 고치기'}).click();s=await see();ok(s.nav&&s.at&&!s.q&&!s.rk&&s.n===20,t+' 배정 1 '+JSON.stringify(s));
  await p.locator('.fcourt:not(.qcourt) .fslot.filled:visible').first().click();await p.locator('.fwait:visible',{hasText:'구일'}).click();ok(await p.evaluate(()=>S.current.slots[1][0]==='구일'&&UI.fcp===1),t+' 배정 넣기');
  await p.evaluate(()=>{S.fq=[[null,null,null,null]];render();});await tab(2);const sl=await p.evaluate(()=>JSON.stringify(S.current.slots));await p.locator('.fwait:visible',{hasText:'가나'}).click();ok(await p.evaluate(v=>S.fq[0][0]==='가나'&&JSON.stringify(S.current.slots)===v,sl),t+' 배정 2페이지는 대기로');
  s=await see();ok(s.q&&s.at&&!(await p.locator('button:visible',{hasText:'배정 완료'}).count()),t+' 배정 2');await tab(1);await p.locator('button:visible',{hasText:'배정 완료'}).click();ok(await p.evaluate(()=>isFc(S.current)),t+' 배정 완료');
  // 코트가 모두 빈 중간 화면, 순위 없는 첫 게임
  await p.evaluate(()=>{S.current=null;save();render();});s=await see();ok(s.nav&&s.at&&!s.q,t+' 중간 1');await tab(2);s=await see();ok(s.q&&s.at,t+' 중간 2');
  await p.evaluate(()=>{const A={};for(let i=0;i<4;i++)A[S.players[i]]=Math.floor(i/2)+1;S.rounds=[];S.current={assign:A,cn:[0],nc:1,rest:[],scores:{}};save();render();});await tab(3);ok(await p.evaluate(()=>document.querySelector('.fc-rk').innerText.includes('아직 끝난 경기가 없어요')),t+' 빈 순위');
  // 다른 모드는 그대로 + 새 게임은 1페이지부터
  await p.evaluate(()=>{S.play='auto';S.current={assign:S.current.assign,rest:[],scores:{}};render();});ok(!(await see()).nav,t+' 자동 추첨은 그대로');await p.evaluate(()=>{S=newState();render();});ok(await p.evaluate(()=>UI.fcp===1),t+' 새 게임 1페이지');
 }
 ok(!p.er.length,t+' 오류 '+p.er);await p.context().close();}}));
console.log(`${n}개 중 실패 ${bad}${w?'':' (사파리 엔진 없음)'}`);process.exit(bad?1:0);})();
