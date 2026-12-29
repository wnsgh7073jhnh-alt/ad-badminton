// 요금제·모임별: 게임 모드 줄, 요금제 안내 창, 기능 설정, 서버 계산이 서로 맞는지. node plan.js <폴더>
const http=require('http'),fs=require('fs'),path=require('path');const {chromium,devices}=require('playwright');const ROOT=process.argv[2];
const C=require(path.resolve(ROOT,'functions/clubs.js'));
const srv=http.createServer((q,s)=>{let u=decodeURI(q.url.split('?')[0]);if(/^\/[a-z]+$/.test(u))u='/index.html';const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});s.end(fs.readFileSync(f));});
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패',m);}};
const base={name:'T',adminId:'X'},day=864e5;
const cases=[['yonex',{...base,plan:'pro',features:{raffle:true}},1],['wings',{...base,plan:'pro',features:{home:true}},1],['wings',{...base,plan:'pro',features:{cup:false}},0],
 ['wings',{...base,plan:'standard',features:{checkin:true}},0],['wings',{...base,plan:'standard',features:{cup:true}},0],['wings',{...base,plan:'free',features:{}},0],
 ['wings',{...base,plan:'pro',expiresAt:Date.now()-9*day,features:{}},0],['wings',{...base,features:{checkin:true}},1],['addiction',{...base,features:{home:false}},0],['addiction',{...base,features:{cup:true}},1],['wave',{...base,features:{home:true}},0],['wave',{...base,features:{cup:true}},1],['wave',null,0],['yonex',null,1]];
(async()=>{await new Promise(r=>srv.listen(8311,r));const b=await chromium.launch();
await Promise.all(cases.map(async([c,s,want],i)=>{const t=c+' '+JSON.stringify(s&&{p:s.plan,f:s.features,e:!!s.expiresAt}),x=await b.newContext({...(i%2?devices['iPhone 14']:devices['Galaxy S9+']),defaultBrowserType:undefined,serviceWorkers:'block'});
 await x.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();r.fulfill({status:200,contentType:/\.js(\?|$)/.test(u)?'text/javascript':'application/json',body:new RegExp('clubs/'+c+'/settings').test(u)?JSON.stringify(s):u.includes('.json')?'null':''});});
 const p=await x.newPage(),er=[],dl=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>{dl.push(d.message());d.accept();});await p.goto(`http://localhost:8311/${c}?c=${c}`);await p.waitForTimeout(1200);
 const r=await p.evaluate(()=>{UI.mpass=true;UI.admin=true;UI.view='main';UI.mtab='ops';render();const B=[...document.querySelectorAll('.play-seg:not(.vsseg) button')].map(b=>b.textContent.trim());return {B,plan:clubPlan(),feat:feat('cup'),f:featPageHtml().includes('id="af_cup"'),over:document.documentElement.scrollWidth>innerWidth+1};});
 ok(r.feat===!!want,t+' 앱 '+JSON.stringify(r));const sp=C.clubPlan(c,s,Date.now());ok(C.featOn(c,s,'cup',Date.now())===!!want,t+' 서버');ok(sp===r.plan,t+' 요금제 서버 '+sp+' 앱 '+r.plan);
 const lock=!['pro','test'].includes(r.plan);ok(r.B.includes('대진표')===!!want,t+' 버튼 '+r.B);ok(r.B.includes('대진표 🔒')===(lock&&c!=='addiction'),t+' 잠금 '+r.B);ok(!r.over,t+' 넘침');
 const bt=p.locator('.play-seg:not(.vsseg) button',{hasText:'대진표'});if(await bt.count()){await bt.click();const a=await p.evaluate(()=>document.getElementById('app').innerText);if(want){ok(a.includes('대진표 만들기'),t+' 열림');await p.locator('.play-seg button',{hasText:'자동 추첨'}).click();ok((await p.evaluate(()=>document.getElementById('app').innerText)).includes('모임 시작'),t+' 돌아감');}else ok(dl.some(m=>m.includes('프로 요금제'))&&!a.includes('대진표 만들기'),t+' 잠금 안내');}
 if(i===1){for(const k of ['pro','standard']){const h=await p.evaluate(k=>{planInfo(k);return document.getElementById('planInfo').innerText;},k);ok(h.includes('대회 대진표')===(k==='pro'),k+' 안내 창');}ok(r.f,t+' 기능 설정');}
 ok(!er.filter(e=>e!=='club settings loading').length,t+' '+er);await x.close();}));
await b.close();srv.close();console.log('요금제 '+n+'개 중 실패 '+bad);})();
