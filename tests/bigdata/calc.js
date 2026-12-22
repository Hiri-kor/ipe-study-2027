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
  // 3과목 빅데이터 모델링
  's3-1-1#2': () => 1 - 50 / 200,                         // 결정계수
  's3-1-1#5': () => 3 + 2 * 4,                            // 회귀식 예측값
  's3-1-1#6': () => 4 - 1,                                // 더미변수 수
  's3-1-1#9': () => 0.8 / (1 - 0.8),                      // 오즈
  's3-1-2#1': () => 1 - (0.4 ** 2 + 0.6 ** 2),            // 지니지수
  's3-1-2#2': () => -2 * 0.5 * Math.log2(0.5),            // 엔트로피
  's3-1-2#6': () => 1 * 0.5 + 2 * -0.25 + 0.1,            // 가중합
  's3-1-3#0': () => 3 / 10,                               // 지지도
  's3-1-3#1': () => (3 / 10) / (5 / 10),                  // 신뢰도 A → B
  's3-1-3#2': () => (3 / 10) / ((5 / 10) * (4 / 10)),     // 향상도
  's3-1-3#5': () => Math.hypot(4 - 1, 6 - 2),             // 유클리드 거리
  's3-1-3#6': () => Math.abs(4 - 1) + Math.abs(6 - 2),    // 맨해튼 거리
  's3-1-3#10': () => (5 - 2) / Math.max(2, 5),            // 실루엣 계수
  's3-1-4#0': () => 40 * 50 / 100,                        // 기대빈도
  's3-1-4#1': () => (3 - 1) * (4 - 1),                    // 자유도
  's3-1-4#4': () => (20 / 100) / (10 / 100),              // 상대위험도
  's3-1-4#5': () => (20 / 80) / (10 / 90),                // 오즈비
  's3-1-5#6': () => 0.6 * 0.1 / (0.6 * 0.1 + 0.4 * 0.2),  // 베이즈 사후확률
  's3-1-6#0': () => (32 - 5 + 2 * 0) / 1 + 1,             // 합성곱 출력 크기
  's3-1-6#1': () => (7 - 3 + 2 * 0) / 2 + 1,              // 합성곱 출력 크기(스트라이드 2)
  's3-1-6#10': () => 4 / (5 * 4 / 2),                     // 연결망 밀도
};

let errors = 0;
const err = (...a) => { errors++; console.log('ERR', ...a); };
const num = s => {
  const t = String(s).replace(/<[^>]+>/g, '').replace(/,/g, '').trim();
  const m = t.match(/^(-?\d+(?:\.(\d+))?)\s*(%?)/);
  return m ? { v: Number(m[1]), dec: m[2] ? m[2].length : 0, pct: !!m[3] } : null;
};
// 자릿수 dec의 마지막 자리 반 칸보다 가까우면 같다(0.43 ↔ 3/7). 정답 보기는 자기 자릿수로,
// 다른 보기는 정답 보기와 자기 자릿수 중 더 긴 쪽으로 비교한다(정답 4.5일 때 보기 5, 정답 0.48일 때 보기 0.5는 다름)
const same = (x, o, dec = o.dec) => Math.abs(x - o.v) < 0.5 * 10 ** -dec - 1e-12;

const qs = new Map(allQuestions(loadIPE(path.join(ROOT, 'bigdata'))).map(q => [q.id, q]));
for (const [id, f] of Object.entries(CALC)) {
  const q = qs.get(id);
  if (!q) { err('없는 문제', id); continue; }
  if (!Array.isArray(q.o)) { err('객관식이 아님', id); continue; }
  const x = f(), opts = q.o.map(num);
  if (opts.some(o => !o)) { err('숫자가 아닌 보기', id, JSON.stringify(q.o)); continue; }
  if (!same(x, opts[q.a])) err('계산 결과 ≠ 정답 보기', id, x, '정답 보기', q.o[q.a]);
  opts.forEach((o, i) => { if (i !== q.a && same(x, o, Math.max(o.dec, opts[q.a].dec))) err('다른 보기도 계산 결과와 같음', id, q.o[i]); });
  if (process.env.VERBOSE) console.log('ok', id, x, q.o[q.a]);
}
console.log(errors ? `[calc] ${errors}개 오류` : `[calc] 통과 (계산 문제 ${Object.keys(CALC).length}개)`);
if (errors) process.exitCode = 1;
