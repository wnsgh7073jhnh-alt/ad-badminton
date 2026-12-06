#!/usr/bin/env node
// PreToolUse 훅: index.html(약 18만 글자)을 통째로 읽으면 사용량이 크게 든다 → 막고 나눠 읽게 안내.
let raw = '';
process.stdin.on('data', c => (raw += c));
process.stdin.on('end', () => {
  let input = {};
  try { input = JSON.parse(raw || '{}').tool_input || {}; } catch { process.exit(0); }
  const f = String(input.file_path || '').replace(/\\/g, '/');
  if (!/(^|\/)index\.html$/.test(f)) process.exit(0);
  const limit = Number(input.limit || 0);
  if (limit > 0 && limit <= 300) process.exit(0);
  console.error('[사용량 절약] index.html은 매우 커서 통째로 읽지 않아요. 먼저 `node scripts/map.mjs <키워드>`로 줄 번호를 찾고, Read에 offset과 limit(300줄 이하)을 넣어 필요한 부분만 읽어 주세요. LOGO_ADDICTION 줄(로고 이미지, 약 551줄)은 읽지 마세요.');
  process.exit(2);
});
