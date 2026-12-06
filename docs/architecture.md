# 구조와 데이터 흐름

## 한눈에 보기
```mermaid
flowchart LR
  subgraph iPad["관리자 아이패드 (호스트)"]
    A[index.html] -->|save| LS[(localStorage<br/>badminton-*-v1)]
    A -->|publishSoon / publish| FB
  end
  subgraph Phones["회원 폰"]
    M[index.html] -->|EventSource 구독| FB
    M -->|도착/입금/자리바꾸기 요청 PUT| FB
  end
  FB[(Firebase RTDB<br/>rooms/addiction-crew)]
  SW[sw.js<br/>network-first 캐시] -.오프라인.-> A
  SW -.-> M
```

## Firebase 경로 (`CLOUD_URL/rooms/addiction-crew/...`)
| 경로 | 내용 | 쓰는 함수 |
|---|---|---|
| `live` | 진행 중 모임 스냅샷 (코트, 점수, 순위) | `publish()`, `subscribe()` |
| `live/notice` | 공지 배너 | `setNotice()` |
| `live/swapReq` | 회원의 자리 바꾸기 요청 | `remoteSwap()`, `handleSwapReq()` |
| `checkin` (`today`, `arrive/<이름>`) | 오늘 참석 명단, 도착 표시 | `publishToday()`, `setArrive()` |
| `paid` | 입금 체크 | `payPut()`, `togglePaid()` |
| `posts` | 공지사항 게시판 | `setPosts()` |

모두 REST(`fetch` + `.json`)로 읽고 쓰며, 실시간 반영은 `EventSource`(`put`/`patch` 이벤트 → 다시 fetch).

## localStorage 키
`KEY`(오늘 모임 S), `RKEY`(선수 명단), `HKEY`(지난 기록), `MEKEY`(회원 로그인), `AKEY`(관리자 PIN 해시),
`PKEY`(입금), `GKEY`(게스트 방문 횟수), `NKEY`(공지), `POKEY`(게시판), 그 밖에 view/pass/session/host/swap 키.
**키 이름과 값 모양은 바꾸지 말 것** (CLAUDE.md 절대 규칙).

## 화면 흐름
```mermaid
flowchart TD
  start((앱 열기)) --> L{로그인?}
  L -->|아니오| ML[회원 로그인 renderMLogin]
  L -->|예| MAIN[메인: 실시간 코트/순위]
  MAIN --> ADM[관리자 로그인 → 관리자 화면]
  ADM --> SET[setup: 참석자·경기 방식]
  SET -->|start| PLAY[play: 라운드 추첨·점수 입력]
  PLAY -->|모임 종료| HIST[지난 기록 저장]
  MAIN --> POSTS[공지사항]
```

## 배포
GitHub Pages (main, root) 또는 Netlify Drop. 파일을 고치면 `sw.js` VERSION과 `APP_VER`를 같이 올려야
기존 기기가 새 버전을 받는다.
