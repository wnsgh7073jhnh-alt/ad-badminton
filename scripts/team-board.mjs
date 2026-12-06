#!/usr/bin/env node
// AI 직원 현황판(사무실 화면) 만들기: .claude/agents, 스킬, docs/team-log.md → docs/team-board.html
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fm = t => { const m = /^---\n([\s\S]*?)\n---/.exec(t) || [, '']; const o = {}; m[1].split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0) o[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }); return o; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 이름, 부서, 옷 색, 머리 색, 소품
const META = {
  'team-lead': ['팀장', '본부', '#f5c542', '#3b2a1a', 'crown'],
  'bug-triage': ['오류 접수', '개발부', '#35c48a', '#2a1a10', 'chat'],
  developer: ['수정', '개발부', '#4f8cff', '#1e1e2a', 'code'],
  'ipad-qa-reviewer': ['점검', '개발부', '#ff6b6b', '#5a3a22', 'glass'],
  'update-notice': ['공지', '공지', '#ff9f43', '#6b3b1b', 'mega'],
};
const staff = [];
const ad = join(root, '.claude/agents');
for (const f of existsSync(ad) ? readdirSync(ad).filter(f => f.endsWith('.md')) : []) staff.push({ ...fm(readFileSync(join(ad, f), 'utf8')), kind: '에이전트' });
for (const s of ['team-lead', 'update-notice']) { const p = join(root, '.claude/skills', s, 'SKILL.md'); if (existsSync(p)) staff.push({ ...fm(readFileSync(p, 'utf8')), kind: '스킬', model: '세션' }); }
const order = Object.keys(META);
staff.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
const logP = join(root, 'docs/team-log.md');
const log = existsSync(logP) ? readFileSync(logP, 'utf8').split('\n').filter(l => /^- \d{4}-\d{2}-\d{2}/.test(l)).map(l => l.slice(2)) : [];
const recent = log.slice(-20).reverse();
const now = new Date(), pad = n => String(n).padStart(2, '0');
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const cards = staff.map(s => {
  const [ko, dept, shirt, hair, prop] = META[s.name] || [s.name, '기타', '#888', '#222', 'code'];
  const mine = log.filter(l => l.includes(`· ${ko} ·`));
  const last = mine[mine.length - 1] || '';
  const busy = !!last && last.startsWith(today);
  return { id: s.name, ko, dept, shirt, hair, prop, kind: s.kind, model: s.model || '', desc: s.description || '', last, count: mine.length, busy };
});
const data = JSON.stringify({ cards, recent, updated: now.toLocaleString('ko-KR') }).replace(/</g, '\\u003c');
const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>민턴 AI 본부</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&display=swap">
<style>
/* VOICE: 게임 속 작은 사무실, 장난스럽지만 정돈된 관제실
   IDEA: 픽셀 게임의 본부 화면. 부서별 층에 직원이 책상에 앉아 일한다
   PICTURE: 직원 캐릭터와 책상·모니터를 SVG 픽셀로 그린 사무실 바닥
   COLOUR: 남색 밤 사무실 + 동호회 버건디 + 상태 초록/회색
   LAYOUT: 상단 상태 계기판, 부서별 층(카드 격자), 아래 업무 기록 */
