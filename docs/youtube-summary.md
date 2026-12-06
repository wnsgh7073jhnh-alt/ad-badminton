# 영상 정리: 클로드 코드 2시간 안에 마스터하기 (통합본)

- 영상: https://youtu.be/vxEvo2BLM6A · 채널 실밸개발자 · 약 94분 (입문 → 실전 → 심화)
- 노션 치트시트(영상 설명란): https://raspy-roll-970.notion.site/Claude-Code-329f7725c9d981daa92fd96adb482111
- 정리 기준: 자동 자막 전체 + 영상 설명. ✅ 표시는 이 저장소에 실제로 적용한 것.

## PART 1 입문편: 기초 (00:00–27:47)

### 초기 설정과 CLAUDE.md
- 항상 **프로젝트 루트 폴더에서** Claude Code를 실행한다. 하위 폴더에서 열면 구조를 못 읽고 토큰만 낭비.
- `/init`으로 CLAUDE.md 자동 생성. Claude는 매 세션 이 파일을 먼저 읽으므로 프로젝트 전체를 매번 뒤지지 않아도 된다.
- CLAUDE.md에 넣을 것 (위에서부터): **절대 규칙**(하면 안 되는 것/꼭 해야 하는 것) → **아키텍처**(트리 형태) → 기술 스택 → **빌드/테스트 명령** → **도메인 컨텍스트**(비즈니스 규칙) → **코딩 컨벤션** → 핵심 패턴. ✅
- 매번 로드되므로 **짧게 유지**(영상: 루트 파일 약 300줄 이내). 커지면 폴더별 CLAUDE.md로 나눈다.
- 직접 편집할 필요 없이 "방금 정한 패턴 CLAUDE.md에 추가해 줘"라고 시키면 된다.
- **트리거 키워드**: "배포" 같은 단어가 나오면 테스트 → git add → commit → push → 요약 같은 여러 단계를 한 번에 하도록 등록. ✅
- 팀 프로젝트면 CLAUDE.md를 커밋해 공유 (개인 경로·API 키는 제외). 영상에서는 이를 "컴파운드 엔지니어링"이라 부름.

### 단축키
- **Shift+Tab**: 일반 ↔ 자동 수락(accept edits) ↔ **Plan 모드** 전환. Plan 모드는 파일을 못 고치고 계획만 세움 → 검토 후 실행. 잘못된 코드 생성·재작성을 막아 토큰 절약, 컨텍스트도 깨끗. "모두가 Plan 모드로 시작하라고 권한다". ✅(작업 방식에 반영)
- **Esc**: 작업 중단. **Esc 두 번**: 이전 프롬프트로 되감기(rewind).
- **스크린샷 드래그 앤 드롭**: UI 톤은 말보다 이미지로 주는 게 정확하고 토큰도 적다.
- iTerm 화면 분할(Cmd+D 세로, Cmd+Shift+D 가로)로 여러 세션 동시 운영.
- **`!` 접두사**: Claude 안에서 바로 bash 실행 (`! git status`, `! npm run build`).

### 필수 슬래시 명령어
- `/context` 토큰 사용량 확인 · `/clear` 대화 완전 초기화 · `/compact` 요약만 남기고 압축.
- `/model`: Opus(가장 똑똑, 토큰 많이) / Sonnet(일상 작업) / Haiku(가장 빠름). 서브에이전트는 Sonnet으로 토큰 절약.
- `/resume` 또는 터미널에서 `claude -r`: 닫힌 세션으로 돌아가기.
- `/mcp`: 연결된 MCP 서버 확인. MCP는 도구 설명만으로 컨텍스트를 차지하는 "양날의 검" → 꼭 필요한 것만, 큰 MCP는 끄거나 필요한 기능만 담은 커스텀 MCP로.
- `/help`, `/config`(언어·모델 등 설정), `/export`(대화를 다른 AI로 가져가기), `/output-style`(기본 / 설명형 / 학습형).

### 나만의 슬래시 명령어
- `.claude/commands/이름.md` 파일 하나 = `/이름` 명령. 트리거 키워드보다 자동완성되고 구조적으로 인식돼 더 안정적. ✅ (`/release`, `/check`, `/todo`)

## PART 2 실전편: 워크플로우 (27:47–49:19)

