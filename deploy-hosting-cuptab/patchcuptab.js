// 대진표가 시작되면 '경기 운영' 탭 숨기기 + 게임 리셋 버튼 + 1번·2번 색 빼기.
// 사용: node patchcuptab.js <배포폴더> [keep]   (버전 +1. keep을 붙이면 버전 번호는 그대로)
// 고치는 파일: index.html sw.js coach.html student.html (전부 맞을 때만 한꺼번에 저장)
const fs=require('fs'),path=require('path');const D=process.argv[2],KEEP=process.argv[3]==='keep';if(!D)throw new Error('폴더 경로를 주세요');const out={};
const file=(f,fn)=>{let t=fs.readFileSync(path.join(D,f),'utf8');const crlf=t.includes('\r\n');t=t.replace(/\r\n/g,'\n');
  const rep=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw new Error(f+' 기준 글자 '+n+'개: '+a.slice(0,70));t=t.split(a).join(b);};
  fn(rep,()=>t);out[f]=crlf?t.replace(/\n/g,'\r\n'):t;};
let old,nv;
file('sw.js',(rep,t)=>{old=+t().match(/VERSION='ad-badminton-v(\d+)'/)[1];nv=KEEP?old:old+1;if(!KEEP)rep(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`);});
file('index.html',(rep,t)=>{
  const v=t().match(/const APP_VER='v\d+'; \/\/ /g)||[];if(v.length!==1)throw new Error('APP_VER');rep(v[0],(KEEP?v[0]:`const APP_VER='v${nv}'; // `)+`v${nv}: 대진표가 시작되면 경기 운영 탭 숨김, 게임 리셋, 팀 번호 색 뺌. `);
  // 1) 탭: 점수를 다 안 넣은 대진표가 있으면 '시작된' 것. 다른 게임 모드가 S.phase==='play'일 때 숨기는 것과 같아요
  rep("const cupOnly=d=>","// 추첨했고 아직 안 끝난 대진표가 있으면 시작된 것 → 다른 게임 모드처럼 '경기 운영' 탭을 숨겨요. 다 끝나거나 리셋하면 다시 보여요\nconst cupDrawn=()=>CUP_ON()?CUP.list.filter(c=>c.slots.length):[];\nconst cupRun=()=>cupDrawn().some(c=>cupTree(c).all.some(m=>m.no&&!m.s));\n// 추첨한 대진표가 하나도 안 남으면 경기 운영의 대진표 화면으로 돌아가요\nfunction cupHome(){if(cupDrawn().length||S.phase!=='setup')return;cupModeSet(true);setMainTab('ops');}\nconst cupOnly=d=>");
  rep("[...(S.phase==='play'?[]:[['ops','경기 운영',IC.ops]])","[...(S.phase==='play'||cupRun()?[]:[['ops','경기 운영',IC.ops]])");
  rep("t=UI.admin&&S.phase!=='play'?'ops':'court';return t;","t=L[0];return t;");
  rep("setMainTab(mainTab()==='people'?(S.phase==='play'?'court':'ops'):'people');","setMainTab(mainTab()==='people'?mainTabsList()[0][0]:'people');");
  // 탭이 없어도 대진표 추가·다시 추첨·참가팀 고치기를 할 수 있게, 관리자는 실시간 코트에서 전부 보여요
  rep("  let c=cupCur();if(!L.includes(c)){c=L[L.length-1];","  if(UI.admin&&S.phase==='setup'){if(!CUP.list.some(x=>x.id===CU.id))CU.id=L[L.length-1].id;return `<div class=\"cup-live\"><h2>대회 대진표</h2>${renderCup()}</div>`;}\n  let c=cupCur();if(!L.includes(c)){c=L[L.length-1];");
  rep("CU.m=null;CU.d={};cupSet({slots:[],sc:{}});}","CU.m=null;CU.d={};cupSet({slots:[],sc:{}});cupHome();}");
  const L=t().split('\n').filter(l=>l.includes("CU.d={};cupSet({slots:cupSeats(size)"));if(L.length!==1)throw new Error('cupDraw');rep(L[0],L[0]+"\n  setMainTab('court');");
  // 2) 게임 리셋
  rep("대진표를 지울까요? 넣은 팀과 점수가 모두 사라져요.`))return;","대진표를 지울까요? 넣은 팀과 점수가 모두 사라지고 되돌릴 수 없어요.`))return;");
  rep("CU.id=null;CU.pick=[];CU.m=null;cupPush();render();}","CU.id=null;CU.pick=[];CU.m=null;CU.d={};cupPush();render();cupHome();}");
  rep("<button class=\"ghost danger\" onclick=\"cupDel()\">대진표 지우기</button></div>':''}</div>${next}${dim}`;","</div>':''}${next?'':reset}</div>${next}${dim}`;");
  rep("  const next=nx.length?`<div class=\"card\">","  const reset=UI.admin?'<div class=\"dz\"><button type=\"button\" class=\"dz-btn\" onclick=\"cupDel()\">게임 리셋 (이 대진표 지우기)</button></div>':'';\n  const next=nx.length?`<div class=\"card\">");
  rep("저장한 점수는 위 대진표에서 그 경기를 누르면 고칠 수 있어요.</p>':''}</div>`:'';","저장한 점수는 위 대진표에서 그 경기를 누르면 고칠 수 있어요.</p>':''}${reset}</div>`:'';");
  // 3) 색 빼기
  rep("<span class=\"tag\" style=\"background:${teamColor({},i+1)}\">${i+1}번</span><span class=\"names\">${esc(n)}</span>","<span class=\"tag cup-tag\">${i+1}번</span><span class=\"names\">${esc(n)}</span>");
  rep(".cup-box .names{overflow-wrap:anywhere;min-width:0}",".cup-box .names{overflow-wrap:anywhere;min-width:0}.cup-tag{background:none;color:var(--sub);padding:4px 0}.cup-live .dz-btn,.posts-wrap .dz-btn{min-height:44px}");
});
if(!KEEP)['coach.html','student.html'].forEach(f=>file(f,(rep,t)=>{const v=t().match(/const PAGE_VER='v\d+'/g)||[];if(v.length!==1)throw new Error(f);rep(v[0],`const PAGE_VER='v${nv}'`);}));
Object.entries(out).forEach(([f,s])=>fs.writeFileSync(path.join(D,f),s));console.log('완료 v'+old+' → v'+nv);
