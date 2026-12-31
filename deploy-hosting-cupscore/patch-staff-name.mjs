// 사용: node patch-staff-name.mjs <index.html>  어느 버전 위에도 얹힘(버전 번호는 안 바꿈). 로고 옆 이름: 운영진으로 들어와 있으면 '운영자', 회원이면 이름
import fs from 'fs';const f=process.argv[2];let s=fs.readFileSync(f,'utf8');
const a="`<span class=\"ub-n\">${esc(ME?ME.n:'관리자')}</span>`",b="`<span class=\"ub-n\">${esc(ME&&!UI.admin?ME.n:'운영자')}</span>`";
if(s.includes(b)){console.log('이미 들어 있음');process.exit(0);}if(s.split(a).length!==2)throw Error('자리 못 찾음');fs.writeFileSync(f,s.replace(a,()=>b));console.log('적용');
