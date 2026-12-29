// 사용: node t.js <사이트폴더> [포트] [모든모임이면 all] · 가짜 서버, 실제 화면을 눌러서 시험
const http=require('http'),fs=require('fs'),path=require('path');const {chromium,webkit,devices}=require('playwright');
const ROOT=process.argv[2],PORT=+process.argv[3]||8279,ALL=process.argv[4]==='all',OUT=process.env.SHOT||'/tmp/shot';fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,s)=>{let u=decodeURI(q.url.split('?')[0]);if(/^\/(addiction|wave|yonex|wings|demo)$/.test(u))u='/index.html';const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});s.end(fs.readFileSync(f));});
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패',m);}};
const N=['케로로','기로로','김자강','나이스','김철수','홍길동','삐에로','이준호','김준호','어로어','거서어','호로로','가나','다라','마바','사아'];
const seed=`(N)=>{UI.mpass=true;UI.admin=true;UI.view='main';UI.mtab='court';N.forEach((k,i)=>ROSTER[k]={lv:'D',g:i%4===3?'F':'M'});CHECKIN&&0;
 S=newState();S.play='free';S.players=N.slice();S.courts=3;S.phase='play';S.fq=[];S.current={free:true,assign:{},rest:[],scores:{},nc:3,slots:{1:N.slice(0,2),2:N.slice(2,4),3:N.slice(4,6),4:N.slice(6,8),5:N.slice(8,10),6:N.slice(10,12)}};save();render();}`;
