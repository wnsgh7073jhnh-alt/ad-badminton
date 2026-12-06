# ADDICTION CREW 배드민턴 앱 (ad-badminton)

배드민턴 동호회(ADDICTION CREW)용 대진표·점수판 웹앱. 아이패드 사파리에서 "홈 화면에 추가"해 앱처럼 쓴다.
빌드 도구 없음. **index.html 한 파일**에 HTML/CSS/JS가 전부 들어 있다.

## 절대 규칙
- **배포(푸시) 전 버전 올리기**: `sw.js`의 `VERSION`과 `index.html`의 `APP_VER`를 항상 같은 번호로 함께 올린다
  (`node scripts/bump-version.mjs`). 안 올리면 회원 기기에서 옛 버전이 계속 뜬다.
- **localStorage 키(`badminton-*-v1`)와 저장 데이터 모양을 바꾸지 않는다.** 회원 아이패드에 쌓인 기록·명단이 사라진다.
  바꿔야 하면 옛 데이터를 읽어 변환하는 코드를 함께 넣는다 (예: index.html 468줄의 `S.exempt` 변환).
- **`CLOUD_URL`, `ROOM`, Firebase 경로(`rooms/addiction-crew/...`)를 바꾸지 않는다.** 실시간 공유가 끊긴다.
  `ROOM`과 관리자 아이디는 맨 위 THEMES의 `addiction.room`/`addiction.adminId`에서 온다 → 이 두 값도 바꾸지 않는다.
- **색·로고·모임 이름은 맨 위 "모임 테마 설정"(THEMES)에서만 바꾼다.** CSS에 색을 새로 박지 말고 `var(--navy)` 같은 테마 변수를 쓴다. 새 모임 만들기: `docs/new-club.md`
- 외부 라이브러리·빌드 단계를 추가하지 않는다 (폰트 CDN 1개만 사용). 파일 하나로 실행돼야 한다.
- 화면 문구는 한국어, 회원이 읽는 쉬운 말로 쓴다.
- 고친 뒤에는 `node scripts/check.mjs`로 점검한다 (편집 후 훅이 자동 실행함).

## 구조 (index.html)
```
index.html
├─ <script> 0         맨 위       모임 테마 설정 THEMES / THEME_ID → CSS 변수·이름·로고 적용 (?theme=로 미리보기)
├─ <style>            CSS (색은 테마 변수 var(--bg), var(--navy) …)
├─ <script> 1         앱 전체 (줄 번호는 `node scripts/map.mjs`로 확인)
│   ├─ 상태/저장       S(오늘 모임), ROSTER(선수 명단), 기록(HKEY) → localStorage
│   ├─ 로그인          회원(이름+전화 해시) / 관리자(ADMIN_ID + PIN 해시)
│   ├─ 실시간 공유      Firebase RTDB REST + EventSource (live, checkin, paid, posts, notice)
│   ├─ 대진 추첨        rating(), makeBalancedAssignment(), draw()
│   ├─ 점수·순위·벌금   rounds[].scores, 벌금 면제 등수(exempt) feeLow/feeHigh
│   └─ 화면 그리기      render*() 함수들이 HTML 문자열을 만들어 innerHTML로 교체
└─ <script> 2         서비스워커 등록
sw.js                 오프라인 캐시 (network-first), VERSION
manifest.json         PWA 설치 정보
```
상세 구조/데이터 흐름: `docs/architecture.md` (필요할 때만 읽기)

## 사용량 절약 규칙 (중요)
- index.html(약 18만 글자)은 **통째로 읽지 않는다**. `node scripts/map.mjs <키워드>`로 줄 번호 → Read에 offset/limit(300줄 이하). `LOGO_ADDICTION` 줄(로고 이미지, 약 551줄) 금지. (훅이 막음)
- 큰 데이터는 스크립트로 처리하고 결과만 본다 (`scripts/stats.mjs`). docs/는 필요할 때만.
- 작은 일은 직접, 직원(서브에이전트)은 서로 독립적인 큰 일에만. 기본 모델은 Sonnet, 어려운 일만 `/model opus`.
- 답변은 짧게. 한 세션 한 작업, 끝나면 `/clear`.

## 명령
- 점검: `node scripts/check.mjs`
- 함수 위치 찾기: `node scripts/map.mjs draw paid`
- 버전 올리기: `node scripts/bump-version.mjs` (또는 `... v50`)
- 새 모임으로 바꾸기: `node scripts/new-club.mjs <테마이름>` (목록: 인자 없이 실행)
- 로컬 실행: `npx serve .` 또는 `python -m http.server` 후 브라우저로 열기
- 배포: 실제 사이트는 **gh-pages 브랜치**에서 나감 (main만 푸시하면 안 바뀜). `/release` 명령 사용

## 코딩 컨벤션
- 기존 스타일 유지: 짧은 함수, 한 줄 화살표 함수, `$()`=getElementById, `esc()`로 HTML 이스케이프 필수.
- 사용자 입력을 HTML에 넣을 때는 반드시 `esc()`.
- 상태를 바꾼 뒤 `save()` → `render()` 순서. 실시간 공유가 필요한 값은 `publishSoon()`/해당 PUT 함수 사용.
- 새 저장 키는 `badminton-<이름>-v1` 형식으로 상단 상수에 추가.
- 아이패드 사파리 기준으로 확인 (터치 크기, `inputmode`, 가로/세로 모두).

## 도메인 요약
급수 N(초심)·D·C·B·A·S(자강), 여성은 1단계 보정. 모드: 자동 추첨(점수·순위·벌금) / 자율 게임(관리자가 직접 배정).
상세 규칙: `docs/domain.md`

## AI 직원 팀
팀장(`/team`, 스킬 team-lead)이 일을 나눈다. 개발부: bug-triage 오류 접수(haiku) · developer 수정(sonnet) · ipad-qa-reviewer 점검(sonnet). 공지: update-notice(스킬).
카톡 상담 → `/kakao` (상담 파일은 `inbox/`, git 제외) → 오류 목록 `docs/bugs.md` → 수정 → 점검 → 공지.
업무 기록 `docs/team-log.md`, 현황판 `node scripts/team-board.mjs` → `docs/team-board.html`.

## 트리거 키워드
- "배포", "올려줘", "릴리즈" → `/release` 절차를 따른다 (점검 → 버전 올리기 → 커밋 → 푸시).
- "기억해" → `docs/decisions.md`에 결정과 이유를 한 줄로 추가.

## 작업 방식
- 기능 추가는 Plan 모드로 먼저 계획 → 확인 후 구현. 한 세션에 한 기능.
- 할 일 목록은 `TODO.md`. 끝나면 체크하고 다음 항목으로.

## 참조 (필요할 때만 읽기)
- `docs/architecture.md` 데이터 흐름·Firebase 경로 다이어그램
- `docs/domain.md` 동호회 규칙 (급수, 추첨, 벌금, 게스트, 출석·입금)
- `docs/decisions.md` 지난 결정과 이유 (세컨드 브레인)
- `docs/new-club.md` 새 모임용 맞춤 테마 만들기 순서
- `docs/claude-code-guide.md` 이 저장소에 적용한 Claude Code 설정 설명
