// 자율 게임: 코트마다 '게임 종료' + 대기 게임에 '몇 코트 대기' 칸 (ADDICTION·WAVE 제외) + 버전 +1
// 사용: node patchcourt.js <사이트폴더> [all]   ← all 이면 ADDICTION·WAVE도 켬
const fs=require('fs'),path=require('path');const D=process.argv[2],ALL=process.argv[3]==='all';if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
let ix=rd('index.html');
const rep=(a,b)=>{const n=ix.split(a).length-1;if(n!==1)throw new Error('기준 글자 '+n+'개 ('+a.slice(0,70)+')');ix=ix.replace(a,()=>b);};
if(ix.includes('const courtEnd='))throw new Error('이미 적용됨');
const sw=rd('sw.js'),old=+sw.match(/VERSION='ad-badminton-v(\d+)'/)[1],nv=old+1;

/* ---- 새 코드 묶음 ---- */
rep('/* 자율 게임 대기 코트: 다음 라운드에',`/* v${nv} 자율 게임: 코트마다 따로 끝내고, 대기 게임이 그 코트로 바로 들어가요
   S.current = {assign, scores, rest, cn:[실제 코트 번호…], nc} · 팀 번호 2j+1/2j+2 = cn[j]번 코트
   끝난 경기는 1코트짜리 라운드(at, court)로 저장 · S.fqc[i] = 대기 i번이 기다리는 코트 (null = 먼저 비는 코트) */
const courtEnd=()=>${ALL?'true':"!['addiction','wave'].includes(CLUB_CODE)"}; // ${ALL?'모든 모임 (2026-12-29 준호님 결정)':'ADDICTION·WAVE는 준호님 허락 뒤'}
const isFc=c=>!!(c&&!c.free&&!c.flow&&!c.orig&&S.play==='free'&&courtEnd());
const byGame=()=>isFlow()||S.rounds.some(r=>r.court!=null&&r.at); // 라운드가 아니라 '경기' 단위로 센 모임
const fcCn=c=>Array.from({length:teamCount(c)/2},(_,j)=>c.cn&&c.cn[j]!=null?c.cn[j]:j);
const fcNc=c=>Math.max(+c.nc||0,...fcCn(c).map(k=>k+1),1);
const fqCourt=i=>{const k=Array.isArray(S.fqc)?S.fqc[i]:null;return k==null||isNaN(+k)?null:+k;};
const fqWaitLabel=k=>k==null?'':courtName(k)+' 대기';
function fqSetCourt(i,v){const n=(S.fq||[]).length;S.fqc=Array.from({length:n},(_,x)=>fqCourt(x));S.fqc[i]=v===''?null:+v;save();render();}
function fqDrop(i){S.fqc=S.fq.map((_,x)=>fqCourt(x));S.fq.splice(i,1);S.fqc.splice(i,1);}
// 코트별 경기 목록 ↔ 화면용 assign/scores
function fcGames(c){const m={};fcCn(c).forEach((k,j)=>{const g={a:[],b:[],s:[c.scores[2*j+1]??'',c.scores[2*j+2]??'']};
  S.players.forEach(p=>{if(c.assign[p]===2*j+1)g.a.push(p);else if(c.assign[p]===2*j+2)g.b.push(p);});if(g.a.length||g.b.length)m[k]=g;});return m;}
const fcRest=c=>ready().filter(p=>c.assign[p]==null);
function fcSet(c,m,nc){const ks=Object.keys(m).map(Number).sort((a,b)=>a-b);c.assign={};c.scores={};
  ks.forEach((k,j)=>{m[k].a.forEach(p=>c.assign[p]=2*j+1);m[k].b.forEach(p=>c.assign[p]=2*j+2);c.scores[2*j+1]=m[k].s[0];c.scores[2*j+2]=m[k].s[1];});
  c.cn=ks;c.nc=nc;c.rest=fcRest(c);}
// 대기 i번이 지금 코트에 들어갈 수 있나: '' = 가능, 아니면 이유
function fqWhy(i,m,z){const g=S.fq[i];if(!g||g.length!==2*z||!g.every(Boolean))return '자리가 덜 찼어요';
  if(new Set(g).size!==g.length)return '같은 사람이 두 번 들어가 있어요';
  const ok=new Set(ready());
  const out=g.filter(p=>!ok.has(p));if(out.length)return out.join(', ')+' 님이 도착 전이거나 빠졌어요';
  const on=[];Object.keys(m).forEach(k=>g.forEach(p=>{if(m[k].a.includes(p)||m[k].b.includes(p))on.push(p+' '+courtName(+k));}));
  return on.length?on.join(', ')+' 경기 중':'';}
// k코트에 들어갈 대기 번호: 이 코트로 지정한 게임 먼저, 없으면 지정 안 한 게임 중 앞에서부터. 지정한 게임이 아직 경기 중이면 그 게임을 기다려요
function fcNext(k,m,z){const n=S.fq.length,full=i=>S.fq[i].length===2*z&&S.fq[i].every(Boolean);let held=false;
  for(let i=0;i<n;i++)if(fqCourt(i)===k&&full(i)){if(!fqWhy(i,m,z))return i;held=true;}
  if(held)return -1;
  for(let i=0;i<n;i++)if(fqCourt(i)==null&&full(i)&&!fqWhy(i,m,z))return i;
  return -1;}
function fcPut(m,k,i,z){const g=S.fq[i];m[k]={a:g.slice(0,z),b:g.slice(z),s:['','']};fqDrop(i);}
function fcFill(c,m,nc){const z=szOf(c);for(let k=0;k<nc;k++)if(!m[k]){const i=fcNext(k,m,z);if(i>=0)fcPut(m,k,i,z);}}
// 경기가 하나도 안 남으면 배정 화면으로 갈 수 있게 current를 비워요
function fcApply(c,m,nc){UI.fqSel=null;UI.swapSel=null;if(Object.keys(m).length)fcSet(c,m,nc);else S.current=null;save();render();}
const fcRound=(g,k,a,b,c)=>{const ns=!hasVal(a)||!hasVal(b),as={};g.a.forEach(p=>as[p]=1);g.b.forEach(p=>as[p]=2);
  return {assign:as,rest:[],scores:{1:ns?'':a,2:ns?'':b},at:Date.now(),court:k,...(ns?{ns:1}:{}),...szTag(szOf(c))};};
function fcEnd(k){
  const c=S.current;if(!isFc(c))return;const m=fcGames(c),g=m[k],nc=fcNc(c),z=szOf(c);if(!g)return;
  let [a,b]=g.s;const ha=hasVal(a),hb=hasVal(b),nm=courtName(k);
  if(ha!==hb){alert(\`\${nm}: 두 팀 점수를 모두 넣어 주세요. 점수 없이 끝내려면 점수 칸을 비워 주세요.\`);return;}
  if(ha){if(!scoreOk(a)||!scoreOk(b)){alert(\`\${nm} 점수는 \${scoreRangeMsg()}\`);return;}const e=gameEndErr(a,b);if(e){alert(\`\${nm}: \${e}\`);return;}}
  const m2={...m};delete m2[k];const i=fcNext(k,m2,z);
  const next=i>=0?\`대기 \${i+1}번(\${S.fq[i].join(', ')})이 \${nm}에 바로 들어가요.\`:'지금 바로 들어갈 수 있는 대기 게임이 없어서 코트가 비어요.';
  if(!confirm(\`\${nm} 게임을 \${ha?\`\${a} : \${b}로\`:'점수 없이'} 끝낼까요?\\n\${next}\`))return;
  S.rounds.push(fcRound(g,k,a,b,c));
  if(i>=0)fcPut(m2,k,i,z);
  fcFill(c,m2,nc);fcApply(c,m2,nc);
}
function fcEndAll(){
  const c=S.current;if(!isFc(c))return;const m=fcGames(c),nc=fcNc(c),ks=Object.keys(m).map(Number).sort((a,b)=>a-b);
  for(const k of ks){const [a,b]=m[k].s,nm=courtName(k);if(!hasVal(a)||!hasVal(b)){alert(\`\${nm} 점수를 넣어 주세요. 점수 없이 끝내려면 그 코트의 '게임 종료'를 눌러 주세요.\`);return;}
    if(!scoreOk(a)||!scoreOk(b)){alert(\`\${nm} 점수는 \${scoreRangeMsg()}\`);return;}const e=gameEndErr(a,b);if(e){alert(\`\${nm}: \${e}\`);return;}}
  if(!confirm(\`\${ks.map(courtName).join(', ')} 게임을 모두 끝낼까요?\\n대기 게임이 있으면 바로 들어가요.\`))return;
  ks.forEach(k=>S.rounds.push(fcRound(m[k],k,m[k].s[0],m[k].s[1],c)));
  const m2={};fcFill(c,m2,nc);fcApply(c,m2,nc);window.scrollTo(0,0);
}
// 빈 코트에 대기 게임을 직접 넣기
function fcPutIn(k,i){const c=S.current;if(!isFc(c))return;const m=fcGames(c);if(m[k])return;const w=fqWhy(i,m,szOf(c));if(w){alert(\`대기 \${i+1}번: \${w}\`);return;}const nc=fcNc(c);fcPut(m,k,i,szOf(c));fcApply(c,m,nc);}
// 이탈: 그 사람이 있던 코트 경기만 취소하고 대기 게임을 넣어요 (다른 코트는 그대로)
function fcLeave(p){const c=S.current,m=fcGames(c),nc=fcNc(c);Object.keys(m).forEach(k=>{if(m[k].a.includes(p)||m[k].b.includes(p))delete m[k];});fcFill(c,m,nc);fcApply(c,m,nc);}
// 지금 배정을 코트 배정 화면에서 고치기 (사람이 그대로인 코트는 넣던 점수도 그대로)
const fcSig=(a,b)=>JSON.stringify([a.slice().sort(),b.slice().sort()]);
function fcModify(){const c=S.current;if(!isFc(c))return;const m=fcGames(c),nc=fcNc(c),z=szOf(c),slots={},psc={},pad=a=>Array.from({length:z},(_,i)=>a[i]||null);
  for(let k=0;k<nc;k++){const g=m[k];slots[2*k+1]=pad(g?g.a:[]);slots[2*k+2]=pad(g?g.b:[]);if(g)psc[k]={g:fcSig(g.a,g.b),s:g.s};}
  S.current={assign:{},rest:[],scores:{},free:true,ed:1,psc,nc,slots,...szTag(z)};UI.freeSel=null;UI.fqSel=null;save();render();window.scrollTo(0,0);}
function renderFc(){
  const c=S.current,m=fcGames(c),nc=fcNc(c),cn=fcCn(c),z=szOf(c),r0=fcRest(c);c.rest=r0;
  const tr=l=>l.reduce((s,p)=>s+rating(p),0);let h='';
  for(let k=0;k<nc;k++){const g=m[k];
    if(g){const j=cn.indexOf(k),m2={...m};delete m2[k];const i=fcNext(k,m2,z);
      h+=\`<div class="court"><div class="court-title">\${courtName(k)}<span class="court-meta">팀 실력 \${tr(g.a)} : \${tr(g.b)}</span></div>\${teamRow(c.assign,c.scores,2*j+1,'setScore',c)}<div class="vs">vs</div>\${teamRow(c.assign,c.scores,2*j+2,'setScore',c)}
      <div class="fc-end"><span class="sub">\${i>=0?\`다음: <b>대기 \${i+1}</b> \${S.fq[i].map(esc).join(', ')}\`:'다음에 바로 들어갈 대기 게임이 없어요'}</span><button type="button" class="small navy" onclick="fcEnd(\${k})">\${courtName(k)} 게임 종료</button></div></div>\`;}
    else{const L=S.fq.map((q,i)=>i).filter(i=>!fqWhy(i,m,z)&&(fqCourt(i)==null||fqCourt(i)===k)),W=S.fq.map((q,i)=>i).filter(i=>fqCourt(i)===k&&S.fq[i].every(Boolean)&&fqWhy(i,m,z));
      h+=\`<div class="court"><div class="court-title">\${courtName(k)}<span class="court-meta">빈 코트</span></div><p class="sub">\${W.length?W.map(i=>\`대기 \${i+1}번을 기다려요 (\${esc(fqWhy(i,m,z))})\`).join('<br>'):L.length?'들어갈 게임을 눌러 주세요.':\`아래 대기 코트에 \${2*z}명을 채우면 여기에 넣을 수 있어요.\`}</p>
      \${L.length?\`<div class="btns">\${L.map(i=>\`<button type="button" class="small navy" onclick="fcPutIn(\${k},\${i})">대기 \${i+1} 넣기</button>\`).join('')}</div>\`:''}</div>\`;}
  }
  return \`<div class="card"><div class="attendee-head"><h2>자율 게임 · 경기 중</h2><span class="count-pill">끝난 경기 \${S.rounds.length}</span></div>
  \${arriveHint()}\${r0.length?\`<div class="rest-box">지금 쉬는 중: <b>\${r0.map(p=>esc(p)+nameTag(p)).join(', ')}</b></div>\`:''}
  <div class="courts-grid">\${h}</div>
  <p class="sub">경기가 끝난 코트의 '게임 종료'를 누르면 그 코트만 기록되고, 대기 게임이 바로 들어가요. 점수는 비워 둬도 돼요.\${deuceOn()?\` <b>\${deuceRule()}.</b>\`:''}</p>
  <div class="msg" id="msg"></div>
  <div class="btns"><button class="ghost" onclick="fcModify()">코트 배정 고치기</button><button class="ghost" onclick="fcEndAll()">모든 코트 한꺼번에 종료</button></div>
  \${freeQueueHtml(1)}
  \${S.rounds.length?\`<div class="edit-rounds"><span class="sub">최근 경기 점수 수정:</span>\${S.rounds.map((_,i)=>i).slice(-8).map(i=>\`<button class="ghost small" onclick="openEdit(\${i})">\${i+1}</button>\`).join('')}</div>\`:''}
  <div class="btns"><button class="ghost" onclick="cancelDraw()">\${S.rounds.length?'← 지금 코트 배정 취소':'← 설정으로 돌아가기'}</button><button class="ghost" onclick="finish()">모든 경기 종료 · 순위 보기</button></div>\${resetGameBtn()}</div>\`;
}
/* 자율 게임 대기 코트: 다음 라운드에`);
rep(".court .fin{margin-top:6px;display:flex;justify-content:flex-end}",".court .fin{margin-top:6px;display:flex;justify-content:flex-end}\n.fc-end{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.fc-end .sub{flex:1;min-width:0;margin:0;font-size:12.5px;line-height:1.4;overflow-wrap:anywhere}.fc-end button{flex:none;width:auto;min-height:44px;padding:8px 14px;white-space:nowrap}\n.fq-wait{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:13px;font-weight:700;color:var(--sub)}.fq-wait select{flex:1;width:auto;min-width:0;min-height:44px;margin:0;font-size:16px;font-weight:700}.fq-wait.on select{border:2px solid var(--navy);color:var(--navy);background:var(--cream)}");

