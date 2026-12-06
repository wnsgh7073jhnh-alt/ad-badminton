---
name: badminton-feature
description: ADDICTION 배드민턴 앱(index.html)에 기능을 추가하거나 화면·대진 추첨·점수·벌금·출석·입금·공지·명단 동작을 바꿀 때 사용. "기능 추가해 줘", "화면 바꿔 줘", "추첨 방식 고쳐 줘", "버튼 만들어 줘", "벌금 계산 바꿔 줘" 같은 요청에 쓴다.
---
# 배드민턴 앱 기능 추가 절차

이 앱은 index.html 한 파일(약 2,300줄)이다. 파일 전체를 읽지 말고 필요한 함수만 찾아 읽는다 (`node scripts/map.mjs 키워드` → Read에 offset/limit 300줄 이하).

## 1. 위치 찾기
| 바꾸려는 것 | 먼저 볼 곳 |
|---|---|
| 상태 기본값 | `newState()` (481줄 근처), 옛 데이터 보정 (466–477줄) |
| 대진 추첨 | `rating()`, `assignWeights()`, `makeBalancedAssignment()`, `draw()` |
| 점수·순위·벌금 | `total()`, `avg()`, 순위 표(`renderRank` 류), 기록 저장(`x.fee=`) |
| 실시간 공유 | `buildSnapshot()`, `publish()`, `subscribe()`, `onRemote()`, `liveData()` |
| 출석·입금 | `setArrive()`, `checkinCardHtml()`, `togglePaid()`, `payCardHtml()` |
| 공지·게시판 | `setNotice()`, `renderPosts()`, `savePost()` |
| 화면 | `render()`와 `render*()` / `*Html()` 함수, CSS는 `<style>` 안 |
상세 도메인 규칙은 `docs/domain.md`, 데이터 흐름은 `docs/architecture.md`.

## 2. 계획 (코드 쓰기 전에 사용자에게 보여 주기)
- 바꿀 함수 목록과 이유
- 저장 데이터 영향: localStorage 키·모양을 바꾸는가? Firebase 경로를 바꾸는가? → 원칙적으로 바꾸지 않는다.
  새 필드가 필요하면 기존 데이터에 그 필드가 없어도 동작하도록 기본값 처리.
- 관리자 화면 / 회원 화면 중 어디에 보이는가, 호스트 기기 외 다른 기기에 공유돼야 하는가
- 확인 방법 (어떤 순서로 눌러 보면 되는지)

## 3. 구현 규칙
- 기존 코드 스타일(짧은 함수, 템플릿 문자열로 HTML 생성)을 따른다. 프레임워크·라이브러리 추가 금지.
- 사용자 입력은 `esc()`로 이스케이프. 상태 변경 후 `save()` → `render()`.
- 다른 기기에 보여야 하면 스냅샷(`buildSnapshot`/`liveData`)에도 넣는다.
- 문구는 쉬운 한국어. 버튼은 손가락으로 누르기 편한 크기.
- 숫자 입력은 `inputmode="numeric"`.

## 4. 점검
1. `node scripts/check.mjs` (편집 후 훅이 자동 실행하지만 마지막에 한 번 더).
2. 변경이 크면 `ipad-qa-reviewer` 에이전트로 리뷰.
3. 사용자에게 확인 방법을 알려 주고, 배포는 `/release`로.

## 체크리스트
- [ ] localStorage 키/Firebase 경로 그대로인가
- [ ] 옛 데이터(필드 없음)로 열어도 오류가 없는가
- [ ] 회원 화면(로그인 안 한 상태 포함)에서 깨지지 않는가
- [ ] 자동 추첨 / 자율 게임 두 모드 모두 확인했는가
- [ ] check.mjs 통과
