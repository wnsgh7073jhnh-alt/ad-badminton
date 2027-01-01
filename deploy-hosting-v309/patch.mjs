// v309: ADDICTION 카카오 로그인 켜기 (2027-01-01 준호님 카드 '둘 다 YONEX처럼 켜기'). 사용: node patch308.mjs <사이트 폴더> (v308 위에서만)
import fs from 'fs';import path from 'path';
const D=process.argv[2],F={};const rd=f=>F[f]??(F[f]=fs.readFileSync(path.join(D,f),'utf8'));
const r=(f,a,b)=>{const s=rd(f),k=s.split(a).length-1;if(k!==1)throw new Error(`${f}: ${k}번 나옴: ${a.slice(0,90)}`);F[f]=s.split(a).join(b);};
const I='index.html',S='start.html',A='admin.html',P='functions/plans.js';
r(I,"const KAKAO_OFF=['addiction']; // 카카오 로그인 = 모든 요금제 기본 기능. ADDICTION·테스트 요금제만 꺼짐.","const KAKAO_OFF=[]; // 카카오 로그인 = 모든 요금제 기본 기능. v309: ADDICTION도 켜짐.");
r(S,"return c!=='addiction'&&!(st&&st.plan==='test');}; // 카카오 = 기본 기능 (ADDICTION·테스트 요금제만 꺼짐).","return c==='addiction'||!(st&&st.plan==='test');}; // 카카오 = 기본 기능. v309: ADDICTION도 켜짐.");
r(S,"const OLD_CLUBS=['addiction'];","const OLD_CLUBS=[];");
r(S,"(c==='wave'||(c!=='addiction'&&S.plan!=='test'))&&S.status!=='paused'","(c==='wave'||c==='addiction'||S.plan!=='test')&&S.status!=='paused'");
r(A,"const KAKAO_OFF=['addiction'];","const KAKAO_OFF=[];");
r(A,"if(k==='kakao')return code==='wave'||","if(k==='kakao')return code==='wave'||code==='addiction'||");
r(P,"const KAKAO_OFF = ['addiction'];","const KAKAO_OFF = [];");
r(P,"code === 'wave' || (!KAKAO_OFF","code === 'wave' || code === 'addiction' || (!KAKAO_OFF");
r(I,"APP_VER='v308'; // v308:","APP_VER='v309'; // v309: ADDICTION 카카오 로그인 켜기. v308:");
for(const f of ['sw.js','coach.html','student.html']){const s=rd(f);const m=s.match(/(VERSION|APP_VER|VER)\s*=\s*'v308'/g)||[];if(m.length>1)throw new Error(f+' 버전 '+m.length);if(m.length)F[f]=s.replace(m[0],m[0].replace('v308','v309'));else if(s.includes('v308'))r(f,'v308','v309');else throw new Error(f+' 버전 없음');}
for(const f in F)fs.writeFileSync(path.join(D,f),F[f]);console.log('v309 고침: '+Object.keys(F).join(', '));
