# 이 저장소의 Claude Code 사용법

영상(docs/youtube-summary.md)에서 이 앱에 맞는 것만 골라 설정했다.

## 시작
1. 저장소 **루트 폴더**에서 `claude` 실행 (하위 폴더 X).
2. Claude가 `CLAUDE.md`를 자동으로 읽는다. 상세 문서는 필요할 때만 `docs/`에서 읽는다.
3. 기능을 만들 땐 **Shift+Tab으로 Plan 모드** → 계획 확인 → 실행. 한 세션에 한 기능, 끝나면 `/clear`.

## 명령
| 명령 | 하는 일 |
|---|---|
| `/release [메시지]` | 점검 → 버전 올리기 → 커밋 → 푸시 ("배포해 줘"라고 해도 같은 절차) |
| `/check` | index.html 문법·버전 일치·manifest 점검 |
| `/todo [항목]` | TODO.md 다음 할 일을 계획 → 구현 → 점검 |

## 자동으로 도는 것
- **스킬 `badminton-feature`**: "기능 추가해 줘", "추첨 방식 바꿔 줘" 같은 요청이면 자동으로 불러와 정해진 절차(위치 찾기 → 계획 → 구현 규칙 → 체크리스트)를 따른다.
- **훅**: Claude가 파일을 고칠 때마다 `node scripts/check.mjs --quiet` 실행. 문법 오류나 버전 불일치가 있으면 Claude에게 바로 알려 고치게 한다.
- **AI 직원 팀**: `/team 할 일`이라고 하면 팀장이 개발부(오류 접수·수정·점검)와 공지 직원에게 나눠 맡김. 카톡 상담은 `/kakao`. 현황판: `node scripts/team-board.mjs` 후 `docs/team-board.html` 열기.
- **사용량 절약**: `docs/usage-tips.md` 참고.
- **스킬 `update-notice`**: "업데이트 공지 써 줘"라고 하면 바뀐 내용을 회원용 카톡 안내문으로 정리.
- **에이전트 `ipad-qa-reviewer`** (Sonnet): "리뷰해 줘"라고 하면 바뀐 부분을 데이터 보존·아이패드 사파리·보안 관점에서 점검.

## 필요한 것
- Node.js (점검 스크립트용). 없으면 https://nodejs.org 에서 LTS 설치.

## (선택) 응답 완료 알림 – Windows
영상의 "응답 끝나면 알림" 훅. 기기마다 다르므로 공유 설정이 아니라 **개인 설정** `.claude/settings.local.json`에 넣는다.
```json
{
  "hooks": {
    "Stop": [
      { "hooks": [ { "type": "command", "timeout": 10,
        "command": "powershell -NoProfile -Command \"[System.Media.SystemSounds]::Asterisk.Play()\"" } ] }
    ]
  }
}
```
macOS라면 command를 `osascript -e 'display notification \"응답이 완료되었습니다\" with title \"Claude Code\" sound name \"Glass\"'`로.

## 습관
- 에러는 해석하지 말고 로그 통째로 붙여 넣기.
- UI는 말보다 스크린샷을 끌어다 놓기.
- 중요한 결정은 "기억해" → `docs/decisions.md`.
- `! git status`처럼 `!`로 바로 명령 실행.
