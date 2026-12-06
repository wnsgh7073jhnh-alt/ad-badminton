# 새 모임용 프로그램 만들기 (모임별 맞춤 테마)

주문이 들어오면 그 모임의 이름·색·로고로 프로그램을 찍어 내는 순서예요.
색, 로고, 모임 이름은 전부 **index.html 맨 위 "모임 테마 설정"(THEMES)** 한 곳에 모여 있어요.

## 0. 손님에게 먼저 보여 주기 (미리보기)
주소 끝에 `?theme=이름`을 붙이면 그 테마로 바로 보여요. 색·이름만 바뀌고 기록은 건드리지 않아요.
- 스매시 블루: `.../index.html?theme=blue`
- 그린 코트: `.../index.html?theme=green`
- 선셋 오렌지: `.../index.html?theme=sunset`

## 1. 모임 테마 추가
index.html 맨 위 `THEMES`에서 예시 하나(예: `blue:{...}`)를 복사해 새 이름(예: `happy:{...}`)으로 붙여 넣고 고쳐요.

| 항목 | 뜻 |
|---|---|
| `name` | 화면 맨 위 큰 글씨 (영어 추천, 짧게) |
| `sub` | 그 아래 작은 글씨 (예: BADMINTON CLUB) |
| `full` | 로그인 화면 제목 (예: 해피 배드민턴 클럽) |
| `logo` | `''` = 모임 이름 글자로 자동 로고 · `'data:image/...'` = 받은 로고 그림 |
| `mark` | 자동 로고에 들어갈 글자 (1~3자, 없으면 이름 앞 2글자) |
| `room` | 실시간 공유 방 이름. **모임마다 꼭 다르게**, 한 번 정하면 바꾸지 않기 |
| `adminId` | 관리자 로그인 아이디 (영어 대문자). 처음 비밀번호는 1234 |
| `colors` | 색. `bg`(바탕), `main`(버튼), `point`(공지 띠)만 바꿔도 분위기가 바뀌어요 |

색은 `#163a63` 같은 색 번호예요. 인터넷에서 "색상 코드 고르기"로 찾을 수 있어요.

## 2. 그 모임으로 바꾸기
새 모임용 폴더(저장소 복사본)에서:
```
node scripts/new-club.mjs           # 테마 목록 보기
node scripts/new-club.mjs happy     # 'happy' 모임으로 바꾸기 (앱 이름·색까지 자동)
```
## 3. 마무리
1. 홈 화면 아이콘 그림 바꾸기: `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`
2. `node scripts/bump-version.mjs` → `node scripts/check.mjs`
3. 그 모임 주소로 배포 (GitHub Pages 또는 Netlify Drop)

## 주의
- ADDICTION CREW 원본(`addiction`)의 `room`, `adminId`는 바꾸지 않아요. 바꾸면 실시간 공유가 끊겨요.
- 같은 Firebase를 쓰면 방 이름(`room`)으로만 모임이 나뉘어요. 방 이름이 겹치면 기록이 섞여요.
- Firebase 보안 규칙이 `rooms/addiction-crew`만 허용하고 있다면 새 방 이름도 규칙에 추가해야 해요.
