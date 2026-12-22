// 레슨생 화면: 레슨비 맨 위 → 달력 → 다가오는 레슨(깔끔하게) 순서 + 버전 +1 (지금 PC 파일 기준, 정해진 곳만)
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const rep=(s,a,b,f)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(f+': 기준 글자 '+n+'개 ('+a.slice(0,50)+')');return s.replace(a,()=>b);};
const sw=rd('sw.js');const m=sw.match(/VERSION='ad-badminton-v(\d+)'/);if(!m)throw new Error('sw.js 버전 없음');const old=+m[1],nv=old+1;
let s=rd('student.html');if(s.includes('function upRow('))throw new Error('student.html: 이미 들어 있음');
// 1) CSS
s=rep(s,'.rsb{display:flex;gap:6px}',`/* v${nv}: 다가오는 레슨 깔끔하게 (날짜 칸 + 반·시간 + 상태 한 줄 + 버튼) */
.u2{display:flex;gap:12px;padding:14px 0;border-top:1px solid #eef1f4}.u2:first-of-type{border-top:0;padding-top:8px}
.u2 .dd{flex:none;width:52px;height:56px;border-radius:12px;background:#f2f5f9;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
.u2 .dd b{font-size:20px;font-weight:800;color:#191f28}.u2 .dd small{font-size:12px;font-weight:700;color:#6b7684;margin-top:2px}.u2 .dd.su b,.u2 .dd.hol b{color:#d64545}.u2 .dd.sa b{color:#2f6fd6}.u2 .dd.td{background:#1d3577}.u2 .dd.td b,.u2 .dd.td small{color:#fff}
.u2 .bd{flex:1;min-width:0}.u2 .t1{display:flex;align-items:center;gap:6px;font-size:16px;font-weight:800;color:#191f28}.u2 .t1 .dot{width:8px;height:8px}.u2 .t1 .tm{margin-left:auto;font-size:14px;font-weight:700;color:#4b5f77;white-space:nowrap}
.u2 .t2{font-size:13px;color:#6b7684;font-weight:600;margin-top:2px}.u2 .st{display:inline-block;margin-top:8px;font-size:12.5px;font-weight:800;border-radius:8px;padding:4px 8px;background:#eef2f8;color:#1d3577}
.u2 .st.ok{background:#e3f4e8;color:#1d7a3a}.u2 .st.w{background:#fff4e0;color:#b45309}.u2 .st.wait{background:#f2f4f6;color:#6b7684}.u2 .st.no{background:#fdecea;color:#c0392b}
.u2 .rsb{margin-top:10px}.u2 .rsb button{flex:1;min-width:0;padding:11px 8px}.u2 .nl{margin-top:8px;border:0;background:none;padding:4px 0;font-size:13px;font-weight:700;color:#6b7684;text-decoration:underline}
.u2 .eta2{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;padding:10px 12px;border-radius:12px;background:#f2f6fc;font-size:14px;font-weight:800;color:#1d3577}.u2 .eta2 input{padding:7px 10px;font-size:16px}.u2 .eta2 small{flex-basis:100%;font-size:12px;color:#6b7684;font-weight:600}
.rsb{display:flex;gap:6px}`,'student.html');
// 2) 다가오는 레슨 한 줄 그리기
s=rep(s,'/* v252: 코치님이 연 레슨을 날짜·반마다',`/* v${nv}: 다가오는 레슨 한 칸 — 왼쪽 날짜, 오른쪽 반·시간·장소, 상태 한 줄, 버튼 (준호님 "난잡해") */
function upStat(d,cid){const c=cid&&(V.data.cls||{})[cid],r=rsvRec(d),mine=r&&(!r.cid||r.cid===cid)?r.v:null;
  const oa=c&&openAt(c,d),shut=oa&&now()<oa;if(!c||(!c.vt&&!c.cap))return mine==='y'?{t:'참석한다고 알렸어요'+(r.eta?' · '+r.eta+' 도착 예정':''),k:'ok'}:mine==='n'?{t:'못 간다고 알렸어요',k:'no'}:null;
  if(shut&&mine!=='y')return {t:(mine==='n'?'못 간다고 알렸어요 · ':'')+openTxt(oa)+'에 투표 열려요'+(c.cap?' · 선착순 '+c.cap+'명':''),k:mine==='n'?'no':'wait',shut:1};
  const n=(((dataFor(d)||{}).cnt||{})[d]||{})[cid]||0,me=mine==='y'&&r.no?r.no:0;
  if(me&&c.cap&&me>c.cap)return {t:'대기 '+(me-c.cap)+'번 · 자리 나면 알려 드려요'+(r.eta?' · '+r.eta+' 도착 예정':''),k:'w'};
  if(mine==='y')return {t:'참석 확정'+(me?' · '+me+'번째':'')+(c.cap?' ('+Math.min(n,c.cap)+'/'+c.cap+'명)':'')+(r.eta?' · '+r.eta+' 도착 예정':''),k:'ok'};
  if(mine==='n')return {t:'못 간다고 알렸어요',k:'no'};
  return {t:'투표 중'+(c.cap?' · '+Math.min(n,c.cap)+'/'+c.cap+'명'+(n>=c.cap?' · 지금 누르면 대기':''):n?' · '+n+'명 참석':''),k:''};}
function upRow(u,today){const d=u.d,x=u.x,wd=u.dt.getDay(),att=(dataFor(d).att||{})[d],st=att?{t:'출석했어요 · '+hm(att),k:'ok'}:upStat(d,x.id),r=rsvOf(d,x.id),c=\`,'\${x.id}'\`;
  const btn=att?'':st&&st.shut?(r==='n'?'':\`<button class="nl" onclick="rsvp('\${d}','n'\${c})">못 가요</button>\`):\`<div class="rsb"><button class="\${r==='y'?'y':''}" onclick="rsvp('\${d}','y'\${c})">\${r==='y'?'참석 ✔':'참석할게요'}</button><button class="\${r==='n'?'n':''}" onclick="rsvp('\${d}','n'\${c})">\${r==='n'?'못 가요 ✔':'못 가요'}</button></div>\${r==='y'?\`<label class="etal eta2"><span>몇 시에 도착하세요?</span><input type="time" value="\${esc((rsvRec(d)||{}).eta||'')}" onchange="setEta('\${d}',this.value\${c})" aria-label="도착 예정 시각"><small>넣으면 코치님 출석 명단에 보여요</small></label>\`:''}\`;
  return \`<div class="u2"><div class="dd\${d===today?' td':HOL[d]||wd===0?' su':wd===6?' sa':''}"><b>\${u.dt.getDate()}</b><small>\${d===today?'오늘':WD[wd]}</small></div><div class="bd"><div class="t1"><i class="dot" style="background:\${clsColor(x.id)}"></i><span>\${esc(x.n)}\${x.k==='add'?' (보강)':''}</span>\${x.st?\`<span class="tm">\${x.st}\${x.et?'~'+x.et:''}</span>\`:''}</div><div class="t2">\${u.dt.getMonth()+1}월 \${u.dt.getDate()}일 \${WD[wd]}요일\${HOL[d]?' · '+holF(d):''}\${x.pl?' · '+esc(x.pl):''}</div>\${st?\`<span class="st \${st.k}">\${st.t}</span>\`:''}\${btn}</div></div>\`;}
/* v252: 코치님이 연 레슨을 날짜·반마다`,'student.html');
// 3) 다가오는 레슨 칸
const a1=s.indexOf("  const upBox=UP?`<div class=\"card\"><b style=\"font-size:16px\">다가오는 레슨</b>"),a2=s.indexOf('\n',a1);
if(a1<0||s.indexOf("const upBox=UP?",a1+5)>=0)throw new Error('student.html: upBox 못 찾음');
s=s.slice(0,a1)+"  const upBox=UP?`<div class=\"card\"><b style=\"font-size:16px\">다가오는 레슨</b>${UP.length?UP.map(u=>upRow(u,today)).join(''):'<p class=\"empty\" style=\"padding:8px 0 0\">2주 안에 잡힌 레슨이 없어요.</p>'}</div>`:'';"+s.slice(a2);
// 4) 순서: 레슨비 → 달력(+고른 날) → 다가오는 레슨 → 알림 → 나머지
const PAY="`<div class=\"card\"><div class=\"paybox\"><span>${m+1}월 레슨비</span>${D.paid?'<span class=\"pill ok\">입금 확인 ✔</span>':'<span class=\"pill no\">아직 입금 전</span>'}</div></div>";
s=rep(s,"+pushCard()+upBox+\n   `<div class=\"card\"><div class=\"nav\">","+"+PAY+"`+\n   `<div class=\"card\"><div class=\"nav\">",'student.html');
s=rep(s,"</div>`+selBox+\n   "+PAY+"\n    <div class=\"card\"><b style=\"font-size:16px\">코치님 레슨</b>","</div>`+selBox+upBox+pushCard()+\n   `<div class=\"card\"><b style=\"font-size:16px\">코치님 레슨</b>",'student.html');
// 4b) 도착 예정 넣은 뒤 상태 줄도 바로 바뀌게 + 참석 누르면 시각 넣으라고 안내
s=rep(s,"R[d]={...r,eta:eta||null};}toast(","R[d]={...r,eta:eta||null};}draw();toast(",'student.html');
s=rep(s,"nv==='y'&&j.cap?`참석 확정이에요 (${j.no}번째)`:nv==='y'?'참석한다고 코치님께 알렸어요'","nv==='y'&&j.cap?`참석 확정이에요 (${j.no}번째) · 도착 예정 시각도 넣어 주세요`:nv==='y'?'참석한다고 알렸어요 · 도착 예정 시각도 넣어 주세요'",'student.html');
// 4c) 코치 화면: 도착 예정 시각을 눈에 띄게
// 5) 버전
if((s.match(/const PAGE_VER='v\d+'/g)||[]).length!==1)throw new Error('student PAGE_VER');s=s.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);
let co=rd('coach.html');if(!co.includes('.row small .eta{'))co=rep(co,'.rs{display:inline-block;','.row small .eta{display:inline-block!important;width:auto;font-size:13px;font-weight:800;color:#1d3577;background:#e8eef9;border-radius:6px;padding:1px 7px}\n.rs{display:inline-block;','coach.html');if((co.match(/const PAGE_VER='v\d+'/g)||[]).length!==1)throw new Error('coach PAGE_VER');co=co.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);
let ix=rd('index.html');if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 레슨생 화면 순서(레슨비→달력→다가오는 레슨), 다가오는 레슨 깔끔하게. `);
wr('student.html',s);wr('coach.html',co);wr('index.html',ix);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));
console.log('완료 v'+old+' → v'+nv);
