# 기사 학습노트(`ipe-study-2027`) 개선·기능 추가 인수인계 지시서

작성일: 2026-12-24 · 기준 커밋: `948647c` (`bigdata` 브랜치) · 마지막 게시 버전: `2026.12.23-9` (`origin/main` `8ecbf01`)

> **Claude에게 보낼 첫 메시지 예시**
> `docs/claude-handoff.md를 읽고, 작업 범위와 우선순위를 사용자에게 먼저 확인한 뒤 P0부터 차례대로 진행해줘.`

---

## 1. 프로젝트 현황 요약

**서비스 개요**
- 정보처리기사(정처기)와 빅데이터분석기사(빅분기)를 2027 출제기준 순서대로 학습하는 **무빌드 정적 웹앱(ES5 + PWA)**
- 운영 주소: `https://gisa-note.web.app` (빅분기 `/bigdata/`), 옛 주소 `https://ipe-study-2027.web.app`은 자동 이동 + 기록 옮기기(`#/move`) 제공
- 런타임 외부 의존성은 **Firebase Auth/Firestore**(Google 로그인·기기 간 동기화, 지연 로딩)와 Pretendard 웹폰트(비차단 로드 + 시스템 대체 글꼴)뿐

**현재 규모(실측, 2026-12-24 기준)**

| 항목 | 정보처리기사 (`/`) | 빅데이터분석기사 (`/bigdata/`) |
|---|---|---|
| 페이지 수 | 64페이지 (필기 53 · 실기 11) | 31페이지 (필기 27 · 실기 4) |
| 문제 수 | 1,071문제 (필기 862: 객관식 836·단답 26 / 실기 209: 객관식 4·단답 178·약술 27) | 868문제 (필기 804: 과목당 201 / 실기 64: 제1유형 30·제2유형 10·제3유형 24) |
| 실기 CSV 데이터 | 없음 | 38개 (총 1,110KB, 모두 `make_data.py` 시드 생성 가상 데이터) |
| 본문 SVG 그림 | 4페이지 12개 (1과목 8 · 3과목 4 · **2·4과목·실기 0**) | 6페이지 28개 (2과목 2 · 3과목 1 · 4과목 25 · **1과목·실기 0**) |
| 초기 JS+CSS 크기 | 약 1,164KB (19파일) | 약 935KB (15파일) |

**주요 소스 파일**
- `assets/app.js` (**2,098줄 / 158.4KB** — 저장소·라우터·전체 화면이 단일 파일에 집중)
- `assets/style.css` (513줄), `assets/sync.js` (379줄), `assets/move.js` (325줄), `assets/import.js` (270줄), `assets/grade.js` (88줄), `assets/sync-firebase.js` (78줄, ES 모듈), `assets/core.js` (34줄), `assets/sw-common.js` (54줄)
- 시험 설정: `assets/exam-ipe.js` (82줄), `bigdata/exam.js` (74줄)
- 테스트: `tests/` 아래 단위·실행·E2E·PWA·글꼴·규칙·Python 검증 등 19종 (`npm run test:quick` 기준 2026-12-24 전부 통과)

**Git 브랜치 상태 주의**
- 현재 체크아웃 브랜치는 `bigdata` (`948647c`)이며 `origin/main` (`8ecbf01`)보다 `TODO.md` 커밋 1개 앞서 있음.
- **로컬 `main` 브랜치는 `origin/main`보다 52커밋 뒤처져 있음.** 작업은 `bigdata` 브랜치에서 계속하고, 추후 배포 허락을 받으면 `git fetch origin` 후 `origin/main` 상태를 반드시 확인한 뒤 머지/푸시할 것.
- **`main` 푸시 시 `.github/workflows/ci.yml`이 전체 테스트 후 두 호스팅 사이트(`gisa-note`, `ipe-study-2027`)에 자동 게시함.** (`TODO.md`, `README.md`, `docs/**`만 바꾼 커밋은 CI 생략)

---

## 2. 이미 완료된 항목 및 제외 결정 (중복 작업 금지)

