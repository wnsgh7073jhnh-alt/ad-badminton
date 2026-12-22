// 휴대폰 레슨생 화면: '다가오는 레슨'은 가장 가까운 레슨 한 줄 + [열기] → 창 (PC는 그대로) + 버전 +1
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const rep=(s,a,b,f)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(f+': 기준 글자 '+n+'개 ('+a.slice(0,60)+')');return s.replace(a,()=>b);};
const sw=rd('sw.js');const m=sw.match(/VERSION='ad-badminton-v(\d+)'/);if(!m)throw new Error('sw.js 버전 없음');const old=+m[1],nv=old+1;
let s=rd('student.html');if(s.includes('function upOpen('))throw new Error('student.html: 이미 들어 있음');
s=rep(s,'.rsb{display:flex;gap:6px}',`/* v${nv}: 휴대폰은 다가오는 레슨을 창으로 */
.mbg{position:fixed;inset:0;z-index:60;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 10px 16px;overflow-y:auto;-webkit-overflow-scrolling:touch}.mbox{width:100%;max-width:560px;margin:0 auto 24px;box-shadow:0 12px 40px rgba(0,0,0,.25)}.mhead{display:flex;align-items:center;justify-content:space-between;gap:10px}.mx{border:0;background:#eef1f4;border-radius:10px;width:40px;height:40px;font-size:18px;font-weight:800;color:#4b5f77}
.uph{display:flex;align-items:center;justify-content:space-between;gap:10px}.uph small{font-size:13px;color:#6b7684;font-weight:700}.uph .ob{border:0;border-radius:10px;padding:9px 16px;font-size:14px;font-weight:800;background:#1d3577;color:#fff}
.ul1{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:14px;font-weight:700;color:#191f28;flex-wrap:wrap}.ul1 .dot{width:8px;height:8px}.ul1 .st{margin:0;display:inline-block;font-size:12.5px;font-weight:800;border-radius:8px;padding:3px 8px;background:#eef2f8;color:#1d3577}.ul1 .st.ok{background:#e3f4e8;color:#1d7a3a}.ul1 .st.w{background:#fff4e0;color:#b45309}.ul1 .st.wait{background:#f2f4f6;color:#6b7684}.ul1 .st.no{background:#fdecea;color:#c0392b}
.rsb{display:flex;gap:6px}`,'student.html');
s=rep(s,"  const upBox=UP?`<div class=\"card\"><b style=\"font-size:16px\">다가오는 레슨</b>${UP.length?UP.map(u=>upRow(u,today)).join(''):'<p class=\"empty\" style=\"padding:8px 0 0\">2주 안에 잡힌 레슨이 없어요.</p>'}</div>`:'';",
`  const upList=UP&&UP.length?UP.map(u=>upRow(u,today)).join(''):'<p class="empty" style="padding:8px 0 0">2주 안에 잡힌 레슨이 없어요.</p>',mob=isMob();
  /* v${nv}: 휴대폰은 가장 가까운 레슨 한 줄 + [열기] → 창 (준호님). PC는 예전처럼 펼쳐 둬요 */
  const upBox=!UP?'':!mob?\`<div class="card"><b style="font-size:16px">다가오는 레슨</b>\${upList}</div>\`:
   \`<div class="card"><div class="uph"><b style="font-size:16px">다가오는 레슨\${UP.length>1?\` <small>\${UP.length}개</small>\`:''}</b>\${UP.length?'<button class="ob" onclick="upOpen(1)">열기</button>':''}</div>\${UP.length?upLine(UP[0],today):'<p class="empty" style="padding:8px 0 0">2주 안에 잡힌 레슨이 없어요.</p>'}</div>\`+
   (V.upOpen&&UP.length?\`<div class="mbg" role="dialog" aria-modal="true" aria-label="다가오는 레슨" onclick="if(event.target===this)upOpen(0)"><div class="card mbox"><div class="mhead"><b style="font-size:17px">다가오는 레슨</b><button class="mx" onclick="upOpen(0)" aria-label="닫기">✕</button></div>\${upList}</div></div>\`:'');`,'student.html');
s=rep(s,"function pick(d){",`// v${nv}: 휴대폰 '다가오는 레슨' 창 — 한 줄 요약, 열기/닫기, 다시 그려도 창 안 스크롤 위치 유지
const isMob=()=>window.innerWidth<760;
function upLine(u,today){const att=(dataFor(u.d).att||{})[u.d],st=att?{t:'출석했어요',k:'ok'}:upStat(u.d,u.x.id);
  return \`<div class="ul1" onclick="upOpen(1)" role="button"><b>\${u.d===today?'오늘':(u.dt.getMonth()+1)+'/'+u.dt.getDate()+'('+WD[u.dt.getDay()]+')'}</b><i class="dot" style="background:\${clsColor(u.x.id)}"></i><span>\${esc(u.x.n)}\${u.x.st?' '+u.x.st:''}</span>\${st?\`<span class="st \${st.k}">\${esc(st.t)}</span>\`:''}</div>\`;}
function upOpen(v){V.upOpen=!!v;draw();}
{const d0=draw;draw=function(){const a=document.querySelector('.mbg'),t=a?a.scrollTop:0;d0();const b=document.querySelector('.mbg');if(b)b.scrollTop=t;document.body.style.overflow=b?'hidden':'';};}
function pick(d){`,'student.html');
// 알림을 눌러 들어오면(?d=) 휴대폰은 창을 바로 열어 투표까지 한 번에
s=rep(s,"const dOk=/^20\\d{6}$/.test(qd);if(dOk)V.mon=","const dOk=/^20\\d{6}$/.test(qd);if(dOk&&isMob())V.upOpen=true;if(dOk)V.mon=",'student.html');
s=s.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);
let co=rd('coach.html');co=co.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);
let ix=rd('index.html');if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 휴대폰 레슨생 '다가오는 레슨'은 한 줄 + 열기 → 창. `);
wr('student.html',s);wr('coach.html',co);wr('index.html',ix);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));
console.log('완료 v'+old+' → v'+nv);
