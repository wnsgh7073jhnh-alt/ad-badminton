#!/usr/bin/env node
// 배포 전 버전 올리기: sw.js VERSION 과 index.html APP_VER 를 함께 +1 (예: v46 → v47).
// 사용: node scripts/bump-version.mjs        (+1)
//       node scripts/bump-version.mjs v50    (특정 번호로)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const htmlP = join(root, 'index.html'), swP = join(root, 'sw.js');
const html = readFileSync(htmlP, 'utf8'), sw = readFileSync(swP, 'utf8');
const cur = Number((/const APP_VER='v(\d+)'/.exec(html) || [])[1]);
const swCur = Number((/const VERSION='ad-badminton-v(\d+)'/.exec(sw) || [])[1]);
if (!cur || !swCur) { console.error('[bump] 현재 버전을 찾지 못했어요.'); process.exit(1); }
const arg = (process.argv[2] || '').replace(/^v/, '');
const next = arg ? Number(arg) : Math.max(cur, swCur) + 1;
if (!Number.isInteger(next) || next <= 0) { console.error('[bump] 버전 번호가 이상해요: ' + process.argv[2]); process.exit(1); }
writeFileSync(htmlP, html.replace(/const APP_VER='v\d+'/, `const APP_VER='v${next}'`));
writeFileSync(swP, sw.replace(/const VERSION='ad-badminton-v\d+'/, `const VERSION='ad-badminton-v${next}'`));
console.log(`[bump] v${cur} → v${next} (index.html APP_VER, sw.js VERSION)`);
