# 테스트

문제를 추가하거나 화면을 고친 뒤 `npm test`로 전부 확인한다. 처음 한 번은 `npm install`(브라우저 테스트용 puppeteer-core 설치).

| 파일 | 확인하는 것 | 필요한 것 |
|---|---|---|
| `check.js` | 문법, 페이지 구조(h2 = 세세항목 칩), 태그 짝, 링크, 문제 형식, 서비스 워커 파일 목록 | Node |
| `criteria.js` | 목차가 큐넷 공식 출제기준(`fixtures/qnet-2027.js`)과 같은지 | Node |
| `code.js` | 코드 문제(C/Java/Python)를 실제로 실행해 정답과 같은지 | C 컴파일러, JDK, Python |
| `sql.js` | SQL 결과 문제를 실기 4.1 예제 테이블로 실행해 정답과 같은지 | Node 22.5 이상(내장 sqlite) |
| `e2e.js` | 브라우저 전체 동작(채점, 오답노트 규칙, 모의고사 저장·이어 풀기·번호판, 통계, 키보드, 다크 모드, 모바일) | Chrome |
| `pwa.js` | 웹 서버로 띄웠을 때 서비스 워커 등록, 오프라인 새로고침 | Chrome |
| `fonts.js` | 글꼴 CDN이 끊기거나 응답이 없을 때 바로 표시·가로 넘침 없음 | Chrome |

- `npm run test:quick` : 브라우저 없이 앞의 4개만
- `npm run serve` : http://127.0.0.1:8080 으로 사이트 띄우기(서비스 워커·로그인 등 파일로 열면 안 되는 기능 확인용)
- `VERBOSE=1` : 통과한 항목도 출력
- `node tests/e2e.js 폴더` : 화면 캡처를 그 폴더에 저장
- Chrome 위치가 다르면 `CHROME_PATH`, C 컴파일러는 `CC`로 지정 (예: `CC="python -m ziglang cc"`, `pip install ziglang`으로 설치 가능)

## 문제를 추가할 때 지킬 것

- 문제 id는 `페이지id#순번`이고 오답노트·통계가 이 id로 저장된다. **새 문제는 quiz 배열 끝에 추가**하고, 기존 문제를 지우거나 순서를 바꾸지 않는다.
- 코드 문제의 첫 번째 정답(`ans[0]`)은 실제 출력과 글자 그대로 같아야 한다(`code.js`가 확인).
- SQL 결과 문제는 문제 글에 "결과"를 넣고 SQL을 `<code>…</code>`나 `code`에 쓴다. 결과가 여러 행이면 정답을 "값 값, 값 값" 형식으로 쓴다.
