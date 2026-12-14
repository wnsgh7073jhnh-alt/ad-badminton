// v218: WAVE를 YONEX와 똑같이 (카카오 메인 로그인, 게임 화면, 기능 설정, 문의 버튼). ADDICTION은 그대로.
// 사용: node apply-v218.js <배포폴더> <새 파일 폴더>
// 하나라도 안 맞으면 아무것도 바꾸지 않고 멈춰요.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [DIR, NEW] = [process.argv[2], process.argv[3]];
if (!DIR || !NEW) { console.error('사용: node apply-v218.js <배포폴더> <새 파일 폴더>'); process.exit(1); }
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const rd = f => fs.readFileSync(path.join(DIR, f), 'utf8');
const OLD = {
  'index.html': 'fb565c864c61b7e67df8ee14b909bd812ef6cea76f5639fd0663a805b8906dd4',
  'start.html': '6416ead680310efd6594cb84b134f091f72a97bba39871ed75b820b62df7c142',
  'sw.js': '4a2885fd8399aa3a8e68de5673d9f8cff572378c1cfca48fb2d77beca05470f1',
};
const NEWH = {
  'index.html': '41b91a0db00a2a8f52b2a8b6622ef473916ed8251bdbb633c82b5f0e0d6fa622',
  'start.html': '8346dd749744c057036cb417ba7369ca58e22e20c5d3aaa2bfd4d36e6e7bc6ca',
  'sw.js': '17f94a0120bd81c7fc421022c205762e806798c014e39277eb530cb0509a3e97',
};
const fail = m => { console.error('멈춤: ' + m); process.exit(2); };
for (const f in OLD) {
  const h = sha(fs.readFileSync(path.join(DIR, f)));
  if (h !== OLD[f]) fail(`${f}가 v217과 달라요 (${h})`);
  const n = sha(fs.readFileSync(path.join(NEW, f)));
  if (n !== NEWH[f]) fail(`새 ${f} 해시가 달라요 (${n})`);
}
// 정확히 한 번 나오는 글자만 바꿔요
function rep(s, a, b, name) {
  if (a instanceof RegExp) { const m = s.match(new RegExp(a.source, 'g')); if (!m || m.length !== 1) fail(`${name}: 찾은 곳 ${m ? m.length : 0}개`); return s.replace(a, b); }
  const c = s.split(a).length - 1; if (c !== 1) fail(`${name}: 찾은 곳 ${c}개`); return s.replace(a, b);
}
const out = {};
// 운영자 사이트
let ad = rd('admin.html');
ad = rep(ad, "const KAKAO_OFF=['addiction','wave'];", "const KAKAO_OFF=['addiction']; // v218: WAVE는 테스트 요금제여도 YONEX처럼 카카오 켜짐", 'admin KAKAO_OFF');
ad = rep(ad, "if(k==='kakao')return !KAKAO_OFF.includes(code)&&planOf(code).p!=='test';", "if(k==='kakao')return code==='wave'||!KAKAO_OFF.includes(code)&&planOf(code).p!=='test';", 'admin featOn');
out['admin.html'] = ad;
// 서버: 카카오 판정
let pl = rd('functions/plans.js');
pl = rep(pl, /const KAKAO_OFF = \['addiction', 'wave'\];(\r?\n)const kakaoOn = \(code, plan\) => !KAKAO_OFF\.includes\(code\) && plan !== 'test';/,
  "const KAKAO_OFF = ['addiction'];$1// v218 (2026-12-14 준호님): WAVE는 테스트 요금제(무료)지만 YONEX처럼 카카오 켜짐$1const kakaoOn = (code, plan) => code === 'wave' || (!KAKAO_OFF.includes(code) && plan !== 'test');", 'plans kakaoOn');
out['functions/plans.js'] = pl;
// 서버: 모임 관리자 기능 설정 (WAVE는 프로 기능 안에서)
let se = rd('functions/sec.js');
se = rep(se, /const plan = C\.clubPlan\(code, s\);(\s*)if \(plan !== 'standard' && plan !== 'pro'\)/,
  "const cp = C.clubPlan(code, s), plan = cp === 'test' && code === 'wave' ? 'pro' : cp; // v218: WAVE(테스트 요금제)도 YONEX처럼 프로 기능 안에서 켜고 끄기$1if (plan !== 'standard' && plan !== 'pro')", 'sec feats');
out['functions/sec.js'] = se;
// 설명 글만 (없어도 괜찮음)
let kk = rd('functions/kakao.js'), k0 = kk;
kk = kk.replace('(지금은 YONEX만, WAVE·ADDICTION은 꺼짐)', '(v218부터 ADDICTION만 꺼짐)').replace('WAVE·ADDICTION은 꺼져 있어 안 찾아요', 'ADDICTION은 꺼져 있어 안 찾아요').replace('(WAVE·ADDICTION은 꺼져 있어 기록 안 됨)', '(ADDICTION은 꺼져 있어 기록 안 됨)');
if (kk !== k0) out['functions/kakao.js'] = kk;
// 백업 후 쓰기
const bk = path.join(DIR, '_backup_v217_20261214');
for (const f of [...Object.keys(OLD), ...Object.keys(out)]) { const t = path.join(bk, f); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.copyFileSync(path.join(DIR, f), t); }
for (const f in OLD) fs.copyFileSync(path.join(NEW, f), path.join(DIR, f));
for (const f in out) fs.writeFileSync(path.join(DIR, f), out[f], 'utf8');
// 확인
const P = require(path.resolve(DIR, 'functions/plans.js'));
const ok = P.kakaoOn('wave', 'test') === true && P.kakaoOn('addiction', 'test') === false && P.kakaoOn('yonex', 'pro') === true && P.kakaoOn('newclub', 'test') === false;
console.log('카카오 판정 확인:', ok ? '통과' : '실패');
console.log('바꾼 파일:', [...Object.keys(OLD), ...Object.keys(out)].join(', '), '\n백업:', bk);
if (!ok) process.exit(3);
