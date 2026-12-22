// verify.py가 읽는 빅분기 실기 작업형 문제 목록(JSON)과 Colab 주소.  사용: node tests/bigdata/dump-practical.js
const path = require('path');
const { ROOT, loadIPE, loadExam } = require('../lib');
const IPE = loadIPE(path.join(ROOT, 'bigdata')), items = [];
for (const s of IPE.subjects) {
  if (s.kind !== 'practical') continue;
  for (const m of s.majors) for (const u of m.subs) (u.quiz || []).forEach((q, i) => {
    if (q.type === 'task' || q.type === 'project') items.push(Object.assign({ qid: `${s.id}-${m.no}-${u.no}#${i}` }, q));
  });
}
process.stdout.write(JSON.stringify({ files: loadExam('bigdata/exam.js').files, items }));