**이미 구현·게시 완료(`2026.12.23-9`까지)**
- 필기·실기 모의고사(타이머, 번호판, 다시 볼 문제, 기기 간 이어 풀기), 필기·실기 랜덤 20문제(`freshFirst`), 주요항목 비례 출제
- 오답노트(1일→3일→7일 복습 간격, 서로 다른 날 연속 3회 정답 시 자동 제거, 20문제씩 더 보기, 인쇄·PDF 문제지 모드)
- 시험 직전 요약(`#/memo`), 맞힌 문제 `헷갈렸어요` 버튼(실기 모의고사 제외), 부정형 밑줄(`stemHTML`)
- 내 문제 올리기(`#/mine`, BM25 세부항목 추천, 다른 시험 문제 자동 감지·이동, 바이트 기준 저장 용량 표시)
- 기록 보호(저장 실패 알림, 깨진 기록 `:broken` 보관, `#/backup` 백업·복원), 홈 화면 바로가기·이어 풀기 카드
- Google 로그인 동기화(공용 기기 Web Locks 보호, Firestore 규칙 테스트, API 키 웹사이트 제한 완료), 주소 옮기기(`#/move`)
- 단답 채점(`IPEGrade.short`), 동의어·띄어쓰기 무시 검색, 객관식 40자 이상 해설·긴 정답 방지·숫자 보기 편중 방지(`tests/check.js`)

**사용자가 만들지 않기로 결정한 항목 (다시 제안·구현 금지)**
- 올린 문제에 그림(이미지) 첨부
- 화면 낭독기 전용 추가 안내
- 빅분기 실기 단답형(`key` 영역)
- 브라우저 내 Python 직접 실행 / R 풀이 (별도 대형 과제로 보류)

---

## 3. 작업 시 반드시 지킬 규칙

1. **언어와 허락**: 답변·커밋 메시지는 한국어로 작성. **`main` 푸시, 사이트 게시, `firestore.rules` 배포는 매번 사용자의 명시적 허락 후에만 실행.**
2. **하위 호환성 고정값**:
   - 정처기 저장 키 `ipe2027-study-v1`, 빅분기 저장 키 `bigdata2027-study-v1` 변경 금지
   - Firestore 경로 `users/{uid}`, `users/{uid}/exams/bigdata` 변경 금지
   - 기존 문제 ID(`페이지id#순번`) 변경·삭제·순서 변경 금지 — **새 문제는 반드시 `quiz` 배열 끝에만 추가**
3. **코드·데이터 제약**:
   - 무빌드 ES5 유지, 새 런타임 라이브러리 추가 금지
   - `assets/app.js`, `assets/import.js` 등 공통 코드에 시험 이름(`정보처리|정처기|큐넷|빅분기`) 하드코딩 금지 (`tests/check.js`가 차단)
   - 데이터 본문은 `R\`...\`` 사용, `${`·백틱 금지, 본문 `<`는 `&lt;`
   - SVG 그림은 `assets/style.css`의 `.fig` 규칙만 사용하고 색 코드(`#...`, `rgb(...)`) 직접 작성 금지, 반드시 `role="img"`와 10자 이상 `aria-label` 포함
   - 객관식 해설 40자 이상(그 밖 20자 이상), 해설에 보기 번호(`①`, `2번`) 언급 금지, 정답만 유난히 긴 보기 금지
4. **캐시·변경 내역·기록**:
   - 파일을 추가·삭제하면 `index.html`/`bigdata/index.html`과 `sw.js`/`bigdata/sw.js`의 `core`·`version`을 함께 갱신
   - 배포 전 `assets/changelog.js`·`bigdata/changelog.js` 맨 위에 새 버전 항목 추가
   - 완료한 작업은 `TODO.md`에 즉시 기록
5. **Windows 환경 실행 참고**:
   - 이 PC는 PowerShell 실행 정책 때문에 `npm` 스크립트가 차단될 수 있음 → `node tests/run-all.js` (빠른 검사: `$env:QUICK='1'; node tests/run-all.js`) 또는 Git Bash에서 `bash tests/run-par.sh` 사용
   - `tests/bigdata/verify.py` 실행 시 `PYTHONIOENCODING=utf-8` 설정
   - 로컬에 C 컴파일러와 Java 25가 없으면 `code.js`(C 37문제)와 `rules.js`는 건너뛰며, GitHub Actions에서 전체 검증됨

