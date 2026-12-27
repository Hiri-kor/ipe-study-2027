# 기사 학습노트(`ipe-study-2027`) 인수인계

작성일: 2026-12-26(2026-12-27 갱신) · 작업 브랜치 `bigdata` · 마지막 게시 버전 정처기 `2026.12.27-3`, 빅분기 `2026.12.27`(`origin/main` `0f0fafa`). 게시 전: 정처기 `2026.12.27-4`

> **Claude에게 보낼 첫 메시지 예시**
> `docs/claude-handoff.md와 TODO.md를 읽고 진행 상황을 파악한 뒤, 할 일 후보를 먼저 제안해줘.`

이 문서는 "지금 어떤 상태이고 어떻게 작업하는가"만 적는다. 한 일의 자세한 기록은 `TODO.md`, 화면별 테스트는 `tests/README.md`에 있다.
(2026-12-24판의 P0~P3 작업 지시는 2026-12-24에 모두 끝나 게시했다 — `TODO.md` "2026.12.24 개선")

---

## 1. 현황

**서비스**
- 정보처리기사(정처기)와 빅데이터분석기사(빅분기)를 2027 출제기준 순서대로 공부하는 **무빌드 정적 웹앱(ES5 + PWA)**
- 주소: `https://gisa-note.web.app`(빅분기 `/bigdata/`). 옛 주소 `https://ipe-study-2027.web.app`은 새 주소로 자동 이동하고, 기록이 남은 기기는 옮기기 화면(`#/move`)을 먼저 보여 준다. 두 주소 모두 같은 파일을 게시한다
- 외부 의존성: Firebase Auth/Firestore(Google 로그인·기기 간 동기화, 지연 로딩), Pretendard 웹폰트(막혀도 시스템 글꼴로 바로 표시)

**규모(2026-12-27 실측, 버전 2026.12.27-4 기준)**

| 항목 | 정보처리기사 (`/`) | 빅데이터분석기사 (`/bigdata/`) |
|---|---|---|
| 페이지 | 65 (필기 53 · 실기 12) | 31 (필기 27 · 실기 4) |
| 문제 | 1,691 — 필기 959(객관식 933·단답 26), 실기 732(객관식 4·단답 681·약술 47) | 955 — 필기 838(객관식), 실기 117(제1유형 48·제2유형 30·제3유형 39) |
| 실기 CSV | 없음 | 99개(약 3.3MB). 모두 `tests/bigdata/make_data.py`가 시드로 만든 가상 데이터 |
| 본문 SVG 그림 | 9페이지 24개 | 8페이지 32개 |

**소스 파일**
- `assets/app.js`(1,510줄: 저장소·라우터·공통 문제 화면·홈·페이지·오답노트·요약·검색), `assets/mock.js`(532줄: 필기·실기 모의고사, 랜덤 풀기), `assets/mine.js`(341줄: 내 문제 올리기). `mock.js`·`mine.js`는 `app.js`보다 먼저 불러오고 공통 함수는 `A`로 받는다
- `assets/grade.js`(167줄: 단답·작업형 채점, 제2유형 예측 파일 채점 `scoreFile`), `sync.js`(378), `move.js`(332), `import.js`(269), `sync-firebase.js`(78, ES 모듈), `core.js`(33), `sw-common.js`(54), `style.css`(544)
- 시험 설정: `assets/exam-ipe.js`, `bigdata/exam.js`. 문제·본문: `data/*.js`, `bigdata/data/*.js`
- 테스트 24종(`tests/README.md`). GitHub Actions 15개 작업

