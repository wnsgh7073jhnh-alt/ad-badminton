// 급한 수정 여섯 가지. 사용: node patch.mjs <사이트폴더>
// 버전은 지금 번호에서 1 올려요. 기준 글자가 정확히 1번 나올 때만 바꾸고, 하나라도 안 맞으면 아무 파일도 쓰지 않아요.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import E from './edits.mjs';
const D=process.argv[2],F={},rd=f=>F[f]??=fs.readFileSync(path.join(D,f),'utf8');
const rep=(f,a,b)=>{const n=rd(f).split(a).length-1;if(n!==1)throw new Error(`${f}: 기준 글자가 ${n}번 나와요: ${a.slice(0,80)}`);F[f]=F[f].replace(a,()=>b);};
const I='index.html',v=+rd(I).match(/APP_VER='v(\d+)'/)[1],A='v'+v,B='v'+(v+1);
for(const [a,b] of E)rep(I,a,b.replaceAll('v325',B));
// 첫 화면·체험 고르기·운영자 화면: 당겨서 새로고침
const S=fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'pull-snippet.html'),'utf8').trimEnd().replace('__V__',()=>B),put=(f,go)=>rep(f,'</body>',S.replace('__GO__',()=>go));
put('start.html','location.reload();');put('try.html','location.reload();');
put('admin.html',"var go=false;try{go=!!USER&&CAN_WRITE;}catch(e){}if(!go)return location.reload();if(CUR&&CLUBS[CUR]&&CLUBS[CUR].isNew)return end(300);flushAuto();Promise.resolve(loadClubs()).catch(function(){}).then(function(){end(400);});");
// 코치·레슨생: 공지·톡방 화면과 입력 칸 위에서도 당겨져요
const L='lesson-room.js';
rep(L,"return run||VIEW.length||(W.uiOpen&&W.uiOpen())||D.querySelector('.mbg,.lrs')||W.scrollY>0||(t.closest&&t.closest('input,textarea,select'));};",
"if(run||(W.uiOpen&&W.uiOpen())||D.querySelector('.mbg,.lrs')||!VIEW.length&&W.scrollY>0||VIEW.length&&!VIEW[VIEW.length-1].el.contains(t))return true;\n    for(var e=t;e&&e!==D.body;e=e.parentElement)if(e.scrollTop>0||e===D.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))return true;return false;};\n  // "+B+": 쓰던 글이 있으면 화면을 새로 그리지 않아요\n  var ty=[],typed=function(){return ty.some(function(e){return e.isConnected&&e.offsetParent&&e.value&&/^(INPUT|TEXTAREA)$/.test(e.tagName)&&!/^(checkbox|radio|search|file)$/.test(e.type)&&!/찾기|검색/.test((e.placeholder||'')+(e.getAttribute('aria-label')||''));});};\n  D.addEventListener('input',function(e){if(ty.indexOf(e.target)<0)ty.push(e.target);},true);");
rep(L,"if(dy<-4||dx>12&&dx>dy||W.scrollY>0){y0=null;return;}","if(dy<-4||dx>12&&dx>dy||!VIEW.length&&W.scrollY>0){y0=null;return;}");
rep(L,"Promise.resolve().then(go).catch(","Promise.resolve().then(function(){if(!typed())return go();O.toast('쓰던 내용이 있어 그대로 뒀어요');return ON?refresh():0;}).catch(");
rep(L,"#lrp{position:fixed;left:50%;top:env(safe-area-inset-top);z-index:65;","#lrp{position:fixed;left:50%;top:env(safe-area-inset-top);z-index:75;");
rep(I,`APP_VER='${A}'`,`APP_VER='${B}'`);rep('sw.js',`VERSION='ad-badminton-${A}'`,`VERSION='ad-badminton-${B}'`);
for(const f of ['coach.html','student.html'])rep(f,`PAGE_VER='${A}'`,`PAGE_VER='${B}'`);
for(const f in F)fs.writeFileSync(path.join(D,f),F[f]);
console.log('완료',A,'→',B,Object.keys(F).join(', '));
