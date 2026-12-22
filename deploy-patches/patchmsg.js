// 카톡으로 보내는 안내 글 깔끔하게 + 짧은 주소 /s/코드 + 레슨생 링크 미리보기 + 버전 +1 (지금 PC 파일 기준)
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const rep=(s,a,b,f)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(f+': 기준 글자 '+n+'개 ('+a.slice(0,50)+')');return s.replace(a,()=>b);};
const sw=rd('sw.js');const m=sw.match(/VERSION='ad-badminton-v(\d+)'/);if(!m)throw new Error('sw.js 버전 없음');const old=+m[1],nv=old+1;
// 1) 코치 안내 글
let co=rd('coach.html');if(co.includes("/s/${V.code}"))throw new Error('coach.html: 이미 들어 있음');
co=rep(co,"const codeUrl=()=>`${location.origin}/student.html?code=${V.code}`;","const codeUrl=()=>`${location.origin}/s/${V.code}`; // v"+nv+": 짧은 주소 (firebase.json redirects → /student.html?code=)",'coach.html');
const a1=co.indexOf("const codeMsg=()=>`[민턴 GAME 레슨]"),a2=co.indexOf('\n',a1);if(a1<0)throw new Error('coach.html: codeMsg 못 찾음');
co=co.slice(0,a1)+"const codeMsg=()=>`[민턴 GAME] ${V.data&&V.data.name?V.data.name+' 코치 ':''}레슨\\n\\n코치 코드  ${V.code}\\n\\n① 아래 링크 누르기\\n② 이름·휴대폰 번호 넣기\\n③ [들어가기] 누르기\\n\\n${codeUrl()}`; // v"+nv+": 카톡 말풍선에서 줄이 안 꺾이게 짧은 줄로 (준호님 \"난잡해\")"+co.slice(a2);
co=co.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);
// 2) 레슨생 화면: 링크 미리보기(카톡 카드) + 아이콘 주소를 / 부터
let st=rd('student.html');
st=rep(st,'<title>레슨생 · 민턴 GAME</title>',`<title>레슨생 · 민턴 GAME</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="민턴 GAME">
<meta property="og:title" content="민턴 GAME · 레슨 들어오기"><meta property="og:description" content="코치님 레슨 일정·참석 투표·출석을 한곳에서 봐요">
<meta property="og:image" content="https://ad-badminton-cfc3b.web.app/og-image.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,'student.html');
st=st.replace('href="icon-app-192.png"','href="/icon-app-192.png"').replace('href="apple-touch-icon-app.png"','href="/apple-touch-icon-app.png"');
st=st.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);
// 3) 모임 회원 초대 글도 같은 모양
let ix=rd('index.html');
ix=rep(ix,"(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{INV.msg='초대 링크를 복사했어요.","(navigator.clipboard?navigator.clipboard.writeText(invMsg(u)):Promise.reject()).then(()=>{INV.msg='초대 글을 복사했어요.",'index.html');
ix=rep(ix,"  if(navigator.share)navigator.share({title:(CLUB.fullName||CLUB.name||'')+' 초대',text:(CLUB.fullName||CLUB.name||'우리 모임')+' 앱 초대 링크예요. 카카오로 로그인하고 가입 신청해 주세요.',url:u}).catch(()=>{});else invCopy();}",
 "  if(navigator.share)navigator.share({text:invMsg(u)}).catch(()=>{});else invCopy();}\n// v"+nv+": 카톡으로 보내는 초대 글 — 짧은 줄 (코치 레슨 안내 글과 같은 모양)\nconst invMsg=u=>`[민턴 GAME] ${CLUB.fullName||CLUB.name||'우리 모임'} 초대\\n\\n① 아래 링크 누르기\\n② 카카오로 로그인\\n③ [가입 신청] 누르기\\n\\n${u}`;",'index.html');
if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 코치 레슨 안내 글·모임 초대 글을 카톡에서 깔끔하게(짧은 줄), 짧은 주소 /s/코드, 레슨생 링크 미리보기. `);
// 4) firebase.json: /s/코드 → /student.html?code=코드
const fj=JSON.parse(rd('firebase.json'));const H=fj.hosting;if(!H)throw new Error('firebase.json hosting 없음');
H.redirects=H.redirects||[];if(!H.redirects.some(r=>r.source==='/s/:code'))H.redirects.unshift({source:'/s/:code',destination:'/student.html?code=:code',type:302});
wr('coach.html',co);wr('student.html',st);wr('index.html',ix);wr('firebase.json',JSON.stringify(fj,null,2)+'\n');wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));
console.log('완료 v'+old+' → v'+nv);
