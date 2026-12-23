# 기사 학습노트

정보처리기사와 빅데이터분석기사를 2027 출제기준 순서대로 공부하는 무료 웹 학습노트입니다.

- 사이트: https://gisa-note.web.app (빅분기: https://gisa-note.web.app/bigdata/)
- 옛 주소 https://ipe-study-2027.web.app 를 열면 새 주소로 자동 이동합니다. 로그인하지 않고 쓴 기록이 남은 기기에서는 기록 옮기기 화면을 먼저 보여 줍니다.

## 무엇이 있나

| | 정보처리기사 | 빅데이터분석기사 |
|---|---|---|
| 개념 노트 | 2027 출제기준 과목 → 주요항목 → 세부항목 순서 | 같음(27페이지) |
| 문제 | 필기 4과목 859 · 실기 209 | 필기 4과목 620 · 실기 작업형 37 |
| 모의고사 | 필기(시간 제한·과락), 실기(코드·SQL·단답·약술형) | 필기(80문항 · 2시간 · 과락), 실기(6문제 · 3시간 · 부분 점수) |

- 오답노트, 오늘 복습할 오답, 오답노트 인쇄·PDF, 학습 통계, 시험일 D-day
- 내 문제 올리기: CBT에서 틀린 문제를 붙여 넣거나 JSON 파일로 올려 오답노트에 넣기(세부항목 추천·연결)
- 로그인 없이 쓸 수 있고, 기록은 브라우저에만 저장됩니다. Google로 로그인하면 여러 기기에서 이어 씁니다
- 설치형 웹앱(PWA)이라 한 번 열면 오프라인에서도 열립니다

문제와 해설은 모두 직접 만들었으며 기출문제나 교재 문장을 옮기지 않았습니다. 시험 일정과 출제기준은 시행 기관(큐넷, 데이터자격검정)의 공고로 최종 확인하세요.

## 구조

빌드 없는 정적 사이트(ES5)입니다. 런타임 라이브러리는 Firebase(로그인·동기화)뿐입니다.

| 위치 | 내용 |
|---|---|
| `index.html`, `data/` | 정처기 페이지와 문제 |
| `bigdata/` | 빅분기 페이지(`bigdata/data/`), 실기 데이터(`bigdata/files/`, 모두 가상 데이터), 설정(`bigdata/exam.js`), 서비스 워커 |
| `assets/` | 두 시험이 함께 쓰는 화면(`app.js`), 시험별 설정(`exam-ipe.js`), 동기화(`sync*.js`), 내 문제 해석기(`import.js`), 주소 옮기기(`move.js`) |
| `firestore.rules` | 계정 기록 저장 규칙(자기 기록만 읽고 쓰기) |
| `tests/` | 자동 테스트 — [tests/README.md](tests/README.md) |
| `docs/` | 설정·배포 안내와 작업 계획 |

## 실행과 테스트

```sh
npm install          # 처음 한 번(브라우저 테스트용 puppeteer-core, Node 22.12 이상)
npm run serve        # http://127.0.0.1:8080
npm test             # 전체 테스트
```

`main`에 푸시하면 GitHub Actions가 테스트를 모두 돌리고, 통과하면 두 주소에 게시합니다([docs/auto-deploy.md](docs/auto-deploy.md)).

## 라이선스

학습 내용(`data/`, `bigdata/data/`)은 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ko), 코드는 MIT입니다. 자세한 내용은 [LICENSE](LICENSE)를 보세요.
