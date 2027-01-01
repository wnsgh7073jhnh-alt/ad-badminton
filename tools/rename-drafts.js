// 승인 대기 초안의 앱 이름 '민턴 GAME' → 'MINTON GAME' (2027-01-01, 준호님 요청)
// 사용: node rename-drafts.js <커밋>          → 무엇이 바뀔지 보기만
//       node rename-drafts.js <커밋> --apply  → 백업하고 바꾸기
// 승인 대기(status ready)인 것만 바꿔요. 지워졌거나 게시된 초안은 건드리지 않아요.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const [, , SHA, MODE] = process.argv, APPLY = MODE === '--apply';
if (!/^[0-9a-f]{40}$/.test(SHA || '')) { console.log('커밋 40자가 필요해요'); process.exit(1); }
const P = 'ad-badminton-cfc3b', I = 'ad-badminton-cfc3b-default-rtdb', OLD = '민턴 GAME', NEW = 'MINTON GAME', CHUNK = 700 << 10;
const RAW = `https://raw.githubusercontent.com/wnsgh7073jhnh-alt/ad-badminton/${SHA}/drafts/`;
// 고칠 사진 번호(0부터) / 영상
const L = { '2026-12-16-post-intro': {}, '2026-12-16-reel-whiteboard': {}, '2026-12-16-reel-whiteboard2': {}, '2026-12-19-reel-live-court': { v: 1 }, '2026-12-22-post-coach-5': { i: [4] },
  '2026-12-22-reel-invite-link': { v: 1 }, '2026-12-22-reel-lesson-vote': { v: 1 }, '2026-12-25-post-day-checklist': { i: [4] }, '2026-12-25-reel-swap-seat': { v: 1 }, '2026-12-31-post-new-manager': { i: [3, 4] } };
const DIR = path.join(process.cwd(), '_backup_promo_rename_20270101'); fs.mkdirSync(DIR, { recursive: true });
const fb = a => execFileSync('firebase', [...a, '--project', P, '--instance', I], { shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 });
const get = (p, f) => { fb(['database:get', p, '-o', f]); return JSON.parse(fs.readFileSync(f, 'utf8')); };
const put = (cmd, p, d) => { const f = path.join(DIR, 'tmp.json'); fs.writeFileSync(f, JSON.stringify(d)); fb(['database:' + cmd, p, f, '-f']); fs.unlinkSync(f); };
const dl = async f => { const r = await fetch(RAW + f); if (!r.ok) throw Error(f + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); };
(async () => {
  let bad = 0;
  for (const [id, w] of Object.entries(L)) {
    const pid = 'ai-' + id;
    try {
      const rec = get('/_promo/' + pid, path.join(DIR, pid + '.json'));
      if (!rec) { console.log(`- ${id}: 없음(지워짐) → 그대로`); continue; }
      if (rec.status !== 'ready') { console.log(`- ${id}: 상태 ${rec.status} → 그대로`); continue; }
      const cap = String(rec.caption || '').split(OLD).join(NEW), media = {}, up = { rev: (rec.rev || 1) + 1, upAt: Date.now() };
      if (cap !== rec.caption) up.caption = cap;
      if (!w.v && !w.i && !up.caption) { console.log(`- ${id}: 이미 새 이름 → 그대로`); continue; }
      const M = get('/_promoMedia/' + pid, path.join(DIR, pid + '.media.json')) || {};
      for (const i of w.i || []) { if (rec.n !== 5 || !M[i]) throw Error('사진 수가 달라요: ' + rec.n); const b = await dl(`${id}/${i + 1}.jpg`); if (b[0] !== 0xff || b[1] !== 0xd8) throw Error('JPEG 아님'); media[i] = b.toString('base64'); }
      if (w.v) { if (!M.v) throw Error('영상이 없어요'); const v = await dl(id + '/reel.mp4'); if (v.toString('latin1', 4, 8) !== 'ftyp') throw Error('MP4 아님'); const vv = { n: Math.ceil(v.length / CHUNK), size: v.length }; for (let j = 0; j < vv.n; j++) vv[j] = v.subarray(j * CHUNK, (j + 1) * CHUNK).toString('base64'); media.v = vv; up.vn = vv.n; up.vsize = v.length; }
      const what = [up.caption && '글', w.i && '사진 ' + w.i.map(i => i + 1).join('·') + '번', w.v && '영상'].filter(Boolean).join(', ');
      if (!APPLY) { console.log(`- ${id}: 바꿀 것 = ${what}`); continue; }
      const now = get('/_promo/' + pid, path.join(DIR, 'now.json')); if (!now || now.status !== 'ready' || now.rev !== rec.rev) throw Error('그 사이 상태가 바뀌어 건너뜀');
      if (Object.keys(media).length) put('update', '/_promoMedia/' + pid, media);
      put('update', '/_promo/' + pid, up);
      const a = get('/_promo/' + pid, path.join(DIR, 'now.json')), m = get('/_promoMedia/' + pid, path.join(DIR, 'nowm.json')) || {};
      const ok = a.status === 'ready' && a.rev === up.rev && !String(a.caption).replaceAll(NEW, '').includes(OLD) && (w.i || []).every(i => m[i] === media[i]) && (!w.v || (m.v.size === media.v.size && [...Array(media.v.n).keys()].every(j => m.v[j] === media.v[j])));
      if (!ok) throw Error('쓴 뒤 확인이 안 맞아요');
      console.log(`- ${id}: 바꿈 ✓ ${what}`);
    } catch (e) { bad++; console.log(`- ${id}: 실패 ${e.message} ${(e.stderr || '').toString().slice(0, 300)}`); }
  }
  console.log(bad ? `실패 ${bad}개` : APPLY ? '끝' : '보기만 했어요. 바꾸려면 --apply'); process.exit(bad ? 1 : 0);
})();
