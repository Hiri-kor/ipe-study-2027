// 실기 작업형 채점(assets/grade.js) 확인.  사용: node tests/grade.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'assets', 'grade.js'), 'utf8'), ctx);
const G = ctx.IPEGrade;
let fail = 0, n = 0;
const num = (ans, tol) => ({ kind: 'num', ans: [].concat(ans), tol });
const text = ans => ({ kind: 'text', ans: [].concat(ans) });
function t(part, input, want) {
  n++;
  const got = G.part(part, input);
  if (got !== want) { fail++; console.log('FAIL', JSON.stringify(part), JSON.stringify(input), '기대', want, '결과', got); }
}
// docs/bigdata-plan.md 작업 7의 표
t(num('0.5'), '-0.5', false);
t(num('-0.5'), '0.5', false);
t(num('-0.5'), '-0.5', true);
t(num('0.85'), '8.5', false);
t(num('0.85'), '0.850', true);
t(num('0.85'), '.85', true);
t(num('0.85'), ' 0.85 ', true);
t(num('1234.5'), '1,234.5', true);
t(num('1234.5'), '1 234.5', true);
t(num('0.85'), '0.86', false);
t(num('0.85', 0.01), '0.86', true);
t(num('0.85', 0.01), '0.87', false);
t(num('0.85', 0.01), '0.84', true);
t(num('0.85'), '', false);
t(num('0.85'), '   ', false);
t(num('0.85'), null, false);
t(num('0.85'), '약 0.85', false);
t(num('0.85'), '85%', false);
t(num('0.85'), '0.85.1', false);
t(num('0'), '-0', true);
t(num('12'), '12.', true);
t(num('12'), '+12', true);
t(num('1500'), '1.5e3', true);
t(num('3'), 'Infinity', false);
t(num(['0.85', '85']), '85', true);   // 인정 답이 여럿
t(text('기각'), ' 기각 ', true);
t(text('기각'), '채택', false);
t(text('기각'), '', false);
t(text('H0 기각'), 'h0기각', true);
t(text(['기각', '귀무가설 기각']), '귀무가설 기각', true);
// 숫자 읽기
if (G.num('1,234.5') !== 1234.5 || !isNaN(G.num('85%')) || !isNaN(G.num(''))) { fail++; console.log('FAIL num()'); }
n++;
console.log(fail ? `[grade] ${fail}/${n} 실패` : `[grade] ${n}개 통과`);
if (fail) process.exitCode = 1;