### 컨텍스트 관리
- **세컨드 브레인**: 배운 패턴·해결책·결정 이유를 마크다운에 기록 → 다음에 비슷한 작업 때 읽힘. ✅ (`docs/decisions.md`)
- `/memory`(자동 메모리): Claude가 빌드 명령·디버깅 인사이트를 스스로 기억. **개인 지식은 메모리, 팀 공유 지식은 CLAUDE.md**.
- **Lazy Loading**: CLAUDE.md에는 규칙과 "참조" 목록만, 상세(API 스펙, DB 스키마 등)는 별도 파일로 두고 필요할 때만 읽게. ✅ (`docs/architecture.md`, `docs/domain.md`)
- **한 세션 = 한 기능**. 끝나면 `/clear`하고 다음 기능. 작업은 작게 쪼개기("결제 전체" ✗ → "웹훅 핸들러" ✓). 신선한 컨텍스트가 부풀어진 컨텍스트보다 낫다.
- 안 쓰는 MCP는 비활성화.
- **Mermaid 다이어그램**으로 아키텍처 정리 → `docs/architecture.md`에 두고 참조. ✅
- **무거운 작업은 스크립트로**: 10만 행 CSV를 대화로 읽히지 말고 스크립트를 짜서 돌리고 결과만 받기. ✅ (`scripts/check.mjs`)

### 워크플로우
- **Plan 모드 → 계획 리뷰/피드백 → 실행**. 계획 없이 실행하면 엉뚱한 대량 수정 참사.
- **TDD**: 작은 변경 → 테스트 → 커밋 반복. 문제 생기면 바로 이전 커밋으로.
- **Thinking 읽기**: Claude의 잘못된 가정을 보면 바로 Esc로 멈추고 수정.
- **다른 AI에게 비평받기**: 계획을 `/export`해서 ChatGPT·Gemini에게 리뷰 → 스킬로 자동화 가능.
- **에러 로그는 해석하지 말고 통째로 붙여 넣기**.
- **TODO.md**: 할 일을 체크리스트로 관리, "TODO.md부터 시작해 줘", 끝나면 "TODO.md 업데이트해 줘" → 세션 간 연속성. ✅
- **WAT 프레임워크** (Nate Herk 제안): **W**orkflows(작업 단계를 글로 명확히) · **A**gents(Self-healing 루프, 서브에이전트 병렬) · **T**ools(큰 스크립트 하나보다 작은 스크립트 여러 개, MCP, Hooks). 핵심은 "AI의 추론과 코드 실행을 분리".

## PART 3 심화편: 자동화와 확장 (49:19–끝)

### 스킬 (Skills)
- 스킬 = **AI에게 주는 업무 매뉴얼**. `.claude/skills/이름/SKILL.md` + 참고 파일·스크립트. 공개 표준(Agent Skills)이라 다른 도구에서도 사용.
- 프롬프트와 차이: 재사용·일관된 품질(체크리스트로 강제)·참고 문서/스크립트 포함·자동 트리거.
- **2단계 로딩**: 평소엔 이름+설명만(50–100바이트), 필요할 때 전체 로딩 → CLAUDE.md보다 훨씬 가벼움. "항상 지킬 규칙은 CLAUDE.md, 가끔 쓰는 절차는 스킬".
- MCP는 안 써도 도구 설명이 항상 올라감, 서브에이전트는 정의가 항상 올라가지만 실행 중엔 별도 컨텍스트라 가장 효율적.
- **description이 핵심**: 핵심 기능을 첫 문장에, 사용자가 실제로 할 말 3개 이상, 다른 스킬과 구별되게. ✅
- 만들기: skill-creator 플러그인 설치(`/plugin`) 후 "OO 스킬 만들어 줘". 데모: PPT 자동 생성 스킬.
- 저장 위치: 프로젝트(`.claude/skills`) / 개인(`~/.claude/skills`) / 조직(플러그인). 번들 스킬(`/simplify` 등) 활용.
- 한 번 만들고 끝이 아니라 쓰면서 계속 다듬기. ✅ (`badminton-feature`)

### 서브에이전트와 병렬 실행
- 별도 컨텍스트·지시·도구·권한을 가진 도우미. 장점: 병렬 처리, **메인 컨텍스트 보호**, 전문화, 재사용.
- 하면 좋은 것: 독립 작업 병렬 분배, 명확한 역할, 결과는 메인에서 통합·검증. 하면 안 되는 것: 의존성 있는 작업 병렬화, 한 에이전트에 역할 몰아주기, 검증 없이 사용.
- 내장: Explore(Haiku, 탐색), Plan, general-purpose, Bash, Claude Code Guide.
- 서브에이전트는 **Opus 말고 Sonnet/Haiku** 권장. ✅ (QA 에이전트 model: sonnet)
- 만들기: `/agents` → Create new agent → 프로젝트 레벨 → Generate with Claude → 도구 선택 → 모델 → 색 → 에이전트 메모리 켜기. 데모: 유닛 테스트 생성 에이전트. ✅ (`ipad-qa-reviewer`)
- 패턴: 격리 / 병렬 / 체인(분석→리팩터→테스트→리뷰) / 재개. 판단 기준: 작업이 독립적인가? 컨텍스트 오염이 걱정되는가?
- **Agent Teams**: 리더가 조율하고 팀원끼리 메시지를 주고받는 협업형(서브에이전트는 메인하고만 소통).

