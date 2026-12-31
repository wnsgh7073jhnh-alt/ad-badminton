// 사용: node t.js <사이트폴더> · 가짜 서버(저장·충돌 검사 흉내) + 실제 화면을 눌러 시험
const http=require('http'),fs=require('fs'),path=require('path');const {chromium,webkit,devices}=require('playwright');
const ROOT=process.argv[2],PORT=+process.argv[3]||8280,OUT=process.env.SHOT||'/tmp/shot';fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,s)=>{let u=decodeURI(q.url.split('?')[0]);if(/^\/(addiction|wave|yonex|wings)$/.test(u))u='/index.html';const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});s.end(fs.readFileSync(f));});
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패',m);}};
const N=['케로로','기로로','김자강','나이스','김철수','홍길동','삐에로','이준호','김준호','어로어','거서어','호로로','가나다','라마바'];
(async()=>{await new Promise(r=>srv.listen(PORT,r));const Bs={c:await chromium.launch(),w:await webkit.launch().catch(e=>{console.log('웹킷 없음');return null;})};
const D={pc:{viewport:{width:1280,height:900}},galaxy:devices['Galaxy S9+'],tab:devices['Galaxy Tab S4'],iphone:devices['iPhone 14'],ipad:devices['iPad (gen 7)']};
await Promise.all(Object.entries(D).map(async([dv,d])=>{const {defaultBrowserType,...o}=d,B=(defaultBrowserType==='webkit'&&Bs.w)||Bs.c;
 let DB=null,V=0,fail=0,conflict=0;
 const mk=async(club,adm)=>{const x=await B.newContext({...o,deviceScaleFactor:o.deviceScaleFactor||2,serviceWorkers:'block'});
  await x.route(/^https?:\/\/(?!localhost)/,async r=>{const q=r.request(),u=q.url();
   if(/\/cup\.json/.test(u)){const H=()=>({ETag:'e'+V,'access-control-allow-origin':'*','access-control-expose-headers':'ETag','access-control-allow-headers':'*','access-control-allow-methods':'*'});
    if(q.method()==='PUT'){if(fail)return r.fulfill({status:500,headers:H(),body:'null'});const im=q.headers()['if-match'];if(im&&im!=='e'+V){conflict++;return r.fulfill({status:412,headers:H(),body:'null'});}await new Promise(z=>setTimeout(z,60));DB=JSON.parse(q.postData());V++;}
    return r.fulfill({status:200,headers:H(),contentType:'application/json',body:JSON.stringify(DB)});}
   r.fulfill({status:200,contentType:/\.js(\?|$)/.test(u)?'text/javascript':'application/json',body:/clubs\/wings\/settings/.test(u)?JSON.stringify({name:'WINGS',plan:'pro'}):u.includes('.json')?'null':''});});
  await x.addInitScript(()=>{window.UD_OFF=()=>true;});const p=await x.newPage();p.setDefaultTimeout(8000);p.er=[];p.dl=[];p.yes=true;p.on('pageerror',e=>p.er.push(e.message));p.on('dialog',a=>{p.dl.push(a.message());p.yes?a.accept():a.dismiss();});
  await p.goto(`http://localhost:${PORT}/${club}?c=${club}`);await p.waitForTimeout(900);
  await p.evaluate(({N,adm})=>{N.forEach((k,i)=>ROSTER[k]={lv:'D',g:'M',fixed:true});UI.mpass=true;UI.admin=adm;if(!adm){ME={n:'이준호',at:Date.now()};}UI.view='main';render();},{N,adm});return p;};
 for(const c of ['addiction','wave']){const p=await mk(c,true);await p.evaluate(()=>{UI.mtab='ops';render();});ok(!(await p.evaluate(()=>document.getElementById('app').innerHTML.includes("setPlay('cup')"))),dv+' '+c+' 안 보임');ok(!p.er.filter(e=>e!=='club settings loading').length,dv+c+p.er);await p.context().close();}
 const p=await mk('yonex',true),tap=async(q,s)=>q.locator('button:visible',{hasText:s}).first().click(),txt=q=>q.evaluate(()=>document.getElementById('app').innerText);
 const wide=async(q,w)=>ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),dv+' 가로 넘침 '+w);
 ok(!(await p.evaluate(()=>document.getElementById('topActions').innerText.includes('대진표'))),dv+' 위쪽 버튼 없음');await p.evaluate(()=>{UI.mtab='ops';render();});const pl=await p.evaluate(()=>S.play);await p.locator('.play-seg button',{hasText:'대진표'}).click();ok(!(await txt(p)).includes('모임 시작')&&await p.evaluate(()=>S.play)===pl,dv+' 모드 전환');await p.screenshot({path:`${OUT}/${dv}-0.png`});await tap(p,'대진표 만들기');
 await p.fill('#cupT','남자복식 B조');await p.locator('#cupT').blur();
 for(const x of N)await p.locator('.cup-names button',{hasText:x}).click();
 await p.fill('#cupA','외부인');await p.fill('#cupB','<b>손님');await p.locator('.cup-two button').click();
 await p.fill('#cupA','케로로');await p.fill('#cupB','새사람');await p.locator('.cup-two button').click();ok(p.dl.some(a=>a.includes('이미')),dv+' 중복 막기');
 await p.fill('#cupA','박대회');await p.fill('#cupB','최대회');await p.locator('.cup-two button').click();
 await p.waitForTimeout(400);ok(conflict===0,dv+' 빠르게 눌러도 충돌 없음 '+conflict);ok(DB.list[0].teams.length===9&&DB.list[0].t==='남자복식 B조',dv+' 9팀 저장 '+DB.list[0].teams.length);
 await wide(p,'참가팀');await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${OUT}/${dv}-1.png`,fullPage:true});
 await p.locator('.cup-teams .gx-del').last().click();await tap(p,'추첨해서');await p.waitForTimeout(300);
 let t=await txt(p);ok(t.includes('8강')&&t.includes('결승')&&!t.includes('부전승'),dv+' 8강');
 const score=async(i,a,b)=>{const k=p.locator('.cup-next .court').nth(i);await k.locator('input').nth(0).fill(a);await k.locator('input').nth(1).fill(b);await k.locator('button').click();};
 await score(0,'25','25');ok(p.dl.at(-1).includes('같은 점수'),dv+' 동점 막기');await p.locator('.cup-next input').nth(1).fill('18');await p.locator('.cup-next input').nth(1).press('Enter');
 for(let i=0;i<3;i++)await score(0,'25','2'+i);
 await score(0,'25','12');await score(0,'19','25');
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150);await p.screenshot({path:`${OUT}/${dv}-2.png`,fullPage:true});await wide(p,'대진표');
 await p.locator('.cup-m').first().click();await p.waitForTimeout(150);await p.screenshot({path:`${OUT}/${dv}-3.png`});await wide(p,'고치기 창');await tap(p,'닫기');
 await score(0,'25','20');await score(0,'25','23');t=await txt(p);ok(t.includes('우승')&&t.includes('준우승')&&t.includes('3위')&&t.includes('8/8경기'),dv+' 우승');
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${dv}-4.png`,fullPage:true});
 // 회원 화면: 보기만
 const m=await mk('yonex',false);await m.evaluate(()=>setMainTab('court'));await m.waitForTimeout(300);t=await txt(m);ok(t.includes('우승')&&!t.includes('다시 추첨')&&!t.includes('대진표 추가'),dv+' 회원 보기만');ok(await m.locator('.cup-s.me').count()>0,dv+' 내 팀 표시');ok(await m.locator('.cup-m[onclick]').count()===0,dv+' 회원 못 누름');await m.screenshot({path:`${OUT}/${dv}-5.png`,fullPage:true});
 // 1경기 승자 뒤집기 → 취소하면 그대로, 확인하면 뒤 경기 지움
 p.yes=false;await p.locator('.cup-m').first().click();await p.fill('#cupX','10');await p.fill('#cupY','25');await p.locator('.cup-box .primary').click();ok(Object.keys((await p.evaluate(()=>CUP.list[0].sc))).length===8,dv+' 취소');
 p.yes=true;await p.locator('.cup-box .primary').click();await p.waitForTimeout(300);ok(Object.keys(DB.list[0].sc).length===5,dv+' 뒤 경기 지움 '+Object.keys(DB.list[0].sc));
 // 두 기기 충돌
 DB.list[0].t='다른 기기';V++;const c0=p.dl.length;await score(0,'25','1');await p.waitForTimeout(500);ok(p.dl.slice(c0).some(a=>a.includes('다른 기기'))&&(await txt(p)).includes('다른 기기')&&DB.list[0].t==='다른 기기',dv+' 충돌 안내');
 fail=1;const c1=p.dl.length;await score(0,'25','1');await p.waitForTimeout(300);ok(p.dl.slice(c1).some(a=>a.includes('올리지 못했어요')),dv+' 실패 안내');fail=0;
 // 모든 팀 수: 부전승끼리 안 만남, 경기 수, 우승까지
 const r=await p.evaluate(()=>{const e=[];for(let k=2;k<=64;k++){const c={teams:Array.from({length:k},(_,i)=>({id:'t'+i})),third:1,sc:{}};let z=2;while(z<k)z*=2;c.slots=cupSeats(z).map(s=>s<=k?'t'+(s-1):'');
   if(new Set(c.slots.filter(Boolean)).size!==k)e.push(k+'자리');for(let i=0;i<z;i+=2)if(!c.slots[i]&&!c.slots[i+1])e.push(k+'빈');
   for(let g=0;g<200;g++){const m=cupTree(c).all.find(m=>m.a&&m.b&&!m.s);if(!m)break;c.sc[m.k]=Math.random()<.5?[25,3]:[3,25];}
   const T=cupTree(c),want=k-1+(k>=4?1:0);if(!T.R.at(-1)[0].w||T.all.filter(m=>m.s).length!==want||T.all.filter(m=>m.no).length!==want)e.push(k+'경기수');}return e;});ok(!r.length,dv+' 팀 수 '+r);
 await p.reload();await p.waitForTimeout(900);{const nav=()=>p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.textContent.trim()));await p.evaluate(()=>{UI.view='main';render();});await p.waitForTimeout(200);
  let L=await nav();ok(!L.includes('경기 운영')&&L.includes('실시간 코트')&&L.includes('다시 추첨')&&L.some(x=>x.includes('대진표 추가')),dv+' 시작되면 탭 숨김(새로고침 뒤에도)');await wide(p,'시작 화면');
  await p.locator('button',{hasText:'대진표 추가'}).click();ok((await txt(p)).includes('1. 대진표 이름')&&!(await nav()).includes('경기 운영'),dv+' 진행 중 대진표 추가');await p.locator('button',{hasText:'이 대진표 지우기'}).first().click();await p.waitForTimeout(100);ok((await p.evaluate(()=>CUP.list.length))===1&&(await txt(p)).includes('게임 리셋'),dv+' 추가한 것만 지움');
  p.yes=false;await p.locator('button',{hasText:'게임 리셋'}).click();ok(await p.evaluate(()=>CUP.list.length)===1,dv+' 리셋 취소');p.yes=true;
  const keep=JSON.parse(JSON.stringify(await p.evaluate(()=>CUP)));
  await p.locator('button',{hasText:'참가팀 고치기'}).click();await p.waitForTimeout(100);ok((await nav()).includes('경기 운영')&&(await txt(p)).includes('2. 참가팀 넣기'),dv+' 참가팀 고치기 → 경기 운영');
  await tap(p,'추첨해서');await p.waitForTimeout(100);ok(!(await nav()).includes('경기 운영')&&(await p.evaluate(()=>mainTab()))==='court',dv+' 추첨 → 실시간 코트');
  await p.locator('button',{hasText:'게임 리셋'}).click();await p.waitForTimeout(400);ok((await nav()).includes('경기 운영')&&(await txt(p)).includes('대회처럼')&&!(DB&&DB.list||[]).length,dv+' 리셋 → 서버에서도 지움');
  // 다 끝나면 탭이 다시 보임
  await p.evaluate(k=>{const c=k.list[0];for(let g=0;g<200;g++){const m=cupTree(c).all.find(m=>m.a&&m.b&&!m.s);if(!m)break;c.sc[m.k]=[25,3];}CUP=cupFix(k);CU.id=null;setMainTab('court');},keep);L=await nav();ok(L.includes('경기 운영')&&L.some(x=>x.includes('게임 리셋')),dv+' 끝나면 탭 다시 보임');
  await p.evaluate(()=>{const c=CUP.list[0];delete c.sc.th;CUP={list:[c]};cupPush();setMainTab('ops');});ok(await p.evaluate(()=>mainTab())==='court',dv+' 3·4위전 남으면 진행 중');await p.waitForTimeout(400);
  ok(await p.evaluate(()=>{const g=getComputedStyle(document.querySelector('.cup-next .tag')).backgroundColor;return g==='rgba(0, 0, 0, 0)';}),dv+' 색 없음');await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${OUT}/${dv}-6.png`,fullPage:true});
  const oth=await mk('yonex',true);ok(await oth.evaluate(()=>!mainTabsList().some(x=>x[0]==='ops')),dv+' 다른 관리자 기기도');await oth.context().close();
  await score(0,'25','7');await p.waitForTimeout(200);ok(JSON.stringify(DB.list[0].sc).includes('"th":[25,7]')&&(await nav()).includes('경기 운영'),dv+' 마지막 점수 뒤 탭');await p.evaluate(()=>setMainTab('ops'));}
 for(const w of ['자동 추첨','자율 게임']){const b=p.locator('.play-seg button',{hasText:w});if(await b.count()){await b.click();ok((await txt(p)).includes('모임 시작')&&!(await txt(p)).includes('대회처럼'),dv+' '+w+' 돌아가기');}}await p.evaluate(()=>setMainTab('court'));t=await txt(p);ok(t.includes('대회 대진표')&&t.includes('다시 추첨'),dv+' 관리자 실시간 코트');ok(await p.evaluate(()=>{const ns=Object.keys(ROSTER).slice(0,4);S.players=ns;S.phase='play';S.current={assign:{[ns[0]]:1,[ns[1]]:1,[ns[2]]:2,[ns[3]]:2},scores:{},rest:[]};render();const a=document.getElementById('app').innerText;return a.includes('대회 대진표')&&a.includes('게임 리셋 (처음부터')&&a.includes('게임 리셋 (이 대진표')&&!a.includes('대진표 추가');}),dv+' 게임 중에도 보임');ok(!p.er.length&&!m.er.length,dv+' 오류 '+p.er+m.er);await m.context().close();await p.context().close();}));
await Bs.c.close();if(Bs.w)await Bs.w.close();srv.close();console.log(n+'개 중 실패 '+bad);process.exit(bad?1:0);})();
