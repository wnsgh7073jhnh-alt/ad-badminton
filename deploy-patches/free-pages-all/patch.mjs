// v323: 자율 게임 3페이지를 PC·태블릿에도 (v321은 휴대폰만). 사용: node patch.mjs <사이트폴더>
// 기준 글자가 정확히 1번 나올 때만 바꿔요. 하나라도 안 맞으면 아무 파일도 쓰지 않아요.
import fs from 'fs';import path from 'path';
const D=process.argv[2],A='v322',B='v323',F={};
const rd=f=>F[f]??=fs.readFileSync(path.join(D,f),'utf8');
const rep=(f,a,b)=>{const s=rd(f),n=s.split(a).length-1;if(n!==1)throw new Error(`${f}: 기준 글자가 ${n}번 나와요: ${a.slice(0,70)}`);F[f]=s.replace(a,()=>b);};
const I='index.html';
rep(I,"/* v321: 자율 게임 페이지 (좁은 화면과 가로로 든 휴대폰만. 넓은 화면은 한 화면 그대로) */\n.fcp-nav{display:none}.main-live.fcp-h{margin-bottom:0}\n@media(max-width:759.98px),(max-height:500px){\n","/* v321: 자율 게임 페이지 · v323: PC·태블릿도 모두 나눠요 */\n.main-live.fcp-h{margin-bottom:0}\n");
rep(I,".fcpg.p2 .fq{margin-top:0}}\n@media(min-width:760px) and (min-height:500.02px){.fc-rk.none{display:none}}\n",".fcpg.p2 .fq{margin-top:0}\n");
rep(I,"휴대폰에서 1 경기 중 · 2 대기 코트 · 3 순위로 나눠요.","1 경기 중 · 2 대기 코트 · 3 순위로 나눠요 (v323: 모든 화면 크기).");
rep(I,"화면은 한 번에 다 그리고, 좁은 화면에서만 CSS(.fcpg p1~p3)가 나눠 보여 줘요","화면은 한 번에 다 그리고, CSS(.fcpg p1~p3)가 나눠 보여 줘요");
rep(I,"const fcpNar=()=>matchMedia('(max-width:759.98px),(max-height:500px)').matches;\nconst fcpNow=()=>fcpOn()&&fcpNar()?(UI.fcp||1):0; // 0 = 나누지 않는 화면","const fcpNow=()=>fcpOn()?(UI.fcp||1):0; // 0 = 자율 게임이 아닌 화면");
rep(I,"<div class=\"fc-rk${S.rounds.length?'':' none'}\">","<div class=\"fc-rk\">");
rep(I,`APP_VER='${A}'`,`APP_VER='${B}'`);rep('sw.js',`VERSION='ad-badminton-${A}'`,`VERSION='ad-badminton-${B}'`);
for(const f of ['coach.html','student.html'])rep(f,`PAGE_VER='${A}'`,`PAGE_VER='${B}'`);
for(const f in F)fs.writeFileSync(path.join(D,f),F[f]);
console.log('완료',A,'→',B,Object.keys(F).join(', '));