---

## 4. 작업 지시서 (우선순위별)

> **진행 제안**: 사용자에게 아래 **P0 ~ P3 중 어디까지 진행할지 확인**한 뒤, 단계(Phase)별로 테스트를 통과시키며 커밋한다. 리팩토링(P3)은 기능 변경 커밋과 절대 섞지 않는다.

---

### P0. 버그·성능·안정성 수정 (최우선, 작은 변경·높은 효과)

#### P0-1. 모의고사 제출 시 80회 연속 동기 저장(`localStorage.setItem`) 병목 제거
- **위치**: `assets/app.js` — `record()`(L219), `renderMock()` 내부 `grade()`(L1085~1100), `renderPMock()` 내부 `grade()`(L1392~1405)
- **현상**: `grade()`가 문항마다 `record()`를 호출하고, `record()`가 매번 `save()`(`JSON.stringify(state)` + `localStorage.setItem` + 동기화 리스너)와 `updateWrongCount()`를 동기 실행한다. 필기 모의고사 제출 시 **81회 연속 직렬화·디스크 쓰기**가 발생해, 풀이 기록·올린 문제가 수백 KB 쌓인 모바일 기기에서 제출 시 화면이 멈출 수 있다.
- **작업 내용**:
  - `record(qid, ok, quiet)` 형태로 `quiet === true`일 때는 `save()`·`updateWrongCount()`를 건너뛰게 수정(또는 내부 helper 분리).
  - `renderMock`·`renderPMock`의 `grade()` 루프 안에서는 `quiet = true`로 기록하고, 루프 종료 후 마지막에 `save(); updateWrongCount();`를 1회만 호출한다.
- **완료 기준**: 기존 `e2e.js`·`bigdata-pmock-e2e.js` 통과 + 필기/실기 모의고사 제출 후 `stats`·`wrong`·`mocks`/`pmocks` 저장 결과가 이전과 동일하며 `localStorage.setItem` 호출이 배치 처리됨.

#### P0-2. 홈 화면 `이어 풀기` 카드와 실기 모의고사의 "답함" 개수 불일치 수정
- **위치**: `assets/app.js` — `resumeHTML()`(L693~701) vs `renderPMock()`의 `answered()`(L1244~1249)
- **현상**: 빅분기 제3유형(`task`, 소문항 3개)에서 소문항 1개만 입력한 뒤 홈으로 돌아가면, `renderPMock()`은 모든 소문항을 채워야 "답함"으로 세지만(`0 / 6 답함`), `resumeHTML()`은 `String(d.ans[k]).replace(/[\s,]/g, '')`로 검사해 `1 / 6 답함`으로 다르게 표시한다.
- **작업 내용**:
  - 실기 문항 응답 완료 판정 함수(예: `pmockAnswered(d, qid)`)를 공통 함수로 추출해 `resumeHTML()`과 `renderPMock()`이 같은 기준을 쓰도록 통일한다.
- **완료 기준**: `tests/keep-e2e.js` 또는 `tests/bigdata-pmock-e2e.js`에 빅분기 제3유형 소문항 일부만 입력한 뒤 홈으로 이동했을 때 `이어 풀기` 카드의 답함 수가 `0 / 6`으로 일치하는 회귀 테스트 추가.

#### P0-3. 백그라운드 탭·슬립 중 모의고사 남은 시간(`d.left`) 저장 오차 수정
- **위치**: `assets/app.js` — `startTimer()`(L952~963), `saveLive()`(L938), `visibilitychange`(L2067)
- **현상**: 빅분기 실기 모의고사 중 Colab 탭으로 이동해 오래 작업하거나 모바일에서 앱을 전환하면 브라우저가 `setInterval`을 지연/중단한다. 이때 `visibilitychange(hidden)`·`pagehide`·`beforeunload`에서 `saveLive()`가 호출되어도 `d.left`를 `end - Date.now()`로 갱신하지 않고 마지막 tick 값을 그대로 저장한다.
- **작업 내용**:
  - `startTimer()`가 `live.end = end`(종료 예정 시각)를 기록하고, `saveLive()`가 저장 직전에 `if (live.end) live.d.left = Math.max(0, live.end - Date.now());`로 정확한 남은 시간을 반영하도록 수정한다.
  - `visibilitychange`로 다시 `visible`이 되었을 때도 즉시 타이머 화면을 갱신하고 `left === 0`이면 자동 제출을 트리거한다.
