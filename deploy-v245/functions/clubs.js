// 모임별 기본값과 "이 모임에서 지금 켜진 기능" 계산 (서버용).
// 앱 index.html 의 CLUBS · clubTemplate · feat() · clubPlan() 과 똑같이 계산해야 해요.
// 앱 쪽 기본값(CLUBS[..].features 등)을 바꾸면 여기도 같이 바꿔 주세요.
const P = require('./plans');

const ADD_FEATS = { memberLogin: true, checkin: true, paid: true, fines: true, freePlay: true, posts: true, roles: true, swap: true, arriveApprove: false, teamMode: false, flowPlay: false, attendTools: false, raffle: false, home: false, deuce: true, scoreboard: true, dayPaid: false } /* 새 모임 기본값. ADDICTION은 아래에서 점수판 끔 */;
const BASE = {
  addiction: { room: 'addiction-crew', plan: 'test', salt: 'ad-crew', adminId: 'ADDICTION', defaultPw: '1234', features: { ...ADD_FEATS, scoreboard: false } },
  wave: { room: 'team-wave', plan: 'test', salt: 'team-wave', adminId: 'TEAMWAVE', defaultPw: '1234', features: { memberLogin: true, checkin: true, paid: true, fines: true, freePlay: true, posts: true, roles: true, swap: true, arriveApprove: true, teamMode: false, flowPlay: false, attendTools: false, raffle: true, home: true, deuce: false, scoreboard: true, dayPaid: false } },
  yonex: { room: 'yonex', salt: 'yonex', adminId: 'YONEX', defaultPw: '1234', features: { kakao: true, memberLogin: true, checkin: true, paid: true, fines: true, freePlay: true, posts: true, roles: true, swap: true, arriveApprove: false, teamMode: false, flowPlay: false, attendTools: false, raffle: false, home: false, deuce: false, scoreboard: true, dayPaid: true } }, // v233 dayPaid(그날 참석비) YONEX만 처음부터 켜짐
};
// 운영자 사이트에서 만든 새 모임: 앱의 clubTemplate 과 같아요 (ADDICTION 값을 바탕으로, 방·해시는 club-<코드>)
function base(code) {
  if (BASE[code]) return BASE[code];
  return { room: 'club-' + code, salt: 'club-' + code, adminId: 'ADDICTION', defaultPw: '1234', features: ADD_FEATS };
}
const PLAN_LIMIT_KEYS = ['free', 'standard', 'pro', 'test'];
const FEATS_OF = { ...P.PLAN_FEATS, test: [...P.PLAN_FEATS.pro, 'deuce'] }; // v245: 듀스는 테스트 모임만 (앱 PLAN_FEATS.test와 같아요)
const GRACE = 7 * 864e5;

// s = 서버 clubs/<코드>/settings (없으면 null)
function merged(code, s) {
  const b = base(code), v = s || {};
  const has = k => v[k] != null && v[k] !== '';
  return {
    features: { ...b.features, ...(has('features') ? v.features : {}) },
    plan: has('plan') ? v.plan : b.plan,
    expiresAt: has('expiresAt') ? v.expiresAt : undefined,
    status: has('status') ? v.status : undefined,
    adminId: has('adminId') ? v.adminId : b.adminId,
    adminEnabled: has('adminEnabled') ? v.adminEnabled : undefined,
    adminRev: has('adminRev') ? v.adminRev : 0,
  };
}
function basePlan(code, s) {
  const c = merged(code, s);
  if (PLAN_LIMIT_KEYS.includes(c.plan)) return c.plan;
  if (!s) return 'pro'; // 서버 설정이 없는 모임은 제한 없이
  const on = Object.keys(c.features).filter(k => c.features[k] && k !== 'kakao'); // 카카오는 요금제와 상관없는 기본 기능
  if (on.some(k => !P.PLAN_FEATS.standard.includes(k))) return 'pro';
  return on.some(k => !P.PLAN_FEATS.free.includes(k)) ? 'standard' : 'free';
}
function clubPlan(code, s, now = Date.now()) {
  const p = basePlan(code, s), c = merged(code, s);
  if (p === 'test' || p === 'free' || !c.expiresAt) return p;
  return now > c.expiresAt + GRACE ? 'free' : p;
}
function featOn(code, s, k, now) {
  if (k === 'kakao') return P.kakaoOn(code, clubPlan(code, s, now)); // 기본 기능 (v173)
  const c = merged(code, s), p = clubPlan(code, s, now);
  if (P.LINKED[k] && p !== 'test') return featOn(code, s, P.LINKED[k], now); // v245: 합친 옵션 (앱 feat()와 같아요)
  if (P.ALWAYS_ON.includes(k) && p !== 'test') return true; // v244: 기본 기능은 스위치와 상관없이 늘 켜짐 (앱 feat()와 같아요)
  return !!c.features[k] && (FEATS_OF[p] || []).includes(k);
}
// 서버 규칙이 읽는 값: _sec/feat/<방> = {기능:true, _mv: 회원 화면 가능, _on: 모임 열림}
function featMap(code, s, now) {
  const o = {};
  P.FEATURES.forEach(k => { if (featOn(code, s, k, now)) o[k] = true; });
  o._mv = true; // v214: 무료 요금제도 회원 화면 열림 (준호님 2026-12-11)
  if (merged(code, s).status !== 'paused') o._on = true;
  return o;
}
const SUFFIX = ['', '-media', '-stats', '-billing', '-game'];
// v225: 모임 코드가 이 접미사로 끝나면 방 이름(club-<코드>)이 다른 모임의 딸린 방(club-<다른코드>-media 등)과 겹쳐요 → 새 모임 코드로는 안 받아요
const RESERVED_RE = new RegExp('(' + SUFFIX.filter(Boolean).join('|') + ')$');
const reservedCode = code => RESERVED_RE.test(String(code || ''));
function codeOfRoom(room) {
  for (const c of Object.keys(BASE)) if (BASE[c].room === room) return c;
  return String(room || '').startsWith('club-') ? room.slice(5) : null;
}
// 앱과 같은 해시 (FNV-1a, 관리자 비밀번호) / SHA-256 (회원 이름+번호)
function pinHash(salt, pin) {
  let h = 2166136261; const t = salt + ':' + pin;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36) + '.' + t.length;
}
const EMO = /[\p{Extended_Pictographic}\p{Emoji_Modifier}️‍⃣]/gu;
const canonName = n => String(n || '').replace(EMO, '').replace(/\s+/g, '');
const normPhone = v => String(v || '').replace(/\D/g, '').slice(0, 11);
const memberKey = (salt, n, ph) => require('crypto').createHash('sha256').update(salt + '|' + canonName(n) + '|' + normPhone(ph)).digest('hex');

// v244: 알림 전부(안내·투표·경기 차례·시작 전)를 보내는 요금제인지. 아니면 공지사항 새 글 알림만
const pushFull = (code, s, now) => P.PUSH_FULL.includes(clubPlan(code, s, now));
module.exports = { pushFull, BASE, base, merged, basePlan, clubPlan, featOn, featMap, SUFFIX, reservedCode, codeOfRoom, pinHash, canonName, normPhone, memberKey };
