// 코치·레슨생 달력 칸을 세로로 길게 + 버전 하나 올리기 (지금 PC 파일 기준, 정해진 곳만 바꿈)
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const once=(s,a,f)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(f+': 기준 글자 '+n+'개 ('+a.slice(0,40)+')');};
const CSS='.cal i{display:block}';
const ADD='\n/* v_CAL: 달력 칸을 세로로 길게 (날짜는 칸 위쪽) */\n.cal{gap:6px}.cal button{min-height:clamp(64px,12vw,96px);justify-content:flex-start;padding:8px 0 6px;gap:4px}.cal button .n{font-size:16px}\n';
const sw=rd('sw.js');const m=sw.match(/VERSION='ad-badminton-v(\d+)'/);if(!m)throw new Error('sw.js 버전 없음');const old=+m[1],nv=old+1;
const files={};
for(const f of ['coach.html','student.html']){let s=rd(f);if(s.includes('v_CAL')||/달력 칸을 세로로 길게/.test(s))throw new Error(f+': 이미 들어 있음');once(s,CSS,f);s=s.replace(CSS,CSS+ADD.replace('v_CAL','v'+nv));
  const pm=s.match(/const PAGE_VER='v\d+'/g);if(!pm||pm.length!==1)throw new Error(f+': PAGE_VER 못 찾음');s=s.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);files[f]=s;}
let ix=rd('index.html');const am=ix.match(/const APP_VER='v\d+'; \/\/ /g);if(!am||am.length!==1)throw new Error('index.html: APP_VER 못 찾음');ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 코치·레슨생 달력 칸을 세로로 길게. `);
let s2=sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`);
for(const f in files)wr(f,files[f]);wr('index.html',ix);wr('sw.js',s2);
console.log('완료 v'+old+' → v'+nv);
