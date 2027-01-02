// v324: 자율 게임 1페이지에서 초록 코트 그림을 다시 점수 칸 위로. 사용: node patch.mjs <사이트폴더>
// 기준 글자가 정확히 1번 나올 때만 바꿔요. 하나라도 안 맞으면 아무 파일도 쓰지 않아요.
import fs from 'fs';import path from 'path';
const D=process.argv[2],A='v323',B='v324',F={};
const rd=f=>F[f]??=fs.readFileSync(path.join(D,f),'utf8');
const rep=(f,a,b)=>{const s=rd(f),n=s.split(a).length-1;if(n!==1)throw new Error(`${f}: 기준 글자가 ${n}번 나와요: ${a.slice(0,70)}`);F[f]=s.replace(a,()=>b);};
const I='index.html';
rep(I,".fcpg>*{min-width:0}.fcpg>.fcp-live{order:2}",".fcpg>*{min-width:0}");
rep(I,"v323: PC·태블릿도 모두 나눠요 */","v323: PC·태블릿도 모두 나눠요 · v324: 코트 그림은 1페이지 맨 위 */");
rep(I,`APP_VER='${A}'`,`APP_VER='${B}'`);rep('sw.js',`VERSION='ad-badminton-${A}'`,`VERSION='ad-badminton-${B}'`);
for(const f of ['coach.html','student.html'])rep(f,`PAGE_VER='${A}'`,`PAGE_VER='${B}'`);
for(const f in F)fs.writeFileSync(path.join(D,f),F[f]);
console.log('완료',A,'→',B,Object.keys(F).join(', '));
