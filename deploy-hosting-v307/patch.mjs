// v307 (2027-01-01 준호님 "이제는 웨이브 어딕션 상관없이 전부 다 배포"): WAVE·ADDICTION에만 막아 둔 기능 열기
// 사용: node patch.mjs <사이트 폴더>   (모든 찾는 글이 정확히 정해진 수만큼 있을 때만 저장)
import fs from 'fs';import path from 'path';
const D=process.argv[2],F={};const rd=f=>F[f]??(F[f]=fs.readFileSync(path.join(D,f),'utf8'));
const r=(f,a,b,n=1)=>{const s=rd(f),k=s.split(a).length-1;if(k!==n)throw new Error(`${f}: ${k}번 나옴(기대 ${n}): ${a.slice(0,90)}`);F[f]=s.split(a).join(b);};
const I='index.html';
// 머리: 로고 띠·아이폰 맨 위 색·고른 테마를 모든 모임에
r(I,"var SKT=null;if(['addiction','wave','wings'].indexOf(c)<0)try{","var SKT=null;try{");
r(I,"// v286: 모임장이 고른 테마 (이 기기에 기억한 모임 설정에서). ADDICTION·WAVE·윙스는 코드에 넣은 테마 그대로","// v286: 모임장이 고른 테마 (이 기기에 기억한 모임 설정에서). v307: 모든 모임 (고르기 전에는 원래 테마 그대로)");
r(I,"if(c!=='addiction')document.documentElement.classList.add('top-band'); // 로고 띠 (ADDICTION 빼고 모두. WAVE도)","document.documentElement.classList.add('top-band'); // 로고 띠 (v307: 모든 모임)");
r(I,"if(c!=='addiction'){h+='<meta name=\"apple-mobile-web-app-status-bar-style\"","{h+='<meta name=\"apple-mobile-web-app-status-bar-style\"");
r(I,"if(CLUB_CODE!=='addiction')document.documentElement.classList.add('top-band');","document.documentElement.classList.add('top-band');");
// 모임 설정
r(I,"deuce:true,scoreboard:false,cup:false}, // v225 점수판: ADDICTION만 꺼짐 (준호님 2026-12-15)","deuce:true,scoreboard:true,cup:true}, // v307: 점수판·대진표도 처음부터 켜짐 (준호님 2027-01-01)");
r(I,"deuce:false,scoreboard:true,cup:false},\n    gamePoint:25","deuce:false,scoreboard:true,cup:true},\n    gamePoint:25");
r(I,"const SKIN_CLUB=code=>!['addiction','wave','wings'].includes(code);","const SKIN_CLUB=()=>true;");
r(I,"// v286: 고른 테마(settings.skin)를 쓰는 모임. ADDICTION·WAVE·윙스는 코드에 넣은 테마 그대로","// v286: 고른 테마(settings.skin)를 쓰는 모임. v307: 모든 모임 (고르기 전에는 원래 테마 그대로)");
r(I,"const YFULL=()=>CLUB_CODE==='wave';","const YFULL=()=>['addiction','wave'].includes(CLUB_CODE); // v307: ADDICTION도");
r(I,"테스트 요금제(ADDICTION·WAVE)는 예전 값 그대로. functions/plans.js ALWAYS_ON과 같아요","v307: 테스트 요금제도. functions/plans.js ALWAYS_ON과 같아요");
r(I,"테스트 요금제(ADDICTION·WAVE)는 예전처럼 따로. functions/plans.js LINKED와 같아요","v307: 테스트 요금제도. functions/plans.js LINKED와 같아요");
r(I,"const MERGED=()=>basePlan()!=='test';","const MERGED=()=>true;");
r(I,"ALWAYS_ON.includes(name)&&basePlan()!=='test'?true:","ALWAYS_ON.includes(name)?true:");
r(I,"ALWAYS_ON.includes(k)&&basePlan()!=='test'?true:","ALWAYS_ON.includes(k)?true:");
r(I,"const F_OFFSET=basePlan()!=='test'?1:CLUB.features&&CLUB.features.femaleAdj===false?0:(+CLUB.femaleOffset||0); // v244: 테스트 모임 말고는 늘 한 단계 (스위치 없음)","const F_OFFSET=1; // v244: 늘 한 단계 (스위치 없음). v307: 테스트 모임도");
r(I,"!CLUBS[CLUB_CODE]||CLUB_CODE==='yonex'||CLUB_CODE==='wave'; // v204: WAVE도 manifest-wave.json 그대로","true; // v307: 모든 모임");
r(I,"const adminStale=()=>CLUB_CODE!=='addiction'&&!ME&&UI.mpass&&!UI.admin;","const adminStale=()=>!ME&&UI.mpass&&!UI.admin;");
r(I,"대신 다시 로그인 버튼 (v204, ADDICTION 빼고)","대신 다시 로그인 버튼 (v204, v307: 모든 모임)");
r(I,"const RECOV_OFF=['addiction','wave'],RECOV=()=>!RECOV_OFF.includes(CLUB_CODE)&&!!CLUB.fromServer;","const RECOV=()=>!!CLUB.fromServer;");
r(I,"ADDICTION·WAVE는 준호님이 확인하고 허락하신 뒤에 켜요: recover.js OFF·admin.html RECOV_OFF 도 같이","v307: 모든 모임");
r(I,"YONEX와 새 모임부터 (PAY_SPLIT). ADDICTION·WAVE는 준호님 허락 전까지 예전처럼 입금 한 묶음(rooms/<방>/paid).","v307부터 모든 모임 (PAY_SPLIT).");
r(I,"const PAY_SPLIT=()=>!['addiction','wave'].includes(CLUB_CODE);","const PAY_SPLIT=()=>true;");
r(I,"const TEAMOFF_UI=()=>IS_YX; // v239: 먼저 YONEX만 (WAVE·ADDICTION은 준호님 허락 뒤)","const TEAMOFF_UI=()=>true; // v239 YONEX, v307부터 모든 모임");
r(I,"예전 화면 그대로). ADDICTION·WAVE는 안 보여요 */","예전 화면 그대로). v307: 카카오 로그인을 쓰는 모든 모임 */");
r(I,"const invOn=()=>UI.admin&&!['addiction','wave'].includes(CLUB_CODE)&&feat('kakao');","const invOn=()=>UI.admin&&feat('kakao');");
r(I,"function PLAY3(){return CLUB_CODE!=='addiction';} // v218: WAVE도 YONEX와 같은 게임 화면","function PLAY3(){return true;} // v307: 모든 모임이 같은 게임 화면");
r(I,"const skinSelf=()=>(IS_YX||CLUB.self===true)&&!!CLUB.fromServer&&CLUB.status!=='paused';","const skinSelf=()=>!!CLUB.fromServer&&CLUB.status!=='paused'; // v307: 모든 모임");
// start.html
const S='start.html';
r(S,"if((c==='addiction'||s.plan==='test')&&s.features&&s.features.memberLogin===false)return true; // 회원 로그인을 안 쓰는 모임은 바로 봐요\n    ","");
r(S,"&&!OLDMODE&&!['addiction','wave'].includes(CLUBIN||preC));}",");}");
// admin.html
const A='admin.html';
r(A,"const merged=code=>storedPlan(code)!=='test';","const merged=()=>true; // v307: 테스트 요금제도");
r(A,"const FEAT_DEFAULT_ON={scoreboard:['addiction'],cup:['addiction','wave']};","const FEAT_DEFAULT_ON={scoreboard:[],cup:[]}; // v307: 모든 모임");
r(A,"const PAY_SPLIT=code=>!['addiction','wave'].includes(code);","const PAY_SPLIT=()=>true; // v307: 모든 모임");
r(A,"if(ALWAYS_ON.includes(k)&&storedPlan(code)!=='test')return true;","if(ALWAYS_ON.includes(k))return true;");
r(A,"const skinCan=k=>!['addiction','wave','wings'].includes(k);","const skinCan=()=>true; // v307: 모든 모임");
r(A,"const RECOV_OFF=['addiction','wave'];","const RECOV_OFF=[]; // v307: 모든 모임");
// 서버
const C='functions/clubs.js';
r(C,"features: { ...ADD_FEATS, scoreboard: false, cup: false } },","features: ADD_FEATS }, // v307: 점수판·대진표도 켜짐");
r(C,"scoreboard: true, dayPaid: false, cup: false } },","scoreboard: true, dayPaid: false, cup: true } },");
r(C,"if (P.LINKED[k] && p !== 'test') return","if (P.LINKED[k]) return");
r(C,"if (P.ALWAYS_ON.includes(k) && p !== 'test') return true;","if (P.ALWAYS_ON.includes(k)) return true;");
r('functions/sec.js',"cp === 'test' && code === 'wave' ? 'pro' : cp; // v218: WAVE(테스트 요금제)도","cp === 'test' ? 'pro' : cp; // v218·v307: 테스트 요금제(WAVE·ADDICTION)도");
r('functions/recover.js',"const OFF = ['addiction', 'wave']; // 준호님이 확인하고 허락하신 뒤에 빼요 (index.html·admin.html RECOV_OFF 와 같게)","const OFF = []; // v307: 모든 모임");
r('functions/acct.js',"const OLD = ['addiction', 'wave'];\n","");
r('functions/acct.js',"  if (OLD.includes(code)) return null; // ADDICTION·WAVE는 준호님 허락 전까지 예전 방식 그대로\n","");
r('functions/newclub.js',"const skinOk = (code, s) => code === 'yonex' || !!(s && s.self === true);","const skinOk = (code, s) => !!s; // v307: 모든 모임");
r('functions/appmeta.js',"const sk = !['addiction', 'wave', 'wings'].includes(code) && require","const sk = require");
// 관리자 로그인 직후 회원 명단을 서버에 올리기·출입증 점검: 모든 모임
r(I,"const YLIKE=()=>feat('kakao')||CLUB_CODE==='wave';","const YLIKE=()=>true; // v307: 모든 모임");
// 예전 입금 체크는 표시한 달의 회비로 옮겨요 (12월에 누른 체크가 1월 회비로 둔갑하지 않게)
r(I,"const m=ymKey(),src=PAID.names||{},ks=Object.keys(src).filter(k=>+src[k]&&!duesAt(k,m));","const src=PAID.names||{},mo=k=>ymKey(+src[k]),ks=Object.keys(src).filter(k=>+src[k]&&!duesAt(k,mo(k)));");
r(I,"put('dues/'+m+'/'+ckKey(k),+src[k])","put('dues/'+mo(k)+'/'+ckKey(k),+src[k])");
r(I,"{at:Date.now(),month:m,n:ks.length}","{at:Date.now(),month:ymKey(),n:ks.length}");
r(I,"// 예전 입금 체크(paid) → 이번 달 월 회비로 한 번만 복사","// 예전 입금 체크(paid) → 표시한 달의 월 회비로 한 번만 복사 (v307)");
// 윙스처럼 코드에 맞춤 테마가 있는 모임도 원래 테마로 되돌릴 수 있게
r(I,"orig:own?CLUBS[CLUB_CODE].name+' 원래 테마':","orig:own||SKINS[CLUB_CODE]?(own?CLUBS[CLUB_CODE].name:CLUB.name)+' 원래 테마':");
r(I,"origBg:(CLUBS[CLUB_CODE]||CLUBS.wave).theme['--bg']","origBg:(CLUBS[CLUB_CODE]||SKINS[CLUB_CODE]||CLUBS.wave).theme['--bg']");
r(A,"origBg:(b&&b.bg)||'#0b5394'","origBg:(b&&b.bg)||SKIN_BG[CUR]||'#0b5394'");
r(A,"!(k==='deuce'&&merged(code))","!(k==='deuce'&&storedPlan(code)!=='test')");
r(A,"${merged(code)?'':`<p class=\"sub\" style=\"margin:4px 0 0\">자율 게임 듀스는","${storedPlan(code)!=='test'?'':`<p class=\"sub\" style=\"margin:4px 0 0\">자율 게임 듀스는");
r(A,"${storedPlan(code)==='test'?' (테스트 모임은 예전에 켜 둔 값 그대로)':''}","");
r(A,"    if(!PAY_SPLIT(code)&&k==='paid')f=['paid','회비 입금 확인 (이 모임은 예전 방식: 입금 한 묶음)',true];\n","");
r(A,"    if(!PAY_SPLIT(code)&&k==='dayPaid')f=['dayPaid','그날 참석비 입금 (이 모임은 아직 예전 방식이라 켜도 앱에 안 나와요)',true];const on=","    const on=");
// 카카오 로그인 (ADDICTION): 준호님이 고르신 뒤에만. node patch.mjs <폴더> kakao
if(process.argv[3]==='kakao'){
r(I,"const KAKAO_OFF=['addiction'];","const KAKAO_OFF=[];");
r(S,"return c!=='addiction'&&!(st&&st.plan==='test');","return c==='addiction'||!(st&&st.plan==='test');");
r(S,"const OLD_CLUBS=['addiction'];","const OLD_CLUBS=[];");
r(S,"(c==='wave'||(c!=='addiction'&&S.plan!=='test'))","(c==='wave'||c==='addiction'||S.plan!=='test')");
r(A,"const KAKAO_OFF=['addiction'];","const KAKAO_OFF=[];");
r(A,"if(k==='kakao')return code==='wave'||","if(k==='kakao')return code==='wave'||code==='addiction'||");
r('functions/plans.js',"const KAKAO_OFF = ['addiction'];","const KAKAO_OFF = [];");
r('functions/plans.js',"=> code === 'wave' || (","=> code === 'wave' || code === 'addiction' || (");}
// 버전
r(I,"APP_VER='v306'; // v306:","APP_VER='v307'; // v307: WAVE·ADDICTION에만 막아 둔 기능 열기(월 회비+참석비, 대진표, 점수판, 테마, 초대 링크, 찾기 등). v306:");r('sw.js',"ad-badminton-v306","ad-badminton-v307");r('coach.html',"PAGE_VER='v306'","PAGE_VER='v307'");r('student.html',"PAGE_VER='v306'","PAGE_VER='v307'");
for(const f in F)fs.writeFileSync(path.join(D,f),F[f]);console.log('고친 파일',Object.keys(F).join(', '));
