// 운영자 사이트 '새 계정 · 코치': '카카오 계정을 코치로 지정 (예전 방식)' 칸 없앰 + 버전 +1 (지금 PC 파일 기준)
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const rep=(s,a,b,f)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(f+': 기준 글자 '+n+'개 ('+a.slice(0,60)+')');return s.replace(a,()=>b);};
const sw=rd('sw.js');const m=sw.match(/VERSION='ad-badminton-v(\d+)'/);if(!m)throw new Error('sw.js 버전 없음');const old=+m[1],nv=old+1;
let a=rd('admin.html');if(a.includes('카카오 코치 지정 칸 없앰'))throw new Error('admin.html: 이미 들어 있음');
a=rep(a,'<div id="acCo" class="card"><p class="sub">불러오는 중…</p></div>','','admin.html');
a=rep(a,"  try{AC_DATA=(await db.ref('_kakao').get()).val()||{};}catch(e){AC_DATA={};toast(explain(e),true);}","  AC_DATA={}; // v"+nv+": 카카오 코치 지정 칸 없앰 (준호님 \"그럼 없애줘\", 코치는 이메일 가입만) → _kakao 전체를 읽지 않아요",'admin.html');
a=rep(a,"if(VIEW!=='acct'||!$('acSw')||!$('acCo'))return;","if(VIEW!=='acct'||!$('acSw'))return;",'admin.html');
a=rep(a,"  if(listOnly&&$('acList')){$('acList').innerHTML=ACROWS(L);return;}\n  $('acCo').innerHTML=","  if(!$('acCo'))return;\n  if(listOnly&&$('acList')){$('acList').innerHTML=ACROWS(L);return;}\n  $('acCo').innerHTML=",'admin.html');
let ix=rd('index.html');if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 운영자 사이트 '카카오 계정을 코치로 지정' 칸 없앰. `);
let co=rd('coach.html'),st=rd('student.html');co=co.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);st=st.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);
wr('admin.html',a);wr('index.html',ix);wr('coach.html',co);wr('student.html',st);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));
console.log('완료 v'+old+' → v'+nv);