- **완료 기준**: 타이머 일시 숨김/복귀·저장 시 `draft.left`가 실제 경과 시간과 일치함(기존 `e2e.js`·`bigdata-pmock-e2e.js` 타이머 테스트 통과).

#### P0-4. 로그인 상태에서 백업 불러오기 시 다른 시험의 `owner` 누락 방지
- **위치**: `assets/move.js` — `apply()`(L126~144), `assets/sync.js` — `otherOwned()`/`dropOwned()`(L256, L301)
- **현상**: 정처기(`/`)에 로그인한 상태에서 빅분기(`/bigdata/`)를 아직 연 적 없는 기기에서 두 시험이 모두 담긴 백업 파일을 불러오면, `bigdata2027-study-v1`은 기존 `cur.owner`가 없어 **`owner` 없이** 저장된다. 이 상태에서 로그아웃하면 `dropOwned()`가 `owner` 있는 기록만 지우므로 복원한 빅분기 기록이 공용 기기에 남게 되며, 나중에 빅분기를 열 때도 불필요한 "합칠까요?" 창이 뜬다.
- **작업 내용**:
  - `apply()`에서 현재 시험이 로그인 상태(`var activeOwner = store.get().owner`)라면, 다른 시험 기록도 기존 `cur.owner`가 없을 때 `activeOwner`를 부여해 저장한다.
  - 반대로 `cur.owner`가 존재하고 `activeOwner`와 다른 타인의 기록이라면 덮어쓰지 않도록 보호한다(기존 계정 분리 원칙 유지).
  - 로그아웃 전 `flushAll()`(`assets/sync.js` L263)이 이미 `otherOwned()` 중 내 `owner` 기록을 서버에 저장하므로, 복원 직후 로그아웃해도 계정 동기화 + 기기 삭제가 일관되게 동작한다.
- **완료 기준**: `tests/keep-e2e.js` 또는 `tests/sync-e2e.js`에 "로그인 상태에서 두 시험 백업 복원 → 로그아웃 시 두 시험 `localStorage` 모두 비워짐" 테스트 추가.

#### P0-5. 검색 색인 누락 및 소소한 UX 결함 5건 일괄 수정
1. **검색 색인에 모범 답안·모범 코드·약술 키워드 포함** (`assets/app.js` `searchIndex()` L1451~1459): `it.model`과 `(it.keys || []).join(' ')`을 `all`에 추가해 정처기 약술형(`p-5-3`)과 빅분기 실기 모범 코드(`ttest_ind`, `RandomForestClassifier`, `chi2_contingency` 등)가 검색되게 한다. 단, 기존처럼 정답 스포일러를 막기 위해 미리보기는 문제 글(`inQ`) 중심으로 표시한다.
2. **검색 화면 진입 시 상단 검색창 값 동기화** (`assets/app.js` `renderSearch()` L1460): `$('#searchInput').value = q`를 반영해 새로고침·뒤로가기 시 검색어가 사라지거나 이전 검색어가 남는 현상을 없앤다.
3. **오답노트에서 마지막 문제를 뺐을 때 빈 상태 처리** (`assets/app.js` `showWrong()` L830): "오답노트에서 빼기" 클릭으로 화면의 `.q`가 0개가 되면 빈 안내(`.empty`)를 표시하고 과목 칩 숫자도 갱신(또는 재렌더)한다.
4. **`헷갈렸어요`와 `연속 정답 자동 빼기` 안내 문구 충돌 정리** (`assets/app.js` `toggleGuess()` L256): 오답노트에서 3회 연속 맞혀 `.note.ok`("오답노트에서 뺐습니다")가 뜬 직후 "헷갈렸어요"를 누르면 위 문구와 아래 "오답노트에 넣었습니다"가 동시에 보이는 충돌을 정리한다(해당 `.note.ok`를 숨기거나 토글 시 복원).
5. **새 버전 새로고침 토스트의 `pmPend` 미채점 보호** (`assets/app.js` L2086): 실기 모의고사 채점 직후 직접 채점이 남아 있는(`pmPend > 0`) 상태에서 새 버전 새로고침을 누를 때도 `pendMsg()` 확인 후 새로고침하도록 보완한다.

