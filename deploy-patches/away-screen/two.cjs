// 사용: node two.cjs <사이트 폴더>  · PC와 태블릿·휴대폰을 같이 켜 놓고 가짜 실시간 서버 하나로 시험 (SHOT=폴더)
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const R=process.argv[2],OUT=process.env.SHOT;if(OUT)fs.mkdirSync(OUT,{recursive:true});let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;if(!c||process.env.V)console.log(c?'통과':'실패',m);};
const DEV={pc:[1280,900],tabp:[800,1280],tabl:[1280,800],ipad:[810,1080],galaxy:[360,740],iphone:[390,664],fold:[656,728]};
function mkdb(){const db={t:{},es:[],fail:null};const ks=p=>p.split('/').filter(Boolean);
 db.get=p=>{let o=db.t;for(const k of ks(p)){if(o==null||typeof o!=='object')return null;o=o[k];}return o===undefined?null:o;};
 db.set=(p,v)=>{const K=ks(p);let o=db.t;for(const k of K.slice(0,-1)){if(!o[k]||typeof o[k]!=='object')o[k]={};o=o[k];}if(v===null)delete o[K.at(-1)];else o[K.at(-1)]=v;
  for(const e of db.es)if(p===e.p||p.startsWith(e.p+'/')||e.p.startsWith(p+'/'))e.w.write(`event: put\ndata: ${JSON.stringify({path:p.slice(e.p.length)||'/',data:v})}\n\n`);};return db;}
const clean=v=>{if(v===null||typeof v!=='object')return v;const o=Array.isArray(v)?[]:{};let c=0;for(const k in v){const x=clean(v[k]);if(x!==null&&x!==undefined){o[k]=x;c++;}}return c?o:null;};
const TY={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json'};
function serve(db){return new Promise(r=>{const s=http.createServer((q,w)=>{const U=new URL(q.url,'http://x');let u=decodeURIComponent(U.pathname);
 if(u.startsWith('/db/')){const p=u.slice(4).replace(/\.json$/,''),dev=q.headers['x-dev']||U.searchParams.get('auth')||'';const H={'content-type':'application/json','etag':'x'};
  if((q.headers.accept||'').includes('event-stream')){w.writeHead(200,{'content-type':'text/event-stream'});w.write(`event: put\ndata: ${JSON.stringify({path:'/',data:db.get(p)})}\n\n`);const e={p,w};db.es.push(e);q.on('close',()=>db.es=db.es.filter(x=>x!==e));return;}
  let b='';q.on('data',d=>b+=d);q.on('end',()=>{if(db.fail&&db.fail(dev,q.method,p)){w.writeHead(503);return w.end('null');}
   const et=String(require('crypto').createHash('md5').update(JSON.stringify(db.get(p))).digest('hex'));
   if(q.method==='GET'){w.writeHead(200,{...H,etag:et});return w.end(JSON.stringify(db.get(p)));}
   if(q.headers['if-match']&&q.headers['if-match']!==et){w.writeHead(412,H);return w.end('null');}
   const v=b?JSON.parse(b):null;if(q.method==='PATCH'){for(const k in v)db.set(p+'/'+k,clean(v[k]));}else db.set(p,q.method==='DELETE'?null:clean(v));w.writeHead(200,H);w.end('null');});return;}
 if(/^\/(addiction|wave|yonex|wings)$/.test(u))u='/index.html';const f=path.join(R,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){w.writeHead(404);return w.end();}
 let d=fs.readFileSync(f);if(u==='/index.html')d=d.toString().replaceAll('https://ad-badminton-cfc3b-default-rtdb.asia-southeast1.firebasedatabase.app',`http://localhost:${s.address().port}/db`);w.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});w.end(d);});s.listen(0,()=>r(s));});}
