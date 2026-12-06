#!/usr/bin/env node
// index.html 지도: 함수/주요 상수가 몇 번째 줄에 있는지 짧게 보여 준다 (파일 전체를 읽지 않기 위해).
// 사용: node scripts/map.mjs            → 전체 목록 (이름:줄)
//       node scripts/map.mjs draw paid  → 이름에 키워드가 들어간 것만
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lines = readFileSync(join(root, 'index.html'), 'utf8').split('\n');
const keys = process.argv.slice(2).map(s => s.toLowerCase());
const out = [];
lines.forEach((l, i) => {
  const m = /^(?:async\s+)?function\s+([\w$]+)|^(?:const|let)\s+([A-Z_$][\w$]*)\s*=/.exec(l);
  if (!m) return;
  const name = m[1] || m[2];
  if (keys.length && !keys.some(k => name.toLowerCase().includes(k))) return;
  out.push(`${name}:${i + 1}`);
});
const big = lines.map((l, i) => [i + 1, l.length]).filter(([, n]) => n > 3000).map(([i, n]) => `${i}(${Math.round(n / 1000)}KB)`);
const blocks = []; let open = null;
lines.forEach((l, i) => {
  const o = /<(style|script)(?![^>]*\bsrc=)[^>]*>/.exec(l), c = /<\/(style|script)>/.exec(l);
  if (o && !open) open = [o[1], i + 1];
  if (c && open) { blocks.push(`<${open[0]}> ${open[1]}–${i + 1}`); open = null; }
});
console.log(`index.html ${lines.length}줄 · ${blocks.join(' · ')}`);
if (big.length) console.log(`⚠ 아주 긴 줄(읽지 말 것, 로고 이미지 등): ${big.join(', ')}`);
console.log(out.join('  '));