---

### P1. 수험생 체감 효과가 큰 핵심 기능 추가

#### P1-1. 모의고사(`#/mock`, `#/pmock`) 문항 필터 (채점 전·후 집중 보기)
- **배경**: 필기 모의고사 80문항이 한 페이지에 나열되어, 시험 도중 안 푼 문제·다시 볼 문제(`★`)만 점검하거나 **제출 후 틀린 문제만 골라 복습**할 때 스크롤 부담이 크다.
- **구현 방향**:
  - `#mockHead` 안에 상태별 필터 버튼(또는 칩) 추가:
    - 채점 전: `전체` · `안 푼 문제` · `다시 볼 문제`
    - 채점 후: `전체` · `틀린 문제` · `다시 볼 문제` (실기 모의고사는 `직접 채점 남음` 포함)
  - 필터 적용 시 조건에 맞지 않는 `.q`에 `hidden`을 주고, 해당 과목 `<section class="quiz">` 안의 표시 문항이 0개면 과목 섹션도 함께 숨긴다.
  - 키보드 탐색(`J`/`K`/`Enter`)은 `hidden` 상태가 아닌 `.q`만 순회하도록 수정한다.
  - 번호판(`#mockGrid`)에서 숨겨진 문항을 클릭하면 필터를 `전체`로 되돌린 뒤 해당 문항으로 이동한다.
- **저장 스키마 변경**: 없음.
- **테스트**: `tests/e2e.js`·`tests/bigdata-pmock-e2e.js`에 채점 전/후 필터 전환·개수·키보드 이동 검증 추가.

#### P1-2. 개념 페이지(`#/p/*`) 연습문제 풀이 상태 표시 및 필터
- **배경**: 빅분기 4과목은 **모든 페이지에 48~54문제**, 2·3과목은 **27~37문제**, 정처기 3·4과목·실기 코드/SQL도 **30~36문제**가 한 페이지에 있다. 현재는 어느 문제를 이미 풀었는지 표시가 없고, 나눠 풀 때 매번 처음부터 스크롤해야 한다.
- **구현 방향**:
  - `renderPage()`의 `<section class="quiz">` 상단에 이 페이지 풀이 현황(`푼 문제 N / M · 안 푼 문제 K`)과 필터 칩(`전체` · `안 푼 문제` · `오답노트`)을 제공한다.
  - 이미 풀이 기록(`state.stats[qid]`)이 있는 문항 카드 상단에 정답을 노출하지 않는 작은 상태 배지(`풀이함` / `오답노트`)를 표시한다.
  - `안 푼 문제`를 고른 상태에서 바로 풀어도 풀자마자 카드가 갑자기 사라져 해설을 못 읽지 않도록, **이미 펼쳐진 문항은 유지**하고 필터를 다시 누르거나 재진입할 때 반영되게 한다.
- **저장 스키마 변경**: 없음(`state.stats`, `state.wrong`만 참조).
- **테스트**: `tests/study-e2e.js` 또는 `tests/e2e.js`에 페이지 연습문제 필터·배지·해설 유지 검증 추가.

#### P1-3. 처음 화면 "이어서 공부하기" 개선 + 오늘 푼 문제 수 표시
- **배경**:
  - 현재 `#/`의 과목 카드(`.subject-row`)는 22페이지 중 20페이지를 완료했어도 항상 첫 페이지(`list[0].id`)로 연결된다.
  - 매일 들어왔을 때 "오늘 몇 문제 풀었는지"가 한눈에 보이지 않는다.