const N=['케로로','기로로','김자강','나이스','김철수','홍길동','삐에로','이준호','김준호','어로어','거서어','호로로','가나','다라','마바','사아','자차','카타','파하','구일'];
const PLAY=N=>{const as=k=>({[N[k]]:1,[N[k+1]]:1,[N[k+2]]:2,[N[k+3]]:2});const o=newState();Object.assign(o,{play:'free',players:N.slice(),attend:N.slice(),courts:3,phase:'play'});N.forEach((x,i)=>o.info[x]={lv:3,g:i%3?'M':'F',age:30});
 o.rounds=[0,4,8].map((k,i)=>({assign:as(k),rest:[],scores:{1:25,2:12+i},at:Date.now(),court:i}));o.fq=[N.slice(12,16),[N[7],N[16],null,null]];o.fqc=[null,1];const A={};for(let i=0;i<12;i++)A[N[i]]=Math.floor(i/2)+1;o.current={assign:A,cn:[0,1,2],nc:3,rest:[],scores:{}};
 UI.view='main';UI.mtab='court';S=o;save();render();};
(async()=>{const B=await chromium.launch();
async function world(){const db=mkdb();db.t.clubs={wings:{settings:{name:'WINGS',plan:'pro'}}};const s=await serve(db),base='http://localhost:'+s.address().port,X=[];
 const open=async(id,dev,club,who='a',ls={})=>{const [W,H]=DEV[dev],x=await B.newContext({viewport:{width:W,height:H},hasTouch:dev!=='pc',isMobile:dev!=='pc',deviceScaleFactor:1,serviceWorkers:'block'});X.push(x);
  await x.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url(),H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});
   if(/secapi/.test(u))return r.fulfill({headers:H,json:{ok:true,locked:false,role:who,n:who==='m'?'케로로':null}});if(/identitytoolkit/.test(u))return r.fulfill({headers:H,json:{idToken:id,refreshToken:'r',expiresIn:'360000',localId:id}});
   return r.fulfill({headers:H,contentType:/\.js(\?|$)/.test(u)?'text/javascript':'application/json',body:/\.js(\?|$)/.test(u)?'':/clubs\/wings\/settings/.test(u)?JSON.stringify({name:'WINGS',plan:'pro'}):'null'});});
  await x.route(/localhost:\d+\/([a-z0-9-]+\/)?(start\.html|login)/,r=>r.fulfill({status:204,body:''}));
  await x.addInitScript(([id,who,ls])=>{if(!localStorage.getItem('bm-auth-v1'))localStorage.setItem('bm-auth-v1',JSON.stringify({t:id,r:'r',e:Date.now()+36e7,u:id}));if(!sessionStorage.getItem('view'))sessionStorage.setItem('view','main');window.__who=who;for(const k in ls)if(localStorage.getItem(k)==null)localStorage.setItem(k,ls[k]);},[id,who,ls]);
  const p=await x.newPage();p.er=[];p.on('pageerror',e=>{if(!/club settings loading/.test(e.message))p.er.push(e.message);});
  p.boot=async()=>{await p.goto(`${base}/${club}?c=${club}`,{waitUntil:'commit'});await p.waitForFunction(()=>window.__APPOK===1,null,{polling:50});
   await p.evaluate(w=>{if(w==='a'){if(!UI.admin){UI.mpass=true;UI.admin=true;UI.view='main';render();pullGame(true);}}else{ME={n:'케로로',at:Date.now()};localStorage.setItem(MEKEY,JSON.stringify(ME));UI.view='main';render();}},who);};
  await p.boot();return p;};
 return {db,open,close:async()=>{for(const x of X)await x.close();s.closeAllConnections&&s.closeAllConnections();s.close();}};}
