// 사용: node patch-ck-row.mjs <index.html>  어느 버전 위에도 얹힘(버전 번호는 안 바꿈). 모든 모임 공통(준호님 2026-12-31 카드로 허락)
// '오늘 참석 확인'의 도착·입금 버튼: 넓은 화면(PC·태블릿)은 한 줄, 휴대폰은 예전 그대로 위아래
import fs from 'fs';const f=process.argv[2];let s=fs.readFileSync(f,'utf8');
if(s.includes('.ck-row{')){console.log('이미 들어 있음');process.exit(0);}
const rep=(a,b)=>{if(s.split(a).length!==2)throw Error('자리 못 찾음: '+a);s=s.replace(a,()=>b);};
rep('${btn}${pay}${list}</div>`;','${btn||pay?`<div class="ck-row">${btn}${pay}</div>`:\'\'}${list}</div>`;');
rep('.pay-me{margin-top:8px}.pay-me .pay{pointer-events:none}',`.pay-me{margin-top:8px}.pay-me .pay{pointer-events:none}
/* 넓은 화면은 도착·입금을 한 줄로 (높이 조건: 옆으로 눕힌 휴대폰은 빼려고). 1000px 아래에서 세 개면 도착이 윗줄, 입금 둘이 아랫줄 */
@media(min-width:760px) and (min-height:480px){.ck-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px;margin-bottom:10px}.ck-row>*{margin:0!important}.ck-row>p{align-self:center}.ck-row>.ck-pay{font-size:17px}}
@media(min-width:760px) and (max-width:999.98px) and (min-height:480px){.ck-row>:first-child:nth-last-child(3){grid-column:1/3}.ck-row>:first-child:nth-last-child(3)~*{grid-row:2}}
@media(min-width:1000px) and (max-width:1240px) and (min-height:480px){.ck-row>.ck-me{font-size:15px;gap:6px;padding:12px 10px}.ck-row>.pay-me b,.ck-row>.pay-me .ck-t{white-space:nowrap}.ck-row>.pay-me .ck-t{font-size:12.5px}}`);
fs.writeFileSync(f,s);console.log('적용');