(async()=>{await new Promise(r=>srv.listen(PORT,r));const Bs={c:await chromium.launch(),w:await webkit.launch().catch(()=>null)};
const D={pc:{viewport:{width:1280,height:900}},galaxy:devices['Galaxy S9+'],tab:devices['Galaxy Tab S4'],iphone:devices['iPhone 14'],ipad:devices['iPad (gen 7)']};
const clubs=(process.env.CLUBS||'yonex,wings,addiction,wave').split(',');
for(const [dn,d] of Object.entries(D).filter(e=>!process.env.DEV||process.env.DEV.split(',').includes(e[0]))){for(const club of clubs){
 const t=dn+' '+club,{defaultBrowserType,...o}=d,B=(defaultBrowserType==='webkit'&&Bs.w)||Bs.c,x=await B.newContext({...o,serviceWorkers:'block'});
 await x.route(/^https?:\/\/(?!localhost)/,r=>r.fulfill({status:200,contentType:/\.js(\?|$)/.test(r.request().url())?'text/javascript':'application/json',body:/clubs\/wings\/settings/.test(r.request().url())?JSON.stringify({name:'WINGS',plan:'pro'}):r.request().url().includes('.json')?'null':''}));
 const p=await x.newPage(),er=[],dl=[];let dlg=()=>true;p.on('pageerror',e=>er.push(e.message));p.on('dialog',a=>{dl.push(a.message());dlg(a)===false?a.dismiss():a.accept();});
 await p.goto(`http://localhost:${PORT}/${club}?c=${club}`);await p.waitForTimeout(1000);
 const on=ALL||!['addiction','wave'].includes(club),txt=()=>p.evaluate(()=>document.getElementById('app').innerText);
 const st=()=>p.evaluate(()=>({r:S.rounds,c:S.current&&{a:S.current.assign,cn:S.current.cn,nc:S.current.nc,s:S.current.scores,rest:S.current.rest,free:S.current.free},fq:S.fq,fqc:S.fqc}));
 const tap=s=>p.locator('button:visible',{hasText:s}).first().click();
 await p.evaluate(`(${seed})(${JSON.stringify(N)})`);
 await tap('배정 완료');let s=await st();ok(s.c&&Object.keys(s.c.a).length===12,t+' 배정');
 if(!on){const a=await txt();ok(a.includes('1라운드 추첨 결과')&&a.includes('1라운드 점수 저장')&&!a.includes('A코트 게임 종료')&&!a.includes('들어갈 코트'),t+' 예전 화면 그대로');
  await p.evaluate(()=>{S.fq=[['가나','다라','마바','사아']];for(let i=1;i<7;i++)S.current.scores[i]=i%2?25:20;save();render();});await tap('1라운드 점수 저장');ok((await st()).r.length===1,t+' 라운드 저장');await tap('2라운드 코트 배정');s=await st();
  ok(await p.evaluate(()=>S.current.slots[1][0]==='가나'&&S.fq.length===0),t+' 대기 1번이 A코트');ok(!er.length,t+' 오류 '+er);await x.close();continue;}
 let a=await txt();for(const c of 'ABC')ok(a.includes(c+'코트 게임 종료'),t+' '+c+' 버튼');
 // 대기 게임 화면에서 만들기: 대기1 = 쉬는 4명, 대기2 = 경기 중인 사람 포함
 await tap('+ 대기 게임 만들기');for(const w of N.slice(12))await p.locator('.fwait',{hasText:w}).first().click();
 await tap('+ 대기 게임 만들기');for(const w of ['이준호','나이스','김준호','김자강'])await p.locator('.fwait',{hasText:w}).first().click();
 s=await st();ok(JSON.stringify(s.fq[0])===JSON.stringify(N.slice(12)),t+' 대기1 '+JSON.stringify(s.fq));ok(s.fq[1].every(Boolean),t+' 대기2');
 // 대기1을 B코트 대기로
 await p.locator('.fq-wait select').nth(0).selectOption('1');s=await st();ok(s.fqc[0]===1,t+' B코트 대기 저장');ok((await p.locator('.fq-wait select').nth(0).inputValue())==='1',t+' 선택 표시');
 if(club==='yonex')await p.screenshot({path:`${OUT}/${dn}.png`,fullPage:true});
 const wide=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(wide<=1,t+' 가로 넘침 '+wide);
 // A 종료 (점수 없이): 대기1은 B 대기, 대기2는 경기 중 → A는 비어야 함
 await tap('A코트 게임 종료');s=await st();ok(s.r.length===1&&s.r[0].court===0&&s.r[0].ns===1,t+' A 기록');ok(!s.c.cn.includes(0)&&s.fq.length===2,t+' A 빈 코트 '+JSON.stringify(s.c.cn));
 a=await txt();ok(a.includes('빈 코트')&&a.includes('이준호 님이 B코트')||a.includes('빈 코트'),t+' 빈 코트 표시');ok(a.includes('B코트')&&a.includes('C코트 게임 종료'),t+' 코트 이름 유지');
 // B: 점수 한쪽만 → 막힘, 다 넣으면 끝나고 대기1이 B로
 const court=c=>p.locator('.court',{has:p.locator('.court-title',{hasText:c+'코트'})});
 await court('B').locator('input').nth(0).fill('25');const r0=(await st()).r.length;await tap('B코트 게임 종료');ok((await st()).r.length===r0,t+' 한쪽 점수 막힘');
 await court('C').locator('input').nth(0).fill('11');
 await court('B').locator('input').nth(1).fill('18');dlg=()=>false;await tap('B코트 게임 종료');ok((await st()).r.length===r0,t+' 취소');dlg=()=>true;await tap('B코트 게임 종료');s=await st();
 ok(s.r.length===2&&s.r[1].court===1&&s.r[1].scores[1]===25&&s.r[1].scores[2]===18,t+' B 점수');
 ok(s.c.cn.join()==='1,2'&&N.slice(12).every(w=>[1,2].includes(s.c.a[w])),t+' 대기1→B '+JSON.stringify(s.c));ok(s.c.s[3]===11,t+' C 점수 유지');ok(s.fq.length===1,t+' 대기 하나 남음');
 ok(s.fqc.length===1&&s.fqc[0]==null,t+' 지정 같이 정리');
 // C 종료 → 김준호가 나오면 대기2(4명 모두 쉼)가 방금 끝난 C코트로
 await court('C').locator('input').nth(1).fill('25');await tap('C코트 게임 종료');s=await st();ok(s.c.cn.join()==='1,2'&&s.c.a['이준호']===3&&s.fq.length===0,t+' 대기2→방금 끝난 C '+JSON.stringify(s.c));
 // 배정 고치기 → 그대로 완료: 점수 유지
 await court('B').locator('input').nth(0).fill('7');await tap('코트 배정 고치기');s=await st();ok(s.c.free===true,t+' 고치기');await tap('배정 완료');s=await st();ok(s.c.cn.join()==='1,2'&&s.c.s[1]===7&&s.c.nc===3,t+' 고친 뒤 점수 '+JSON.stringify(s.c));
 // 같은 사람이 두 번 없음 + 이탈: A코트 경기만 취소
 await p.evaluate(()=>markLeft(S.players.indexOf('이준호')));s=await st();ok(s.c.cn.join()==='1'&&s.c.s[1]===7&&!s.c.rest.includes('이준호'),t+' 이탈 '+JSON.stringify(s.c));
 // 빈 코트에 직접 넣기
 await p.evaluate(()=>{S.fq=[['케로로','기로로','김철수','홍길동']];S.fqc=[null];save();render();});await tap('대기 1 넣기');s=await st();ok(s.c.cn.join()==='0,1'&&s.c.a['케로로']===1,t+' 직접 넣기');
 // 준호님 사진: B 종료, 대기2(B코트 대기)의 김철수가 C에서 경기 중
 const keep=await p.evaluate(()=>JSON.stringify(S));
 await p.evaluate(()=>{const A={'삐에로':1,'어로어':1,'홍길동':2,'호로로':2,'케로로':3,'기로로':3,'거서어':4,'김철수':4};S.left={};S.current={assign:A,cn:[1,2],nc:3,rest:[],scores:{1:15,2:25}};S.fq=[[null,null,null,null],['김자강','김철수','호로로','어로어']];S.fqc=[null,1];save();render();});
 const r5=(await st()).r.length;dl.length=0;a=await txt();ok(a.includes('준비됐어요')===false&&a.includes('김철수 님이 C코트'),t+' 대기 칸 이유');
 await tap('B코트 게임 종료');ok(dl[0].includes('대기 2: 김철수 님이 C코트에서 아직 경기 중이에요')&&dl[0].includes('저절로'),t+' 확인 창 '+dl[0]);
 s=await st();ok(s.c.cn.join()==='2'&&s.r.length===r5+1,t+' B 비움');if(club==='yonex')await p.screenshot({path:`${OUT}/why_${dn}.png`,fullPage:true});
 ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,t+' 이유 표시 가로 넘침');
 const mid=await p.evaluate(()=>JSON.stringify(S));
 ok((await txt()).includes('끝나면 대기 2번이 B코트에 들어가요'),t+' 같이 들어갈 게임 표시');dl.length=0;await tap('C코트 게임 종료');ok(dl[0].includes('비어 있던 B코트에 바로 들어가요'),t+' C 확인 창 '+dl[0]);s=await st();ok(s.c&&s.c.cn.join()==='1'&&s.c.a['김철수']===1&&s.fq.length===1,t+' C 끝나면 대기2→B '+JSON.stringify(s));
 await p.evaluate(x=>{S=JSON.parse(x);save();render();},mid);await p.locator('.qcourt .fslot',{hasText:'김철수'}).click();await p.locator('.fwait',{hasText:'이준호'}).first().click();
 await tap('지금 B코트에 넣기');s=await st();ok(s.c.cn.join()==='1,2'&&s.c.a['이준호']===1&&s.fq.length===1,t+' 바꿔 넣기 '+JSON.stringify(s.c));
 await p.evaluate(x=>{S=JSON.parse(x);save();render();},keep);
 // 회원에게 보이는 값
 const snap=await p.evaluate(async()=>{S.fq=[['김자강','나이스','김준호','어로어'],['거서어',null,null,null]];S.fqc=[1,null];return normRemote(JSON.parse(JSON.stringify(await buildSnapshot())));});
 ok(snap.fc===1&&snap.done===3&&snap.queue.length===1&&snap.qc[0]===1&&snap.courts[1].name==='B코트',t+' 공유 '+JSON.stringify([snap.done,snap.qc]));
 const mem=await p.evaluate(d=>{const A=UI.admin;UI.admin=false;const h=liveSection(d,false)+myStatus(d,'나이스');UI.admin=A;return h;},snap);ok(mem.includes('대기 1 · B코트 대기')&&mem.includes('<b>B코트</b>가 비면')&&mem.includes('끝난 경기 3'),t+' 회원 화면');
 // 모든 코트 종료 → 남은 대기 없으면 저장 완료 화면, 지난 경기로 돌아가기
 await p.evaluate(()=>{S.fq=[];S.fqc=[];for(let i=1;i<5;i++)S.current.scores[i]=i%2?25:20;save();render();});await tap('모든 코트 한꺼번에 종료');s=await st();ok(!s.c&&s.r.length===5,t+' 모두 종료');
 a=await txt();ok(a.includes('5경기 저장 완료'),t+' 저장 화면');await tap('5번째 경기로 돌아가기');a=await txt();ok(a.includes('5번째 경기 점수 다시 입력')&&a.includes('B코트'),t+' 돌아가기');await tap('5번째 경기 점수 저장');s=await st();ok(s.r[4].court===1&&s.r[4].at,t+' 코트 기억');
 // 대기 지정이 다음 코트 배정에도 반영
 await p.evaluate(()=>{S.fq=[['케로로','기로로','김철수','홍길동'],['김자강','나이스','김준호','어로어']];S.fqc=[2,null];save();render();});await tap('코트 배정');ok(await p.evaluate(()=>S.current.slots[5][0]==='케로로'&&S.current.slots[1][0]==='김자강'&&S.fq.length===0),t+' 배정 때 지정 코트');
 await tap('배정 완료');s=await st();ok(s.c.cn.join()==='0,2',t+' 가운데 빈 코트 이름 '+s.c.cn);
 await tap('모든 경기 종료');ok(await p.evaluate(()=>S.phase==='done'),t+' 종료');
 ok(!er.filter(e=>e!=='club settings loading').length,t+' 오류 '+er.join('|'));await x.close();}}
for(const b of Object.values(Bs))if(b)await b.close();srv.close();console.log(n+'개 중 실패 '+bad+(Bs.w?'':' (사파리 엔진 없음)'));process.exit(bad?1:0);})();
