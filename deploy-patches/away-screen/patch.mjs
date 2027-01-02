// 경기를 진행하지 않는 기기(태블릿·휴대폰)도 진행 기기와 같은 화면으로. 사용: node patch.mjs <사이트폴더>
// 버전은 지금 번호에서 1 올려요. 기준 글자가 정확히 1번 나올 때만 바꾸고, 하나라도 안 맞으면 아무 파일도 쓰지 않아요.
import fs from 'fs';import path from 'path';import E from './edits.mjs';
const D=process.argv[2],F={},rd=f=>F[f]??=fs.readFileSync(path.join(D,f),'utf8');
const rep=(f,a,b)=>{const n=rd(f).split(a).length-1;if(n!==1)throw new Error(`${f}: 기준 글자가 ${n}번 나와요: ${a.slice(0,80)}`);F[f]=F[f].replace(a,()=>b);};
const I='index.html',v=+rd(I).match(/APP_VER='v(\d+)'/)[1],A='v'+v,B='v'+(v+1);
for(const [a,b] of E)rep(I,a,b.replaceAll('v325',B));
rep(I,`APP_VER='${A}'`,`APP_VER='${B}'`);rep('sw.js',`VERSION='ad-badminton-${A}'`,`VERSION='ad-badminton-${B}'`);
for(const f of ['coach.html','student.html'])rep(f,`PAGE_VER='${A}'`,`PAGE_VER='${B}'`);
for(const f in F)fs.writeFileSync(path.join(D,f),F[f]);
console.log('완료',A,'→',B,Object.keys(F).join(', '));
