#!/usr/bin/env node
// 새 모임용으로 프로그램을 바꿔 주는 도우미.
// 사용: node scripts/new-club.mjs blue      (index.html 맨 위 THEMES에 있는 이름)
//       node scripts/new-club.mjs           (고를 수 있는 테마 목록 보기)
// 하는 일: index.html의 THEME_ID, 앱 제목, 바탕색 / manifest.json의 이름·색을 그 모임 것으로 바꿔요.
// 하지 않는 일: 아이콘 그림(icon-192.png 등) 교체, 버전 올리기 → 끝나고 안내해 줘요.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = join(root, 'index.html'), manPath = join(root, 'manifest.json');
let html = readFileSync(htmlPath, 'utf8');
const m = /\/\*THEMES-START\*\/([\s\S]*?)\/\*THEMES-END\*\//.exec(html);
if (!m) { console.error('index.html에서 THEMES 설정을 찾지 못했어요.'); process.exit(2); }
const THEMES = vm.runInNewContext(m[1] + ';THEMES');
const id = process.argv[2];
if (!id || !THEMES[id]) {
  if (id) console.error(`'${id}' 테마가 없어요.`);
  console.log('고를 수 있는 테마:');
  for (const [k, t] of Object.entries(THEMES)) console.log(`  ${k.padEnd(12)} ${t.title || t.name}  (방: ${t.room}, 관리자: ${t.adminId})`);
  process.exit(id ? 2 : 0);
}
const t = THEMES[id], bg = t.colors.bg;
const rooms = Object.entries(THEMES).filter(([k, x]) => k !== id && x.room === t.room).map(([k]) => k);
if (rooms.length) { console.error(`실시간 공유 방 이름 '${t.room}'이(가) ${rooms.join(', ')} 테마와 같아요. 모임마다 다른 room을 써야 기록이 섞이지 않아요.`); process.exit(2); }

const rep = (re, to, what) => { if (!re.test(html)) { console.error(`index.html에서 ${what}을(를) 찾지 못했어요.`); process.exit(2); } html = html.replace(re, to); };
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
rep(/const THEME_ID='[\w-]*';/, `const THEME_ID='${id}';`, 'THEME_ID');
rep(/<title>[^<]*<\/title>/, `<title>${attr(t.name)}</title>`, '<title>');
rep(/<meta name="theme-color" content="[^"]*">/, `<meta name="theme-color" content="${bg}">`, 'theme-color');
rep(/<meta name="apple-mobile-web-app-title" content="[^"]*">/, `<meta name="apple-mobile-web-app-title" content="${attr(t.name)}">`, '앱 제목');
writeFileSync(htmlPath, html);

let man = readFileSync(manPath, 'utf8');
const js = s => JSON.stringify(String(s));
for (const [k, v] of [['name', t.full || t.name], ['short_name', t.name], ['background_color', bg], ['theme_color', bg]])
  man = man.replace(new RegExp(`("${k}"\\s*:\\s*)"[^"]*"`), `$1${js(v)}`);
JSON.parse(man);
writeFileSync(manPath, man);

console.log(`완료: '${t.title || t.name}' 테마로 바꿨어요 (방: ${t.room}, 관리자 아이디: ${t.adminId}, 처음 비밀번호 1234).`);
console.log('남은 일:');
console.log('  1. 홈 화면 아이콘 그림 바꾸기: icon-192.png, icon-512.png, apple-touch-icon.png');
console.log('  2. 버전 올리기: node scripts/bump-version.mjs');
console.log('  3. 점검: node scripts/check.mjs');
