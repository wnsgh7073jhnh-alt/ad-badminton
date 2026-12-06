#!/usr/bin/env node
// 백업 파일(data/*.json, 앱의 "백업 파일 저장")로 회원 통계를 만든다. 결과만 짧게 출력 → Claude가 큰 파일을 읽지 않아도 됨.
// 사용: node scripts/stats.mjs            → 전체 기간
//       node scripts/stats.mjs 2026-11    → 그 달만
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'data');
const month = process.argv[2] || '';
if (!existsSync(dir)) { console.error('data/ 폴더가 없어요. 앱 관리자 화면 → 백업 → "백업 파일 저장"으로 받은 JSON을 data/에 넣어 주세요.'); process.exit(1); }
const files = readdirSync(dir).filter(f => f.endsWith('.json'));
if (!files.length) { console.error('data/에 백업 JSON이 없어요.'); process.exit(1); }
const byId = new Map();
for (const f of files) {
  try { const d = JSON.parse(readFileSync(join(dir, f), 'utf8')); for (const s of d.history || []) if (s && s.id) byId.set(s.id, s); }
  catch (e) { console.error(`읽기 실패: ${f} (${e.message})`); }
}
const ym = ts => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const sessions = [...byId.values()].filter(s => !month || ym(s.date) === month).sort((a, b) => a.date - b.date);
if (!sessions.length) { console.log(`기록 없음${month ? ` (${month})` : ''}`); process.exit(0); }
const P = {};
for (const s of sessions) for (const r of s.rows || []) {
  const p = P[r.name] ||= { name: r.name, att: 0, games: 0, total: 0, first: 0, fee: 0, left: 0 };
  p.att++; p.games += r.games || 0; p.total += r.total || 0; p.fee += r.fee || 0;
  if (r.rank === 1 && !s.free) p.first++;
  if (r.left) p.left++;
}
const list = Object.values(P).map(p => ({ ...p, avg: p.games ? p.total / p.games : 0 }));
const top = (k, n = 5) => [...list].sort((a, b) => b[k] - a[k]).slice(0, n).filter(p => p[k] > 0);
const fmt = (arr, k, unit = '') => arr.map(p => `${p.name} ${k === 'avg' ? p[k].toFixed(1) : p[k]}${unit}`).join(', ') || '-';
const feeSum = sessions.reduce((a, s) => a + (s.sum || 0), 0);
console.log(`# 통계 ${month || '전체 기간'} — 모임 ${sessions.length}회, 참여 ${list.length}명, 벌금 합계 ${feeSum.toLocaleString('ko-KR')}원`);
console.log(`출석 많은 순: ${fmt(top('att'), 'att', '회')}`);
console.log(`1등 많은 순: ${fmt(top('first'), 'first', '회')}`);
console.log(`평균 점수(5경기 이상): ${fmt([...list].filter(p => p.games >= 5).sort((a, b) => b.avg - a.avg).slice(0, 5), 'avg')}`);
console.log(`경기 많은 순: ${fmt(top('games'), 'games', '경기')}`);
console.log('\n| 이름 | 출석 | 경기 | 평균 | 1등 | 벌금 |\n|---|---|---|---|---|---|');
for (const p of [...list].sort((a, b) => b.att - a.att || a.name.localeCompare(b.name, 'ko')))
  console.log(`| ${p.name} | ${p.att} | ${p.games} | ${p.avg.toFixed(1)} | ${p.first} | ${p.fee.toLocaleString('ko-KR')} |`);
