// 자율 게임: 대기 게임이 왜 안 들어가는지(누가 어느 코트에서 경기 중인지) 확인 창·코트·대기 칸에 표시 + 대기 칸에서 바로 넣기. 버전 +1
// 사용: node patchwhy.js <사이트폴더>
const fs=require('fs'),path=require('path');const D=process.argv[2];if(!D)throw new Error('폴더 경로를 주세요');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(D,f),s);
let ix=rd('index.html');
const rep=(a,b)=>{const n=ix.split(a).length-1;if(n!==1)throw new Error('기준 글자 '+n+'개 ('+a.slice(0,70)+')');ix=ix.replace(a,()=>b);};
if(ix.includes('const fcStuck='))throw new Error('이미 적용됨');
const sw=rd('sw.js'),old=+sw.match(/VERSION='ad-badminton-v(\d+)'/)[1],nv=old+1;
// 이유를 사람이 읽는 말로
rep("return '자리가 덜 찼어요';","return g&&g.some(Boolean)?`${2*z-g.filter(Boolean).length}자리가 비었어요`:'자리가 비었어요';");
rep("g.forEach(p=>{if(m[k].a.includes(p)||m[k].b.includes(p))on.push(p+' '+courtName(+k));}));\n  return on.length?on.join(', ')+' 경기 중':'';}",
"g.forEach(p=>{if(m[k].a.includes(p)||m[k].b.includes(p))on.push(p+' 님이 '+courtName(+k));}));\n  return on.length?on.join(', ')+'에서 아직 경기 중이에요':'';}\n// k코트가 비어도 못 들어가는 대기 게임과 이유 (사람이 한 명이라도 있는 것만, 이 코트로 정한 게임 먼저)\nconst fcStuck=(k,m,z)=>S.fq.map((g,i)=>i).filter(i=>S.fq[i].some(Boolean)&&(fqCourt(i)===k||fqCourt(i)==null)).sort((a,b)=>(fqCourt(b)===k)-(fqCourt(a)===k)||a-b).map(i=>[i,fqWhy(i,m,z)]).filter(x=>x[1]);");
// k코트를 끝내면 다른 빈 코트에 같이 들어가는 대기 게임 (예: C코트가 끝나 김철수가 비면 대기 2가 B코트로)
rep("function fcEnd(k){\n","// 실제로 넣지 않고 미리 계산만 해요: [[코트, 대기 번호], …]\nfunction fcAlso(k,m2,nc,z){const Q=S.fq,C=S.fqc,L=[],id=Q.map((_,i)=>i),m={...m2};S.fq=Q.slice();S.fqc=Q.map((_,i)=>Array.isArray(C)?C[i]??null:null);\n  try{const put=(x,i)=>{if(x!==k)L.push([x,id[i]]);id.splice(i,1);fcPut(m,x,i,z);};const i0=fcNext(k,m,z);if(i0>=0)put(k,i0);for(let x=0;x<nc;x++)if(!m[x]){const i=fcNext(x,m,z);if(i>=0)put(x,i);}}finally{S.fq=Q;S.fqc=C;}\n  return L;}\nfunction fcEnd(k){\n");
rep("끝낼까요?\\n${next}`))return;\n  S.rounds.push","끝낼까요?\\n${also.map(([x,q])=>`대기 ${q+1}번(${S.fq[q].join(', ')})이 비어 있던 ${courtName(x)}에 바로 들어가요.\\n`).join('')}${next}`))return;\n  S.rounds.push");
rep("  const next=i>=0?","  const also=fcAlso(k,m2,nc,z),next=i>=0?");
// 확인 창
rep(":'지금 바로 들어갈 수 있는 대기 게임이 없어서 코트가 비어요.';",":(st=>st.length?`${nm}가 비어요. 대기 게임이 지금은 못 들어가요.\\n${st.map(([x,w])=>`· 대기 ${x+1}: ${w}`).join('\\n')}\\n${st.some(([x])=>S.fq[x].every(Boolean))?'그 경기가 끝나면 저절로 들어가요. 지금 바로 넣으려면 대기 칸에서 그 사람을 다른 사람으로 바꿔 주세요.':'대기 칸을 다 채우면 넣을 수 있어요.'}`:`${nm}에 들어갈 대기 게임이 없어서 코트가 비어요.`)(fcStuck(k,m2,z).filter(([x])=>!also.some(y=>y[1]===x)));");
// 코트 아래 '다음' 줄
rep("`:'다음에 바로 들어갈 대기 게임이 없어요'}</span>","`:(st=>st.length?`<b>대기 ${st[0][0]+1}</b> ${esc(st[0][1])}`:'다음에 들어갈 대기 게임이 없어요')(fcStuck(k,m2,z))}${fcAlso(k,m2,nc,z).map(([x,q])=>`<br>끝나면 <b>대기 ${q+1}번</b>이 ${courtName(x)}에 들어가요`).join('')}</span>");
rep("`대기 ${i+1}번을 기다려요 (${esc(fqWhy(i,m,z))})`","`<b>대기 ${i+1}번</b>을 기다려요. ${esc(fqWhy(i,m,z))}`");
// 대기 칸: 상태 한 줄 + 빈 코트에 바로 넣기
rep("  const q=Q.map((g,i)=>`<div class=\"fcourt qcourt\"><div class=\"fc-title\">대기 ${i+1}<span class=\"qbtns\"><button class=\"ghost small danger\" onclick=\"fqDel",
`  const fm=isFc(c)?fcGames(c):null;
  const waitState=i=>{if(!fm||!Q[i].some(Boolean))return '';const z=szOf(c),w=fqWhy(i,fm,z),v=fqCourt(i);
    if(w)return \`<div class="fq-st no">\${esc(w)}\${Q[i].every(Boolean)?' · 끝나면 들어가요':''}</div>\`;
    let e=-1;for(let k=0;k<fcNc(c);k++)if(!fm[k]&&(v==null||v===k)){e=k;break;}
    return e>=0?\`<div class="fq-st"><button type="button" class="small navy" onclick="fcPutIn(\${e},\${i})">지금 \${courtName(e)}에 넣기</button></div>\`:\`<div class="fq-st ok">준비됐어요 · \${v==null?'먼저 끝나는 코트에':courtName(v)+'가 끝나면'} 들어가요</div>\`;};
  const q=Q.map((g,i)=>\`<div class="fcourt qcourt"><div class="fc-title">대기 \${i+1}<span class="qbtns"><button class="ghost small danger" onclick="fqDel`);
