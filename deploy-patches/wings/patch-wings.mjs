// 윙스(WINGS) 모임 테마 추가: 사이트 폴더에서 node patch-wings.mjs <폴더> . 기준 글자를 찾아 넣고 버전은 지금 +1. 하나라도 못 찾으면 아무것도 안 바꿔요.
import fs from 'fs';import path from 'path';
const D=process.argv[2]||'.',P=f=>path.join(D,f),out={};
const rd=f=>out[f]??(out[f]=fs.readFileSync(P(f),'utf8'));
const rep=(f,a,b)=>{const s=rd(f),n=s.split(a).length-1;if(n!==1)throw new Error(`${f}: 기준 글자 ${n}개 (${a.slice(0,60)})`);out[f]=s.replace(a,()=>b);};
const I='index.html';
if(rd(I).includes('const SKINS='))throw new Error('이미 들어 있어요');
const THEME={'--bg':'#16120b','--bg-deep':'#0d0a06','--card':'#fffdf8','--line':'#ecdfc4','--text':'#231b0e','--sub':'#7a6a4e','--navy':'#8a5d0c','--navy2':'#2f2616','--cream':'#fbf1dc','--soft':'#faf4e6'};
const TH=JSON.stringify(THEME).replace(/"/g,"'");
// 1) 첫 화면 이름·색·설치 정보
const yl="ic:'icon-yonex-192.png',ap:'apple-touch-icon-app.png'}};";
rep(I,yl,yl.replace('}};','},')+"\n       wings:{t:'WINGS',col:'#16120b',man:'manifest-wings.json',ic:'icon-wings-192.png',ap:'apple-touch-icon-app.png'}}; // 윙스: 검정+금색 (2026-12-22)");
rep(I,"else if(c!=='addiction')T={",`else if(c==='wings')T=${TH};\nelse if(c!=='addiction')T={`);
// 2) 운영자 사이트에서 만든 모임의 색·글꼴 (이름·로고·기능은 서버 설정)
const yc=(rd(I).match(/\n  yonex:\{[\s\S]*?\n    css:'([^'\n]*)'/)||[])[1];if(!yc)throw new Error('YONEX 덧칠을 못 찾음');
const M={'#fbfdff':'#fffdf8','#7f95a8':'#9a8a6c','#062c52':'#16120b','#1d9533':'#8a5d0c','#f1f7fd':'#fdf6e6','#a9c2d8':'#cdbb95','#f8fbfe':'#fffdf8','#9cc3e4':'#e3bf78','#c9dcec':'#e2d3b2','#eef6fd':'#fbf1dc','#cfe1f1':'#ead9b4','#eef4fa':'#faf4e6','#8fd0f7':'#f6cb7c','#e6f3fd':'#fdf3dc','#0a2c4e':'#2c2109','#0b50a1':'#8a5d0c','#9cc9ee':'#e3bf78','#7fd38f':'#f6cb7c','#16324d':'#2c2109','#cde7fa':'#f9e2b2','#a9d2f2':'#ecca86','#d4eafb':'#fbeac6','#e3f1fc':'#fdf0d2','#cfe8fb':'#f9e2b2','#3d8fd6':'#c08a26','#e6f2fd':'#fdf3dc','#6aaef0':'#d9a441','#083a1a':'#2c2109'};
const css=yc.replace(/#[0-9a-f]{6}\b/g,x=>{if(!M[x])throw new Error('모르는 색 '+x);return M[x];}).replace(/rgba\((219,234,248|208,228,246),/g,'rgba(246,221,170,').replace(/rgba\(25,118,210,/g,'rgba(138,93,12,')
 +'html.ds.top-band .brand{border-bottom:3px solid #f6cb7c!important}html.ds.top-band .brand h1{color:#f6cb7c}html.ds .brand-sub{color:rgba(246,221,170,.78)!important}html.ds.top-band .brand .logo{background:#fff}';
rep(I,'function clubTemplate(code){',`// 운영자 사이트에서 만든 모임의 테마 (코드별 색·글꼴·코트 색). 없으면 기본 파란 테마.
// 새 모임 색을 추가할 때: 여기 한 줄 + 맨 위 첫 화면 색(M·T) + admin.html SKIN_BG + manifest-<코드>.json
const SKINS={
  wings:{themeColor:'#16120b',theme:${TH},
    courtFloor:['#6b5220','#33260c'],manifest:true,
    titleFont:CLUBS.yonex.titleFont,titleCss:CLUBS.yonex.titleCss,
    css:'${css}'}
};
function clubTemplate(code){`);
rep(I,"features:{...a.features,scoreboard:true}};}","features:{...a.features,scoreboard:true},...(SKINS[code]||{})};}");
rep(I,"else if(!CLUBS[CLUB_CODE])ml.href='/app/'","else if(!CLUBS[CLUB_CODE]&&!CLUB.manifest)ml.href='/app/'");
// 3) 운영자 사이트 미리보기 색
rep('admin.html',"function prev(){const bg=(BUILTIN[CUR]&&BUILTIN[CUR].bg)||'#0b5394';","const SKIN_BG={wings:'#16120b'}; // 앱 index.html SKINS와 같은 색\nfunction prev(){const bg=(BUILTIN[CUR]&&BUILTIN[CUR].bg)||SKIN_BG[CUR]||'#0b5394';");
if(fs.existsSync(P('scripts/live-check.mjs')))rep('scripts/live-check.mjs',"['addiction','wave','yonex','']","['addiction','wave','yonex','wings','']");
// 4) 버전 +1
const cur=+rd('sw.js').match(/VERSION='ad-badminton-v(\d+)'/)[1],nx=cur+1;
rep('sw.js',`ad-badminton-v${cur}'`,`ad-badminton-v${nx}'`);
rep(I,`const APP_VER='v${cur}'; //`,`const APP_VER='v${nx}'; // v${nx}: 새 모임 윙스(/wings) 검정+금색 테마, 다른 모임은 그대로.`);
for(const f of ['coach.html','student.html']){const m=rd(f).match(/const PAGE_VER='v\d+'/);if(!m)throw new Error(f+' PAGE_VER 없음');rep(f,m[0],`const PAGE_VER='v${nx}'`);}
out['manifest-wings.json']=JSON.stringify({name:'WINGS',short_name:'WINGS',id:'./index.html?c=wings',start_url:'./wings?c=wings',scope:'/',display:'standalone',orientation:'any',background_color:'#16120b',theme_color:'#16120b',icons:JSON.parse(rd('manifest-yonex.json')).icons},null,2)+'\n';delete out['manifest-yonex.json'];
for(const f in out)fs.writeFileSync(P(f),out[f]);
console.log(`v${cur} → v${nx}`,Object.keys(out).join(', '));
