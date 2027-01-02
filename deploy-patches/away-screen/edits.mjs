// v325: 경기를 진행하지 않는 기기(태블릿·휴대폰·회원 화면)도 진행 기기와 같은 화면
export default [
// 1) 다른 기기가 경기 중이면 '경기 운영' 숨김
[`function mainTabsList(){return UI.admin?[...(S.phase==='play'||cupRun()?[]:`,
`// v325: 다른 기기에서 경기 중인데 이 기기가 아직 그 게임을 못 받은 동안 (10분 넘게 소식이 없으면 끝난 걸로 봐요)
const awayPlay=()=>S.phase==='setup'&&!isHost()&&!!REMOTE&&REMOTE.phase==='play'&&liveAge()<600000;
function mainTabsList(){return UI.admin?[...(S.phase==='play'||awayPlay()||cupRun()?[]:`],
// 2) 서버로 보는 화면도 3페이지
[`// 옆으로 밀어서 넘기기 (표·입력 칸·화면 가장자리는 빼요)`,
`/* v325: 서버로 보는 화면(회원·다른 기기)도 같은 3페이지. 쉬는 사람은 1·2페이지에 모두 나와요 */
const fcvOn=()=>{if(S.phase!=='setup'||UI.view!=='main'||mainTab()!=='court')return false;const d=mainLiveData();return !!(d&&d.phase==='play'&&d.fc&&d.courts&&d.courts.length);};
function fcvWrap(d){const n=UI.fcp||1,rk=liveSection(d,true,5)||'<div class="card"><h2>현재 순위</h2><p class="sub">아직 끝난 경기가 없어요.</p></div>';
  return \`<div class="fcpg p\${n}"><div class="main-live fcp-h">\${liveSection(d,false,true)}</div>\${fcpNav(n,'경기 중',(d.queue||[]).length)}<div class="main-live fcv-b">\${n===3?rk:liveSection(d,false,n===2?4:3)}</div></div>\`;}
// 옆으로 밀어서 넘기기 (표·입력 칸·화면 가장자리는 빼요)`],
[`function fcpWrap(d,left){`,
`const fcpNav=(n,l1,q)=>\`<nav class="fcp-nav" aria-label="자율 게임 페이지">\${[l1,'대기 코트'+(q?\` <i>\${q}</i>\`:''),'순위'].map((l,i)=>\`<button type="button" class="\${n===i+1?'on':''}"\${n===i+1?' aria-current="page"':''} onclick="fcpGo(\${i+1})">\${l}</button>\`).join('')}</nav>\`;
function fcpWrap(d,left){`],
[`<nav class="fcp-nav" aria-label="자율 게임 페이지">\${[S.current&&S.current.free?'코트 배정':'경기 중','대기 코트'+(q?\` <i>\${q}</i>\`:''),'순위'].map((l,i)=>\`<button type="button" class="\${n===i+1?'on':''}"\${n===i+1?' aria-current="page"':''} onclick="fcpGo(\${i+1})">\${l}</button>\`).join('')}</nav>
  <div`,`\${fcpNav(n,S.current&&S.current.free?'코트 배정':'경기 중',q)}
  <div`],
[`if(e.touches.length!==1||!fcpNow()||`,`if(e.touches.length!==1||!(fcpNow()||fcvOn())||`],
[`const p=fcpNow(),n=p+(dx<0?1:-1);`,`const p=fcpNow()||(fcvOn()?UI.fcp||1:0),n=p+(dx<0?1:-1);`],
[`    UI.fcp=1; // 새 게임은 1페이지부터`,`    const fv=fcvOn();if(!fv)UI.fcp=1; // 새 게임은 1페이지부터`],
[`cl=cupLiveHtml();h=\`<div class="main-live">\${liveSection(d,true,!!cl&&cupOnly(d))}</div>\${cl}\`;}`,`cl=cupLiveHtml();h=(fv?fcvWrap(d):\`<div class="main-live">\${liveSection(d,true,!!cl&&cupOnly(d))}</div>\`)+cl;}`],
[`  if(headOnly&&headOnly!==2)return`,`  if(headOnly&&!(headOnly>1))return`], // true=머리만, 2=그림, 3=그림(대기 빼고), 4=대기만, 5=순위만
[`    const qh=(d.flow||d.fc&&(d.queue||[]).length)&&`,`    const qh=headOnly!==3&&(d.flow||d.fc&&((d.queue||[]).length||headOnly===4))&&`],
[`    body=\`\${teamScoreHtml(d.tsc)}`,`    body=headOnly===4?qh+((d.rest||[]).length?restGrid('bd-rest','쉬는 중',d.rest.map(m=>restCell(dn(m.n),\`\${lvLabel(m)}\${liveTag(m)}\`,\`class="rg-c rest-g-\${m.g==='F'?'F':'M'}"\`))):''):\`\${teamScoreHtml(d.tsc)}`],
[`  return (headOnly===2?'':head+`,`  if(headOnly===5)return rank;
  return (headOnly>1?'':head+`],
// 3) 경기 상태를 못 보내거나 못 받았을 때 스스로 다시
[`function gameMark(rev,str){`,`/* v325: 경기 상태가 서버에 못 올라가면(인터넷 끊김) 올라갈 때까지 다시 보내고,
   다른 기기가 경기 중인데 이 기기만 못 받았으면 다시 받아요 (태블릿에 '경기 운영'이 남던 문제) */
let GAME_DIRTY=false,GAME_FIX_AT=0,GAME_PLAYED=S.phase!=='setup'?S.id:null;
function gameHeal(){
  if(!gameOn()||gPushT||gBusy||Date.now()-GAME_FIX_AT<2500)return;
  const need=GAME_DIRTY||!GAME_READY||awayPlay();if(!need)return;
  GAME_FIX_AT=Date.now();if(GAME_DIRTY&&GAME_READY)pushGame(true);else pullGame(true);
}
setInterval(()=>{try{gameHeal();}catch(e){}},3000);
// 이 기기는 경기 전인데 서버에는 진행 중인 게임이 있는지
const srvPlay=g=>{try{return S.phase==='setup'&&!GAME_DIRTY&&awayPlay()&&JSON.parse(g.s).phase==='play';}catch(e){return false;}};
function gameMark(rev,str){GAME_DIRTY=false;if(S.phase!=='setup')GAME_PLAYED=S.id;`],
[`else if(g&&g.s&&(+g.rev||0)>GAME_REV){if(!gPushT&&!gBusy)adoptGame(g);}`,`else if(g&&g.s&&((+g.rev||0)>GAME_REV||srvPlay(g))){if(!gPushT&&!gBusy&&!(GAME_DIRTY&&S.phase!=='setup'))adoptGame(g);}`],
[`  if(!gameOn()||!GAME_READY||GAME_APPLY)return;
  clearTimeout(gPushT);`,`  if(!gameOn()||GAME_APPLY)return;GAME_DIRTY=true;if(S.phase!=='setup')GAME_PLAYED=S.id;if(!GAME_READY)return;
  clearTimeout(gPushT);`],
[`        if(g&&g.s&&(+g.rev||0)>GAME_REV){ // 그사이`,`        if(S.phase==='setup'&&g&&g.s){let v=null;try{v=JSON.parse(g.s);}catch(e){} // v325: 이 기기가 해 본 적 없는 진행 중 게임을 '경기 전' 상태로 덮지 않아요 (리셋한 기기만 지울 수 있어요)
          if(v&&v.phase==='play'&&v.id!==GAME_PLAYED){adoptGame(g);return;}}
        if(g&&g.s&&(+g.rev||0)>GAME_REV){ // 그사이`],
];
