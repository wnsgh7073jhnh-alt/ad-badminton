// 대회 대진표를 위쪽 버튼에서 경기 운영 → 게임 모드로 옮김 (YONEX만) + 버전 +1. 사용: node patchmode.js <사이트폴더>
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const sw=rd('sw.js'),old=+sw.match(/VERSION='ad-badminton-v(\d+)'/)[1],nv=old+1;let ix=rd('index.html');const NL=ix.includes('\r\n')?'\r\n':'\n';
const rep=(a,b,k=1)=>{a=a.replace(/\n/g,NL);b=b.replace(/\n/g,NL);const n=ix.split(a).length-1;if(n!==k)throw new Error('기준 글자 '+n+'개 ('+a.slice(0,60)+')');ix=ix.split(a).join(b);};
const cutLine=a=>{const L=ix.split(NL),h=L.filter(l=>l.startsWith(a));if(h.length!==1)throw new Error('줄 '+h.length+'개 ('+a.slice(0,60)+')');L.splice(L.indexOf(h[0]),1);ix=L.join(NL);};
// 1) 위쪽 버튼과 따로 있던 화면 없앰
cutLine("    +(CUP_ON()&&UI.view!=='cup'?");cutLine("  else if(UI.view==='cup')h=renderCup();");cutLine("  if(UI.view==='cup'&&!CUP_ON())UI.view='main';");
cutLine("function openCup(){");cutLine("  cup:'<svg");cutLine('@media(max-width:385px){html.top-band .top-actions:has(>button:nth-child(6))');
rep("'posts','raffle','cup'].includes","'posts','raffle'].includes",2);rep("'raffle','cup','crew','notice']","'raffle','crew','notice']");rep("'raffle','cup','history'].includes(v)","'raffle','history'].includes(v)");
// 2) 게임 모드 줄에 '대진표'
rep("lock||feat('flowPlay')]].filter(x=>x[2]);\n  const cur=S.play","lock||feat('flowPlay')],['cup','대진표',CUP_ON()]].filter(x=>x[2]);\n  const cur=cupMode()?'cup':S.play");
rep("const hint={auto:'라운드마다 모든 코트를 한 번에 추첨해요.',free:'관리자가 코트에 사람을 직접 넣어요. '+","const hint={cup:'대회처럼 이긴 팀이 다음 경기로 올라가는 토너먼트예요. 오늘 게임의 순위·기록과는 따로예요.',auto:'라운드마다 모든 코트를 한 번에 추첨해요.',free:'관리자가 코트에 사람을 직접 넣어요. '+");
rep("(lock&&cur!=='vs'?","(lock&&cur!=='vs'&&cur!=='cup'?");
rep("  if(!PLAY3())return setPlayOld(v);","  if(v==='cup'){cupModeSet(true);render();return;}\n  if(!PLAY3())return setPlayOld(v);");
rep("  if(!(S.current&&S.current.flow))S.sz=v==='vs'?","  cupModeSet(false);\n  if(!(S.current&&S.current.flow))S.sz=v==='vs'?");
rep("function renderSetupGame(){\n","function renderSetupGame(){\n  if(cupMode())return `<div class=\"card\"><h2>경기 방식</h2>${playSeg('')}</div>${renderCup()}`;\n");
// 3) 추첨이 끝난 대진표는 모두가 '실시간 코트' 탭에서 봐요 (관리자는 거기서 점수도 넣어요)
rep("const cupCur=()=>",`// '대진표' 모드는 이 기기 화면에서만 기억해요 (S.play는 그대로 → 오늘 게임·다른 기기에 영향 없음)
const cupMode=()=>CUP_ON()&&CU.on;
function cupModeSet(v){CU.on=v;CU.m=null;CU.pick=[];try{sessionStorage.setItem('cupmode',v?'1':'');}catch(e){}}
try{CU.on=sessionStorage.getItem('cupmode')==='1';}catch(e){}
function cupLiveHtml(){
  if(!CUP_ON())return '';const L=CUP.list.filter(c=>c.slots.length);if(!L.length)return '';
  let c=cupCur();if(!L.includes(c)){c=L[L.length-1];CU.id=c.id;CU.m=null;}
  return \`<div class="cup-live"><h2>대회 대진표</h2>\${L.length>1?cupTabs(L,c,false):''}\${cupBoard(c,true)}</div>\`;
}
const cupTabs=(L,c,add)=>\`<div class="cup-tabs">\${L.map(x=>\`<button class="\${c&&x.id===c.id?'navy':'ghost'}" onclick="CU.id='\${esc(x.id)}';CU.pick=[];CU.m=null;render()">\${esc(cupName(x))}</button>\`).join('')}\${add?'<button class="ghost" onclick="cupNew()">＋ 대진표 추가</button>':''}</div>\`;
const cupCur=()=>`);
{const a="tabs=CUP.list.length>1||(UI.admin&&c)?`",i=ix.indexOf(a),e="</div>`:'';",j=ix.indexOf(e,i);if(i<0||j<0||ix.indexOf(a,i+1)>=0)throw new Error('tabs');ix=ix.slice(0,i)+"tabs=c?cupTabs(CUP.list,c,true):'';"+ix.slice(j+e.length);}
rep("function cupBoard(c){","function cupBoard(c,live){");
rep("    ${UI.admin?'<div class=\"btns\"><button class=\"ghost\" onclick=\"cupDraw()\">","    ${UI.admin&&!live?'<div class=\"btns\"><button class=\"ghost\" onclick=\"cupDraw()\">");
rep("if(UI.view==='cup'){const a=document.activeElement;","if(UI.view==='main'){const a=document.activeElement;");
rep("if(t==='court')h=`<div class=\"main-live\">${liveSection(mainLiveData(),true)}</div>`;","if(t==='court')h=`<div class=\"main-live\">${liveSection(mainLiveData(),true)}</div>${cupLiveHtml()}`;");
rep("${cols(renderLiveRank(),renderBoard())}</div>`;}","${cols(renderLiveRank(),renderBoard())}</div>${cupLiveHtml()}`;}");
rep("${renderBoard()}</div>`;\n  if(UI.board)","${renderBoard()}</div>${cupLiveHtml()}`;\n  if(UI.board)");
rep("/* 대회 대진표(토너먼트) */","/* 대회 대진표(토너먼트) */\n.cup-live{margin-top:20px}.cup-live>h2{margin:0 0 10px}\n@media(max-width:480px){.play-seg:not(.vsseg)[style=\"--n:4\"]{grid-template-columns:repeat(2,minmax(0,1fr))}} /* 폰에서 게임 모드가 4개면 2개씩 두 줄 (글자가 칸 밖으로 넘치지 않게) */");
if(/openCup|IC\.cup|==='cup'\)h=/.test(ix))throw new Error('남은 곳 있음');
if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');
ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 대회 대진표를 위쪽 버튼에서 게임 모드로 옮김(YONEX만), 회원은 실시간 코트 탭에서 봄. `);
const pages=['coach.html','student.html'].map(f=>{const s=rd(f);if(!/const PAGE_VER='v\d+'/.test(s))throw new Error(f);return [f,s.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`)];});
pages.forEach(([f,s])=>wr(f,s));wr('index.html',ix);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));console.log('완료 v'+old+' → v'+nv);