- **구현 방향**:
  - 각 과목 카드가 **해당 과목의 첫 번째 미완료 페이지**로 이동하게 하고(모두 완료했으면 `list[0]`), 카드 안에 다음 학습 페이지 이름을 작게 표시한다(예: `다음: 1.8.2 애플리케이션 통합 테스트`).
    - *주의*: 기존 `tests/e2e.js`, `tests/bigdata-e2e.js`에서 `.subject-row`의 `href`나 텍스트를 검증하는 부분이 있는지 먼저 확인하고 테스트와 조화시킬 것.
  - 홈 화면 복습 카드(`reviewHTML`) 또는 학습 통계 상단에 **`오늘 푼 문제 N개`**(`state.stats` 중 `dayNo(st.t) === dayNo(Date.now())`인 문항 수)를 함께 표시한다.
- **저장 스키마 변경**: 없음.

#### P1-4. 정처기 2027 공식 시험 일정 반영 + D-day 공식 회차 원클릭 선택 (`TODO.md` 남은 후보 8번)
- **배경**: `docs/bigdata-handoff.md` 마지막 참고에도 기록되어 있듯, 빅분기(`bigdata/exam.js`)에는 고용노동부 공고 제2026-518호의 2027 일정이 들어가 있으나 **정처기(`assets/exam-ipe.js`)에는 아직 2027 일정이 없다.** 또한 두 시험 모두 D-day 설정 시 날짜를 수동 입력해야 한다.
- **구현 방향**:
  - 고용노동부 공고 제2026-518호("2027년도 국가기술자격 검정시행계획") 또는 큐넷 공식 공고에서 **2027년 정보처리기사 회차별 필기·실기 일정**을 확인해 `assets/exam-ipe.js`의 `home.changes`에 반영한다. (**공식 자료로 확인된 일정만 기재하고, 확인 불가 시 사용자에게 안내 후 보류.**)
  - 두 시험 설정(`assets/exam-ipe.js`, `bigdata/exam.js`)에 `schedules` 배열(예: `[{ label: '14회 필기', kind: '필기', date: '2027-04-10' }, ...]`)을 두고, `ddayForm` 안에 **오늘 이후 회차 원클릭 선택 버튼**을 표시한다(직접 날짜 입력 `<input type="date">`도 유지).
- **테스트**: `tests/e2e.js`, `tests/bigdata-e2e.js`에 회차 버튼 클릭 시 `examDate` 저장 및 D-day 표시 확인 추가.

#### P1-5. 실기 학습·모의고사 편의성 강화 4종
1. **모범 코드 복사 버튼** (`assets/app.js` `modelHTML()` L117): 실기 작업형(`task`·`project`)의 모범 코드 위에 `코드 복사` 버튼을 추가해 Colab에 바로 붙여 실행·비교할 수 있게 한다(`copyText()` 재사용).
2. **실기 모의고사 채점 화면에도 `헷갈렸어요` 추가** (`assets/app.js` `paintQ()`·`paintTask()`·`paintProject()`): 현재 필기 모의고사와 연습문제에만 있는 `헷갈렸어요` 버튼을 실기 모의고사 채점 뒤 맞힌 문항에도 제공해 일관성을 맞춘다(직접 채점 전 `res === null` 상태에서는 숨김).
3. **모의고사 기록에 `걸린 시간(used)` 표시 + 점수 추이 SVG 차트** (`assets/app.js` `statsHTML()` L603~622): `state.mocks`와 `state.pmocks`에 이미 저장된 `used`를 표에 표시(`mm분` 형식)하고, 기록이 2회 이상이면 `assets/style.css`의 `.fig` 규칙을 따르는 간단한 SVG 점수 추이 그래프(합격선 60점 점선 포함, `role="img"` + `aria-label`, 다크모드·인쇄 자동 대응)를 추가한다.
4. **오답노트 인쇄(`#/wrong/print`) 정렬 연동** (`assets/app.js` `renderWrongPrint()` L853): 현재 인쇄 화면은 `wrongSort`를 무시하고 출제기준 순서로만 출력한다. 오답노트에서 고른 정렬 순서를 그대로 반영하고 인쇄 도구바에서도 정렬을 바꿀 수 있게 한다.

---

### P2. 콘텐츠 품질·시각 자료·검색 보강