const see=p=>p.evaluate(()=>{const v=s=>[...document.querySelectorAll(s)].some(e=>e.offsetParent);const T=document.querySelector('.main-tabs');return {phase:S.phase,tabs:T?T.innerText.replace(/\s+/g,' '):'',nav:v('.fcp-nav'),pic:/경기 중/.test((document.querySelector('.live-box')||{}).innerText||''),wide:document.documentElement.scrollWidth-innerWidth,rev:GAME_REV};});
const good=(s,t,m=0)=>{ok(!/경기 운영/.test(s.tabs),t+': 경기 운영 안 보임 '+JSON.stringify(s));ok(s.nav,t+': 3페이지');ok(s.pic,t+': 경기 중');ok(s.wide<=1,t+': 가로 넘침');};
const W=ms=>new Promise(r=>setTimeout(r,ms));
const SC={
 A_둘다켜짐:async(w,c,d)=>{const pc=await w.open('pc','pc',c),t=await w.open('tab',d,c);await W(700);await pc.evaluate(PLAY,N);await W(2500);return [pc,t];},
 B_나중에켬:async(w,c,d)=>{const pc=await w.open('pc','pc',c);await pc.evaluate(PLAY,N);await W(1500);const t=await w.open('tab',d,c);await W(1500);return [pc,t];},
 C_PC첫연결실패:async(w,c,d)=>{w.db.fail=(v,m,p)=>v==='pc'&&/-game$/.test(p);const pc=await w.open('pc','pc',c),t=await w.open('tab',d,c);await W(700);w.db.fail=null;await pc.evaluate(PLAY,N);await W(2500);return [pc,t];},
 D_PC저장한번실패:async(w,c,d)=>{const pc=await w.open('pc','pc',c),t=await w.open('tab',d,c);await W(700);w.db.fail=(v,m,p)=>v==='pc'&&/-game$/.test(p);await pc.evaluate(PLAY,N);await W(1200);w.db.fail=null;await W(1500);return [pc,t];},
 E_태블릿번호가앞섬:async(w,c,d)=>{const pc=await w.open('pc','pc',c);await pc.evaluate(PLAY,N);await W(1500);const t=await w.open('tab',d,c,'a');await t.evaluate(()=>{GAME_REV=99;localStorage.setItem(GREVKEY,'99');S=newState();localStorage.setItem(KEY,JSON.stringify(S));});await t.boot();await W(2000);return [pc,t];},
 F_태블릿만못받음:async(w,c,d)=>{const pc=await w.open('pc','pc',c);await pc.evaluate(PLAY,N);await W(1500);w.db.fail=(v,m,p)=>v==='tab'&&/-game$/.test(p);const t=await w.open('tab',d,c);await W(1500);return [pc,t];},
 G_태블릿이설정을누름:async(w,c,d)=>{const pc=await w.open('pc','pc',c);await pc.evaluate(PLAY,N);await W(1500);const t=await w.open('tab',d,c);await t.evaluate(()=>{S=newState();GAME_REV=0;save();render();});await W(2500);ok((await see(pc)).phase==='play',`${c} ${d} G: PC 경기가 지워지지 않음`);return [pc,t];},
 H_회원:async(w,c,d)=>{const pc=await w.open('pc','pc',c);await pc.evaluate(PLAY,N);await W(1500);const t=await w.open('mem',d,c,'m');await W(1500);return [pc,t];}
};
const list=(process.env.CASES||Object.keys(SC).map(k=>k[0]).join('')).split('');
await Promise.all((process.env.DEVS||'tabp').split(',').map(async d=>{for(const c of (process.env.CLUBS||'yonex').split(','))for(const k of Object.keys(SC).filter(k=>list.includes(k[0]))){const w=await world();try{const [pc,t]=await SC[k](w,c,d);const s=await see(t);good(s,`${c} ${d} ${k}`);
 if(process.env.MORE)await require(process.env.MORE)({pc,t,k,c,d,w,ok,see,W,OUT,N});
 if(OUT)await t.screenshot({path:`${OUT}/${c}_${d}_${k}.png`});ok(!pc.er.length&&!t.er.length,`${c} ${d} ${k} 오류 ${pc.er}${t.er}`);}catch(e){ok(false,`${c} ${d} ${k} 멈춤 ${e.message.slice(0,300)}`);}await w.close();}}));
console.log(`${n}개 중 실패 ${bad}`);process.exit(0);})();
