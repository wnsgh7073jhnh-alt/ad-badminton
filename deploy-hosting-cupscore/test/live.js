// 진행 현황 칸 숨기기 · 넣던 점수 유지. node live.js <폴더>
const http=require('http'),fs=require('fs'),path=require('path');const {chromium,devices}=require('playwright');const ROOT=process.argv[2];
const srv=http.createServer((q,s)=>{let u=decodeURI(q.url.split('?')[0]);if(/^\/[a-z]+$/.test(u))u='/index.html';const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});s.end(fs.readFileSync(f));});
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패',m);}};
const CUPD={list:[{id:'c1',t:'복식',teams:['a','b','c','d'].map((i,k)=>({id:i,a:'가'+k,b:'나'+k})),third:1,slots:['a','b','c','d'],sc:{},at:1}]};
(async()=>{await new Promise(r=>srv.listen(8344,r));const b=await chromium.launch();fs.mkdirSync('/tmp/lv',{recursive:true});
for(const [dv,d] of [['pc',{viewport:{width:1280,height:900}}],['galaxy',devices['Galaxy S9+']],['iphone',devices['iPhone 14']],['small',{viewport:{width:320,height:640}}]])for(const club of ['yonex','wings']){const {defaultBrowserType,...o}=d;const x=await b.newContext({...o,serviceWorkers:'block'});let cup=CUPD;
 await x.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:/\.js(\?|$)/.test(u)?'text/javascript':'application/json',body:/\/cup\.json/.test(u)?JSON.stringify(cup):/clubs\/wings\/settings/.test(u)?'{"name":"WINGS","plan":"pro"}':u.includes('.json')?'null':''});});
 const p=await x.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto(`http://localhost:8344/${club}?c=${club}`);await p.waitForTimeout(900);
 const go=(adm,mode,tab,cp,rem)=>p.evaluate(([adm,mode,tab,cp,rem])=>{UI.mpass=true;UI.admin=adm;ME=adm?null:{n:'가0',at:Date.now()};CUP=cupFix(cp||{list:[]});cupModeSet(mode);UI.view='main';UI.mtab=tab;REMOTE=rem;render();return document.getElementById('app').innerText;},[adm,mode,tab,cp,rem]);
 const t=dv+' '+club+' ',E='아직 시작된 게임이',H='게임 진행 현황';
 const G={phase:'play',live:true,no:1,at:Date.now(),courts:[{name:'A코트',teams:[[{n:'가0',lv:'D',g:'M'}],[{n:'가1',lv:'D',g:'M'}]],scores:[null,null],tn:[1,2]}],rest:[],rank:[]};
 let a=await go(true,true,'court',CUPD,null);ok(!a.includes(E)&&!a.includes(H)&&a.includes('대회 대진표'),t+'관리자 대진표 모드');await p.screenshot({path:`/tmp/lv/${dv}-${club}.png`,fullPage:true});
 ok(await p.locator('.cup-next .court input:visible').count()===4,t+'점수 칸');ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),t+'넘침');
 await p.locator('.cup-next input').nth(0).fill('25');await p.evaluate(()=>render());ok(await p.locator('.cup-next input').nth(0).inputValue()==='25',t+'넣던 점수 유지');await p.locator('.cup-next input').nth(1).fill('9');await p.locator('.cup-next .court button').first().click();await p.waitForTimeout(150);ok(JSON.stringify(await p.evaluate(()=>CUP.list[0].sc))==='{"0_0":[25,9]}',t+'저장');
 a=await go(false,false,'court',CUPD,null);ok(!a.includes(E)&&!a.includes(H)&&a.includes('대회 대진표')&&await p.locator('.cup-next input').count()===0,t+'회원');await p.screenshot({path:`/tmp/lv/${dv}-${club}-m.png`,fullPage:true});
 a=await go(false,false,'court',CUPD,G);ok(a.includes(H)&&a.includes('A코트'),t+'회원: 게임 중이면 보임');
 a=await go(true,true,'court',CUPD,G);ok(a.includes('A코트'),t+'관리자: 게임 중이면 보임');
 a=await go(true,false,'court',null,null);ok(a.includes(E),t+'다른 모드는 그대로');
 a=await go(true,true,'court',null,null);ok(!a.includes(E)&&a.includes('아직 추첨한'),t+'대진표 모드, 추첨 전');
 ok(!er.filter(e=>e!=='club settings loading').length,t+er);await x.close();}
await b.close();srv.close();console.log('진행 현황 '+n+'개 중 실패 '+bad);})();