#### P2-1. SVG 그림이 없는 과목 중심 시각 자료 보강
- **현황**: 정처기 2과목(DB)·4과목(구축관리)·실기와 빅분기 1과목(기획)·실기에 SVG 그림이 **0개**다.
- **우선 추가 후보** (모두 `.fig` 클래스 사용, 색 직접 지정 금지, `role="img"` + 10자 이상 `aria-label`):
  - **정처기 2과목(DB)**:
    - `s2-2-2` JOIN 4종(INNER / LEFT / RIGHT / FULL OUTER) 벤 다이어그램
    - `s2-2-1` 트랜잭션 상태 전이도(활동 → 부분완료 → 완료 / 실패 → 철회)
    - `s2-3-1`·`s2-3-2` ERD 까마귀발(1:1, 1:N, N:M) 기호 및 정규화 단계 흐름(1NF→2NF→3NF→BCNF)
  - **정처기 3과목(OS)**: `s3-3-1` 프로세스 상태 전이도(생성 → 준비 ↔ 실행 → 대기 → 종료)
  - **정처기 4과목(보안)**: `s4-2-2` 대칭키 vs 공개키(기밀성 암호화·전자서명 키 방향 비교)
  - **빅분기 1·3·4과목**:
    - `s1-1-4` 빅데이터 플랫폼 계층 구조(수집 → 저장 → 처리 → 분석 → 시각화)
    - `s3-1-2` SVM 마진·서포트벡터 그림
    - `s3-1-6` 다층 퍼셉트론(입력·은닉·출력층)과 역전파 방향
    - `s4-1-1` K-겹 교차검증 분할 도식

#### P2-2. 짧은 단답·작업형 해설 보강 & `trap` 상자 빈 페이지 채우기
- **짧은 해설(30자 미만 23건)**:
  - 정처기 21건(`s2-1-1#5`, `s2-1-2#8`, `s2-2-1#8`, `s3-2-2#7`, `s4-2-2#9`, `p-3-2#7`, `p-3-3#1`·`2`·`4`, `p-4-1#1` 등)과 빅분기 2건(`p-2-1#0`, `p-2-1#17`)의 해설을 풀이 단계·원리가 드러나게 보강한다.
- **`trap`(헷갈리는 점) 상자 보강**:
  - 현재 필기 페이지 중 `trap` 상자가 없는 곳(정처기 21페이지: 1과목 11·2과목 6·3과목 4 / 빅분기 3페이지: `s1-1-1`, `s1-1-4`, `s4-1-2`)에 시험 함정 상자를 추가하면 `#/memo`의 "헷갈리는 점만" 보기 완성도가 높아진다.
- **필기/실기 문항 유형 혼재 검토**:
  - 정처기 필기(`s2~s4`)의 단답 26문항이 `#/practice`에 포함되고, 정처기 실기(`p-1-1`, `p-2-1`, `p-2-2`)의 객관식 4문항이 `#/drill`에 포함된다. 의도된 연습이라면 화면 안내 문구에 이를 명시하고, 실전과 맞추려면 객관식/단답 필터링을 검토한다(사용자 확인 권장).

#### P2-3. 검색 동의어(`EXAM.synonyms`) 확충
- **위치**: `assets/exam-ipe.js` L66~78, `bigdata/exam.js` L58~70
- **정처기 추가 후보**: 애자일/Agile, 스크럼/Scrum, 유스케이스/Use Case, 캡슐화/Encapsulation, 다형성/Polymorphism, 화이트박스/White-box, 블랙박스/Black-box, 파티셔닝/Partitioning, 트리거/Trigger, 커밋/Commit, 롤백/Rollback, 무결성/Integrity, 방화벽/Firewall, 침입탐지/IDS, 침입방지/IPS
- **빅분기 추가 후보**: 특이도/Specificity, 피어슨/Pearson, 스피어만/Spearman, 차원축소/Dimension Reduction, 서포트벡터머신/SVM, 인공신경망/ANN, 연관규칙/Apriori, 시계열/ARIMA, 비모수/Non-parametric, 정규성/Shapiro, 등분산/Levene, 오즈비/Odds Ratio
- *주의*: 각 그룹에 본문이나 문제에 실제로 쓰인 표기 하나는 반드시 포함하고, `squash()`가 공백과 하이픈을 없애므로 불필요한 중복 표기(`t-검정`과 `t 검정` 등)는 정리한다.