:root{color-scheme:dark;--bg:#0b1020;--floor:#121a33;--tile:#17213f;--line:#26335c;--ink:#e8ecff;--sub:#8a96c2;--wine:#c2185b;--on:#3ddc84;--off:#5b6690}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:radial-gradient(120% 60% at 50% 0,#1a2550,var(--bg) 60%);color:var(--ink);font:15px/1.5 "Noto Sans KR",system-ui,sans-serif;overflow-x:clip;min-height:100vh}
.px{font-family:"Noto Sans KR",sans-serif;font-weight:700}
header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:18px max(4vw,14px) 8px}
h1{margin:0;font-size:clamp(20px,3vw,28px);letter-spacing:.5px}h1 b{color:var(--wine)}
.sub{color:var(--sub);font-size:13px}
.meters{display:flex;flex-wrap:wrap;gap:8px;padding:6px max(4vw,14px) 14px}
.m{background:#0e1630;border:1px solid var(--line);border-radius:10px;padding:8px 14px;min-width:96px}
.m span{display:block;font-size:12px;color:var(--sub)}.m b{font-size:24px}.m.on b{color:var(--on)}.m.w b{color:#ffcf5a}
.floors{display:grid;gap:16px;padding:0 max(4vw,14px)}
.floor{background:var(--floor);border:1px solid var(--line);border-radius:16px;padding:14px;background-image:linear-gradient(var(--tile) 1px,transparent 1px),linear-gradient(90deg,var(--tile) 1px,transparent 1px);background-size:24px 24px}
.fh{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.fh h2{margin:0;font-size:17px}.fh .tag{font-size:12px;color:var(--sub)}
.desks{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.desk{background:#0e1630e6;border:1px solid var(--line);border-radius:12px;padding:10px;cursor:pointer;transition:transform .15s;text-align:left;color:inherit;font:inherit;width:100%}
.desk:hover,.desk:focus-visible{transform:translateY(-2px);outline:2px solid var(--wine);outline-offset:2px}
.desk svg{width:100%;height:auto;display:block;image-rendering:pixelated;background:#0a1128;border-radius:8px}
.nm{display:flex;justify-content:space-between;align-items:center;margin-top:8px}.nm b{font-size:16px}
.st{font-size:12px;padding:2px 8px;border-radius:99px;background:#1b2447;color:var(--off)}.st.on{color:#0b1020;background:var(--on)}
.mdl{font-size:12px;color:var(--sub);margin-top:2px}
.lg{margin:16px max(4vw,14px) 28px;background:#0e1630;border:1px solid var(--line);border-radius:16px;padding:14px 16px}
.lg h2{margin:0 0 8px;font-size:17px}.lg li{margin:4px 0;color:#cdd5ff}.lg ul{margin:0;padding-left:18px}
dialog{border:1px solid var(--line);border-radius:16px;background:#101936;color:var(--ink);max-width:min(440px,92vw);padding:18px}
dialog::backdrop{background:#000a}dialog h3{margin:0 0 6px}dialog button{margin-top:12px;min-height:44px;padding:0 18px;border-radius:10px;border:0;background:var(--wine);color:#fff;font:inherit;cursor:pointer}
.how{color:var(--sub);font-size:13px;padding:0 max(4vw,14px) 30px}
code{background:#1b2447;padding:1px 6px;border-radius:6px;overflow-wrap:anywhere}
@keyframes tap{50%{transform:translateY(1px)}}@keyframes glow{50%{opacity:.55}}
.busy .hands{animation:tap .35s steps(2) infinite}.busy .scr{animation:glow 1.2s steps(3) infinite}
@media (prefers-reduced-motion:reduce){.busy .hands,.busy .scr{animation:none}}
</style></head><body>
<header><div><h1 class="px">🏸 <b>민턴</b> AI 본부</h1><div class="sub" id="up"></div></div><div class="sub">직원을 누르면 하는 일이 보여요</div></header>
<div class="meters px" id="meters"></div>
<div class="floors" id="floors"></div>
<section class="lg"><h2 class="px">최근 업무 기록</h2><ul id="log"></ul></section>
<p class="how">카톡 상담 오류: <code>/kakao 상담 내용</code> · 일 시키기: <code>/team 할 일</code> · 이 화면 새로 만들기: <code>node scripts/team-board.mjs</code></p>
<dialog id="dlg"><h3 id="dt"></h3><div class="mdl" id="dm"></div><p id="dd"></p><div class="sub" id="dl"></div><button id="dx">닫기</button></dialog>
<script>
{
const D=${data};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cost=m=>m==='haiku'?'가벼움':m==='sonnet'?'보통':m==='opus'?'무거움':'세션 모델';
const PROP={
 crown:'<rect x="27" y="6" width="10" height="3" fill="#ffd700"/><rect x="27" y="4" width="2" height="2" fill="#ffd700"/><rect x="31" y="3" width="2" height="3" fill="#ffd700"/><rect x="35" y="4" width="2" height="2" fill="#ffd700"/>',
 code:'<rect x="52" y="22" width="2" height="2" fill="#7fd1ff"/><rect x="55" y="25" width="5" height="1" fill="#7fd1ff"/><rect x="55" y="28" width="7" height="1" fill="#7fd1ff"/>',
 glass:'<rect x="44" y="40" width="6" height="6" fill="none" stroke="#cfe3ff" stroke-width="1.5"/><rect x="49" y="45" width="3" height="2" fill="#cfe3ff"/>',
 chart:'<rect x="53" y="28" width="2" height="4" fill="#3ddc84"/><rect x="56" y="25" width="2" height="7" fill="#3ddc84"/><rect x="59" y="22" width="2" height="10" fill="#3ddc84"/>',
 clip:'<rect x="6" y="38" width="8" height="10" fill="#d9c7a3"/><rect x="8" y="37" width="4" height="2" fill="#777"/><rect x="7" y="41" width="6" height="1" fill="#888"/><rect x="7" y="44" width="5" height="1" fill="#888"/>',
 chat:'<rect x="4" y="30" width="14" height="9" rx="2" fill="#ffe14d"/><polygon points="8,39 12,39 8,43" fill="#ffe14d"/><rect x="7" y="33" width="8" height="1" fill="#3b2a1a"/><rect x="7" y="35" width="6" height="1" fill="#3b2a1a"/>',
 mega:'<rect x="5" y="36" width="4" height="4" fill="#ff9f43"/><polygon points="9,35 15,32 15,44 9,41" fill="#ffc078"/>'};
const sprite=c=>\`<svg viewBox="0 0 72 54" role="img" aria-label="\${e(c.ko)} 직원">
<rect x="0" y="48" width="72" height="6" fill="#1b2650"/>
<rect x="44" y="18" width="22" height="16" fill="#2b3766"/><rect class="scr" x="46" y="20" width="18" height="12" fill="\${c.busy?'#1e6fff':'#1a2140'}"/>
<rect x="53" y="34" width="4" height="4" fill="#2b3766"/><rect x="36" y="38" width="36" height="4" fill="#8a5a3c"/><rect x="38" y="42" width="3" height="6" fill="#6b4430"/><rect x="67" y="42" width="3" height="6" fill="#6b4430"/>
<rect x="18" y="42" width="16" height="3" fill="#3a3f5c"/><rect x="24" y="45" width="3" height="3" fill="#3a3f5c"/>
<rect x="22" y="10" width="20" height="4" fill="\${c.hair}"/><rect x="22" y="12" width="20" height="14" fill="#f2c9a0"/><rect x="22" y="12" width="20" height="4" fill="\${c.hair}"/>
<rect x="34" y="18" width="2" height="2" fill="#222"/><rect x="38" y="18" width="2" height="2" fill="#222"/>
<rect x="20" y="26" width="22" height="16" fill="\${c.shirt}"/><g class="hands"><rect x="40" y="32" width="8" height="4" fill="\${c.shirt}"/><rect x="46" y="32" width="4" height="4" fill="#f2c9a0"/></g>
\${PROP[c.prop]||''}</svg>\`;
const busy=D.cards.filter(c=>c.busy).length, light=D.cards.filter(c=>c.model==='haiku').length;
document.getElementById('up').textContent='업데이트 '+D.updated;
document.getElementById('meters').innerHTML=[['직원',D.cards.length,''],['오늘 근무',busy,'on'],['대기',D.cards.length-busy,''],['가벼운 모델',light,'w'],['업무 기록',D.recent.length,'']].map(([k,v,c])=>\`<div class="m \${c}"><span>\${k}</span><b>\${v}</b></div>\`).join('');
const depts=[...new Set(D.cards.map(c=>c.dept))];
document.getElementById('floors').innerHTML=depts.map(d=>{const L=D.cards.filter(c=>c.dept===d);return \`<div class="floor"><div class="fh"><h2 class="px">\${e(d)}</h2><span class="tag">\${L.length}명 · 근무 \${L.filter(c=>c.busy).length}</span></div><div class="desks">\${L.map(c=>\`<button class="desk \${c.busy?'busy':''}" data-id="\${e(c.id)}">\${sprite(c)}<div class="nm"><b class="px">\${e(c.ko)}</b><span class="st \${c.busy?'on':''}">\${c.busy?'근무 중':'대기'}</span></div><div class="mdl">\${e(c.kind)} · \${e(c.model)} · 사용량 \${cost(c.model)}</div></button>\`).join('')}</div></div>\`}).join('');
document.getElementById('log').innerHTML=D.recent.map(l=>'<li>'+e(l)+'</li>').join('')||'<li>아직 없음</li>';
const dlg=document.getElementById('dlg');
document.getElementById('floors').addEventListener('click',ev=>{const b=ev.target.closest('.desk');if(!b)return;const c=D.cards.find(x=>x.id===b.dataset.id);
 document.getElementById('dt').textContent=c.ko+' 직원 ('+c.id+')';document.getElementById('dm').textContent=c.kind+' · '+c.model+' · 사용량 '+cost(c.model);
 document.getElementById('dd').textContent=c.desc;document.getElementById('dl').textContent='완료한 일 '+c.count+'건'+(c.last?' · 최근: '+c.last:'');
 if(dlg.showModal)dlg.showModal();});
document.getElementById('dx').addEventListener('click',()=>dlg.close());
}
</script></body></html>`;
writeFileSync(join(root, 'docs/team-board.html'), html);
console.log(`[team-board] docs/team-board.html 생성 (직원 ${staff.length}명, 기록 ${log.length}줄)`);
