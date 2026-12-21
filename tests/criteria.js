// 목차가 큐넷 공식 출제기준(2027.1.1~2029.12.31)과 같은지 비교: 과목·주요항목·세부항목·세세항목 이름과 순서
// 공식 목록은 tests/fixtures/qnet-2027.js (큐넷 출제기준 뷰어에서 옮겨 적은 것)
// 사용: node tests/criteria.js
const { loadIPE } = require('./lib');
const off = require('./fixtures/qnet-2027.js');
const IPE = loadIPE();
const n = s => s.replace(/\s/g, '');
let diffs = 0;
const d = (...a) => { diffs++; console.log('DIFF', ...a); };
for (const [sid, [title, majors]] of Object.entries(off)) {
  const S = IPE.subjects.find(s => s.id === sid);
  if (!S) { d(sid, '과목 없음'); continue; }
  if (n(S.title) !== n(title)) d(sid, '과목명', S.title, '≠', title);
  if (S.majors.length !== majors.length) d(sid, '주요항목 수', S.majors.length, '≠', majors.length);
  majors.forEach(([mt, subs], mi) => {
    const M = S.majors[mi]; if (!M) { d(sid, '주요항목 없음', mt); return; }
    if (n(M.title) !== n(mt)) d(`${sid} ${mi + 1}`, '주요항목', M.title, '≠', mt);
    if (M.subs.length !== subs.length) d(`${sid} ${mi + 1}`, '세부항목 수', M.subs.length, '≠', subs.length);
    subs.forEach(([st, tops], si) => {
      const U = M.subs[si]; if (!U) { d(`${sid} ${mi + 1}`, '세부항목 없음', st); return; }
      const id = `${sid}-${mi + 1}-${si + 1}`;
      if (n(U.title) !== n(st)) d(id, '세부항목', U.title, '≠', st);
      const T = U.topics || [];
      if (T.length !== tops.length) d(id, '세세항목 수', T.length, '≠', tops.length);
      else tops.forEach((t, ti) => { if (n(T[ti]) !== n(t)) d(id, '세세항목', ti + 1, T[ti], '≠', t); });
    });
  });
}
console.log(diffs ? `[criteria] 공식 출제기준과 ${diffs}곳 다름` : '[criteria] 공식 출제기준과 완전히 일치');
if (diffs) process.exitCode = 1;
