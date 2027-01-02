// v321: 자율 게임 화면을 휴대폰에서 3페이지로 (1 경기 중 · 2 대기 코트 · 3 순위). 사용: node patch.mjs <사이트폴더>
// 기준 글자가 정확히 1번 나올 때만 바꿔요. 하나라도 안 맞으면 아무 파일도 쓰지 않아요.
import fs from 'fs';import path from 'path';
const D=process.argv[2],A='v320',B='v321',F={};
const rd=f=>F[f]??=fs.readFileSync(path.join(D,f),'utf8');
const rep=(f,a,b)=>{const s=rd(f),n=s.split(a).length-1;if(n!==1)throw new Error(`${f}: 기준 글자가 ${n}번 나와요: ${a.slice(0,70)}`);F[f]=s.replace(a,()=>b);};
const I='index.html';
// 모양
rep(I,".fwait.st1{opacity:.75;border-style:dashed}",`/* v321: 자율 게임 페이지 (좁은 화면과 가로로 든 휴대폰만. 넓은 화면은 한 화면 그대로) */
.fcp-nav{display:none}.main-live.fcp-h{margin-bottom:0}
@media(max-width:759.98px),(max-height:500px){
.fcpg{display:flex;flex-direction:column}.fcpg>*{min-width:0}.fcpg>.fcp-live{order:2}
.fcp-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;position:sticky;top:env(safe-area-inset-top,0px);z-index:20;margin:0 0 10px;padding:4px;border-radius:12px;background:var(--card);border:1px solid var(--line);box-shadow:0 2px 8px rgba(0,0,0,.12)}
.fcp-nav button{display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;min-height:44px;margin:0;padding:6px 4px;border:0;border-radius:9px;background:transparent;color:var(--sub);font-size:15px;font-weight:800;white-space:nowrap;box-shadow:none}
.fcp-nav button.on{background:var(--navy);color:#fff}.fcp-nav i{font-style:normal;font-size:12px;opacity:.85}
.fcpg.p1 .fq>:not(.fq-l),.fcpg.p1 .fc-rk,.fcpg.p2 .fc-main>:not(.fq):not(.fq-l),.fcpg.p2 .fc-rk,.fcpg.p2>.fcp-live,.fcpg.p3 .fc-main,.fcpg.p3>.fcp-live{display:none}
.fcpg.p2 .fq{margin-top:0}}
@media(min-width:760px) and (min-height:500.02px){.fc-rk.none{display:none}}
.fwait.st1{opacity:.75;border-style:dashed}`);
// 현황 그림만 따로
rep(I,"  if(headOnly)return (cupOnly(d)","  if(headOnly&&headOnly!==2)return (cupOnly(d)");
rep(I,"  return head+noticeBanner(true)+topNoticesHtml()+myStatus(d,me)+`<div class=\"live-box\">${body}</div>`+(withRank?rank:'');","  return (headOnly===2?'':head+noticeBanner(true)+topNoticesHtml()+myStatus(d,me))+`<div class=\"live-box\">${body}</div>`+(withRank?rank:''); // 2 = 현황 그림만 (v321)");
// 페이지 넘기기
rep(I,"function renderFc(){\n",`/* v321 자율 게임 페이지: 휴대폰에서 1 경기 중 · 2 대기 코트 · 3 순위로 나눠요. 오늘 참석자는 1·2페이지에 모두 나와요.
   화면은 한 번에 다 그리고, 좁은 화면에서만 CSS(.fcpg p1~p3)가 나눠 보여 줘요 */
const fcpOn=()=>UI.admin&&S.phase==='play'&&S.play==='free'&&courtEnd()&&UI.editIdx==null&&(!S.current||!!S.current.free||isFc(S.current));
const fcpNar=()=>matchMedia('(max-width:759.98px),(max-height:500px)').matches;
const fcpNow=()=>fcpOn()&&fcpNar()?(UI.fcp||1):0; // 0 = 나누지 않는 화면
function fcpGo(n){UI.fcp=n;UI.fqSel=null;UI.freeSel=null;render();fcpTop();}
// 아래까지 내려 둔 채 넘기면 새 페이지의 처음부터 보여 줘요
function fcpTop(){const e=document.querySelector('.fcpg');if(!e)return;const y=e.querySelector('.fcp-h').getBoundingClientRect().bottom;if(y<0)window.scrollTo(0,window.scrollY+y);}
function fcpWrap(d,left){const n=UI.fcp||1,q=(S.fq||[]).filter(g=>g.some(Boolean)).length,rk=S.rounds.length?cols(renderLiveRank(),renderBoard()):'<div class="card"><h2>현재 순위</h2><p class="sub">아직 끝난 경기가 없어요.</p></div>';
  return \`<div class="fcpg p\${n}"><div class="main-live fcp-h">\${liveSection(d,false,true)}</div><nav class="fcp-nav" aria-label="자율 게임 페이지">\${[S.current&&S.current.free?'코트 배정':'경기 중','대기 코트'+(q?\` <i>\${q}</i>\`:''),'순위'].map((l,i)=>\`<button type="button" class="\${n===i+1?'on':''}"\${n===i+1?' aria-current="page"':''} onclick="fcpGo(\${i+1})">\${l}</button>\`).join('')}</nav>
  <div class="main-live fcp-live">\${liveSection(d,false,2)}</div><div class="stack">\${left.replace('<div class="card">','<div class="card fc-main">')}<div class="fc-rk\${S.rounds.length?'':' none'}">\${rk}</div></div></div>\`;}
// 옆으로 밀어서 넘기기 (표·입력 칸·화면 가장자리는 빼요)
(function(){let x0=null,y0=0;
  addEventListener('touchstart',e=>{x0=null;if(e.touches.length!==1||!fcpNow()||uiOpen()||UI.board)return;const t=e.touches[0],g=e.target;if(!g.closest||!g.closest('.fcpg')||g.closest('input,select,.scroll')||t.clientX<28||t.clientX>innerWidth-28)return;x0=t.clientX;y0=t.clientY;},{passive:true});
  addEventListener('touchcancel',()=>{x0=null;},{passive:true});
  addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)<70||Math.abs(dx)<2*Math.abs(dy))return;const p=fcpNow(),n=p+(dx<0?1:-1);if(p&&n>=1&&n<=3)fcpGo(n);},{passive:true});})();
function renderFc(){
`);
rep(I,":`아래 대기 코트에 ${2*z}명을 채우면 여기에 넣을 수 있어요.`",":`대기 코트에 ${2*z}명을 채우면 여기에 넣을 수 있어요.`");
// 1페이지에서 참석자를 누르면 2페이지로 가서 들어간 자리를 보여 줘요
rep(I,"function fqPick(p){\n  const Q=S.fq;let sel=UI.fqSel;","function fqPick(p){\n  const Q=S.fq,go=fcpNow()===1;let sel=UI.fqSel;\n  if(go){UI.fcp=2;if(Q.some(g=>g.includes(p))){render();fcpTop();return;}} // 이미 대기 중인 사람은 옮기지 않고 보여만 줘요");
rep(I,"if(!g[j]){UI.fqSel={i:sel.i,j};break;}\n  save();render();\n}\nfunction fqAdd()","if(!g[j]){UI.fqSel={i:sel.i,j};break;}\n  save();render();if(go)fcpTop();\n}\nfunction fqAdd()");
rep(I,"  if(UI.fqSel){fqPick(n);return;}","  if(UI.fqSel||fcpNow()===2){fqPick(n);return;} // 대기 코트 페이지에서는 대기 자리에 넣어요");
// 참석자 목록 묶기
rep(I,"list=`<h2 style=\"margin-top:12px\">오늘 참석자</h2><div class=\"fwaits\">${ev.map(","list=`<div class=\"fq-l\"><h2 style=\"margin-top:12px\">오늘 참석자</h2><div class=\"fwaits\">${ev.map(");
rep(I,"${played(p)}경기 · ${lab}</small></button>`;}).join('')}</div>`;}\n  else list=","${played(p)}경기 · ${lab}</small></button>`;}).join('')}</div></div>`;}\n  else list=");
rep(I,"  <h2 style=\"margin-top:14px\">오늘 참석자 <span class=\"count-pill\">쉬는 중 ${wait.length}명</span></h2><div class=\"fwaits\">${waitHtml}</div>","  <div class=\"fq-l\"><h2 style=\"margin-top:14px\">오늘 참석자 <span class=\"count-pill\">쉬는 중 ${wait.length}명</span></h2><div class=\"fwaits\">${waitHtml}</div></div>");
rep(I,"      h=`<div class=\"main-live\">${liveSection(d,false)}</div><div class=\"stack\">${left}${cols(","      if(fcpOn())h=fcpWrap(d,left)+cupLiveHtml();\n      else h=`<div class=\"main-live\">${liveSection(d,false)}</div><div class=\"stack\">${left}${cols(");
rep(I,"  else if(S.phase==='setup'){\n    const showLive","  else if(S.phase==='setup'){\n    UI.fcp=1; // 새 게임은 1페이지부터\n    const showLive");
// 버전
rep(I,`APP_VER='${A}'`,`APP_VER='${B}'`);rep('sw.js',`VERSION='ad-badminton-${A}'`,`VERSION='ad-badminton-${B}'`);
for(const f of ['coach.html','student.html'])rep(f,`PAGE_VER='${A}'`,`PAGE_VER='${B}'`);
for(const f in F)fs.writeFileSync(path.join(D,f),F[f]);
console.log('완료',A,'→',B,Object.keys(F).join(', '));
