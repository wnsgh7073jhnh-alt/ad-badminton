// 운영자 사이트 '새 계정 · 코치': '새 계정 방식' 켜기/끄기 칸 없앰(켜진 채 유지, 혹시 꺼져 있으면만 켜기 칸) + 버전 +1
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const rep=(s,a,b,f)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(f+': 기준 글자 '+n+'개 ('+a.slice(0,60)+')');return s.replace(a,()=>b);};
const sw=rd('sw.js');const m=sw.match(/VERSION='ad-badminton-v(\d+)'/);if(!m)throw new Error('sw.js 버전 없음');const old=+m[1],nv=old+1;
let a=rd('admin.html');if(a.includes("$('acSw').className="))throw new Error('admin.html: 이미 들어 있음');
a=rep(a,'<div id="acSw" class="card"><p class="sub">확인 중…</p></div>','<div id="acSw"></div>','admin.html');
a=rep(a,"if(VIEW!=='acct'||!$('acSw'))return;","if(VIEW!=='acct'||!$('acSw')||!$('acCo'))return;",'admin.html');
a=rep(a,"$('acSw').innerHTML=`<h2>새 계정 방식 (버전 2.47)","/* v"+nv+": 준호님 \"되돌리기 없애죠\" → 켜져 있으면 이 칸을 안 보여요. 혹시 꺼져 있을 때만 켜기 칸이 나와요 */\n  $('acSw').className=AC_OFF===true?'card':'';if(AC_OFF!==true){$('acSw').innerHTML='';}else $('acSw').innerHTML=`<h2>새 계정 방식 (버전 2.47)",'admin.html');
a=rep(a,'<span><b>새 계정 · 코치</b><small>되돌리기 스위치</small></span>','<span><b>새 계정 · 코치</b><small>코치 목록 · 막기</small></span>','admin.html');
let ix=rd('index.html');if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 운영자 사이트 '새 계정 · 코치'에서 되돌리기(끄기) 칸 없앰. `);
let co=rd('coach.html'),st=rd('student.html');co=co.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);st=st.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);
wr('admin.html',a);wr('index.html',ix);wr('coach.html',co);wr('student.html',st);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));
console.log('완료 v'+old+' → v'+nv);