rep("${g.slice(g.length/2).map((_,j)=>slot(i,j+g.length/2)).join('')}</div></div></div>`).join('');","${g.slice(g.length/2).map((_,j)=>slot(i,j+g.length/2)).join('')}</div></div>${waitState(i)}</div>`).join('');");
rep(".fq-wait{display:flex;",".fq-st{margin-top:10px;font-size:13px;font-weight:700;line-height:1.45;overflow-wrap:anywhere}.fq-st.no{color:#b45309}.fq-st.ok{color:#15803d}.fq-st button{width:100%;min-height:44px}\n.fq-wait{display:flex;");
if((ix.match(/const APP_VER='v\d+'; \/\/ /g)||[]).length!==1)throw new Error('APP_VER');
ix=ix.replace(/const APP_VER='v\d+'; \/\/ /,`const APP_VER='v${nv}'; // v${nv}: 자율 게임 대기 게임이 못 들어가는 이유 표시 + 대기 칸에서 바로 넣기. `);
const pages=['coach.html','student.html'].map(f=>{const s=rd(f);if(!/const PAGE_VER='v\d+'/.test(s))throw new Error(f);return [f,s.replace(/const PAGE_VER='v\d+'/,`const PAGE_VER='v${nv}'`)];});
pages.forEach(([f,s])=>wr(f,s));wr('index.html',ix);wr('sw.js',sw.replace(`VERSION='ad-badminton-v${old}'`,`VERSION='ad-badminton-v${nv}'`));console.log('완료 v'+old+' → v'+nv);
