// 레슨생은 내 반 레슨만 보고 내 반에만 참석 (서버·체험 둘 다) + 코치 '+ 레슨생 등록' 창 + 버전 +1
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
const rep=(s,a,b,f)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(f+': 기준 글자 '+n+'개 ('+a.slice(0,60)+')');return s.replace(a,()=>b);};
const sw=rd('sw.js');const m=sw.match(/VERSION='ad-badminton-v(\d+)'/);if(!m)throw new Error('sw.js 버전 없음');const old=+m[1],nv=old+1;
// 1) 서버 functions/acct.js
let ac=rd('functions/acct.js');if(ac.includes('NOT_MY_CLS'))throw new Error('acct.js: 이미 들어 있음');
ac=rep(ac,"  Object.keys(C).forEach(k => { const x = C[k]; if (x) outC[k] = {",
 "  // v"+nv+": 반이 있는 레슨생은 내 반 레슨만 봐요 (준호님: 경산센터 레슨생에게 시지센터 일정이 보임). 반이 없으면 예전처럼 모든 반\n  const only = [...my].filter(k => C[k]);\n  Object.keys(C).forEach(k => { const x = C[k]; if (x && (!only.length || only.includes(k))) outC[k] = {",'acct.js');
ac=rep(ac,"      if (!(await db.ref(co.b + '/lesson/s/' + d.sid).get()).exists()) return E(401, 'STU_LOGIN', '코치님 레슨생 명단에서 빠졌어요. 코치님께 물어봐 주세요.');\n      // v257: 투표 여는 시각",
 "      if (!(await db.ref(co.b + '/lesson/s/' + d.sid).get()).exists()) return E(401, 'STU_LOGIN', '코치님 레슨생 명단에서 빠졌어요. 코치님께 물어봐 주세요.');\n      // v"+nv+": 반이 있는 레슨생은 내 반에만 '참석' (취소·못 가요는 막지 않아요: 예전에 잘못 누른 것을 지울 수 있게)\n      { const myk = Object.keys((await db.ref(co.b + '/lesson/s/' + d.sid + '/c').get()).val() || {}).filter(k => cls[k]); if (v === 'y' && cid && myk.length && !myk.includes(cid)) return E(403, 'NOT_MY_CLS', '내 반 레슨만 참석을 누를 수 있어요.'); }\n      // v257: 투표 여는 시각",'acct.js');
// 2) 체험 가짜 서버도 같게
let dm=rd('demo-lesson.js');
dm=rep(dm,"Object.keys(D.cls).forEach(function(k){var x=D.cls[k];C[k]={n:x.n,","var only=Object.keys(my).filter(function(k){return D.cls[k];});Object.keys(D.cls).forEach(function(k){if(only.length&&only.indexOf(k)<0)return;var x=D.cls[k];C[k]={n:x.n,",'demo-lesson.js');
dm=rep(dm,",R=D.rsvp[d]=D.rsvp[d]||{},old=R[D.stuSid];\n","R=D.rsvp[d]=D.rsvp[d]||{},old=R[D.stuSid];\n    var myc=Object.keys((D.s[D.stuSid]||{}).c||{}).filter(function(k){return D.cls[k];});if(b.v==='y'&&b.cid&&myc.length&&myc.indexOf(b.cid)<0)return bad(403,'NOT_MY_CLS','내 반 레슨만 참석을 누를 수 있어요.');\n".replace(/^R=/,',R='),'demo-lesson.js');
// 3) 코치 '레슨생' 탭: 등록 칸 → '+ 레슨생 등록' 버튼 → 창
let co=rd('coach.html');if(co.includes('function stuOpen('))throw new Error('coach.html: 이미 들어 있음');
co=rep(co,"`<div class=\"card\"><b style=\"font-size:16px\">레슨생 등록</b>",
 "`<button class=\"go addbtn\" onclick=\"stuOpen()\">+ 레슨생 등록</button>${!SFORM?'':`<div class=\"mbg\" role=\"dialog\" aria-modal=\"true\" aria-label=\"${EDIT?'레슨생 수정':'레슨생 등록'}\"><div class=\"card mbox\"><div class=\"mhead\"><b style=\"font-size:17px\">${EDIT&&(V.data.s||{})[EDIT]?esc(V.data.s[EDIT].n)+' 수정':'레슨생 등록'}</b><button class=\"mx\" onclick=\"stuClose()\" aria-label=\"닫기\">✕</button></div>",'coach.html');
co=rep(co,"<button class=\"go\" id=\"sgo\" onclick=\"addStu()\">등록</button><p class=\"msg\" id=\"smsg\"></p></div>",
 "<button class=\"go\" id=\"sgo\" onclick=\"addStu()\">${EDIT?'수정 저장':'등록'}</button><p class=\"msg\" id=\"smsg\"></p></div></div>`}",'coach.html');
const e1=co.indexOf('function editStu(id){'),e2=co.indexOf('\n',e1);if(e1<0)throw new Error('coach.html: editStu 못 찾음');
co=co.slice(0,e1)+"// v"+nv+": 레슨생 등록·수정은 '+ 레슨생 등록' 버튼 → 창 (반 만들기와 같은 방식, 준호님)\nlet SFORM=false;\nfunction stuOpen(){EDIT=null;SFORM=true;show();setTimeout(()=>{const e=$('sn');if(e)e.focus();},60);}\nfunction stuClose(){EDIT=null;SFORM=false;show();}\nasync function editStu(id){const x=(V.data.s||{})[id];if(!x)return;EDIT=id;SFORM=true;await show();if(!$('sn'))return;$('sn').value=x.n||'';$('sp').value=x.p||'';$('sm').value=x.m||'';if($('sc'))$('sc').querySelectorAll('input').forEach(i=>{i.checked=inCls(x,i.value);});setTimeout(()=>{const e=$('sn');if(e)e.focus();},60);}"+co.slice(e2);
co=rep(co,"const was=EDIT;EDIT=null;show();const mm=$('smsg');if(mm){mm.className='msg ok';mm.textContent=`${n} 님을 ${was?'수정':'등록'}했어요.`;}$('sn')&&$('sn').focus();",
 "const was=EDIT;EDIT=null;SFORM=false;show();toast(`${n} 님을 ${was?'수정':'등록'}했어요.`);",'coach.html');
co=rep(co,"document.body.style.overflow=CFORM&&V.tab==='cls'?'hidden':'';","document.body.style.overflow=(CFORM&&V.tab==='cls')||(SFORM&&V.tab==='stu')?'hidden':'';",'coach.html');
co=rep(co,".mbg{position:fixed;",".addbtn{margin:0 0 12px}\n.mbg{position:fixed;",'coach.html');
co=co.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`).replace(/demo-lesson\.js\?v=\d+/,'demo-lesson.js?v='+nv);
let st=rd('student.html');st=st.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`).replace(/demo-lesson\.js\?v=\d+/,'demo-lesson.js?v='+nv);
let ix=rd('index.html');if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 반이 있는 레슨생은 내 반 레슨만 보고 참석(서버도 막음), 코치 '+ 레슨생 등록' 창. `);
wr('functions/acct.js',ac);wr('demo-lesson.js',dm);wr('coach.html',co);wr('student.html',st);wr('index.html',ix);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));
console.log('완료 v'+old+' → v'+nv);
