---
description: 점검 → 버전 올리기 → 커밋 → main 푸시 (배포)
argument-hint: [커밋 메시지(선택)]
allowed-tools: Bash(node scripts/*), Bash(git status*), Bash(git diff*), Bash(git add*), Bash(git commit*), Bash(git push*), Bash(git log*), Bash(git branch*)
---
ADDICTION 배드민턴 앱을 배포한다. 아래 순서대로 하고, 실패하면 그 자리에서 멈추고 이유를 보고한다.

1. `git status`와 `git diff --stat`으로 바뀐 파일을 확인하고 요약한다. 바뀐 게 없으면 멈춘다.
2. `node scripts/check.mjs` 실행. 실패하면 멈추고 오류를 보고한다.
3. index.html·sw.js·manifest.json 중 하나라도 바뀌었으면 `node scripts/bump-version.mjs`로 버전을 올린다
   (문서·설정만 바뀌었으면 건너뛴다). 다시 `node scripts/check.mjs`.
4. 바뀐 파일을 `git add` (비밀값·개인 파일이 섞이지 않았는지 확인).
5. 커밋. 메시지: $ARGUMENTS 가 있으면 그대로, 없으면 변경 내용을 한 줄로 요약 (한국어 가능). 새 버전 번호를 메시지 끝에 붙인다 예: `(v47)`.
6. 현재 브랜치가 main이면 `git push`. 다른 브랜치면 그 브랜치를 푸시하고 "main에 합치면 배포됨"이라고 알린다.
   강제 푸시(`--force`)는 절대 하지 않는다.
7. 결과 요약: 새 버전, 커밋 해시, 푸시한 브랜치, 회원 기기에서 새 버전 확인 방법(앱을 껐다 켜면 하단 "버전 vNN" 확인).