**브랜치**
- 작업은 `bigdata` 브랜치에서 하고, 게시 허락을 받으면 `origin/main`으로 fast-forward 푸시한다(`git push origin bigdata:main`). 로컬 `main`은 오래전 상태(`origin/main`보다 83커밋 뒤)라 쓰지 않는다
- **`main`에 푸시하면 `.github/workflows/ci.yml`이 전체 테스트 뒤 두 사이트에 자동 게시한다.** `TODO.md`, `README.md`, `docs/**`만 바꾼 커밋은 CI를 건너뛴다
- 게시 확인: `https://api.github.com/repos/Hiri-kor/ipe-study-2027/actions/runs?branch=main&per_page=1`로 실행 상태를 보고, 두 주소의 `/assets/changelog.js`·`/bigdata/changelog.js` 버전을 curl로 확인한 뒤 `TODO.md`에 적는다
- CI가 실패하면: 작업 로그는 로그인이 필요하지만, 브라우저 테스트의 실패한 검사 이름은 `…/actions/runs/<실행 id>/jobs`에서 실패한 작업의 `id`를 찾아 `https://api.github.com/repos/Hiri-kor/ipe-study-2027/check-runs/<작업 id>/annotations`로 볼 수 있다(`tests/lib.js`의 `reporter`가 `::error`로 출력)

**최근 작업(2026-12-26 ~ 12-27, 버전 -9 ~ -19)** — 자세한 기록은 `TODO.md` 아래쪽
- 정처기 실기를 455 → 656문제로 늘림. 방법: 실기 단답의 정답(`ans`)과 문제 글에 기출 단골 용어가 몇 번 나오는지 세어, 0~1개인 묶음을 필기 본문 근거로 채움
  - 채운 묶음: 5.1(결합도·응집도·UML 관계·다이어그램·SOLID, 통합·인터페이스·화면·서버·빌드·테스트 용어), 2.2(트랜잭션·회복·병행 제어·RAID, 트리거·프로시저·3단계 스키마·파티셔닝·OLAP·ETL·NoSQL), 5.2(OSI 계층·프로토콜·오류 제어·장비, DoS·피싱·악성 코드·접근 통제·시큐어 코딩·암호), 5.4 신설(페이지 교체·스케줄링·서브넷·chmod 계산, 메모리 배치·디스크 스케줄링), 2.1(개발 모형·애자일·비용 산정·일정·CMMI·품질 표준)
  - 페이지마다 새 h2(주제)나 h3 "한 줄 정리" 표를 붙였고, 실기 1.1의 12개 영역 표에서 해당 페이지로 링크