### Hooks
- 이벤트 발생 → matcher 조건 검사 → 명령 실행. `/hooks`로 확인, Claude에게 "OO 훅 만들어 줘"가 가장 쉬움.
- 이벤트: **PreToolUse**(실행 전 검증·차단), **PostToolUse**(실행 후 린트·포맷·검증), **Notification**(입력 대기 알림), **Stop**(턴 종료 시 정리·알림).
- 데모: 응답 완료 시 macOS 알림+효과음 (Stop 훅, timeout 10초). Slack 등과 연동 가능.
- 주의: 훅이 도는 동안 Claude는 기다림 → timeout 설정, 무거운 건 백그라운드로. ✅ (편집 후 점검 훅, timeout 15초)

### 고급 팁
- 멀티 인스턴스: 탭마다 이름·색을 붙여 프론트/백엔드/DB/테스트 분리 (사용량 주의).
- **Git worktree**: 같은 저장소에서 브랜치별 폴더 → 여러 Claude가 충돌 없이 동시 작업. Claude Code에 내장.
- `/voice`: 스페이스바 누르고 말하기, 한국어 포함 20개+ 언어(`/config`에서 언어 변경).
- 간단한 건 MCP 대신 bash 스크립트(컨텍스트 절약). MCP는 Claude가 필요할 때 스스로 호출한다는 장점.
- 데모: Gemini API로 계획을 리뷰하는 커스텀 MCP("plan-review").
- `/loop`: 시간 기반 자동화 (예: 5분마다 배포 상태 확인).

### 통합 데모: 1인 개발자 풀 워크플로우
클라이언트 피드백 10개를 ① 음성 입력 → ② Plan 모드 계획 → ③ 커스텀 MCP로 Gemini 계획 리뷰 → ④ 계획을 plan.md에 저장 → ⑤ 백엔드/프론트엔드/테스트 서브에이전트 병렬 구현 → ⑥ Stop 훅으로 완료 알림 → ⑦ PR 생성 + 코드 리뷰 플러그인(리뷰 에이전트 5개 병렬) → ⑧ 커스텀 스킬로 클라이언트 보고서 생성. 반나절 작업이 몇 분으로.

### 마무리
코드를 짜는 사람에서 **AI 에이전트를 설계·오케스트레이션하는 "에이전틱 엔지니어"**로. 스킬로 능력 확장, 서브에이전트로 병렬 처리, 훅으로 자동화.

---

## 민턴 앱에 적용한 것 / 안 한 것

| 영상 내용 | 적용 | 파일 |
|---|---|---|
| CLAUDE.md (절대 규칙·구조·명령·도메인·컨벤션) | ✅ | `CLAUDE.md` |
| 트리거 키워드 ("배포" → 절차) | ✅ | `CLAUDE.md` |
| 커스텀 슬래시 명령어 | ✅ | `.claude/commands/release.md`, `check.md`, `todo.md` |
| Lazy Loading 참조 문서 | ✅ | `docs/architecture.md`, `docs/domain.md` |
| Mermaid 아키텍처 | ✅ | `docs/architecture.md` |
| 세컨드 브레인 | ✅ | `docs/decisions.md` |
| TODO.md 워크플로우 | ✅ | `TODO.md` |
| 무거운 작업은 스크립트로 / 작은 도구 | ✅ | `scripts/check.mjs`, `scripts/bump-version.mjs` |
| 스킬 (description에 트리거 표현) | ✅ | `.claude/skills/badminton-feature/SKILL.md` |
| 커스텀 스킬로 보고서 자동 생성 (데모의 클라이언트 리포트) | ✅ | `.claude/skills/update-notice/SKILL.md` (회원용 업데이트 안내문) |
| 서브에이전트 (Sonnet, 읽기 위주) | ✅ | `.claude/agents/ipad-qa-reviewer.md` |
| Hooks (PostToolUse 점검) | ✅ | `.claude/settings.json` |
| 위험 명령 차단 (권한) | ✅ | `.claude/settings.json` (force push, reset --hard 금지) |
| 응답 완료 알림 훅 | 선택 | `docs/claude-code-guide.md`에 Windows용 예시 (개인 설정) |
| 폴더별 CLAUDE.md | ✗ | 파일이 index.html 하나라 불필요 |
| TDD / 테스트 생성 에이전트 | ✗ (대신 문법·버전 점검) | 테스트 프레임워크 없는 단일 파일 앱이라 우선 점검 스크립트로 |
| 커스텀 MCP, Agent Teams, worktree, /loop, 음성 | ✗ | 규모상 지금은 과함. 필요해지면 추가 |
