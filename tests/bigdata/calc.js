// 빅분기 계산 문제: 문제 id → 계산식. 계산 결과가 정답 보기와 같고, 다른 보기와는 다른지 확인한다.
// 사용: node tests/bigdata/calc.js
// 보기의 숫자는 쉼표·%를 빼고 읽는다(%가 붙은 보기는 식도 % 단위로 쓴다).
const path = require('path');
const { ROOT, loadIPE, allQuestions } = require('../lib');

const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const median = a => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const svar = a => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1); };

const CALC = {
  // 2과목 빅데이터 탐색
  's2-1-1#3': () => 50 + 1.5 * (50 - 20),                 // IQR 위쪽 경계
  's2-1-1#6': () => (80 - 70) / 5,                        // Z-점수
  's2-1-1#7': () => (30 - 10) / (60 - 10),                // 최소-최대 정규화
  's2-1-2#4': () => (5 + 3) / (5 + 3 + 2) * 100,          // 누적 기여율(%)
  's2-1-2#7': () => 1000 * 2 / (6 + 2 + 2),               // 평가용 건수
  's2-2-1#1': () => 12 / (3 * 5),                         // 피어슨 상관계수
  's2-2-1#4': () => median([2, 4, 4, 5, 7, 8]),           // 중앙값
  's2-2-1#6': () => 6 / 40 * 100,                         // 변동계수(%)
  's2-3-1#5': () => 10 * 0.3 * (1 - 0.3),                 // 이항분포 분산
  's2-3-1#6': () => 4,                                    // 포아송 분산 = λ
  's2-3-1#8': () => 2 ** 2 * 4,                           // V(2X + 3)
  's2-3-1#9': () => 12 / Math.sqrt(16),                   // 표준오차
  's2-3-2#3': () => svar([3, 5, 7]),                      // 표본분산(n − 1)
  's2-3-2#4': () => 50 + 1.96 * 10 / Math.sqrt(100),      // 95% 신뢰구간 위쪽 끝
};

let errors = 0;
const err = (...a) => { errors++; console.log('ERR', ...a); };
const num = s => {
  const t = String(s).replace(/<[^>]+>/g, '').replace(/,/g, '').trim();
  const m = t.match(/^(-?\d+(?:\.(\d+))?)\s*(%?)/);
  return m ? { v: Number(m[1]), dec: m[2] ? m[2].length : 0, pct: !!m[3] } : null;
};
// 보기의 마지막 자리 반 칸보다 가까우면 같다(51.96 ↔ 51.96, 2.67 ↔ 8/3). 딱 반 칸이면 다르다(4.5 ↔ 5)
const same = (x, o) => Math.abs(x - o.v) < 0.5 * 10 ** -o.dec - 1e-12;

const qs = new Map(allQuestions(loadIPE(path.join(ROOT, 'bigdata'))).map(q => [q.id, q]));
for (const [id, f] of Object.entries(CALC)) {
  const q = qs.get(id);
  if (!q) { err('없는 문제', id); continue; }
  if (!Array.isArray(q.o)) { err('객관식이 아님', id); continue; }
  const x = f(), opts = q.o.map(num);
  if (opts.some(o => !o)) { err('숫자가 아닌 보기', id, JSON.stringify(q.o)); continue; }
  if (!same(x, opts[q.a])) err('계산 결과 ≠ 정답 보기', id, x, '정답 보기', q.o[q.a]);
  opts.forEach((o, i) => { if (i !== q.a && same(x, o)) err('다른 보기도 계산 결과와 같음', id, q.o[i]); });
  if (process.env.VERBOSE) console.log('ok', id, x, q.o[q.a]);
}
console.log(errors ? `[calc] ${errors}개 오류` : `[calc] 통과 (계산 문제 ${Object.keys(CALC).length}개)`);
if (errors) process.exitCode = 1;
