/* ---------- 대회 대진표 (토너먼트) ----------
   서버 rooms/<ROOM>/cup = {list:[대진표]} · 관리자가 만들고 점수를 넣으면 모두에게 실시간으로 보여요. 오늘 게임(S)·기록·벌금과는 완전히 따로예요
   대진표 = {id, t:이름, teams:[{id,a,b}], third:3·4위전, slots:[1회전 자리 순서대로 팀 id, ''=부전승], sc:{'라운드_번호':[왼쪽,오른쪽], th:[..]}}
   이긴 팀은 저장하지 않고 점수에서 계산해요(cupTree) → 점수를 고치면 다음 경기 자리도 저절로 맞아요 */
const CUP_ON=()=>CLUB_CODE==='yonex'; // 기본 틀: YONEX에서 먼저 써 보고, 어느 모임·요금제에 넣을지는 준호님 결정 뒤에
const CUP_MAX=64;
let CUP={list:[]},CUP_ETAG=null,CUP_BUSY=false,CUP_DIRTY=false;
const CU={id:null,pick:[],all:false,m:null}; // 이 기기 화면 상태: 보고 있는 대진표, 고르는 중인 이름, 전체 멤버 보기, 점수 넣는 경기
const cupArr=x=>Array.isArray(x)?x.filter(y=>y!=null):Object.values(x||{});
const cupURL=()=>`${CLOUD_URL.replace(/\/$/,'')}/rooms/${ROOM}/cup.json`;
const cupFix=d=>({list:cupArr(d&&d.list).filter(c=>c&&c.id).map(c=>({...c,t:c.t||'',teams:cupArr(c.teams),slots:cupArr(c.slots),sc:c.sc||{}}))});
function cupPull(){
  if(!CLOUD_URL||CUP_BUSY)return Promise.resolve();
  return fetch(cupURL(),{cache:'no-store',headers:{'X-Firebase-ETag':'true'}}).then(r=>{const e=r.headers.get('ETag');return okJson(r).then(d=>{if(CUP_BUSY)return;CUP_ETAG=e;CUP=cupFix(d);
    if(UI.view==='cup'){const a=document.activeElement;if(!(a&&a.matches&&a.matches('input,textarea,select')))render();}});}).catch(()=>{});
}
function subscribeCup(){if(!CUP_ON())return;cupPull();roomWatch('cup',cupPull);}
// 저장은 한 번에 하나씩: 저장 중에 또 바꾸면 끝난 뒤 마지막 값으로 한 번 더. 다른 기기가 먼저 바꿨으면(412) 덮어쓰지 않고 다시 받아요
function cupPush(){
  if(!CLOUD_URL)return;if(CUP_BUSY){CUP_DIRTY=true;return;}
  CUP_BUSY=true;CUP_DIRTY=false;const h={'Content-Type':'application/json','X-Firebase-ETag':'true'};if(CUP_ETAG)h['if-match']=CUP_ETAG;
  fetch(cupURL(),{method:'PUT',headers:h,body:JSON.stringify(CUP)}).then(r=>{
    if(r.status===412){CUP_BUSY=CUP_DIRTY=false;CUP_ETAG=null;CU.m=null;alert('다른 기기에서 대진표가 먼저 바뀌었어요. 최신 내용으로 다시 불러올게요. 확인한 뒤 다시 해 주세요.');return cupPull().then(()=>render());}
    if(!r.ok)throw 0;CUP_ETAG=r.headers.get('ETag')||null;CUP_BUSY=false;if(CUP_DIRTY)cupPush();
  }).catch(()=>{CUP_BUSY=CUP_DIRTY=false;alert('대진표를 서버에 올리지 못했어요. 인터넷 연결을 확인하고 한 번 더 눌러 주세요.');});
}
function openCup(){if(!CUP_ON())return;UI.view='cup';render();window.scrollTo(0,0);}
const cupCur=()=>CUP.list.find(c=>c.id===CU.id)||CUP.list[CUP.list.length-1]||null;
function cupSet(p){const c=cupCur();if(!UI.admin||!c)return;CUP={...CUP,list:CUP.list.map(x=>x.id===c.id?{...x,...p}:x)};cupPush();render();}
const cupId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function cupNew(){if(!UI.admin)return;const id=cupId();CUP={...CUP,list:[...CUP.list,{id,t:'',teams:[],third:1,slots:[],sc:{},at:Date.now()}]};CU.id=id;CU.pick=[];cupPush();render();}
function cupDel(){const c=cupCur();if(!UI.admin||!c||!confirm(`'${cupName(c)}' 대진표를 지울까요? 넣은 팀과 점수가 모두 사라져요.`))return;CUP={...CUP,list:CUP.list.filter(x=>x.id!==c.id)};CU.id=null;CU.pick=[];CU.m=null;cupPush();render();}
const cupName=c=>c.t||'이름 없는 대진표';
/* 참가팀 */
const cupIn=(c,n)=>c.teams.some(t=>canonName(t.a)===canonName(n)||canonName(t.b)===canonName(n));
function cupAdd(a,b){
  const c=cupCur();a=String(a||'').trim().slice(0,12);b=String(b||'').trim().slice(0,12);
  if(!UI.admin||!c)return false;if(!a||!b){alert('두 사람 이름을 모두 적어 주세요.');return false;}
  if(canonName(a)===canonName(b)){alert('같은 이름 두 명은 한 팀이 될 수 없어요.');return false;}
  const dup=[a,b].find(n=>cupIn(c,n));if(dup){alert(`${dup} 님은 이미 이 대진표에 있어요.`);return false;}
  if(c.teams.length>=CUP_MAX){alert(`한 대진표에는 ${CUP_MAX}팀까지 넣을 수 있어요.`);return false;}
  cupSet({teams:[...c.teams,{id:cupId(),a,b}]});return true;
}
function cupPick(n){CU.pick=CU.pick.includes(n)?CU.pick.filter(x=>x!==n):[...CU.pick,n];if(CU.pick.length===2){const [a,b]=CU.pick;CU.pick=[];if(!cupAdd(a,b))render();}else render();}
function cupType(){const a=$('cupA'),b=$('cupB');if(cupAdd(a.value,b.value)){a.value=b.value='';a.focus();}}
function cupOut(id){const c=cupCur();if(c)cupSet({teams:c.teams.filter(t=>t.id!==id)});}
/* 추첨: 자리는 무작위. 부전승은 서로 다른 경기에 고르게 흩어져요(부전승끼리 만나지 않음) */
function cupSeats(size){let o=[1];while(o.length<size){const s=o.length*2+1;o=o.flatMap(x=>[x,s-x]);}return o;}
function cupDraw(){
  const c=cupCur();if(!UI.admin||!c)return;if(c.teams.length<2){alert('두 팀 이상 넣어 주세요.');return;}
  if(Object.keys(c.sc).length&&!confirm('다시 추첨하면 넣은 점수가 모두 지워져요. 다시 추첨할까요?'))return;
  const L=c.teams.map(t=>t.id);for(let i=L.length-1;i>0;i--){const j=fairIndex(i+1);[L[i],L[j]]=[L[j],L[i]];}
  let size=2;while(size<L.length)size*=2;CU.m=null;cupSet({slots:cupSeats(size).map(s=>L[s-1]||''),sc:{}});
}
function cupEdit(){const c=cupCur();if(!c||!confirm('참가팀 고치기로 돌아갈까요? 지금 대진과 점수는 지워지고, 팀 목록은 그대로 남아요.'))return;CU.m=null;cupSet({slots:[],sc:{}});}
/* 대진 계산: 라운드마다 [{k,a,b,s,w,l,bye}] */
function cupTree(c){
  const R=[];let cur=c.slots;
  for(let r=0;cur.length>1;r++){
    const M=[];for(let i=0;i<cur.length/2;i++){
      const a=cur[i*2],b=cur[i*2+1],k=r+'_'+i,m={k,r,i,a,b,s:null,w:null,l:null,bye:a===''||b===''};
      if(m.bye)m.w=a||b;else if(a&&b&&c.sc[k]){m.s=c.sc[k];const x=+m.s[0]>+m.s[1];m.w=x?a:b;m.l=x?b:a;}
      M.push(m);}
    R.push(M);cur=M.map(m=>m.w);}
  let th=null;const sf=R[R.length-2];
  if(c.third&&c.teams.length>=4&&sf){const [a,b]=sf.map(m=>m.l);th={k:'th',a,b,s:null,w:null,l:null};if(a&&b&&c.sc.th){th.s=c.sc.th;const x=+th.s[0]>+th.s[1];th.w=x?a:b;th.l=x?b:a;}}
  let no=0;R.forEach((M,r)=>{if(r===R.length-1&&th)th.no=++no;M.forEach(m=>{if(!m.bye)m.no=++no;});});
  return {R,th,all:[...R.slice(0,-1).flat(),...(th?[th]:[]),...R[R.length-1]]};
}
const cupRound=(R,r)=>{const n=R[r].length;return n===1?'결승':n===2?'준결승':n*2+'강';};
const cupWhere=(T,m)=>`${m.no}경기 · ${m.k==='th'?'3·4위전':cupRound(T.R,m.r)}`;
/* 점수 */
function cupOpen(k){const c=cupCur();if(!UI.admin||!c)return;const m=cupTree(c).all.find(x=>x.k===k);if(!m||!m.a||!m.b)return;CU.m={k,x:m.s?m.s[0]:'',y:m.s?m.s[1]:''};render();const e=$('cupX');if(e&&!m.s)e.focus();}
function cupShut(){CU.m=null;if(document.activeElement)document.activeElement.blur();render();}
// 이긴 팀이 바뀌면 그 뒤 경기(다음 라운드들, 3·4위전)의 점수는 맞지 않으니 물어보고 지워요
function cupStore(v){
  const c=cupCur();if(!UI.admin||!c||!CU.m)return;const T=cupTree(c),m=T.all.find(x=>x.k===CU.m.k);if(!m)return cupShut();
  const w=v&&(v[0]>v[1]?m.a:m.b),sc={...c.sc};if(v)sc[m.k]=v;else delete sc[m.k];
  if(m.k!=='th'&&m.w&&m.w!==w){const L=[];for(let r=m.r+1,i=m.i>>1;r<T.R.length;r++,i>>=1)L.push(r+'_'+i);if(m.r<=T.R.length-2)L.push('th');
    const cut=L.filter(k=>sc[k]);if(cut.length&&!confirm(`이긴 팀이 바뀌어서 뒤 경기 ${cut.length}개의 점수를 지워야 해요. 계속할까요?`))return;cut.forEach(k=>delete sc[k]);}
  CU.m=null;if(document.activeElement)document.activeElement.blur();cupSet({sc});
}
function cupSave(){
  const x=String(CU.m.x).trim(),y=String(CU.m.y).trim();if(!/^\d{1,2}$/.test(x)||!/^\d{1,2}$/.test(y)){alert('두 팀 점수를 숫자로 넣어 주세요.');return;}
  if(+x===+y){alert('같은 점수로는 이긴 팀을 정할 수 없어요.');return;}cupStore([+x,+y]);
}
/* 화면 */
function renderCup(){
  const c=cupCur(),tabs=CUP.list.length>1||(UI.admin&&c)?`<div class="cup-tabs">${CUP.list.map(x=>`<button class="${c&&x.id===c.id?'navy':'ghost'}" onclick="CU.id='${esc(x.id)}';CU.pick=[];CU.m=null;render()">${esc(cupName(x))}</button>`).join('')}${UI.admin?'<button class="ghost" onclick="cupNew()">＋ 대진표 추가</button>':''}</div>`:'';
  if(!c)return `<div class="posts-wrap"><div class="card"><h2>대회 대진표</h2><p class="sub">${UI.admin?'종목마다 대진표를 하나씩 만들어요. 팀을 넣고 추첨하면 토너먼트가 자동으로 그려져요.':'아직 만들어진 대진표가 없어요.'}</p>${UI.admin?'<div class="btns"><button class="primary" onclick="cupNew()">대진표 만들기</button></div>':''}</div></div>`;
  return `<div class="posts-wrap">${tabs}${c.slots.length?cupBoard(c):cupSetup(c)}</div>`;
}
const cupTeamName=t=>t?`${t.a} · ${t.b}`:'';
function cupSetup(c){
  const L=c.teams.length?`<ul class="cup-teams">${c.teams.map((t,i)=>`<li><i>${i+1}</i><span>${esc(cupTeamName(t))}</span>${UI.admin?`<button class="gx-del" title="빼기" onclick="cupOut('${esc(t.id)}')">✕</button>`:''}</li>`).join('')}</ul>`:'<p class="sub">아직 넣은 팀이 없어요.</p>';
  if(!UI.admin)return `<div class="card"><h2>${esc(cupName(c))}</h2><p class="sub">아직 추첨 전이에요. 추첨하면 여기에 대진표가 보여요.</p>${L}</div>`;
  const today=attendList(),src=CU.all||!today.length?Object.keys(ROSTER):today;
  const names=[...new Set(src.map(dn))].filter(n=>!cupIn(c,n)).sort((a,b)=>a.localeCompare(b,'ko'));
  const n=c.teams.length;let size=2;while(size<n)size*=2;
  return `<div class="card"><div class="attendee-head"><h2>1. 대진표 이름</h2><button class="ghost small danger" onclick="cupDel()">이 대진표 지우기</button></div><input id="cupT" type="text" maxlength="20" placeholder="예: 남자복식 B조" value="${esc(c.t)}" onchange="cupSet({t:this.value.trim()})"></div>
  <div class="card"><div class="attendee-head"><h2>2. 참가팀 넣기</h2><span class="count-pill">${n}팀</span></div>
    <p class="sub">같은 팀 두 사람의 이름을 차례로 누르면 한 팀이 돼요.${CU.pick.length?` <b>${esc(CU.pick[0])}</b> 님의 짝을 눌러 주세요.`:''}</p>
    ${today.length?`<div class="seg"><button class="${CU.all?'':'on'}" onclick="CU.all=false;render()">오늘 참석자</button><button class="${CU.all?'on':''}" onclick="CU.all=true;render()">전체 멤버</button></div>`:''}
    <div class="cup-names">${names.map(x=>`<button class="${CU.pick.includes(x)?'on':''}" data-n="${esc(x)}" onclick="cupPick(this.dataset.n)">${esc(x)}</button>`).join('')||'<p class="sub">더 고를 이름이 없어요.</p>'}</div>
    <p class="sub">명단에 없는 사람은 직접 적어 주세요.</p>
    <div class="cup-two"><input id="cupA" type="text" maxlength="12" placeholder="이름"><input id="cupB" type="text" maxlength="12" placeholder="짝 이름" onkeydown="if(event.key==='Enter'){event.preventDefault();cupType();}"><button class="navy" onclick="cupType()">추가</button></div>${L}</div>
  <div class="card"><h2>3. 추첨</h2><label class="chk"><input type="checkbox" ${c.third?'checked':''} onchange="cupSet({third:this.checked?1:0})"> 3·4위전 하기 (4팀부터)</label>
    <p class="sub">${n<2?'두 팀부터 추첨할 수 있어요.':`${n}팀이면 ${size===2?'결승 한 경기':size+'강부터 시작'}이에요.${size>n?` 부전승 ${size-n}팀은 추첨으로 정해져요.`:''}`}</p>
    <div class="btns"><button class="primary" onclick="cupDraw()"${n<2?' disabled':''}>추첨해서 대진표 만들기</button></div></div>`;
}
function cupBoard(c){
  const T=cupTree(c),by=Object.fromEntries(c.teams.map(t=>[t.id,t])),nm=id=>cupTeamName(by[id]),me=ME&&!UI.admin?canonName(dn(ME.n)):'';
  const mine=id=>!!(me&&by[id]&&(canonName(by[id].a)===me||canonName(by[id].b)===me));
  const side=(m,x,j)=>{const id=m[x];return `<div class="cup-s${id&&m.w===id&&!m.bye?' w':''}${m.l&&m.l===id?' l':''}${id?'':' n'}${mine(id)?' me':''}"><span>${id?esc(nm(id)):id===''?'부전승':'미정'}</span>${m.s?`<b>${+m.s[j]}</b>`:''}</div>`;};
  const box=m=>{const go=UI.admin&&m.a&&m.b;return `<div class="cup-m${m.bye?' bye':''}${go&&!m.s?' go':''}"${go?` role="button" onclick="cupOpen('${m.k}')"`:''}>${m.bye?'':`<div class="cup-no">${m.no}경기</div>`}${side(m,'a',0)}${side(m,'b',1)}</div>`;};
  const cols=T.R.map((M,r)=>`<div class="cup-col"><div class="cup-rh">${cupRound(T.R,r)}</div><div class="cup-bd">${M.map((m,i)=>`<div class="cup-cell ${i%2?'e':'o'}">${box(m)}</div>`).join('')}</div></div>`).join('');
  const F=T.R[T.R.length-1][0],sl=(T.R[T.R.length-2]||[]).map(m=>m.l).filter(Boolean),third=T.th?(T.th.w?[T.th.w]:[]):sl;
  const win=F.w?`<div class="cup-win"><div class="g"><small>우승</small><b>${esc(nm(F.w))}</b></div><div><small>준우승</small><b>${esc(nm(F.l))}</b></div>${third.length?`<div><small>${third.length>1?'공동 3위':'3위'}</small><b>${third.map(x=>esc(nm(x))).join('<br>')}</b></div>`:''}</div>`:'';
  const nx=T.all.filter(m=>m.a&&m.b&&!m.s),games=T.all.filter(m=>m.no),done=games.filter(m=>m.s).length;
  const next=nx.length?`<div class="card"><div class="attendee-head"><h2>지금 할 수 있는 경기</h2><span class="count-pill">${nx.length}경기</span></div>${UI.admin?'<p class="sub">경기를 누르면 점수를 넣을 수 있어요.</p>':''}<div class="cup-next">${nx.map(m=>{const b=`<small>${cupWhere(T,m)}</small>${esc(nm(m.a))}<br>${esc(nm(m.b))}`;return UI.admin?`<button onclick="cupOpen('${m.k}')">${b}</button>`:`<div class="nx">${b}</div>`;}).join('')}</div></div>`:'';
  const M=CU.m&&UI.admin&&T.all.find(m=>m.k===CU.m.k);
  const dim=M&&M.a&&M.b?`<div class="cup-dim" onclick="if(event.target===this)cupShut()"><div class="cup-box"><h2>${cupWhere(T,M)}</h2><div class="cup-sc"><span>${esc(nm(M.a))}</span><input id="cupX" type="text" inputmode="numeric" maxlength="2" value="${esc(CU.m.x)}" oninput="CU.m.x=this.value"><span>${esc(nm(M.b))}</span><input id="cupY" type="text" inputmode="numeric" maxlength="2" value="${esc(CU.m.y)}" oninput="CU.m.y=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();cupSave();}"></div><div class="btns"><button class="primary" onclick="cupSave()">점수 저장</button><button class="ghost" onclick="cupShut()">닫기</button>${M.s?'<button class="ghost danger" onclick="cupStore(null)">점수 지우기</button>':''}</div></div></div>`:'';
  return `<div class="card"><div class="attendee-head"><h2>${esc(cupName(c))}</h2><span class="count-pill">${c.teams.length}팀 · ${done}/${games.length}경기</span></div>${win}
    <div class="cup-scroll"><div class="cup-br">${cols}</div></div>
    ${T.th?`<div class="cup-rh" style="text-align:left;padding:12px 6px 6px">3·4위전</div><div style="max-width:300px;padding:0 6px">${box(T.th)}</div>`:''}
    ${UI.admin?'<div class="btns"><button class="ghost" onclick="cupDraw()">다시 추첨</button><button class="ghost" onclick="cupEdit()">참가팀 고치기</button><button class="ghost danger" onclick="cupDel()">대진표 지우기</button></div>':''}</div>${next}${dim}`;
}
