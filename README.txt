ADDICTION CREW 배드민턴 대진표 · 점수판

[들어있는 파일]
index.html            앱 본체 (로고 포함, 이 파일 하나로도 실행됨)
manifest.json         홈 화면 앱 설치 정보 (이름, 색, 아이콘)
sw.js                 오프라인 실행 지원
icon-192.png / icon-512.png / apple-touch-icon.png   앱 아이콘

[인터넷 주소로 올리는 가장 쉬운 방법: Netlify Drop, 무료]
1. 컴퓨터 브라우저에서 https://app.netlify.com/drop 접속 (가입 후 사용하면 주소가 계속 유지돼요)
2. 이 ad-badminton 폴더를 통째로 끌어다 놓기
3. 나온 주소를 아이패드 사파리에서 열기 → 공유 버튼 → "홈 화면에 추가"
   → 로고 아이콘으로 앱처럼 실행돼요.
4. 수정할 때는 같은 사이트의 Deploys 화면에 새 폴더를 다시 끌어다 놓으면 돼요.

[GitHub Pages로 올리는 방법]
1. GitHub에서 새 저장소(Public) 생성 → 이 폴더의 파일 전부 업로드
2. Settings → Pages → Branch: main / (root) → Save
3. https://아이디.github.io/저장소이름/ 주소로 열기

[주의]
- 기록은 각 기기(아이패드) 브라우저에 저장돼요. '지난 기록 → 전체 백업 파일 저장'으로 가끔 백업해 두세요.
- 파일을 고친 뒤 올릴 때는 sw.js의 VERSION 숫자를 올려야 기존 기기에서 새 버전으로 바뀌어요.
