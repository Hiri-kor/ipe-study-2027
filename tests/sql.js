// SQL 결과 문제를 실제로 실행해 정답과 비교 (Node 22.5+ 내장 sqlite 사용)
// - 실기 4.1 페이지 본문의 예제 테이블(<table>)을 순서대로 아래 TABLES 이름으로 만든다.
// - SQL 페이지(p-4-*) 문제 중 "결과"를 묻고 SELECT 문이 있는 문제를 실행한다.
//   SQL은 문제 글의 <code>…</code> 또는 문제의 code 블록에서 가져온다. 여러 문장이면 앞 문장을 실행한 뒤 마지막 SELECT 결과를 본다.
// - "결과 행 수"를 묻는 문제는 행 개수를 비교한다.
// - 결과 형식: 한 행은 값을 공백으로, 여러 행은 ", "로 잇는다(예: "컴퓨터 3, 전자 2"). 채점 규칙(norm)으로 비교한다.
// 사용: node tests/sql.js
const { loadIPE, allQuestions, norm } = require('./lib');
let DatabaseSync;
try { ({ DatabaseSync } = require('node:sqlite')); } catch (e) { console.log('[sql] 이 Node에는 sqlite가 없어 건너뜀 (Node 22.5 이상 필요)'); process.exit(0); }

const TABLES = ['학생', '학과', '수강'];
const IPE = loadIPE();
const page = IPE.subjects.find(s => s.id === 'p').majors[3].subs[0];   // 실기 4.1
const unesc = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();

function buildDB() {
  const db = new DatabaseSync(':memory:');
  const tables = [...page.html.matchAll(/<table>([\s\S]*?)<\/table>/g)].map(m => [...m[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<t[hd]>([\s\S]*?)<\/t[hd]>/g)].map(c => unesc(c[1]))));
  tables.slice(0, TABLES.length).forEach((rows, ti) => {
    const [head, ...body] = rows, name = TABLES[ti];
    const isNum = head.map((_, ci) => body.every(r => r[ci] === 'NULL' || /^-?\d+(\.\d+)?$/.test(r[ci])));
    db.exec(`CREATE TABLE ${name} (${head.map((h, ci) => `${h} ${isNum[ci] ? 'NUMERIC' : 'TEXT'}`).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${name} VALUES (${head.map(() => '?').join(', ')})`);
    body.forEach(r => ins.run(...r.map((v, ci) => v === 'NULL' ? null : isNum[ci] ? Number(v) : v)));
  });
  return db;
}
const fmt = v => v === null ? 'NULL' : typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(4)) : String(v);

let ran = 0, bad = 0;
for (const q of allQuestions(IPE).filter(q => q.pid.startsWith('p-4-') && q.type === 'short' && /결과/.test(q.q))) {
  let sql = q.code ? q.code : ((q.q.match(/<code>([\s\S]*?)<\/code>/) || [])[1] || '');
  sql = unesc(sql);
  if (!/\bSELECT\b/i.test(sql)) continue;
  const stmts = sql.split(';').map(s => s.trim()).filter(Boolean);
  const db = buildDB();
  let out;
  try {
    stmts.slice(0, -1).forEach(s => db.exec(s));
    const rows = db.prepare(stmts[stmts.length - 1]).all();
    // "결과 행 수"를 묻는 문제는 행 개수를 본다
    out = /행\s*수/.test(q.q) ? String(rows.length) : rows.map(r => Object.values(r).map(fmt).join(' ')).join(', ');
  } catch (e) { out = 'ERROR ' + e.message; }
  db.close(); ran++;
  const okv = q.ans.some(a => norm(a) === norm(out));
  if (!okv) { bad++; console.log('DIFF ' + q.id.padEnd(10) + JSON.stringify(out) + '  정답 ' + JSON.stringify(q.ans) + '\n     ' + stmts.join('; ')); }
  else if (process.env.VERBOSE) console.log('OK   ' + q.id + '  ' + out);
}
console.log(`[sql] ${ran}문제 실행, ${bad ? bad + '개 불일치' : '모두 일치'}`);
if (bad) process.exitCode = 1;
