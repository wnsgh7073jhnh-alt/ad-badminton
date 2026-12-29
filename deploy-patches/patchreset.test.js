// 사용: node t.js <사이트폴더> <expectCard 0|1>
const http=require('http'),fs=require('fs'),path=require('path');const {chromium,devices}=require('playwright');
const ROOT=process.argv[2],CARD=+process.argv[3];
const srv=http.createServer((q,s)=>{let u=q.url.split('?')[0];if(/^\/(addiction|wave|yonex|wings)$/.test(u))u='/index.html';const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});s.end(fs.readFileSync(f));});
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패',m);}};
(async()=>{await new Promise(r=>srv.listen(+process.argv[4]||8276,r));const B=await chromium.launch();
await Promise.all(Object.entries({pc:{viewport:{width:1280,height:900}},galaxy:devices['Galaxy S9+'],tab:devices['Galaxy Tab S4'],iphone:devices['iPhone 14']}).map(async([dn,d])=>{for(const club of ['addiction','wave','yonex','wings']){
 const t=dn+' '+club,{defaultBrowserType,...o}=d,x=await B.newContext({...o,serviceWorkers:'block'});
 await x.route(/^https?:\/\/(?!localhost)/,r=>r.fulfill({status:200,contentType:/\.js(\?|$)/.test(r.request().url())?'text/javascript':'application/json',body:/clubs\/wings\/settings/.test(r.request().url())?JSON.stringify({name:'WINGS',plan:'pro'}):r.request().url().includes('.json')?'null':''}));
 const p=await x.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://localhost:'+(process.argv[4]||8276)+'/'+club+'?c='+club);await p.waitForTimeout(1200);
 const setup=await p.evaluate(()=>{UI.mpass=true;UI.admin=true;UI.view='main';UI.mtab='ops';S=newState();REMOTE={phase:'play',at:Date.now(),no:1,live:true,courts:[],rest:[],rank:[],queue:[]};render();const a=document.getElementById('app').innerText;return {card:a.includes('진행 중인 게임'),start:a.includes('경기 방식')};});
 ok(setup.card===!!CARD,t+' 칸');ok(setup.start,t+' 경기 방식');
 const old=await p.evaluate(()=>{REMOTE={phase:'play',at:Date.now()-31*60000,no:1,courts:[]};onRemote();return REMOTE.phase;});ok(old==='setup',t+' 예전 화면 자동 지우기');
 const play=await p.evaluate(()=>{const ns=['가','나','다','라'];ns.forEach(k=>ROSTER[k]={lv:'C',g:'M'});S=newState();S.players=ns;S.info=Object.fromEntries(ns.map(k=>[k,{lv:'C',g:'M'}]));S.courts=1;S.phase='play';S.current={assign:{가:1,나:1,다:2,라:2},scores:{},rest:[]};UI.mtab='court';render();return [...document.querySelectorAll('button')].filter(b=>b.textContent.includes('게임 리셋')).length;});
 ok(play===1,t+' 경기 화면 리셋 버튼 '+play);
 ok(!er.filter(e=>e!=='club settings loading').length,t+' 오류 '+er.join('|'));await x.close();}}));
await B.close();srv.close();console.log(n+'개 중 실패 '+bad);process.exit(bad?1:0);})();
