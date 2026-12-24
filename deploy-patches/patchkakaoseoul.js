// 사용: node patchkakaoseoul.js <functions 폴더>
// 싱가포르 함수가 kauth.kakao.com 에 연결하지 못해(12/20~ ConnectTimeout) 카카오 확인만 서울 함수(kakaoex)가 대신해요.
// 기준 글자가 정확히 한 번 있을 때만 고쳐요. 하나라도 안 맞으면 아무 파일도 안 써요.
const fs = require('fs'), path = require('path');
const dir = process.argv[2]; if (!dir) throw new Error('functions 폴더를 적어 주세요');
const F = n => path.join(dir, n), src = { k: fs.readFileSync(F('kakao.js'), 'utf8'), i: fs.readFileSync(F('index.js'), 'utf8') };
if (src.k.includes('kakaoex')) { console.log('이미 적용됨'); process.exit(0); }
const rep = (s, a, b) => { const nl = s.includes('\r\n') ? '\r\n' : '\n'; a = a.replace(/\n/g, nl); b = b.replace(/\n/g, nl); if (s.split(a).length !== 2) throw new Error('기준 글자가 안 맞아요: ' + a.slice(0, 60)); return s.replace(a, () => b); };
let k = rep(src.k, `async function exchange(code) {
`, `// 싱가포르에서 카카오(kauth.kakao.com)로 연결이 안 돼서(2026-12-20부터 연결 시간 초과) 카카오에 묻는 일만 서울 함수(kakaoex)가 해요.
// 기기 확인 토큰(Authorization)을 그대로 넘겨서 우리 앱 기기만 쓸 수 있어요
const EX_URL = 'https://asia-northeast3-ad-badminton-cfc3b.cloudfunctions.net/kakaoex';
const kerr = (code, msg, detail) => { const e = new Error(msg); e.code = code; e.detail = detail; return e; };
const NET_MSG = '카카오 서버와 연결이 안 돼요. 잠시 뒤 다시 해 주세요.';
async function exchangeSeoul(req, code) {
  let r, j;
  try {
    r = await fetch(EX_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: String(req.get('authorization') || '') }, body: JSON.stringify({ code }), signal: AbortSignal.timeout(25000) });
    j = await r.json();
  } catch (e) { throw kerr('KAKAO_NET', NET_MSG, 'seoul ' + ((e.cause && e.cause.code) || e.name)); }
  if (!r.ok || !j || !j.ok || !j.kid) throw kerr(/^KAKAO_/.test((j && j.code) || '') ? j.code : 'KAKAO_NET', (j && j.message) || NET_MSG, 'seoul ' + r.status + ' ' + ((j && j.detail) || ''));
  return { kid: String(j.kid), nick: String(j.nick || '').slice(0, 30) };
}
// 서울 함수(index.js kakaoex)가 부르는 부분: 기기 확인 → 카카오에 확인 → 카카오 번호·이름만 돌려줘요 (저장은 안 해요)
async function exApi(req, SEC) {
  if (req.method !== 'POST') return { status: 405, json: { ok: false, code: 'POST_ONLY' } };
  await SEC.uidOf(req);
  const code = String((req.body && req.body.code) || '');
  if (!code || code.length > 400) return { status: 400, json: { ok: false, code: 'KAKAO_TOKEN', message: '카카오 로그인을 다시 해 주세요.' } };
  try { return { json: { ok: true, ...(await exchange(code)) } }; }
  catch (e) {
    const known = /^KAKAO_/.test(e.code || '');
    const detail = String(known ? e.detail || '' : (e.cause && e.cause.code) || e.name);
    console.warn('kakaoex', known ? e.code : 'KAKAO_NET', detail);
    return { status: known ? 400 : 502, json: { ok: false, code: known ? e.code : 'KAKAO_NET', message: known ? e.message : NET_MSG, detail } };
  }
}
async function exchange(code) {
`);
k = rep(k, 'const k = await exchange(code);', 'const k = await exchangeSeoul(req, code);');
k = rep(k, 'module.exports = { api, rememberTeam,', 'module.exports = { api, exApi, rememberTeam,');
const i = rep(src.i, `exports.kakao = onRequest(`, `// 카카오에 묻는 일만 하는 서울 함수 (싱가포르 → 카카오 연결이 막혀서, kakao.js exchangeSeoul 이 불러요)
exports.kakaoex = onRequest({ region: 'asia-northeast3', maxInstances: 5 }, async (req, res) => {
  try { const r = await KAKAO.exApi(req, SEC); res.status(r.status || 200).json(r.json); }
  catch (e) { const known = e instanceof SEC.SecError; if (!known) console.error(e); res.status(known ? e.status : 500).json({ ok: false, code: e.code || 'ERROR', message: known ? e.message : '서버 오류예요. 잠시 뒤 다시 해 주세요.' }); }
});
exports.kakao = onRequest(`);
fs.writeFileSync(F('kakao.js'), k); fs.writeFileSync(F('index.js'), i); console.log('적용됨');
