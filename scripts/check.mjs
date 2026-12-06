#!/usr/bin/env node
// 빠른 점검: index.html 안의 자바스크립트 문법, 버전 번호 일치, manifest.json 형식.
// 사용: node scripts/check.mjs        (문제 있으면 종료 코드 2)
//       node scripts/check.mjs --quiet (통과하면 아무것도 출력 안 함 → 훅용)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const quiet = process.argv.includes('--quiet');
const errors = [];

const html = readFileSync(join(root, 'index.html'), 'utf8');
const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
let m, n = 0;
while ((m = re.exec(html))) {
  n++;
  const line = html.slice(0, m.index).split('\n').length;
  try { new vm.Script(m[1], { filename: `index.html#script${n}` }); }
  catch (e) {
    const where = /:(\d+)/.exec(String(e.stack || ''));
    const at = where ? ` (index.html 약 ${line + Number(where[1]) - 1}번째 줄)` : ` (script 시작: ${line}번째 줄)`;
    errors.push(`JS 문법 오류${at}: ${e.message}`);
  }
}
if (!n) errors.push('index.html에서 <script> 블록을 찾지 못했어요.');

const appVer = (/const APP_VER='(v\d+)'/.exec(html) || [])[1];
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const swVer = (/const VERSION='ad-badminton-(v\d+)'/.exec(sw) || [])[1];
if (!appVer) errors.push("index.html에서 APP_VER='vNN'을 찾지 못했어요.");
if (!swVer) errors.push("sw.js에서 VERSION='ad-badminton-vNN'을 찾지 못했어요.");
if (appVer && swVer && appVer !== swVer) errors.push(`버전 불일치: index.html APP_VER=${appVer}, sw.js VERSION=${swVer}. 둘을 같게 맞춰 주세요 (node scripts/bump-version.mjs).`);

try { JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8')); }
catch (e) { errors.push(`manifest.json 형식 오류: ${e.message}`); }

if (errors.length) {
  console.error('[check] 실패\n- ' + errors.join('\n- '));
  process.exit(2);
}
if (!quiet) console.log(`[check] 통과: script ${n}개 문법 OK, 버전 ${appVer} 일치, manifest OK`);
