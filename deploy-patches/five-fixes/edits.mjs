// v327: 급한 수정 다섯 가지 (2027-01-03 준호님)
export default [
// 1) 기능 설정: 네모 체크 → 밀어서 켜는 스위치, 칸 대신 줄
[`.feat-row{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid rgba(0,0,0,.12);border-radius:10px;`,`.feat-list{gap:0!important}.feat-row{display:flex;gap:14px;align-items:center;justify-content:space-between;padding:12px 2px;border:0;border-bottom:1px solid var(--line);border-radius:0;`],
[`.feat-row input{width:22px;height:22px;flex:none;margin:2px 0 0}`,`.feat-row:last-child{border-bottom:0}
.feat-row input{-webkit-appearance:none;appearance:none;order:2;flex:none;position:relative;width:48px;height:28px;min-height:0;margin:0;padding:0;border:0!important;border-radius:999px!important;background:#a7afbd!important;cursor:inherit;transition:background .15s}
.feat-row input::before{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s}
.feat-row input:checked{background:var(--navy)!important}.feat-row input:checked::before{transform:translateX(20px)}.feat-row input:focus-visible{outline:2px solid var(--navy);outline-offset:2px}`],
[`<input type="checkbox" id="af_\${k}"`,`<input type="checkbox" role="switch" id="af_\${k}"`],
// 2) 순위·개인별 점수를 10명씩
[`function renderLiveRank(){`,`/* v325: 경기 중 순위표는 10명씩 나눠서 넘겨 봐요 */
const PG=10;
function pgCut(key,L){const on=(S.phase==='play'||S.phase==='setup')&&L.length>PG+2,N=on?Math.ceil(L.length/PG):1,n=Math.min(Math.max(1,(UI.pg&&UI.pg[key])||1),N);
  return {rows:on?L.slice((n-1)*PG,n*PG):L,nav:on?\`<nav class="pg-nav" aria-label="순위 페이지"><button type="button"\${n===1?' disabled':''} aria-label="이전" onclick="pgGo('\${key}',\${n-1})">‹</button>\${Array.from({length:N},(_,i)=>\`<button type="button" class="\${n===i+1?'on':''}"\${n===i+1?' aria-current="page"':''} onclick="pgGo('\${key}',\${i+1})">\${i+1}</button>\`).join('')}<button type="button"\${n===N?' disabled':''} aria-label="다음" onclick="pgGo('\${key}',\${n+1})">›</button></nav>\`:''};}
function pgGo(key,n){UI.pg={...(UI.pg||{}),[key]:n};render();}
function renderLiveRank(){`],
[`  list.forEach(x=>{h+=\`<tr class="\${!noFee()&&S.exempt.includes(x.rank)?'exempt':''}"><td>\${x.rank}</td><td class="name">\${esc(x.name)}\${lvBadge(x.name)}\${x.left?LEFT_BADGE:''}</td>
    \${B?cmpCell(x)`,`  const pg=pgCut('rk',list);pg.rows.forEach(x=>{h+=\`<tr class="\${!noFee()&&S.exempt.includes(x.rank)?'exempt':''}"><td>\${x.rank}</td><td class="name">\${esc(x.name)}\${lvBadge(x.name)}\${x.left?LEFT_BADGE:''}</td>
    \${B?cmpCell(x)`],
[`  return h+\`</table></div>\${B?baseNote(B):''}<p class="sub">\${TIE_NOTE} 점수를 저장할 때마다`,`  return h+\`</table></div>\${pg.nav}\${B?baseNote(B):''}<p class="sub">\${TIE_NOTE} 점수를 저장할 때마다`],
[`let anyDrop=false;
  S.players.forEach(p=>{
    h+=\`<tr><td class="name">`,`let anyDrop=false;
  const pg=pgCut('bd',S.players);pg.rows.forEach(p=>{
    h+=\`<tr><td class="name">`],
[`</tr>\${d.rank.map(x=>\`<tr class="\${dn(x.n)===me?'exempt':''}">`,`</tr>\${(pg=d.phase==='play'?pgCut('rv',d.rank):{rows:d.rank,nav:''}).rows.map(x=>\`<tr class="\${dn(x.n)===me?'exempt':''}">`],
[`  const rank=(d.rank||[]).length?`,`  let pg;const rank=(d.rank||[]).length?`],
[`\`<td>\${x.x||'-'}</td>\`:''}</tr>\`).join('')}</table></div>`,`\`<td>\${x.x||'-'}</td>\`:''}</tr>\`).join('')}</table></div>\${pg.nav}`],
[`function fcpGo(n){UI.fcp=n;`,`function fcpGo(n){UI.fcp=n;UI.pg=null;`],
// 3) 1번·2번 번호 색 = 모임 테마 한 색 (A·B 팀전 색은 그대로)
[`const COLORS=['#2563eb','#db2777','#0891b2','#ea580c','#7c3aed','#16a34a','#ca8a04','#475569'];`,`const TEAM_C='var(--navy)'; // v325: 1번·2번 같은 번호 색은 모임 테마 한 가지`],
[`\${tl?TMC[tl]:COLORS[(tn-1)%COLORS.length]}`,`\${tl?TMC[tl]:TEAM_C}`],
[`TMC[r.tm[t]]:COLORS[(t-1)%COLORS.length];`,`TMC[r.tm[t]]:TEAM_C;`],
// 4) '실시간 연결됨' 지우기: 끊겼을 때만 알려요
[`<div class="lh-title">게임 진행 현황</div><div class="lh-sub" id="cloudState">\${cloudStateText()}</div>`,`<div class="lh-title">게임 진행 현황</div><div class="lh-sub" id="liveState">\${liveStateText()}</div>`],
[`function cloudStateText(){`,`// v325: 현황 제목 아래에는 끊겼을 때만 보여요 (연결 상태는 설정 → 기기 설정에)
const liveStateText=()=>CLOUD_STATE==='error'?cloudStateText():'';
function cloudPaint(){let e=$('cloudState');if(e)e.innerHTML=cloudStateText();e=$('liveState');if(e)e.innerHTML=liveStateText();}
function cloudStateText(){`],
[`  const el=$('cloudState');if(el)el.innerHTML=cloudStateText();
}`,`  cloudPaint();
}`],
[`CLOUD_STATE='ok';const el=$('cloudState');if(el)el.innerHTML=cloudStateText();};`,`CLOUD_STATE='ok';cloudPaint();};`],
[`CLOUD_STATE='error';const el=$('cloudState');if(el)el.innerHTML=cloudStateText();};`,`CLOUD_STATE='error';cloudPaint();};`],
// 5) 쉬는 사람은 아래 칸 하나만, 위쪽 칸 모양으로
[`      \${(d.rest||[]).length?restGrid('bd-rest',d.flow`,`      \${(d.rest||[]).length&&!restBelow(d)?restGrid('bd-rest',d.flow`],
[`const restCell=(n,sub,attr='')=>`,`// v325: 진행하는 화면은 아래 점수 칸에 쉬는 사람이 나와서 위쪽 그림에는 안 보여 줘요
const restBelow=d=>!!(d&&d.local&&UI.admin&&S.phase==='play'&&UI.view==='main'&&UI.editIdx==null&&(fcpOn()||S.current&&!S.current.flow&&!S.current.free));
// 쉬는 사람 한 칸: 이름(남녀 색)+급수. 진행 중이면 눌러서 코트 사람과 자리를 바꿔요
const restMine=(p,x='')=>{const m=lvOf(p),sw=feat('swap')&&UI.editIdx==null&&S.current&&!S.current.flow&&!S.current.orig;return restCell(p,\`\${lvLabel(m)}\${x}\${liveTag(m)}\`,\`class="rg-c rest-g-\${m.g==='F'?'F':'M'}\${sw?\` swp\${UI.swapSel===m.n?' sel':''}" onclick='pickSwap(\${esc(JSON.stringify(m.n))})'\`:'"'}\`);};
const restCell=(n,sub,attr='')=>`],
[`restGrid('rest-box','지금 쉬는 중',r0.map(p=>restCell(p,nameTag(p))))`,`restGrid('rest-box rs','지금 쉬는 중',r0.map(p=>restMine(p)))`],
[`restGrid('rest-box','이번 라운드 휴식',rest.map(p=>restCell(p,\`\${restCount(p)+1}번째\${nameTag(p)}\`)))`,`restGrid('rest-box rs','이번 라운드 휴식',rest.map(p=>restMine(p,\` · \${restCount(p)+1}번째\`)))`],
[`restGrid('rest-box','이 라운드 휴식',r.rest.map(p=>restCell(p)))`,`restGrid('rest-box rs','이 라운드 휴식',r.rest.map(p=>restMine(p)))`],
[`.fcpg.p2 .fq{margin-top:0}`,`.fcpg.p2 .fq{margin-top:0}
html .stack .rest-box.rs,html.ds .rest-box.rs{background:var(--soft);color:var(--text);border:0;border-radius:12px}html .rest-box.rs .rg-c{background:#fff}.rest-box.rs .swp{cursor:pointer}
.lh-sub:empty{display:none}
.pg-nav{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin:10px 0}.pg-nav button{min-width:44px;min-height:44px;margin:0;padding:0 10px;border:0;border-radius:10px;background:var(--soft);color:var(--sub);font-size:15px;font-weight:800;box-shadow:none}.pg-nav button.on{background:var(--navy);color:#fff}.pg-nav button:disabled{opacity:.35}`],
// 6) 아래로 당기면 새로고침: 표·입력 칸 위에서 당겨도, 점수판·전광판에서도. 쓰던 글은 그대로 둬요
[`  const el=document.getElementById('ptr'),T=70;let y0=null,dy=0,busy=false;
  const blocked=t=>UI.board||document.body.style.overflow==='hidden'||(t&&t.closest&&t.closest('input,textarea,select,.bd-wrap,.scroll'));`,
`  const el=document.getElementById('ptr'),T=70;let y0=null,x0=0,on=false,dy=0,busy=false;
  // 열린 창 위이거나, 쓰고 있는 칸이거나, 안쪽 목록을 내려 둔 상태면 당기지 않아요
  const blocked=t=>{if(uiOpen()||document.documentElement.style.overflow==='hidden'||document.body.style.overflow==='hidden'&&!UI.board&&!SB_ON)return true;
    for(let e=t;e&&e!==document.body;e=e.parentElement)if(e.scrollTop>0||e===document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)||e.type==='range'||e.classList.contains('sb-side'))return true;return false;};` /* 점수판 숫자 칸은 누르는 순간 점수가 올라가서 뺐어요 */],
[`y0=null;return;}y0=e.touches[0].clientY;dy=0;},{passive:true});`,`y0=null;return;}y0=e.touches[0].clientY;x0=e.touches[0].clientX;on=false;dy=0;},{passive:true});`],
[`if(y0==null)return;dy=(e.touches[0].clientY-y0)*0.5;if(dy<=0||window.scrollY>0){el.style.opacity=0;return;}`,`if(y0==null)return;const my=e.touches[0].clientY-y0,mx=Math.abs(e.touches[0].clientX-x0);
    if(!on){if(e.touches.length>1||my<-4||mx>12&&mx>my||window.scrollY>0){y0=null;return;}if(my<8)return;on=true;}
    dy=my*0.5;if(dy<=0||window.scrollY>0){dy=0;el.style.opacity=0;return;}`],
[`function softRefresh(){`,`// v325: 당겨서 새로고침하는 동안에는 아직 저장하지 않은 입력 칸을 지우지 않아요 (morphNode)
let KEEP_TYPED=0;document.addEventListener('input',e=>{if(e.target)e.target._ty=1;},true);document.addEventListener('click',()=>{KEEP_TYPED=0;},true);
function softRefresh(){KEEP_TYPED=Date.now()+4000;`],
[`const tag=x.tagName,act=x===document.activeElement;`,`const tag=x.tagName,act=x===document.activeElement||x._ty&&KEEP_TYPED>Date.now();`],
];
