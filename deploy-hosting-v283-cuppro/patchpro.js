// 대회 대진표를 프로 요금제 기능(cup)으로 + 버전 +1. 사용: node patchpro.js <배포폴더>
// 고치는 파일: index.html sw.js coach.html student.html admin.html functions/plans.js functions/clubs.js (전부 맞을 때만 한꺼번에 저장)
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');const out={};
const file=(f,fn)=>{let t=fs.readFileSync(path.join(D,f),'utf8');const crlf=t.includes('\r\n');t=t.replace(/\r\n/g,'\n');
  const rep=(a,b,k=1)=>{const n=t.split(a).length-1;if(n!==k)throw new Error(f+' 기준 글자 '+n+'개: '+a.slice(0,70));t=t.split(a).join(b);};
  fn(rep,()=>t);out[f]=crlf?t.replace(/\n/g,'\r\n'):t;};
let old,nv;
file('sw.js',(rep,t)=>{old=+t().match(/VERSION='ad-badminton-v(\d+)'/)[1];nv=old+1;rep(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`);});
file('index.html',(rep,t)=>{
  const v=t().match(/const APP_VER='v\d+'; \/\/ /g)||[];if(v.length!==1)throw new Error('APP_VER');rep(v[0],`const APP_VER='v${nv}'; // v${nv}: 대회 대진표 = 프로 기능(cup). `);
  rep("'teamMode','flowPlay','raffle','home'];","'teamMode','flowPlay','raffle','home','cup'];");
  rep("const CUP_ON=()=>CLUB_CODE==='yonex'; // 기본 틀: YONEX에서 먼저 써 보고, 어느 모임·요금제에 넣을지는 준호님 결정 뒤에","const CUP_ON=()=>feat('cup'); // 2026-12-29 준호님: 프로 기능. 프로 모임은 처음부터 켜짐, 테스트 모임(ADDICTION·WAVE)은 꺼짐 (운영자 사이트에서 켤 수 있음)");
  // 처음 값: ADDICTION·WAVE 꺼짐, 나머지 켜짐 (functions/clubs.js·admin.html FEAT_DEFAULT_ON과 같아요)
  let i=0;const L=t().split('\n');['addiction','wave','yonex'].forEach(c=>{const a=L.findIndex(l=>l.startsWith(`    code:'${c}',`)),b=L.findIndex((l,j)=>j>a&&l.startsWith('    features:{memberLogin:'));if(a<0||b<0||b-a>30)throw new Error('CLUBS '+c);
    if((L[b].match(/scoreboard:(true|false)/g)||[]).length!==1)throw new Error('features '+c);rep(L[b],L[b].replace(/scoreboard:(true|false)/,m=>m+`,cup:${c==='yonex'}`));i++;});
  rep("features:{...a.features,scoreboard:true}","features:{...a.features,scoreboard:true,cup:true}");
  const dm=t().split('\n').find(l=>l.startsWith('  features:{memberLogin:true')&&l.includes('mvp:true'));if(!dm)throw new Error('demo');rep(dm,dm.replace('raffle:true','raffle:true,cup:true'));
  // 요금제를 안 고른 모임을 켜진 기능으로 판단할 때, 처음부터 켜진 대진표는 빼요 (안 그러면 모두 프로로 보여요)
  rep("on=Object.keys(f).filter(k=>f[k]&&k!=='kakao');","on=Object.keys(f).filter(k=>f[k]&&k!=='kakao'&&k!=='cup');");
  rep("  home:['홈 게시판',","  cup:['대회 대진표','팀을 넣고 추첨하면 토너먼트 대진표가 그려지고, 점수를 넣으면 이긴 팀이 올라가요'],\n  home:['홈 게시판',");
  // 게임 모드: 프로가 아니면 단체전처럼 🔒
  rep("['cup','대진표',CUP_ON()]]","['cup',`대진표${lock?' 🔒':''}`,lock||CUP_ON()]]");
  rep("(${VS_LABEL}: 3대3~6대6, 프로 요금제)","(${VS_LABEL} 3대3~6대6, 대회 대진표: 프로 요금제)");
  rep("  if(v==='cup'){cupModeSet(true);render();return;}\n  if(!PLAY3())return setPlayOld(v);","  if(v==='cup'){if(!vsOn()){alert('대회 대진표는 프로 요금제에서 쓸 수 있어요.');return;}if(!CUP_ON())return;cupModeSet(true);render();return;}\n  if(!PLAY3()){cupModeSet(false);return setPlayOld(v);}");
  rep("['flow','코트 순환',feat('flowPlay')]].filter(x=>x[2]);\n  if(opts.length<2)return '';\n  const cur=S.play","['flow','코트 순환',feat('flowPlay')],['cup','대진표',CUP_ON()]].filter(x=>x[2]);\n  if(opts.length<2)return '';\n  const cur=cupMode()?'cup':S.play");
  rep("const hint={auto:'라운드마다 모든 코트를 한 번에 추첨해요.',free:'관리자가 코트에 사람을 직접 넣어요.',flow:","const hint={cup:'대회처럼 이긴 팀이 다음 경기로 올라가는 토너먼트예요. 오늘 게임의 순위·기록과는 따로예요.',auto:'라운드마다 모든 코트를 한 번에 추첨해요.',free:'관리자가 코트에 사람을 직접 넣어요.',flow:");
});
['coach.html','student.html'].forEach(f=>file(f,(rep,t)=>{const v=t().match(/const PAGE_VER='v\d+'/g)||[];if(v.length!==1)throw new Error(f);rep(v[0],`const PAGE_VER='v${nv}'`);}));
file('admin.html',rep=>{
  rep("이미 받은 사람 빼기)',true],\n","이미 받은 사람 빼기)',true],\n  ['cup','대회 대진표 (팀 넣기 → 추첨 → 토너먼트, 이긴 팀이 다음 경기로 · 경기 운영의 게임 모드)',true],\n");
  rep("'teamMode','flowPlay','raffle','home'];","'teamMode','flowPlay','raffle','home','cup'];");
  rep("const FEAT_DEFAULT_ON={scoreboard:['addiction']};","const FEAT_DEFAULT_ON={scoreboard:['addiction'],cup:['addiction','wave']};");
  rep("  const on=FEATURES.map(f=>f[0]).filter(k=>featOn(code,k));\n","  const on=FEATURES.map(f=>f[0]).filter(k=>k!=='cup'&&featOn(code,k)); // 대진표는 처음부터 켜져 있어서 요금제 판단에서 빼요\n");
  rep("'이벤트·대규모 운영·홈 게시판·휴대폰","'이벤트·대규모 운영·홈 게시판·대회 대진표·휴대폰");
});
file('functions/plans.js',rep=>{rep("'raffle','home','femaleAdj'","'raffle','home','cup','femaleAdj'");rep("'teamMode','flowPlay','raffle','home'];","'teamMode','flowPlay','raffle','home','cup'];");});
file('functions/clubs.js',(rep,t)=>{
  rep("scoreboard: true, dayPaid: false } /* 새 모임","scoreboard: true, dayPaid: false, cup: true } /* 새 모임");
  rep("{ ...ADD_FEATS, scoreboard: false }","{ ...ADD_FEATS, scoreboard: false, cup: false }");
  rep("scoreboard: true, dayPaid: false } },","scoreboard: true, dayPaid: false, cup: false } },");
  rep("scoreboard: true, dayPaid: true } },","scoreboard: true, dayPaid: true, cup: true } },");
  rep("c.features[k] && k !== 'kakao');","c.features[k] && k !== 'kakao' && k !== 'cup');");
});
Object.entries(out).forEach(([f,s])=>fs.writeFileSync(path.join(D,f),s));console.log('완료 v'+old+' → v'+nv);