- 빅분기 실기 제1유형 +8, 제3유형 +8(검정 순서 표 보강)
- 옮기기(`move.js`): 새 창이 옛 창의 `move-ack`를 받을 때까지 `move-done`을 다시 보내게 고침(CI의 간헐 실패 원인)
- `check.js`의 changelog 버전 비교를 숫자로(-10 > -9)
- 2026-12-27(버전 2026.12.27, 사용자가 네 후보를 모두 고름): 정처기 실기 4.2 +21(관계대수·정규화 계산, 본문 새 h2), 5.3 약술형 +20(최근 단답 주제), C·Java·Python 코드 +8씩(본문 패턴 표에 근거 줄), 기존 약술형 3문제(#16·#17·#18) 키워드에 모범 답안의 표기를 더함. 빅분기 제2유형 +10(가상 데이터 10종, 문제마다 새 전처리 함정, 3.1 "데이터에서 먼저 볼 것" 표 보강)
  - `tests/code.js`가 `[학생]`처럼 표 이름으로 시작하는 코드와 `⋉ ⟕ ⟖ ⟗`도 관계대수(실행하지 않음)로 본다. 그 전에는 이런 코드를 Python으로 실행해 실패했다
- 2026-12-27(버전 2026.12.27-2, 사용자 요청 "개념 노트 미흡한 점"): 정답 용어가 본문에 없는 곳을 찾아 정처기 필기 본문 보강(4.2.2 블록 암호 운용 모드, 4.3.1 DRDoS·크리덴셜 스터핑, 4.1.3 스케일 업·아웃·핫 스왑·페일오버, 4.1.1 RFID, 4.1.2 IaC·과적합, 3.3.3 Docker 명령·Docker Hub·httpd.conf, 3.1.3 스프링 배치 구성·청크 지향 처리, 3.1.1 스테이징 서버, 2.5.2 병행 전환·원복, 2.4.2 파티션 인덱스, 1.2.2 웹 접근성, 1.4.2 송수신 전문, 1.9.1 교환 데이터 형식, 2.4.4 반정규화 절차, 25010 2023 개정 메모). 실기 4.1에 새 h2 둘(결과 행 수 계산, 자주 나오는 조건과 함정 — 값은 SQLite로 계산), 3.1 C 추적 요령 보강(예시는 컴파일해 확인). 표기: "정보 공학 서버 가상화" → "서버 가상화", N-NASH에 N-Hash 병기, 필기 문제의 세그멘테이션 → 세그먼테이션. 빅분기는 같은 점검에서 빈 곳이 없었음
- 2026-12-27(버전 2026.12.27-3·-4): 필기 2.1.2 NULL 처리 함수, 4.3.2 오탐·미탐 본문. 실기 4.1 SQL +11(49 → 60), 새 본문 개념마다 필기 +11
- **다음 후보**: 문제 수가 적은 곳은 정처기 실기 5.4 계산(38), 빅분기 제3유형(39).
 진행 전에 사용자에게 후보를 먼저 제안할 것

---

## 2. 만들지 않기로 한 것 (다시 제안하지 말 것)

- 올린 문제에 그림(이미지) 첨부
- 화면 낭독기 전용 추가 안내
- 빅분기 실기 단답형(`key` 영역)
- 브라우저 안에서 Python 실행 / R 풀이
- 랜덤 풀기에 섞인 형식(정처기 필기 단답, 실기 객관식) 걸러내기 — 안내 문구만 둠

---

## 3. 반드시 지킬 규칙

1. **허락**: 답변·커밋 메시지는 한국어. 커밋 메시지·PR에 Claude 귀속 줄(`Co-Authored-By: Claude ...`)을 넣지 않는다. **요청받지 않은 일(검증 실행, 추가 수정, 파일 생성, 다운로드)은 먼저 묻는다. `main` 푸시·게시·`firestore.rules` 배포는 매번 허락받는다.**
2. **바꾸면 안 되는 값**: 저장 키 `ipe2027-study-v1`·`bigdata2027-study-v1`, Firestore 경로 `users/{uid}`·`users/{uid}/exams/bigdata`, 문제 id(`페이지id#순번`). **새 문제는 `quiz` 배열 끝에만 붙인다**(가운데 넣으면 기존 기록이 다른 문제로 옮겨 간다)
3. **코드**: 무빌드 ES5(화살표 함수·`(?<!)` 정규식 금지 — 옛 Safari), 새 런타임 라이브러리 금지. 공통 코드에 시험 이름(`정보처리|정처기|큐넷|빅분기`)을 쓰지 않는다(`check.js`가 막음)
4. **데이터**: 본문·코드는 `R\`...\``, 그 안에 백틱·`${` 금지, 본문 `<`는 `&lt;`. SVG는 `.fig` 규칙만 쓰고 색을 직접 적지 않으며 `role="img"`와 10자 이상 `aria-label`
5. **문제 형식**(`tests/check.js`가 확인)
   - 객관식 `{ q, o, a, e }`: 해설 40자 이상, 해설에 보기 번호("②번은") 금지, 정답 보기만 유난히 길면 안 됨(10자 이상이면서 다른 보기의 가장 긴 것의 1.4배 이상)
   - 단답 `{ type: 'short', q, code?, ans: [...], e }`: 해설 20자 이상. 정답 표기는 여러 개 넣는다(채점은 띄어쓰기·구두점·대소문자를 무시, 코드 출력 문제는 그대로 비교)
   - 빅분기 제1·3유형 `{ type: 'task', q, files, parts: [{ q, kind: 'num'|'text', ans, tol? }], model, e }`: `model`은 `parts` 순서대로 한 줄씩 출력한다. 실기 모의고사 배점이 제1유형 10점·제3유형 15점이라 제3유형은 소문항 3개(5점씩)
   - 빅분기 제2유형 `{ type: 'project', q, files, answer, goal: { metric, min|max }, checks: [{ t, pts }], model, e }`: 체크리스트 합 40점, `result.csv`로 시작하는 형식 항목 1개와 `정답 파일과 비교한`으로 시작하는 점수 항목 1개가 꼭 있어야 한다(내 예측 파일을 고르면 이 두 항목을 자동으로 고름). 기준값은 모범 코드 점수보다 조금 낮게
6. **캐시·기록**: 파일을 더하거나 빼면 `index.html`/`bigdata/index.html`과 `sw.js`/`bigdata/sw.js`의 `core`·`version`을 함께 고친다. 게시 전 `assets/changelog.js`·`bigdata/changelog.js` 맨 위에 새 버전(같은 날 두 번째부터 `-2`, `-3` …). 한 일은 `TODO.md`에 바로 적는다

---

## 4. 이 PC(Windows)에서 도구 쓰는 법

설치는 하지 않았고, 모두 저장소 밖 `C:\Users\child\.venvs\`에 받아 둔 것(2026-12-26 사용자 허락). 시스템 PATH는 바꾸지 않았다.

| 도구 | 위치 | 쓰는 곳 |
|---|---|---|
| Python 3.11 가상환경(pandas·scikit-learn·scipy·statsmodels, `tests/bigdata/requirements.txt`) | `C:/Users/child/.venvs/gisa-bigdata/Scripts/python.exe` | `tests/bigdata/verify.py`, `make_data.py` |
| C 컴파일러(ziglang 패키지의 `zig cc`) | 같은 가상환경의 `python -m ziglang cc` | `tests/code.js`의 C 문제 |
| JDK 25 | `C:/Users/child/.venvs/jdk-25/bin` | `tests/code.js`의 Java 문제, `tests/rules.js`(Firestore 에뮬레이터) |

Git Bash에서:

```bash
PY=/c/Users/child/.venvs/gisa-bigdata/Scripts/python.exe
export PATH="/c/Users/child/.venvs/jdk-25/bin:$PATH" CC="$PY -m ziglang cc"

npm run test:quick                                  # 빠른 검사(Node만)
STRICT=1 node tests/code.js                         # C·Java·Python 코드 문제를 실제로 실행
PYTHONIOENCODING=utf-8 $PY tests/bigdata/verify.py  # 빅분기 데이터 재생성 비교, 모범 코드 출력·기준 성능
JOBS=8 bash tests/run-par.sh                        # 전부(브라우저 테스트 포함, 약 2분)
```

- PowerShell은 실행 정책 때문에 `npm`이 막힐 수 있다 → `node tests/run-all.js`(빠른 검사: `$env:QUICK='1'; node tests/run-all.js`) 또는 Git Bash
- `CC`·JDK가 없으면 `code.js`는 C·Java를, `rules.js`는 통째로 건너뛴다(GitHub Actions에서는 모두 돈다). `STRICT=1`이면 건너뛰지 않고 실패한다
- `pull` 뒤에는 `npm install`(설치된 `puppeteer-core`가 `package-lock.json`과 다르면 `tests/lib.js`가 멈춘다)

---

## 5. 문제를 더할 때

- **근거**: 그 페이지 본문에 있는 내용으로만 낸다. 기존 문제와 묻는 것이 겹치지 않게 먼저 그 페이지 문제를 전부 읽는다
- **정처기 코드 문제**(C·Java·Python): 답은 손으로 계산하지 말고 `STRICT=1 node tests/code.js`로 실제 출력과 맞춘다
- **정처기 SQL 결과 문제**(`p-4-*`에서 "결과"를 묻는 단답): `node tests/sql.js`가 실기 4.1 본문의 예제 테이블로 실행해 비교한다. 관계대수처럼 SELECT가 아닌 것은 자동 검사 대상이 아니므로 sqlite나 파이썬으로 따로 계산해 확인한다. 표·관계대수 코드는 `[학생]`처럼 표 이름으로 시작하거나 `π σ ÷ ⋈ ⋉ ⟕ ⟖ ⟗`가 있어야 `code.js`가 실행하지 않고 넘어간다
- **코드 출력이 여러 줄**이면 `ans`의 첫 값은 실제 출력과 글자까지 같게 줄바꿈(`\n`)을 넣는다(`code.js`가 첫 값은 그대로 비교). 한 줄로 쓴 표기는 둘째 값으로 둔다
- **약술형**(`essay`): `keys`의 각 항목(`|`로 나눈 표기 중 하나)이 `model`에 들어 있어야 "모범 답안과 비교"에서 모범 답안이 키워드를 모두 맞힌 것으로 보인다
- **빅분기 계산 객관식**: `tests/bigdata/calc.js`에 문제 id별 계산식을 적는다
- **빅분기 실기**: 새 데이터는 `make_data.py`에 데이터마다 따로 시드를 줘서 붙인다(기존 CSV가 한 글자도 바뀌지 않아야 `verify.py`가 통과). 해설의 비교 숫자(예: "floor를 나누지 않으면 6.03")도 실제로 돌려 확인한다. 제2유형 함정은 처리했을 때와 안 했을 때 점수를 먼저 재 보고, 기준값이 둘 사이에 오게 정한다. 랜덤 포레스트는 특성의 -999 같은 특수값, 순서 있는 범주의 원-핫 인코딩, 범위가 겹치지 않는 단위 섞임을 스스로 구별해 점수가 거의 안 바뀐다(2026-12-27 실험)
- 같은 시험 안에서 문제 글(+코드)이 글자까지 같은 문제는 `check.js`가 막는다. 필기에 있는 개념을 실기 단답으로 낼 때는 상황을 주고 답을 쓰게 바꾼다
- 문제를 더하면 `README.md`와 이 문서의 문제 수도 고친다
- **빈 곳 찾기**: 실기 단답의 `ans`+문제 글에서 용어별 등장 횟수를 세어 0~1개인 묶음을 고른 뒤, 필기 본문에서 그 용어가 있는 줄을 뽑아 근거로 삼는다
- **본문 빈 곳 점검**: 단답 `ans`와 객관식 정답 보기(짧은 용어만, "아닌 것" 문제는 빼기)가 그 쪽 `html`에 있는지 본다. 태그를 지우고 **공백을 모두 뺀 글**에서 찾아야 하고, 한 번 걸린 용어는 핵심 낱말("정의 기능" → "정의")로 다시 찾아 본다. 그대로 맞대면 "원인-효과/원인-결과", "Docker/docker"처럼 표기만 다른 것이 대부분 잘못 걸린다

- **채점 확인**: 새 단답마다 허용 답안이 모두 `GRADE.short(문제, 답)`으로 정답인지, 짝 용어(예: ARP↔RARP, MAC↔DAC)와 순서를 바꾼 빈칸 답이 오답인지 `tests/lib.js`의 `GRADE`로 확인한다. 계산 문제는 파이썬으로 다시 계산한다

---

## 6. 끝낼 때 확인 순서

1. `node tests/check.js`, `npm run test:quick`
2. 바꾼 곳에 맞는 검사: 코드 문제 `code.js`, SQL `sql.js`, 빅분기 실기 `verify.py`, 화면 `bigdata-e2e.js` 등
3. `JOBS=8 bash tests/run-par.sh` 전부 통과
4. 코드를 옮기거나 나눌 때: `node tests/snapshot.js save` → 고친 뒤 `compare` 차이 0
5. changelog 두 개, `README.md`, `TODO.md` 갱신 → `bigdata` 브랜치에 커밋
6. **사용자에게 바뀐 내용을 요약하고 `main` 푸시(자동 게시) 허락을 받는다** → 푸시 → Actions 15개 작업 통과와 두 주소의 버전 확인 → `TODO.md`에 게시 확인 기록

---

## 7. 사용자가 직접 확인해야 하는 것

- [ ] 새 주소에서 실제 Google 계정으로 PC ↔ 휴대폰 로그인·동기화·로그아웃 때 기기 기록 삭제
- [ ] 실제 Google Colab에서 빅분기 "Colab용 코드 복사" 실행
- [ ] 이기적 CBT 실제 결과 화면 복사본을 얻으면 `assets/import.js` 해석 규칙 보완
