// 코치 '사용 권한 주기' (운영자가 정한 날까지 결제 없이 사용). node patchgrant.js <배포 폴더>
// 고치는 파일: functions/acct.js, admin.html, coach.html, student.html·index.html·sw.js(버전만)
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const crlf={},rd=f=>{const s=fs.readFileSync(path.join(D,f),'utf8');crlf[f]=s.includes('\r\n');return s.replace(/\r\n/g,'\n');};
const wr=(f,s)=>fs.writeFileSync(path.join(D,f),crlf[f]?s.replace(/\n/g,'\r\n'):s);
const rep=(s,a,b,f)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(f+': 기준 글자 '+n+'개 ('+a.slice(0,70)+')');return s.replace(a,()=>b);};
const sw=rd('sw.js'),m=sw.match(/VERSION='ad-badminton-v(\d+)'/);if(!m)throw new Error('sw.js 버전 없음');const old=+m[1],nv=old+1;
// 1) 서버
let ac=rd('functions/acct.js');if(ac.includes('coachGrant'))throw new Error('acct.js: 이미 들어 있음');
ac=rep(ac,"plan: v.info.plan || 'trial', until: v.info.until || 0,","plan: v.info.plan || 'trial', until: v.info.until || 0, grant: grantOf(v.info),",'acct.js');
ac=rep(ac,"until: isE ? I.until || 0 : 0, code:","until: isE ? I.until || 0 : 0, grant: isE ? grantOf(I) : 0, code:",'acct.js');
ac=rep(ac,"// 운영자 사이트: 코치 목록 (","// v"+nv+": 운영자가 준 사용 권한 (_coach/<uid>/info/grant = { until, at }). 결제 없이 그날까지 쓰고, 지나면 결제하거나 권한을 다시 받을 때까지 레슨 화면이 닫혀요. 권한을 받은 적 없는 코치는 예전 그대로\nconst grantOf = i => (i && i.grant && Number(i.grant.until)) || 0;\nconst grantEnded = (i, now = Date.now()) => { const g = grantOf(i); return g > 0 && g <= now && !(i.plan === 'paid' && i.until > now); };\nconst GRANT_MAX = 366 * 864e5;\n// 운영자 사이트: 코치 목록 (",'acct.js');
ac=rep(ac,"  if (b.a === 'coachSet') {\n","  if (b.a === 'coachGrant') {\n    const id = String(b.id || ''), none = b.until === null, u = Number(b.until);\n    if (!/^[A-Za-z0-9]{10,40}$/.test(id) || !(await db.ref('_coach/' + id + '/info').get()).exists()) return E(404, 'NO_COACH', '코치를 찾지 못했어요.');\n    if (!none && !(Number.isInteger(u) && u > Date.now() && u <= Date.now() + GRANT_MAX)) return E(400, 'BAD_UNTIL', '날짜를 오늘부터 1년 안에서 골라 주세요.');\n    // 권한을 주면 막아 둔 코치도 다시 열려요. 없애면 권한만 지우고 막힘 상태는 그대로 둬요\n    await db.ref('_coach/' + id + '/info').update(none ? { grant: null } : { grant: { until: u, at: Date.now() }, on: true });\n    return { json: { ok: true, grant: none ? 0 : u } };\n  }\n  if (b.a === 'coachSet') {\n",'acct.js');
ac=rep(ac,"'coachSet', 'stuLogin'","'coachSet', 'coachGrant', 'stuLogin'",'acct.js');
ac=rep(ac,"if (b.a === 'coachList' || b.a === 'coachSet') return","if (b.a === 'coachList' || b.a === 'coachSet' || b.a === 'coachGrant') return",'acct.js');
ac=rep(ac,"      return await coachApi(db, '_coach/' + T.uid, { name: me.name }, b);","      if (grantEnded(me) && b.op !== 'me') return E(403, 'GRANT_END', '운영자가 드린 무료 사용 기간이 끝났어요. 결제하면 바로 이어서 쓸 수 있고, 기록은 그대로 남아 있어요.');\n      return await coachApi(db, '_coach/' + T.uid, { name: me.name }, b);",'acct.js');
// 2) 운영자 사이트
let ad=rd('admin.html');
ad=rep(ad,"${x.plan==='paid'&&x.until?(x.until>Date.now()?'<span class=\"pill ok\">결제</span> ':'<span class=\"pill bad\">만료</span> ')+fmtDate(x.until)+'까지':'무료 체험'}","${acPlan(x)}",'admin.html');
ad=rep(ad,"<td>${x.on?'<span class=\"pill ok\">사용 중</span>':'<span class=\"pill bad\">막음</span>'}</td>","<td>${!x.on?'<span class=\"pill bad\">막음</span>':acEnded(x)?'<span class=\"pill warn\">기간 끝</span>':'<span class=\"pill ok\">사용 중</span>'}</td>",'admin.html');
ad=rep(ad,"<td>${x.on?`<button class=\"small\" onclick=\"acEmailSet('${esc(x.id)}',false)\">막기</button>`","<td><button class=\"small\" aria-expanded=\"${AC_G===x.id}\" onclick=\"acGrantOpen('${esc(x.id)}')\">사용 권한</button> ${x.on?`<button class=\"small\" onclick=\"acEmailSet('${esc(x.id)}',false)\">막기</button>`",'admin.html');
ad=rep(ad,"onclick=\"acEmailSet('${esc(x.id)}',true)\">다시 허용</button>`}</td></tr>`)","onclick=\"acEmailSet('${esc(x.id)}',true)\">다시 허용</button>`}</td></tr>${AC_G===x.id?acGrantRow(x):''}`)",'admin.html');
ad=rep(ad,"막으면 그 코치는 로그인해도 레슨 화면이 안 열려요 (기록은 남아요).</p>","막으면 그 코치는 로그인해도 레슨 화면이 안 열려요 (기록은 남아요). <b>[사용 권한]</b>을 누르면 정한 날까지 결제 없이 쓰게 해 줄 수 있어요.</p>",'admin.html');
ad=rep(ad,"async function acEmailSet(id,on){",`/* v${nv}: 코치 사용 권한 — 운영자가 정한 날까지 결제 없이 사용. 끝나면 결제하거나 다시 받을 때까지 레슨 화면이 닫혀요 (서버 functions/acct.js coachGrant) */
let AC_G='',AC_GB=false;
const acPaid=x=>x.plan==='paid'&&x.until>Date.now();
const acEnded=x=>x.grant>0&&x.grant<=Date.now()&&!acPaid(x);
const acPlan=x=>{const g=x.grant||0,n=Date.now();
  if(acPaid(x))return '<span class="pill ok">결제</span> '+fmtDate(x.until)+'까지'+(g>x.until?'<br><span class="pill ok">사용 권한</span> '+fmtDate(g)+'까지':'');
  if(g)return (g>n?'<span class="pill ok">사용 권한</span> ':'<span class="pill bad">권한 끝남</span> ')+fmtDate(g)+'까지';
  return x.plan==='paid'&&x.until?'<span class="pill bad">만료</span> '+fmtDate(x.until)+'까지':'무료 체험';};
const acDay=(k,n)=>{const d=new Date();if(k==='d')d.setDate(d.getDate()+n);else{const t=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(t,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));}
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function acGrantOpen(id){AC_G=AC_G===id?'':id;drawEmail();}
function acGrantRow(x){const g=x.grant||0,v=g>Date.now()?dayStr(g):acDay('m',1);
  return \`<tr class="gr-r"><td colspan="8"><div class="gr-b"><b>\${esc(x.name||'')} 코치님을 언제까지 쓰게 할까요?</b>
   <div class="row">\${[['d',7,'1주'],['d',14,'2주'],['m',1,'1개월'],['m',3,'3개월']].map(([k,n,t])=>\`<button class="small" onclick="$('acgd').value=acDay('\${k}',\${n})">\${t}</button>\`).join('')}</div>
   <label for="acgd">마지막 날</label><input type="date" id="acgd" min="\${acDay('d',0)}" max="\${acDay('d',365)}" value="\${v}">
   <p class="sub">그날 밤 12시까지 결제 없이 모든 코치 기능을 써요. 지나면 결제하거나 권한을 다시 받을 때까지 레슨 화면이 닫히고, 기록은 남아요.\${x.on?'':' 막아 둔 코치도 다시 열려요.'}</p>
   <div class="row"><button class="primary" \${AC_GB?'disabled':''} onclick="acGrant('\${esc(x.id)}')">\${AC_GB?'저장 중…':'권한 주기'}</button>\${g?\`<button \${AC_GB?'disabled':''} onclick="acGrant('\${esc(x.id)}',true)">권한 없애기</button>\`:''}<button onclick="acGrantOpen('\${esc(x.id)}')">닫기</button></div></div></td></tr>\`;}
async function acGrant(id,none){if(AC_GB)return;const x=(AC_EM||[]).find(y=>y.id===id);if(!x)return;let until=null;
  if(none){if(!confirm(\`\${x.name} 코치님의 사용 권한을 없앨까요? 권한을 주기 전 상태로 돌아가요. 바로 못 쓰게 하려면 [막기]를 눌러 주세요.\`))return;}
  else{const v=$('acgd').value;until=v?Date.parse(v+'T23:59:59+09:00'):NaN;if(!(until>Date.now())){toast('오늘이나 그 뒤 날짜를 골라 주세요',true);return;}}
  AC_GB=true;document.querySelectorAll('.gr-b button').forEach(b=>b.disabled=true);
  try{const j=await acFn({a:'coachGrant',id,until});x.grant=j.grant;if(!none)x.on=true;AC_G='';toast(none?'사용 권한을 없앴어요':\`\${x.name} 코치님이 \${fmtDate(j.grant)}까지 쓸 수 있어요\`);}
  catch(e){toast(e.message,true);}AC_GB=false;drawEmail();}
async function acEmailSet(id,on){`,'admin.html');
ad=rep(ad," .co-t tr.cg-r{display:block;padding:0}"," .co-t tr.gr-r{display:block}.co-t tr.gr-r td{display:block}.co-t td:nth-child(8){display:flex;flex-direction:column;gap:6px}\n .co-t tr.cg-r{display:block;padding:0}",'admin.html');
ad=rep(ad,".clubs-t tr.cg-r td,.co-t tr.cg-r td{",".co-t tr.gr-r td{background:#f9fafb;white-space:normal}.gr-b{display:grid;gap:10px;padding:6px 0;max-width:560px}.gr-b .row{display:flex;gap:8px;flex-wrap:wrap}.gr-b button{min-height:44px}.gr-b p{margin:0}.gr-b input{max-width:220px}\n.clubs-t tr.cg-r td,.co-t tr.cg-r td{",'admin.html');
// 3) 코치 화면
let co=rd('coach.html');
co=rep(co,"  if(e.code==='COACH_OFF'){","  if(e.code==='GRANT_END'){V.data=null;V.me=null;payView('end');return;} // v"+nv+": 운영자가 준 사용 기간이 끝남 → 안내 + 결제\n  if(e.code==='COACH_OFF'){",'coach.html');
co=rep(co,"M.plan==='paid'?`<b style=\"color:#c0392b\">이용 기간이 끝났어요</b> (${fmtD(M.until)})`:'지금은 무료 체험 중이에요.'}</p>","M.grant>Date.now()?'결제하지 않아도 돼요.':M.plan==='paid'?`<b style=\"color:#c0392b\">이용 기간이 끝났어요</b> (${fmtD(M.until)})`:'지금은 무료 체험 중이에요.'}</p>${M.grant>Date.now()&&!(M.plan==='paid'&&M.until>=M.grant)?`<p class=\"hintp\" style=\"margin:4px 0 0\"><b style=\"color:#1d7a3a\">무료 사용 권한</b> · ${fmtD(M.grant)}까지 쓸 수 있어요</p>`:''}",'coach.html');
co=rep(co,"$('app').innerHTML=`<div class=\"card\"><b style=\"font-size:17px\">코치 요금제 · 월 11,000원</b>","$('app').innerHTML=(from==='end'?'<div class=\"card\"><b style=\"font-size:17px\">무료 사용 기간이 끝났어요</b><p class=\"hintp\" style=\"margin:6px 0 0;font-size:15px\">결제하면 바로 이어서 쓸 수 있어요. 레슨생·출석·입금 기록은 그대로 남아 있어요.</p></div>':'')+`<div class=\"card\"><b style=\"font-size:17px\">코치 요금제 · 월 11,000원</b>",'coach.html');
co=rep(co,"${from==='join'?'나중에 할게요 (먼저 무료 체험)':'돌아가기'}","${from==='join'?'나중에 할게요 (먼저 무료 체험)':from==='end'?'다시 확인하기':'돌아가기'}",'coach.html');
co=rep(co,"V.payFrom=null;if(f==='join'){","V.payFrom=null;if(f==='end'){V.mo='';show(true);}else if(f==='join'){",'coach.html');
const ver=(s,f)=>{if((s.match(/const PAGE_VER='v\d+'/g)||[]).length!==1)throw new Error(f+': PAGE_VER');return s.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`);};
co=ver(co,'coach.html');const st=ver(rd('student.html'),'student.html');
let ix=rd('index.html');if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 운영자가 코치에게 사용 권한(기간) 주기. `);
wr('functions/acct.js',ac);wr('admin.html',ad);wr('coach.html',co);wr('student.html',st);wr('index.html',ix);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));
console.log('완료 v'+old+' → v'+nv);
