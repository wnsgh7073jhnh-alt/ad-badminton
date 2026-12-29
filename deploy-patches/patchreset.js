// 설정 화면의 '진행 중인 게임 / 게임 리셋' 칸 없앰 (모든 모임). 경기 화면 아래쪽 리셋 버튼은 그대로 + 버전 +1
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const rep=(s,a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('기준 글자 '+n+'개 ('+a.slice(0,60)+')');return s.replace(a,()=>b);};
const cut=(s,a,z)=>{const i=s.indexOf(a),j=s.indexOf(z,i);if(i<0||j<0||s.indexOf(a,i+1)>=0)throw new Error('구간 '+a.slice(0,40));return s.slice(0,i)+s.slice(j);};
const sw=rd('sw.js'),old=+sw.match(/VERSION='ad-badminton-v(\d+)'/)[1],nv=old+1;
let ix=rd('index.html');
ix=rep(ix,'h=top+remoteResetCard()+renderSetupGame()','h=top+renderSetupGame()');
ix=cut(ix,"// '진행 중인 게임' 칸은 다른 기기에서",'const RSKEY=');
ix=cut(ix,'const LIVE_FRESH=','const liveAge=');
ix=cut(ix,'const remoteInPlay=','// 서버에 남은 예전 게임 화면 지우기');
if(/remoteReset|remoteGameOn|remoteInPlay|LIVE_FRESH/.test(ix))throw new Error('남은 곳 있음');
if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');
ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 경기 방식 위 '진행 중인 게임(게임 리셋)' 칸 없앰. `);
const pages=['coach.html','student.html'].map(f=>{const s=rd(f);if(!/const PAGE_VER='v\d+'/.test(s))throw new Error(f);return [f,s.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`)];});
pages.forEach(([f,s])=>wr(f,s));wr('index.html',ix);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));console.log('완료 v'+old+' → v'+nv);
