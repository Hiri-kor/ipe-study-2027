// 모든 테스트를 차례로 실행하고 요약한다.  사용: npm test  (또는 node tests/run-all.js)
// 브라우저 테스트(e2e·pwa·fonts)는 puppeteer-core와 Chrome이, 저장 규칙 테스트는 Java 25가 필요하다. QUICK=1이면 둘 다 건너뛴다.
const { spawnSync } = require('child_process');
const path = require('path');
const steps = [
  ['check', '데이터·구조 검사'],
  ['criteria', '공식 출제기준 대조'],
  ['code', '코드 문제 실행'],
  ['sql', 'SQL 문제 실행'],
  ['bigdata/calc', '빅분기 계산 문제'],
  ['grade', '실기 작업형 채점'],
  ['sync', '동기화 합치기 규칙'],
  ['import', '내 문제 해석기'],
  ['live-check', '게시 확인 스크립트'],
  ...(process.env.QUICK ? [] : [['e2e', '브라우저 전체 동작'], ['pwa', '오프라인 사용(PWA)'], ['fonts', '글꼴 CDN 장애'], ['sync-e2e', '로그인·동기화 화면'], ['mine-e2e', '내 문제 올리기 화면'], ['bigdata-e2e', '빅분기 화면'], ['study-e2e', '시험 직전 요약·헷갈림 표시'], ['keep-e2e', '기록 보호·처음 화면 바로가기'], ['flow-e2e', '풀이 흐름'], ['bigdata-pmock-e2e', '빅분기 실기 모의고사'], ['move-e2e', '주소 옮기기 화면'], ['rules', '저장 규칙(에뮬레이터)']])
];
const results = [];
for (const [name, label] of steps) {
  console.log(`\n=== ${label} (tests/${name}.js)`);
  const t0 = Date.now();
  const r = spawnSync(process.execPath, ['--no-warnings', path.join(__dirname, name + '.js')], { stdio: 'inherit' });
  results.push([label, r.status === 0, Math.round((Date.now() - t0) / 1000)]);
}
console.log('\n=== 요약');
for (const [label, okv, sec] of results) console.log(`${okv ? '통과' : '실패'}  ${label} (${sec}초)`);
const failed = results.filter(r => !r[1]).length;
console.log(failed ? `${failed}개 실패` : '모두 통과');
process.exitCode = failed ? 1 : 0;
