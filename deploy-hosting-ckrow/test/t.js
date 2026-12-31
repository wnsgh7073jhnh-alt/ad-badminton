// node t.js <고치기 전 폴더> <고친 폴더> <그림 폴더>
const http=require('http'),fs=require('fs'),path=require('path');const {chromium,devices}=require('playwright');
const [A,B,OUT]=process.argv.slice(2);const serve=R=>new Promise(r=>{const s=http.createServer((q,s)=>{let u=decodeURI(q.url.split('?')[0]);if(/^\/[a-z]+$/.test(u))u='/index.html';const f=path.join(R,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});s.end(f.endsWith('.html')?fs.readFileSync(f,'utf8').replace(/const (feat|needApprove|isPaid|paidAt|duesAt|isDues|dayAt|isDayPaid)=/g,'let $1='):fs.readFileSync(f));});s.listen(0,()=>r(s));});
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패',m);}};
(async()=>{const sa=await serve(A),sb=await serve(B),c=await chromium.launch();
const D={폰360:[{...devices['Galaxy S9+'],viewport:{width:360,height:740}},0],아이폰:[devices['iPhone 14'],0],아이폰눕힘:[{...devices['iPhone 14 Pro Max landscape']},0],탭세로:[{viewport:{width:820,height:1180}},2],탭가로:[{viewport:{width:1024,height:768}},1],PC:[{viewport:{width:1577,height:900}},1]};
await Promise.all(Object.entries(D).map(async([dv,[d,mode]])=>{const {defaultBrowserType,...o}=d;for(const club of ['yonex','wings','wave','addiction']){const T=dv+' '+club,res=[];
 for(const s of [sa,sb]){const x=await c.newContext({...o,serviceWorkers:'block'});
 await x.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:/\.css|fonts/.test(u)?'text/css':'application/json',body:/clubs\/(yonex|wings)\/settings/.test(u)?JSON.stringify({plan:'pro',features:{home:true}}):u.includes('.json')?'null':''});});
 const p=await x.newPage();const er=[];p.on('pageerror',e=>e.message!=='club settings loading'&&er.push(e.message));await p.goto(`http://localhost:${s.address().port}/${club}?c=${club}`);await p.waitForTimeout(500);
 res.push(await p.evaluate(()=>{const out={};const sv={todayNames,arrivedAt,pendingAt,isDayPaid,isDues,isPaid,dayAt,duesAt,paidAt,feat,needApprove};const t=Date.now();
  ME={n:'이준호',at:t};UI.admin=false;feat=k=>['checkin','paid','dayPaid','memberLogin'].includes(k)?!(k==='dayPaid'&&!PAY_SPLIT())&&!(window.__off===k):sv.feat(k);
  const h=document.createElement('div');const M=document.querySelector('main');M.style.display='block';M.prepend(h);
  for(const [k,arr,pend,day,due,inl,off] of [['기본',0,0,0,0,1],['사진',0,0,0,1,1],['완료',1,0,1,1,1],['대기',0,1,1,0,1],['명단없음',0,0,0,0,0],['참석비만',0,0,0,0,1,'paid']]){window.__off=off;
   todayNames=()=>inl?['이준호','김민수']:['김민수'];arrivedAt=()=>arr?t:0;pendingAt=()=>pend?t:0;needApprove=()=>true;isDayPaid=()=>!!day;isDues=()=>!!due;isPaid=()=>!!due;dayAt=duesAt=paidAt=()=>t;
   h.innerHTML=checkinCardHtml();const card=h.querySelector('.ck-card'),o0=card.getBoundingClientRect();
   const els=[...(card.querySelector('.ck-row')||card).children].filter(e=>e.matches('.ck-me,.ck-btn,.ck-pay')||(e.matches('p')&&/명단/.test(e.textContent)));
   out[k]={H:Math.round(o0.height),r:els.map(e=>{const r=e.getBoundingClientRect();return [r.left-o0.left,r.top-o0.top,r.width,r.height].map(Math.round);}),cut:els.some(e=>e.scrollWidth>e.clientWidth+1),over:document.documentElement.scrollWidth-innerWidth};}
  window.__show=()=>{};return out;}));
 if(s===sb&&club==='yonex'&&OUT)for(const k of ['사진','완료']){await p.evaluate(k=>{const t=Date.now();arrivedAt=()=>k==='완료'?t:0;pendingAt=()=>0;isDayPaid=()=>k==='완료';isDues=()=>true;todayNames=()=>['이준호','김민수'];window.__off='';document.querySelector('.ck-card').outerHTML=checkinCardHtml();},k);await p.locator('.ck-card').first().screenshot({path:`${OUT}/${dv}_${k}.png`});}
 ok(!er.length,T+er);await x.close();}
 for(const k in res[0]){const a=res[0][k],b=res[1][k],W=T+' '+k,J=JSON.stringify(b);ok(a.r.length&&a.r.length===b.r.length,W+' 개수'+J);ok(!b.cut&&b.over<=0,W+' 넘침'+J);
  if(!mode)ok(JSON.stringify(a)===JSON.stringify(b),W+' 휴대폰이 달라짐 '+JSON.stringify(a)+J);
  else{const r=mode===2&&b.r.length===3?b.r.slice(1):b.r;ok(r.every(z=>Math.abs(z[1]+z[3]/2-r[0][1]-r[0][3]/2)<=2),W+' 한 줄 아님'+J);ok(Math.max(...r.map(z=>z[2]))-Math.min(...r.map(z=>z[2]))<=2,W+' 폭 다름'+J);}}
}}));
console.log(`${n}개 중 실패 ${bad}`);await c.close();sa.close();sb.close();})();