---

### P3. 구조 개선 / 리팩토링 (선택 — 기능 변경과 별도 커밋으로 진행)

#### P3-1. `assets/app.js`(2,098줄) 기능별 모듈 분리
- **배경**: 다른 JS 파일은 모두 34~379줄로 잘 나뉘어 있으나 `assets/app.js`만 2,098줄(158KB) 단일 IIFE로 비대해져 수정·코드 리뷰 비용이 크다.
- **권장 분리 구조(무빌드 ES5 유지, 내부 공용 객체 `IPEApp` 또는 `window._IPE`로 연결)**:
  1. `assets/app.js` — 저장소(`state`·`record`·`IPEStore`), 데이터 평탄화, 공통 퀴즈 렌더/바인딩, 홈·페이지·오답·요약·검색·키보드·테마·라우터·PWA
  2. `assets/mock.js` — 필기·실기 모의고사(`renderMock`·`renderPMock`), 필기·실기 랜덤 풀기(`renderPractice`·`renderDrill`), 타이머·`draft` 관리
  3. `assets/mine.js` — 내 문제 올리기(`renderMine`·`renderMineSolve`·세부항목 추천 UI)
- **필수 절차**:
  1. 수정 전 `node tests/snapshot.js save`
  2. 분리 후 `index.html`, `bigdata/index.html`, `sw.js`(`core` + `version` 올림), `bigdata/sw.js`(`core` + `version` 올림) 갱신
  3. `tests/check.js`의 공통 코드 시험명 검사 목록(`['assets/app.js', 'assets/import.js', ...]`)에 새 파일 추가
  4. `node tests/snapshot.js compare` 차이 0(새 `<script>` 태그 외 동일) 및 전체 테스트 통과 확인

---

## 5. 사용자 직접 확인이 필요한 잔여 항목 (`TODO.md` 연계)

아래 항목은 코드 작업만으로 닫을 수 없으므로, 배포 전후 사용자 확인을 요청한다.
- [ ] 새 주소(`https://gisa-note.web.app`)에서 실제 Google 계정으로 PC ↔ 휴대폰 로그인·동기화·로그아웃 시 기기 기록 삭제 확인
- [ ] 실제 Google Colab에서 빅분기 "Colab용 코드 복사" 실행 확인
- [ ] 이기적 CBT 실제 결과 화면 복사본 확보 시 `assets/import.js` 파싱 규칙 보완

---

## 6. 완료·검증·배포 체크리스트

작업 묶음을 끝낼 때마다 아래 순서대로 확인한다.

1. **빠른 검사**: `QUICK=1 node tests/run-all.js` (Windows PowerShell: `$env:QUICK='1'; node tests/run-all.js`)
2. **전체 브라우저 테스트**: `bash tests/run-par.sh` (또는 `node tests/run-all.js`) — Chrome·puppeteer-core 포함, 좁은 화면(390/320px)·다크모드·대비·오프라인·동기화 전부 통과 확인
3. **실기 데이터/모범 코드 변경 시**: `PYTHONIOENCODING=utf-8 python tests/bigdata/verify.py`
4. **리팩토링 시**: `node tests/snapshot.js compare` 차이 0 확인
5. **파일 추가/삭제 시**: `sw.js`·`bigdata/sw.js` `core`와 `version` 갱신
6. **배포 전 문서 갱신**: `assets/changelog.js`, `bigdata/changelog.js`, `TODO.md` 업데이트
7. **커밋 및 배포**: `bigdata` 브랜치에 커밋 → **사용자에게 변경 내용 요약 후 `main` 푸시(자동 배포) 허락 요청** → 허락 후 `origin/main`과 맞춰 `main` 푸시 → GitHub Actions 5개 작업(`quick`, `browser`, `rules`, `practical`, `deploy`) 초록색 확인 → 실제 사이트 두 주소 동작 확인 후 `TODO.md`에 게시 확인 기록
