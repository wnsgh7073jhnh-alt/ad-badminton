// 대진표 점수 칸 비율 맞추기 (CSS만).
// 사용: node patchcupratio.js <배포폴더> [keep]   (버전 +1. keep을 붙이면 버전 번호는 그대로)
// 고치는 파일: index.html sw.js coach.html student.html (전부 맞을 때만 한꺼번에 저장)
const fs=require('fs'),path=require('path');const D=process.argv[2],KEEP=process.argv[3]==='keep';if(!D)throw new Error('폴더 경로를 주세요');const out={};
const file=(f,fn)=>{let t=fs.readFileSync(path.join(D,f),'utf8');const crlf=t.includes('\r\n');t=t.replace(/\r\n/g,'\n');
  const rep=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw new Error(f+' 기준 글자 '+n+'개: '+a.slice(0,70));t=t.split(a).join(b);};
  fn(rep,()=>t);out[f]=crlf?t.replace(/\n/g,'\r\n'):t;};
let old,nv;
file('sw.js',(rep,t)=>{old=+t().match(/VERSION='ad-badminton-v(\d+)'/)[1];nv=KEEP?old:old+1;if(!KEEP)rep(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`);});
file('index.html',(rep,t)=>{
  const v=t().match(/const APP_VER='v\d+'; \/\/ /g)||[];if(v.length!==1)throw new Error('APP_VER');rep(v[0],(KEEP?v[0]:`const APP_VER='v${nv}'; // `)+`v${nv}: 대진표 점수 칸 비율 맞춤. `);
  const line=(s,b)=>{const L=t().split('\n').filter(l=>l.startsWith(s));if(L.length!==1)throw new Error('줄 '+L.length+'개: '+s);rep(L[0],b(L[0]));};
  // 번호·이름·점수 칸: 글자 크기를 비슷하게, 번호 칸 너비는 고정(이름 시작 자리 맞춤), 넓은 화면에서는 카드가 너무 퍼지지 않게
  line('.cup-next .team input,.cup-box .team input{',()=>`.cup-next .team,.cup-box .team{gap:10px;padding:3px 0}
.cup-next .cup-tag,.cup-box .cup-tag{flex:0 0 30px;box-sizing:border-box;font-size:15px;line-height:1.35;font-weight:700;padding:0;color:var(--sub)}
.courts-grid.cup-next .names,.cup-box .names{font-size:16px;line-height:1.35;font-weight:700}
.courts-grid.cup-next .team input,.cup-box .team input{flex:0 0 72px;width:72px;height:44px;min-height:44px;padding:0 4px;font-size:18px;font-weight:700}
.cup-next .team input::placeholder,.cup-box .team input::placeholder{font-size:15px;font-weight:500}
.cup-next .vs,.cup-box .vs{text-align:left;padding-left:40px;font-size:11px;line-height:1.2}
.cup-next .court-title,.cup-box .court-title{font-size:15px}`);
  line('.cup-box .court{margin:12px 0}',()=>'.cup-box .court{margin:12px 0}.cup-fin{margin-top:8px}.cup-fin button{width:100%;min-height:44px;font-size:15px}');
  line('.courts-grid.cup-next{',l=>l+'\n@media(min-width:1000px){html.fitc .courts-grid.cup-next,.courts-grid.cup-next{grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),380px))}}');
});
if(!KEEP)['coach.html','student.html'].forEach(f=>file(f,(rep,t)=>{const v=t().match(/const PAGE_VER='v\d+'/g)||[];if(v.length!==1)throw new Error(f);rep(v[0],`const PAGE_VER='v${nv}'`);}));
Object.entries(out).forEach(([f,s])=>fs.writeFileSync(path.join(D,f),s));console.log('완료 v'+old+' → v'+nv);
