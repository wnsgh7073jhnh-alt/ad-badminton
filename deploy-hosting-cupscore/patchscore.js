// 대진표: 게임이 없을 때 '게임 진행 현황' 칸 숨기기 + 점수 칸을 다른 게임 모드 모양으로. 버전 +1. 사용: node patchscore.js <배포폴더>
// 고치는 파일: index.html sw.js coach.html student.html (전부 맞을 때만 한꺼번에 저장)
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');const out={};
const file=(f,fn)=>{let t=fs.readFileSync(path.join(D,f),'utf8');const crlf=t.includes('\r\n');t=t.replace(/\r\n/g,'\n');
  const rep=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw new Error(f+' 기준 글자 '+n+'개: '+a.slice(0,70));t=t.split(a).join(b);};
  fn(rep,()=>t);out[f]=crlf?t.replace(/\n/g,'\r\n'):t;};
let old,nv;
file('sw.js',(rep,t)=>{old=+t().match(/VERSION='ad-badminton-v(\d+)'/)[1];nv=old+1;rep(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`);});
file('index.html',(rep,t)=>{
  const v=t().match(/const APP_VER='v\d+'; \/\/ /g)||[];if(v.length!==1)throw new Error('APP_VER');rep(v[0],`const APP_VER='v${nv}'; // v${nv}: 대진표 점수 칸을 다른 게임 모드처럼, 게임이 없으면 진행 현황 칸 숨김. `);
  const line=(s,b)=>{const L=t().split('\n').filter(l=>l.startsWith(s));if(L.length!==1)throw new Error('줄 '+L.length+'개: '+s);rep(L[0],b(L[0]));};
  const sub=(l,a,b)=>{if(l.split(a).length!==2)throw new Error('줄 안 기준: '+a.slice(0,60));return l.replace(a,()=>b);};
  // CSS
  line('html.ds .cup-next button,.cup-next .nx{',()=>'.cup-box .court{margin:12px 0}.cup-box .team input{width:88px}.cup-fin{display:flex;justify-content:flex-end;margin-top:8px}.cup-fin button{min-height:44px}');
  line('.cup-next small{',()=>'.courts-grid.cup-next{grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))}.cup-next .names{overflow-wrap:anywhere;min-width:0}');
  line('.cup-next{display:grid;',()=>'.cup-next .team input,.cup-box .team input{min-height:44px;font-weight:700}');
  line('.cup-sc{display:grid;',()=>'.cup-box .names{overflow-wrap:anywhere;min-width:0}');
  // 점수 칸
  rep("const CU={id:null,pick:[],all:false,m:null};","const CU={id:null,pick:[],all:false,m:null,d:{}};");
  rep("고르는 중인 이름, 전체 멤버 보기, 점수 넣는 경기","고르는 중인 이름, 전체 멤버 보기, 점수 고치는 창의 경기, 아직 저장 안 한 점수");
  line('function cupOpen(k){',l=>`// 저장 전에 넣던 점수: 화면이 새로 그려져도 남아요. 두 팀이 그대로일 때만 써요
const cupDk=(c,m)=>[c.id,m.k,m.a,m.b].join('|');
const cupNum=e=>{const v=e.value.replace(/\\D/g,'').slice(0,2);if(v!==e.value)e.value=v;return v;};
const cupKey=(e,go)=>{if(e.key!=='Enter')return;e.preventDefault();const L=[...e.target.closest('.court').querySelectorAll('input')],n=L[L.indexOf(e.target)+1];if(n)n.focus();else go();};
function cupDraft(k,i,e){const c=cupCur(),m=c&&cupTree(c).all.find(x=>x.k===k);if(!m)return;const q=cupDk(c,m),d=CU.d[q]||['',''];d[i]=cupNum(e);CU.d[q]=d;}
function cupSaveIn(k){const c=cupCur(),m=c&&cupTree(c).all.find(x=>x.k===k);if(!UI.admin||!m||!m.a||!m.b||m.s)return;const d=CU.d[cupDk(c,m)]||['',''],v=cupChk(d[0],d[1]);if(!v)return;CU.m={k};cupStore(v);}
`+sub(sub(l,"x:m.s?m.s[0]:'',y:m.s?m.s[1]:''","x:m.s?m.s[0]:d[0],y:m.s?m.s[1]:d[1]"),"CU.m={k,","const d=CU.d[cupDk(c,m)]||['',''];CU.m={k,"));
  rep("  const w=v&&(v[0]>v[1]?m.a:m.b),sc={...c.sc};","  if(!v)delete CU.d[cupDk(c,m)];\n  const w=v&&(v[0]>v[1]?m.a:m.b),sc={...c.sc};");
  const T=t(),a=T.indexOf('function cupSave(){'),b=T.indexOf('/* 화면 */',a);if(a<0||b<0||b-a>600)throw new Error('cupSave');
  rep(T.slice(a,b),`function cupChk(x,y){
  x=String(x).trim();y=String(y).trim();if(!/^\\d{1,2}$/.test(x)||!/^\\d{1,2}$/.test(y)){alert('두 팀 점수를 숫자로 넣어 주세요.');return null;}
  if(+x===+y){alert('같은 점수로는 이긴 팀을 정할 수 없어요.');return null;}return [+x,+y];
}
function cupSave(){const v=CU.m&&cupChk(CU.m.x,CU.m.y);if(v)cupStore(v);}
// 다른 게임 모드의 코트 점수 칸(teamRow)과 같은 모양. inp(0|1) = 점수 칸, 없으면 보기만
function cupCourt(title,na,nb,inp,foot){
  const row=(n,i)=>\`<div class="team"><span class="tag" style="background:\${teamColor({},i+1)}">\${i+1}번</span><span class="names">\${esc(n)}</span>\${inp?inp(i):''}</div>\`;
  return \`<div class="court"><div class="court-title">\${title}</div>\${row(na,0)}<div class="vs">vs</div>\${row(nb,1)}\${foot||''}</div>\`;
}
`);
  rep("cupSet({slots:cupSeats(size)","CU.d={};cupSet({slots:cupSeats(size)");
  rep("CU.m=null;cupSet({slots:[],sc:{}});","CU.m=null;CU.d={};cupSet({slots:[],sc:{}});");
  line("  const next=nx.length?`<div class=\"card\">",()=>`  const inp=(id,v,on,go)=>\`<input\${id?\` id="\${id}"\`:''} type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" placeholder="점수" aria-label="점수" value="\${esc(v)}" oninput="\${on}" onkeydown="cupKey(event,()=>\${go})">\`;
  const next=nx.length?\`<div class="card"><div class="attendee-head"><h2>지금 할 수 있는 경기</h2><span class="count-pill">\${nx.length}경기</span></div><div class="courts-grid cup-next">\${nx.map(m=>{const d=CU.d[cupDk(c,m)]||['',''];
    return cupCourt(cupWhere(T,m),nm(m.a),nm(m.b),UI.admin?i=>inp('',d[i],\`cupDraft('\${m.k}',\${i},this)\`,\`cupSaveIn('\${m.k}')\`):null,UI.admin?\`<div class="cup-fin"><button type="button" class="small navy" onclick="cupSaveIn('\${m.k}')">점수 저장</button></div>\`:'');}).join('')}</div>\${UI.admin?'<p class="sub">경기가 끝나면 두 팀 점수를 넣고 저장해 주세요. 이긴 팀이 다음 경기로 올라가요. 저장한 점수는 위 대진표에서 그 경기를 누르면 고칠 수 있어요.</p>':''}</div>\`:'';`);
  line("  const dim=M&&M.a&&M.b?",()=>`  const dim=M&&M.a&&M.b?\`<div class="cup-dim" onclick="if(event.target===this)cupShut()"><div class="cup-box"><h2>\${M.s?'점수 고치기':'점수 넣기'}</h2>\${cupCourt(cupWhere(T,M),nm(M.a),nm(M.b),i=>i?inp('cupY',CU.m.y,'CU.m.y=cupNum(this)','cupSave()'):inp('cupX',CU.m.x,'CU.m.x=cupNum(this)','cupSave()'))}<div class="btns"><button class="primary" onclick="cupSave()">점수 저장</button><button class="ghost" onclick="cupShut()">닫기</button>\${M.s?'<button class="ghost danger" onclick="cupStore(null)">점수 지우기</button>':''}</div></div></div>\`:'';`);
  // 진행 현황: 대진표가 보이고 진행 중인 게임이 없으면 제목과 빈 칸을 빼요 (게임이 돌아가는 중이면 그대로)
  rep("function cupLiveHtml(){","const cupOnly=d=>CUP_ON()&&(cupMode()||CUP.list.some(c=>c.slots.length))&&(cupMode()?!(d&&d.live):!(d&&((d.courts||[]).length||(d.rank||[]).length)));\nfunction cupLiveHtml(){");
  rep("if(!L.length)return '';\n  let c=cupCur();","if(!L.length)return cupMode()&&S.phase==='setup'?`<div class=\"card\"><h2>대회 대진표</h2><p class=\"sub\">아직 추첨한 대진표가 없어요.${UI.admin?' 경기 운영에서 팀을 넣고 추첨하면 여기에 보여요.':''}</p></div>`:'';\n  let c=cupCur();");
  rep("  if(headOnly)return head+noticeBanner","  if(headOnly)return (cupOnly(d)?head.replace('<div class=\"lh-title\">게임 진행 현황</div>',''):head)+noticeBanner");
  rep("if(t==='court')h=`<div class=\"main-live\">${liveSection(mainLiveData(),true)}</div>${cupLiveHtml()}`;","if(t==='court'){const d=mainLiveData(),cl=cupLiveHtml();h=`<div class=\"main-live\">${liveSection(d,true,!!cl&&cupOnly(d))}</div>${cl}`;}");
});
['coach.html','student.html'].forEach(f=>file(f,(rep,t)=>{const v=t().match(/const PAGE_VER='v\d+'/g)||[];if(v.length!==1)throw new Error(f);rep(v[0],`const PAGE_VER='v${nv}'`);}));
Object.entries(out).forEach(([f,s])=>fs.writeFileSync(path.join(D,f),s));console.log('완료 v'+old+' → v'+nv);
