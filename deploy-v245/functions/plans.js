// 요금제 표 (서버가 금액을 계산하는 기준). 앱 index.html · 운영자 사이트 admin.html의 PLAN_FEATS·PLAN_PRICE와 같아야 해요.
// 돈은 이 파일로만 계산해요: 앱이 보낸 금액은 믿지 않고, 여기서 계산한 금액과 토스 승인 금액이 같을 때만 반영해요.
const FEATURES = ['checkin','paid','dayPaid','freePlay','posts','roles','fines','swap','memberLogin','arriveApprove','teamMode','flowPlay','attendTools','raffle','home','femaleAdj','deuce','mvp','push','kakao','scoreboard'];
// v244 (2026-12-19 준호님): 공지사항(posts)·점수판(scoreboard)·휴대폰 알림(push)을 무료로. 무료·스탠다드 알림은 공지사항 새 글만 (PUSH_FULL)
const PLAN_FEATS = { free: ['femaleAdj','memberLogin','swap','attendTools','posts','scoreboard','push'] };
PLAN_FEATS.standard = [...PLAN_FEATS.free, 'checkin','arriveApprove','paid','dayPaid','freePlay','roles','mvp','fines']; // v245: 지각(arriveApprove)·순위벌칙(fines)도 스탠다드. 듀스(deuce)는 요금제에서 뺌(테스트 모임만, 코드는 남김)
PLAN_FEATS.pro = [...PLAN_FEATS.standard, 'teamMode','flowPlay','raffle','home'];
// v245 (2026-12-19 준호님): 합친 옵션. 'checkin' 스위치가 '도착 + 지각 체크', 'paid' 스위치가 '월 회비 + 참석비 입금'. 테스트 요금제는 예전처럼 따로
const LINKED = { arriveApprove: 'checkin', dayPaid: 'paid' };
// v244: 스위치 없이 늘 켜진 기본 기능 (운영자 사이트에서도 스위치 없앰). 테스트 요금제(ADDICTION·WAVE)는 예전에 켜 둔 값 그대로
const ALWAYS_ON = ['memberLogin','swap','attendTools','femaleAdj'];
// v244: 알림 전부(안내 띄우기·새 투표·내 경기 차례·시작 1시간 전)는 프로(와 테스트)만. 그 밖은 공지사항 새 글 알림만
const PUSH_FULL = ['pro','test'];
// 2026-12-05 준호님 결정: 인원 구간 없이 한 가격. 2026-12-09 가격 변경: 스탠다드 월 14,900원, 프로 월 29,900원 (전: 9,900 / 14,900)
// 2026-12-16 준호님 결정(일반과세자 예정): 부가세 포함 가격 스탠다드 월 16,500원, 프로 월 33,000원. 토스 결제 금액 = 이 값(VAT 포함)
const PLAN_PRICE = { standard: [[Infinity, 16500]], pro: [[Infinity, 33000]] };
const PLAN_NAME = { free: '무료', standard: '스탠다드', pro: '프로', test: '테스트(무료 개방)' };
const MONTHS = [1, 3, 6, 12];
const payMonths = m => (m === 12 ? 10 : m); // 12개월 = 10개월 값 (2개월 할인)
function priceFor(plan, members) {
  const t = PLAN_PRICE[plan];
  if (!t) return null;
  for (const [max, v] of t) if (members <= max) return v;
  return t[t.length - 1][1];
}
function amountFor(plan, months, members) {
  const p = priceFor(plan, members);
  if (p == null || !MONTHS.includes(months)) return null;
  return p * payMonths(months);
}
// 모임 코드 → 실시간 방 이름 (앱 index.html의 CLUBS[..].room 과 같아야 해요)
const roomOf = code => ({ addiction: 'addiction-crew', wave: 'team-wave', yonex: 'yonex' })[code] || ('club-' + code);
// 결제 없이 무료로 여는 테스트 모임 (운영자 사이트에서 다른 요금제를 고르면 그 값이 우선)
const BUILTIN_TEST = ['addiction', 'wave'];
// 카카오 로그인은 요금제 옵션이 아니라 모든 요금제의 기본 기능 (2026-12-06 준호님). 단 테스트 모임(ADDICTION·WAVE, 테스트 요금제)은 꺼짐
const KAKAO_OFF = ['addiction'];
// v218 (2026-12-14 준호님): WAVE는 테스트 요금제(무료)지만 YONEX처럼 카카오 켜짐
const kakaoOn = (code, plan) => code === 'wave' || (!KAKAO_OFF.includes(code) && plan !== 'test');
// 만료일 계산: 지금(또는 아직 남은 만료일)부터 months개월 뒤, 한국 시간 그날 23:59:59
function extendUntil(curExpires, months, now = Date.now()) {
  const KST = 9 * 3600 * 1000;
  const base = new Date(Math.max(now, curExpires || 0) + KST); // 한국 시간 기준 날짜
  const y = base.getUTCFullYear(), m = base.getUTCMonth() + months, d = base.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); // 1월 31일 + 1개월 = 2월 말일
  return Date.UTC(y, m, Math.min(d, last), 23, 59, 59) - KST;
}
module.exports = { LINKED, ALWAYS_ON, PUSH_FULL, KAKAO_OFF, kakaoOn, FEATURES, PLAN_FEATS, PLAN_PRICE, PLAN_NAME, MONTHS, priceFor, amountFor, roomOf, BUILTIN_TEST, extendUntil };
