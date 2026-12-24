// 게시된 파일이 이 커밋과 같은지 확인한다(GitHub Actions의 게시 단계 뒤에 실행).
// 게시 직후에는 옛 파일이 잠깐 올 수 있어, 다르면 기다렸다가 다시 비교한다. 끝까지 다르면 실패한다.
// 사용: node tests/live-check.js https://gisa-note.web.app [주소 …]
// 주소 없이 실행하면 가짜 서버로 이 스크립트 자체를 시험한다(npm test)
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const FILES = ['index.html', 'sw.js', 'assets/app.js', 'assets/mock.js', 'assets/mine.js', 'assets/core.js', 'assets/move.js', 'assets/changelog.js', 'bigdata/index.html', 'bigdata/sw.js'];
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function differs(url, want) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) return 'HTTP ' + r.status;
    const got = Buffer.from(await r.arrayBuffer());
    return got.equals(want) ? '' : `내용이 다름(${got.length} / ${want.length}바이트)`;
  } catch (e) { return String(e.cause || e.message || e); }
}
// 다른 파일만 골라 tries번까지 다시 비교하고, 끝까지 다른 것을 돌려준다
async function check(hosts, { tries = 12, wait = 10000, log = console.log } = {}) {
  let left = hosts.flatMap(h => FILES.map(f => ({ h, f })));
  for (let n = 1; ; n++) {
    await Promise.all(left.map(async x => { x.why = await differs(`${x.h}/${x.f}?v=${process.env.GITHUB_SHA || ''}-${n}-${Date.now()}`, fs.readFileSync(path.join(ROOT, x.f))); }));
    left = left.filter(x => x.why);
    if (!left.length || n >= tries) return left;
    log(`${n}번째 비교: ${left.length}개가 아직 다름(${left[0].h}/${left[0].f} ${left[0].why}). ${wait / 1000}초 뒤 다시 비교합니다.`);
    await sleep(wait);
  }
}

// 가짜 서버로 확인: 늦게 퍼지면 기다려 통과하고, 끝까지 다르거나 없으면 실패한다
async function selfTest() {
  let mode, hits; let bad = 0;
  const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
  const srv = http.createServer((q, r) => {
    const f = q.url.slice(1).split('?')[0], n = hits[f] = (hits[f] || 0) + 1;
    if (f === 'assets/app.js' && (mode === 'old' || (mode === 'late' && n < 3))) return r.end('옛 파일');
    if (f === 'sw.js' && mode === 'gone') { r.statusCode = 404; return r.end(); }
    r.end(fs.readFileSync(path.join(ROOT, f)));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const run = async m => { mode = m; hits = {}; return (await check(['http://127.0.0.1:' + srv.address().port], { tries: 4, wait: 5, log() {} })).map(x => x.f).join(); };
  ok(await run('same') === '' && hits['sw.js'] === 1, '같으면 한 번에 통과');
  ok(await run('late') === '' && hits['assets/app.js'] === 3 && hits['sw.js'] === 1, '늦게 퍼지면 다른 파일만 다시 비교해 통과');
  ok(await run('old') === 'assets/app.js' && hits['assets/app.js'] === 4, '끝까지 옛 파일이면 실패');
  ok(await run('gone') === 'sw.js', '파일이 없으면 실패');
  srv.closeAllConnections(); srv.close();
  console.log(bad ? `[live-check] ${bad}개 실패` : '[live-check] 4 통과');
  process.exitCode = bad ? 1 : 0;
}

(async () => {
  const args = process.argv.slice(2);
  if (!args.length) return selfTest();
  const left = await check(args);
  left.forEach(x => console.log(`다름 ${x.h}/${x.f} ${x.why}`));
  console.log(left.length ? `[live-check] ${left.length}개 파일이 이 커밋과 다릅니다` : `게시 확인 완료(주소 ${args.length}개, 파일 ${FILES.length}개씩)`);
  process.exitCode = left.length ? 1 : 0;
})();
