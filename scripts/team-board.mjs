#!/usr/bin/env node
// AI 직원 현황판 만들기: .claude/agents, 스킬, docs/team-log.md → docs/team-board.html
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fm = t => { const m = /^---\n([\s\S]*?)\n---/.exec(t) || [, '']; const o = {}; m[1].split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0) o[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }); return o; };
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KO = { developer: ['개발', '🛠️'], 'ipad-qa-reviewer': ['QA', '🔍'], 'records-analyst': ['기록 분석', '📊'], 'ops-assistant': ['운영', '📋'], 'team-lead': ['팀장', '👑'], 'update-notice': ['공지', '📢'] };
const staff = [];
const ad = join(root, '.claude/agents');
for (const f of existsSync(ad) ? readdirSync(ad).filter(f => f.endsWith('.md')) : []) { const o = fm(readFileSync(join(ad, f), 'utf8')); staff.push({ ...o, kind: '에이전트' }); }
for (const s of ['team-lead', 'update-notice']) { const p = join(root, '.claude/skills', s, 'SKILL.md'); if (existsSync(p)) staff.push({ ...fm(readFileSync(p, 'utf8')), kind: '스킬', model: '현재 세션' }); }
const order = ['team-lead', 'developer', 'ipad-qa-reviewer', 'records-analyst', 'ops-assistant', 'update-notice'];
staff.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
const logP = join(root, 'docs/team-log.md');
const log = existsSync(logP) ? readFileSync(logP, 'utf8').split('\n').filter(l => /^- \d{4}-\d{2}-\d{2}/.test(l)).slice(-20).reverse() : [];
const lastBy = n => { const k = (KO[n] || [n])[0]; const l = log.find(x => x.includes(`· ${k} ·`)); return l ? l.slice(2) : '아직 기록 없음'; };
const cost = m => m === 'haiku' ? ['가벼움', 'low'] : m === 'sonnet' ? ['보통', 'mid'] : m === 'opus' ? ['무거움', 'high'] : ['세션 모델', 'mid'];
const cards = staff.map(s => { const [ko, em] = KO[s.name] || [s.name, '🤖']; const [c, cl] = cost(s.model); return `<div class="card"><div class="em">${em}</div><h3>${esc(ko)} <small>${esc(s.name)}</small></h3><p>${esc(s.description)}</p><div class="tags"><span>${esc(s.kind)}</span><span class="${cl}">${esc(s.model || '')} · 사용량 ${c}</span></div><div class="last">최근: ${esc(lastBy(s.name))}</div></div>`; }).join('');
const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ADDICTION AI 직원 현황판</title>
<style>body{margin:0;font-family:-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;background:#79133a;color:#2e0f1c;padding:24px}h1{color:#fffaf0;margin:0 0 4px}.sub{color:#f4e8d0;margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}.card{background:#fffaf0;border-radius:16px;padding:16px;box-shadow:0 4px 14px #0003}.em{font-size:30px}h3{margin:6px 0}small{color:#86656b;font-weight:400;font-size:12px}
p{font-size:14px;line-height:1.5;margin:6px 0 10px}.tags span{display:inline-block;font-size:12px;padding:3px 8px;border-radius:99px;background:#f4e8d0;margin:0 4px 4px 0}.low{background:#e8f5ee!important;color:#168653}.mid{background:#fff3d6!important;color:#9a6700}.high{background:#fde2e2!important;color:#b42318}
.last{font-size:12px;color:#86656b;border-top:1px solid #ecdcc4;padding-top:8px}.log{background:#fffaf0;border-radius:16px;padding:16px;margin-top:18px}.log li{font-size:14px;margin:4px 0}</style></head><body>
<h1>🏸 ADDICTION AI 직원 현황판</h1><p class="sub">직원 ${staff.length}명 · 업데이트 ${new Date().toLocaleString('ko-KR')}</p><div class="grid">${cards}</div>
<div class="log"><h3>최근 업무 기록</h3><ul>${log.map(l => `<li>${esc(l.slice(2))}</li>`).join('') || '<li>아직 없음</li>'}</ul></div></body></html>`;
writeFileSync(join(root, 'docs/team-board.html'), html);
console.log(`[team-board] docs/team-board.html 생성 (직원 ${staff.length}명, 기록 ${log.length}줄)`);