/* ---- 기존 화면에 연결 ---- */
rep("  if(S.current&&S.current.flow)return renderFlow();\n  const c=S.current,rest=","  if(S.current&&S.current.flow)return renderFlow();\n  if(isFc(S.current))return renderFc();\n  const c=S.current,rest=");
// 배정 완료: 실제 코트 번호 기억 (가운데 코트가 비어도 이름이 안 밀려요) + 고치기 전 점수 유지
rep("  S.current={assign,rest:ready().filter(p=>assign[p]==null),scores:{},...szTag(z)};UI.freeSel=null;",
"  const sc0={};if(courtEnd()&&c.psc)full.forEach((k,j)=>{const o=c.psc[k];if(o&&o.g===fcSig(c.slots[2*k+1],c.slots[2*k+2])){sc0[2*j+1]=o.s[0];sc0[2*j+2]=o.s[1];}});\n  S.current={assign,rest:ready().filter(p=>assign[p]==null),scores:sc0,...(courtEnd()?{cn:full,nc:c.nc}:{}),...szTag(z)};UI.freeSel=null;");
// 라운드 시작 때 대기 게임 넣기: 지정한 코트 먼저, 나머지는 앞에서부터
rep("    const okp=new Set(ready().filter(p=>!isLeft(p))),usedP=new Set();let k=0;\n",
`    const okp=new Set(ready().filter(p=>!isLeft(p))),usedP=new Set();let k=0;
    if(courtEnd()){
      const Q=S.fq||[],keep=[],put=(g,x)=>{const q=g.map(p=>{if(!p||!okp.has(p)||usedP.has(p))return null;usedP.add(p);return p;});slots[2*x+1]=q.slice(0,z);slots[2*x+2]=q.slice(z,G);};
      const has=g=>g.some(p=>p&&okp.has(p)&&!usedP.has(p)),taken=new Set(),done=new Set();
      Q.forEach((g,i)=>{const x=fqCourt(i);if(x!=null&&x<nc&&g.length===G&&!taken.has(x)&&has(g)){put(g,x);taken.add(x);done.add(i);}});
      Q.forEach((g,i)=>{if(done.has(i)||fqCourt(i)!=null||g.length!==G||!has(g))return;let x=0;while(x<nc&&taken.has(x))x++;if(x>=nc)return;put(g,x);taken.add(x);done.add(i);});
      Q.forEach((g,i)=>{if(!done.has(i)&&g.length===G)keep.push([g,fqCourt(i)]);});S.fq=keep.map(x=>x[0]);S.fqc=keep.map(x=>x[1]);
    }else
`);
rep("  if(!confirm(c.free?'코트에 넣은 사람을 모두 비울까요?':m))return;\n","  if(!confirm(c.free?'코트에 넣은 사람을 모두 비울까요?':m))return;\n  if(c.ed){Object.keys(c.slots).forEach(t=>{c.slots[t]=c.slots[t].map(()=>null);});UI.freeSel=null;save();render();return;}\n");
rep(`<button class="ghost" onclick="cancelDraw()">\${S.rounds.length?'← 이번 라운드 취소':'← 설정으로 돌아가기'}</button><button class="ghost" onclick="redraw()">모두 비우기</button>`,
`\${c.ed?'':\`<button class="ghost" onclick="cancelDraw()">\${S.rounds.length?(courtEnd()?'← 코트 배정 취소':'← 이번 라운드 취소'):'← 설정으로 돌아가기'}</button>\`}<button class="ghost" onclick="redraw()">모두 비우기</button>`);
rep("<h2>${rn}라운드 자율 게임${","<h2>${courtEnd()?'':rn+'라운드 '}자율 게임${");
rep("코트에 못 들어간 사람은 이번 라운드 휴식이 돼요. 빈 코트는 빠져요.</p>","${courtEnd()?'코트에 못 들어간 사람은 쉬는 중이 되고, 빈 코트에는 나중에 대기 게임을 넣을 수 있어요.':'코트에 못 들어간 사람은 이번 라운드 휴식이 돼요. 빈 코트는 빠져요.'}</p>");
rep("if(!confirm(S.rounds.length?'이번 추첨을 취소할까요?'","if(!confirm(isFc(c)&&S.rounds.length?'지금 코트에서 하는 경기를 모두 취소할까요?\\n(끝난 경기 기록은 그대로 남아요)':S.rounds.length?'이번 추첨을 취소할까요?'");
// 지난 경기로 돌아가기: 코트·시각·점수 없음 표시 유지
rep("orig:{...r.scores},...(r.tm?{tm:r.tm}:{}),...szTag(szOf(r))};","orig:{...r.scores},...(r.tm?{tm:r.tm}:{}),...(r.court!=null&&r.at?{court:r.court,at:r.at,...(r.ns?{ns:1}:{})}:{}),...szTag(szOf(r))};");
rep("scores:{...c.orig},...(c.tm?{tm:c.tm}:{}),...szTag(szOf(c))});","scores:{...c.orig},...(c.tm?{tm:c.tm}:{}),...(c.court!=null&&c.at?{court:c.court,at:c.at,...(c.ns?{ns:1}:{})}:{}),...szTag(szOf(c))});");
rep("scores:{...c.scores},...(c.tm?{tm:c.tm}:{}),...szTag(szOf(c))});","scores:{...c.scores},...(c.tm?{tm:c.tm}:{}),...(c.orig&&c.court!=null&&c.at?{court:c.court,at:c.at}:{}),...szTag(szOf(c))});");
rep("if(!confirm(`${n}라운드로 돌아갈까요?","if(!confirm(`${n}${byGame()?'번째 경기':'라운드'}로 돌아갈까요?");
rep("let h=`<div class=\"card\"><h2>${rn}라운드 ${again?","let h=`<div class=\"card\"><h2>${rn}${again&&c.court!=null?'번째 경기':'라운드'} ${again?");
rep("onclick=\"saveRound()\">${rn}라운드 점수 저장","onclick=\"saveRound()\">${rn}${again&&c.court!=null?'번째 경기':'라운드'} 점수 저장");
// 이탈
rep("  if(!confirm(m))return;\n  S.left[p]=S.rounds.length;\n  if(c&&c.free",
"  if(isFc(c)){const m1=fcGames(c),k=Object.keys(m1).find(x=>m1[x].a.includes(p)||m1[x].b.includes(p));\n    if(!confirm(`${p} 님을 이탈 처리할까요?\\n지금까지 기록은 순위에 그대로 남아요.${k!=null?`\\n\\n${p} 님이 ${courtName(+k)}에서 경기 중이라, 그 코트 경기만 취소되고 대기 게임이 들어가요.\\n(경기 도중 다친 거라면 취소를 누르고 '${courtName(+k)} 게임 종료'를 먼저 눌러 주세요.)`:''}`))return;\n    S.left[p]=S.rounds.length;if(k!=null)fcLeave(p);else{c.rest=(c.rest||[]).filter(x=>x!==p);save();render();}return;}\n  if(!confirm(m))return;\n  S.left[p]=S.rounds.length;\n  if(c&&c.free");
rep("const fl=S.current&&S.current.flow&&S.current.courts.some(Boolean);","const fl=isFc(S.current)||S.current&&S.current.flow&&S.current.courts.some(Boolean);");
// 대기 코트 칸
rep("S.fq.splice(i,1);UI.fqSel=null;save();render();}","fqDrop(i);UI.fqSel=null;save();render();}");
rep("return courtName(Math.floor((t-1)/2));}return '';};","return cName(c,Math.floor((t-1)/2));}return '';};");
rep("<button class=\"ghost small danger\" onclick=\"fqDel(${i})\">✕</button></span></div>\n","<button class=\"ghost small danger\" onclick=\"fqDel(${i})\">✕</button></span></div>${courtPick(i)}\n");
rep("  const q=Q.map((g,i)=>`<div class=\"fcourt qcourt\"><div class=\"fc-title\">대기 ${i+1}<span class=\"qbtns\"><button class=\"ghost small danger\" onclick=\"fqDel",
"  const NC=c?(c.free?c.nc:fcNc(c)):Math.max(1,courtsFor(ready().length));\n  const courtPick=i=>{if(!courtEnd())return '';const v=fqCourt(i),n=Math.max(NC,v==null?0:v+1);return `<label class=\"fq-wait${v!=null?' on':''}\">들어갈 코트<select aria-label=\"대기 ${i+1} 들어갈 코트\" onchange=\"fqSetCourt(${i},this.value)\"><option value=\"\"${v==null?' selected':''}>먼저 비는 코트</option>${Array.from({length:n},(_,k)=>`<option value=\"${k}\"${v===k?' selected':''}>${fqWaitLabel(k)}</option>`).join('')}</select></label>`;};\n  const q=Q.map((g,i)=>`<div class=\"fcourt qcourt\"><div class=\"fc-title\">대기 ${i+1}<span class=\"qbtns\"><button class=\"ghost small danger\" onclick=\"fqDel");
rep("<p class=\"sub\">다음 라운드에 들어갈 게임을 미리 짜 둬요. 대기 자리를 누르고 참석자 이름을 누르면 들어가요 (쉬는 사람·경기 중인 사람 모두 가능). 들어간 사람을 한 번 누르면 빠져요. 다음 라운드 코트 배정 때 대기 1번부터 코트에 바로 들어가요.</p>",
"<p class=\"sub\">${courtEnd()?\"다음에 들어갈 게임을 미리 짜 둬요. 대기 자리를 누르고 참석자 이름을 누르면 들어가요 (쉬는 사람·경기 중인 사람 모두 가능). 들어간 사람을 한 번 누르면 빠져요. 코트가 끝나면 그 코트로 정한 대기 게임이 먼저, 없으면 '먼저 비는 코트' 게임이 대기 1번부터 들어가요. 아직 다른 코트에서 경기 중인 사람이 있는 게임은 그 경기가 끝난 뒤에 들어가요.\":'다음 라운드에 들어갈 게임을 미리 짜 둬요. 대기 자리를 누르고 참석자 이름을 누르면 들어가요 (쉬는 사람·경기 중인 사람 모두 가능). 들어간 사람을 한 번 누르면 빠져요. 다음 라운드 코트 배정 때 대기 1번부터 코트에 바로 들어가요.'}</p>");
rep("fq:Array.isArray(S.fq)?S.fq:[]};\n  UI.manage","fq:Array.isArray(S.fq)?S.fq:[],...(Array.isArray(S.fqc)?{fqc:S.fqc}:{})};\n  UI.manage");
// 끝난 뒤 화면
rep("<h2>${n}${isFlow()?'경기':'라운드'} 저장 완료</h2>","<h2>${n}${byGame()?'경기':'라운드'} 저장 완료</h2>");
rep("${isFlow()?'':fairHint()}${arriveHint()}","${byGame()?'':fairHint()}${arriveHint()}");
rep("${isFlow()?'코트 순환 시작':`${n+1}라운드 ${S.play==='free'?'코트 배정':'추첨'}`}","${isFlow()?'코트 순환 시작':S.play==='free'&&courtEnd()?'코트 배정':`${n+1}라운드 ${S.play==='free'?'코트 배정':'추첨'}`}");
rep("onclick=\"goBackLast()\">← ${n}라운드로 돌아가기","onclick=\"goBackLast()\">← ${n}${byGame()?'번째 경기':'라운드'}로 돌아가기");
rep("<span class=\"sub\">라운드 점수 수정:</span>${S.rounds.map((_,i)=>`<button class=\"ghost small\" onclick=\"openEdit(${i})\">${i+1}R</button>`)","<span class=\"sub\">${byGame()?'경기':'라운드'} 점수 수정:</span>${S.rounds.map((_,i)=>`<button class=\"ghost small\" onclick=\"openEdit(${i})\">${i+1}${byGame()?'':'R'}</button>`)");
rep("<span class=\"count-pill\">${S.rounds.length}${isFlow()?'경기':'라운드'}${B?","<span class=\"count-pill\">${S.rounds.length}${byGame()?'경기':'라운드'}${B?");
rep("function displayRound(){\n","function displayRound(){\n  if(S.phase==='play'&&isFc(S.current))S.current.rest=fcRest(S.current); // 늦게 온 사람·빠진 사람 반영\n");
// 전체 화면 코트판
rep("function boardSave(){\n","function boardSave(){\n  if(isFc(S.current)){fcEndAll();return;}\n");
/* ---- 회원 화면: 끝난 경기 수 + 대기 코트(몇 코트 대기) ---- */
rep("  if(c&&!c.flow&&S.play==='free')o.free=1;","  if(S.phase==='play'&&S.play==='free'&&courtEnd()&&(isFc(c)||byGame())){o.fc=1;o.done=S.rounds.length;}\n  if(isFc(c)||(c&&c.free&&courtEnd())){const m=isFc(c)?fcGames(c):{},on=new Set(Object.values(m).flatMap(g=>[...g.a,...g.b])),L=(S.fq||[]).map((g,i)=>i).filter(i=>S.fq[i].length&&S.fq[i].every(Boolean));\n    o.queue=L.map(i=>{const g=S.fq[i],h=g.length/2;return [g.slice(0,h),g.slice(h)].map(t=>t.map(p=>{const x=lvOf(p);if(on.has(p))x.pl=1;return x;}));});o.qc=L.map(i=>fqCourt(i)??-1);o.qn=L.map(i=>i+1);}\n  if(c&&!c.flow&&S.play==='free')o.free=1;");
rep("  d.no=+d.no||0;d.done=+d.done||0;","  d.no=+d.no||0;d.done=+d.done||0;d.qc=arr(d.qc).map(x=>+x);d.qn=arr(d.qn).map(x=>+x||0);");
rep("queue:null,flow:null,done:null,","queue:null,flow:null,fc:null,qc:null,qn:null,done:null,");
rep("delete REMOTE.flow;delete REMOTE.tsc;","delete REMOTE.flow;delete REMOTE.fc;delete REMOTE.tsc;");
rep("const qi=d.flow?(d.queue","const qi=d.flow||d.fc?(d.queue");
rep("님은 <b>대기 ${qi+1}번 게임</b>이에요. 코트가 비면 들어가요</div>`","님은 <b>대기 ${qNo(d,qi)}번 게임</b>이에요. ${qCt(d,qi)?`<b>${qCt(d,qi)}</b>가 비면 들어가요`:'코트가 비면 들어가요'}</div>`");
rep("님은 ${d.flow?'지금 <b>쉬는 중</b>이에요'","님은 ${d.flow||d.fc?'지금 <b>쉬는 중</b>이에요'");
rep("function myStatus(d,me){","const qNo=(d,i)=>d.fc&&d.qn&&d.qn[i]||i+1,qCt=(d,i)=>{const k=d.fc&&d.qc?+d.qc[i]:-1;return k>=0&&k<26?courtName(k):'';};\nfunction myStatus(d,me){");
rep("const qh=d.flow&&!(S.phase==='play'&&UI.admin&&S.current&&S.current.flow)?","const qh=(d.flow||d.fc&&(d.queue||[]).length)&&!(S.phase==='play'&&UI.admin&&S.current&&(S.current.flow||d.fc||S.current.free))?");
rep("<small>· 코트가 끝나면 1번부터 들어가요${(d.queue||[]).some(","<small>· 코트가 끝나면 ${d.fc?'들어가요':'1번부터 들어가요'}${!d.fc&&(d.queue||[]).some(");
rep("<div class=\"bcourt-label\">대기 ${i+1}</div>","<div class=\"bcourt-label\">대기 ${qNo(d,i)}${qCt(d,i)?` · ${qCt(d,i)} 대기`:''}</div>");
rep("${d.flow?`코트 순환 · 끝난 경기 ${d.done||0}`:`${d.no}라운드`}</span><span class=\"bd-chip","${d.flow?`코트 순환 · 끝난 경기 ${d.done||0}`:d.fc?`자율 게임 · 끝난 경기 ${d.done||0}`:`${d.no}라운드`}</span><span class=\"bd-chip");
rep("${d.flow?'쉬는 중':'휴식'} · ${d.rest.map","${d.flow||d.fc?'쉬는 중':'휴식'} · ${d.rest.map");
// 설명 문구
rep("free:'관리자가 코트에 사람을 직접 넣어요. 다음 게임은 대기 코트에 미리 짜 둘 수 있어요.'","free:'관리자가 코트에 사람을 직접 넣어요. '+(courtEnd()?'코트마다 게임을 끝내면 대기 코트에 짜 둔 게임이 바로 들어가요.':'다음 게임은 대기 코트에 미리 짜 둘 수 있어요.')");
rep("${S.play==='free'?'모임 시작 · 1라운드 코트 배정'","${S.play==='free'?(courtEnd()?'모임 시작 · 코트 배정':'모임 시작 · 1라운드 코트 배정')");

if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');
ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 자율 게임 코트별 게임 종료 + 대기 게임 '몇 코트 대기' 칸. `);
const pages=['coach.html','student.html'].map(f=>{const s=rd(f);if(!/const PAGE_VER='v\d+'/.test(s))throw new Error(f);return [f,s.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`)];});
pages.forEach(([f,s])=>wr(f,s));wr('index.html',ix);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));console.log('완료 v'+old+' → v'+nv+(ALL?' (모든 모임)':''));
