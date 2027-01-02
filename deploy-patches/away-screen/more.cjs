// two.cjs의 추가 시험: 페이지 넘기기, 태블릿에서 종료 → PC 반영, PC 리셋 → 태블릿 반영, 진행 기기가 사라졌을 때
module.exports=async({pc,t,k,c,d,w,ok,see,W,OUT,N})=>{const T=`${c} ${d} ${k}`,K=k[0],mem=K==='H'||K==='F';
 const txt=()=>t.evaluate(()=>[...document.querySelectorAll('.fcpg')].map(e=>e.innerText).join()),tab=i=>t.locator('.fcp-nav button').nth(i-1).click();
 let s=await txt();ok(/A코트/.test(s)&&/쉬는 중|참석자/.test(s),T+' 1쪽');
 await tab(2);await W(80);s=await txt();ok(/대기 (코트 )?1/.test(s)&&/가나/.test(s)&&/쉬는 중|참석자/.test(s)&&!/B코트 게임 종료/.test(s),T+' 2쪽 '+s.slice(0,160).replace(/\s+/g,' '));ok((await see(t)).wide<=1,T+' 2쪽 넘침');if(OUT&&mem)await t.screenshot({path:`${OUT}/${c}_${d}_${k}_2.png`});
 await tab(3);await W(80);s=await txt();ok(/현재 순위/.test(s)&&!/쉬는 중/.test(s),T+' 3쪽');ok((await see(t)).wide<=1,T+' 3쪽 넘침');if(OUT&&mem)await t.screenshot({path:`${OUT}/${c}_${d}_${k}_3.png`});
 // 보는 동안 PC가 바꿔도 페이지 유지
 await pc.evaluate(()=>{save();});await W(900);ok(await t.evaluate(()=>(UI.fcp||1)===3&&!!document.querySelector('.fcpg.p3')),T+' PC가 바꿔도 보던 쪽 유지');
 if(d!=='pc'){const sw=(a,b)=>t.evaluate(([a,b])=>{const e=document.querySelector('.fcp-nav'),P=x=>new Touch({identifier:1,target:e,clientX:x,clientY:300});e.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[P(a)],changedTouches:[P(a)]}));e.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[P(b)]}));return UI.fcp;},[a,b]);ok(await sw(100,250)===2&&await sw(100,250)===1,T+' 밀어 넘기기');}else await tab(1);
 await W(80);
 if(!mem){ // 태블릿에서 A코트 종료 → PC에도
  const b=t.locator('button:visible',{hasText:'A코트 게임 종료'});ok(await b.count()===1,T+' 태블릿 종료 버튼');await b.click();const y=t.locator('#udlg button').last();await W(450);if(await y.isVisible().catch(()=>false))await y.click();await W(1800);
  const a=await t.evaluate(()=>[S.rounds.length,JSON.stringify(S.current.assign)]),b2=await pc.evaluate(()=>[S.rounds.length,JSON.stringify(S.current.assign)]);ok(a[0]===4&&a[0]===b2[0]&&a[1]===b2[1],`${T} 태블릿 종료가 PC에 ${a[0]} ${b2[0]}`);}
 else{ // PC에서 종료 → 보는 화면
  await pc.evaluate(()=>{S.rounds.push({...S.rounds[0]});save();render();});await W(1500);ok(/끝난 경기 4/.test(await txt()),T+' PC 변경이 보임');}
 if(K==='F'){w.db.fail=null;await W(4500);ok((await see(t)).phase==='play',T+' 다시 연결되면 저절로 이어짐');}
 await pc.evaluate(()=>resetGameNow());await W(2000);s=await see(t);ok(s.phase==='setup'&&!s.nav&&(K==='H'||/경기 운영/.test(s.tabs)),T+' PC 리셋 뒤 '+JSON.stringify(s));ok((await pc.evaluate(()=>S.phase))==='setup',T+' PC 리셋 유지');
 if(K==='B'){await pc.evaluate(()=>{});await t.evaluate(()=>{REMOTE={phase:'play',at:Date.now()-11*60000,courts:[],rest:[],rank:[]};render();});ok(/경기 운영/.test((await see(t)).tabs),T+' 진행 기기가 11분 소식 없으면 경기 운영 다시');}
};
