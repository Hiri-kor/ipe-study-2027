// 목차가 공식 출제기준과 같은지 비교: 과목·주요항목·세부항목·세세항목 이름과 순서
// 정처기는 tests/fixtures/qnet-2027.js(큐넷 출제기준 뷰어), 빅분기는 tests/fixtures/dataq-2027.js(데이터자격검정 누리집)에서 옮겨 적은 것
// 세부항목 하나를 여러 페이지로 나눈 경우(of = 공식 번호, part = 나눈 순서)는 합쳐서 비교한다.
// 사용: node tests/criteria.js
const path = require('path');
const { ROOT, loadIPE } = require('./lib');
const n = s => s.replace(/\s/g, '');
let diffs = 0;
const d = (...a) => { diffs++; console.log('DIFF', ...a); };
// 나눈 페이지를 공식 세부항목 단위로 합친다
function official(subs, at) {
  const out = [];
  subs.forEach(u => {
    const no = u.of || u.no, last = out[out.length - 1];
    if (u.of && last && last.no === no) {
      if (u.part !== last.part + 1) d(at, `${u.no}번째 페이지`, '나눈 순서(part)', u.part);
      if (n(u.title) !== n(last.title)) d(at, `${u.no}번째 페이지`, '나눈 페이지끼리 이름이 다름', u.title);
      last.topics = last.topics.concat(u.topics || []); last.part = u.part;
    } else {
      if (no !== out.length + 1) d(at, `${u.no}번째 페이지`, '공식 세부항목 번호', no);
      if (u.of && u.part !== 1) d(at, `${u.no}번째 페이지`, '나눈 첫 페이지의 part는 1', u.part);
      out.push({ no, title: u.title, topics: (u.topics || []).slice(), part: u.part });
    }
  });
  return out;
}
for (const [exam, dir, file] of [['정처기', '.', 'qnet-2027'], ['빅분기', 'bigdata', 'dataq-2027']]) {
  const IPE = loadIPE(path.join(ROOT, dir)), off = require(`./fixtures/${file}.js`);
  for (const [sid, [title, majors]] of Object.entries(off)) {
    const at = `${exam} ${sid}`, S = IPE.subjects.find(s => s.id === sid);
    if (!S) { d(at, '과목 없음'); continue; }
    if (n(S.title) !== n(title)) d(at, '과목명', S.title, '≠', title);
    if (S.majors.length !== majors.length) d(at, '주요항목 수', S.majors.length, '≠', majors.length);
    majors.forEach(([mt, subs], mi) => {
      const M = S.majors[mi], mat = `${at} ${mi + 1}`; if (!M) { d(at, '주요항목 없음', mt); return; }
      if (n(M.title) !== n(mt)) d(mat, '주요항목', M.title, '≠', mt);
      const U = official(M.subs, mat);
      if (U.length !== subs.length) d(mat, '세부항목 수', U.length, '≠', subs.length);
      subs.forEach(([st, tops], si) => {
        const u = U[si], id = `${mat}.${si + 1}`; if (!u) { d(mat, '세부항목 없음', st); return; }
        if (n(u.title) !== n(st)) d(id, '세부항목', u.title, '≠', st);
        if (!tops) return;   // 공식 세세항목이 없는 세부항목
        if (u.topics.length !== tops.length) d(id, '세세항목 수', u.topics.length, '≠', tops.length);
        else tops.forEach((t, ti) => { if (n(u.topics[ti]) !== n(t)) d(id, '세세항목', ti + 1, u.topics[ti], '≠', t); });
      });
    });
  }
}
console.log(diffs ? `[criteria] 공식 출제기준과 ${diffs}곳 다름` : '[criteria] 공식 출제기준과 완전히 일치');
if (diffs) process.exitCode = 1;
