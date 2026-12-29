// 테스트 공용 도구
const fs = require('fs'), path = require('path'), vm = require('vm'), http = require('http');

const ROOT = path.resolve(__dirname, '..');

// index.html이 불러오는 순서대로 데이터 스크립트(core.js, data/*)를 실행해 IPE 객체를 얻는다.
function dataScripts(root = ROOT) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  return [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
}
function loadIPE(root = ROOT) {
  const ctx = {}; vm.createContext(ctx);
  for (const s of dataScripts(root).filter(s => s.startsWith('data/') || s.endsWith('core.js'))) vm.runInContext(fs.readFileSync(path.join(root, s), 'utf8'), ctx, { filename: s });
  return ctx.IPE;
}
// 시험 설정(window.EXAM). 정처기는 assets/exam-ipe.js, 빅분기는 bigdata/exam.js
function loadExam(file = 'assets/exam-ipe.js') {
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx, { filename: file });
  return ctx.window.EXAM;
}
// 서비스 워커(sw.js)가 startSW에 넘기는 설정 { prefix, version, core, skip }
function loadSW(file = 'sw.js') {
  let got; const ctx = { importScripts() {}, startSW(o) { got = o; } }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx, { filename: file });
  return got;
}
// 앱(assets/app.js)이 IPEImport.setup에 넘기는 과목 목록과 같은 모양
const subjectList = (IPE = loadIPE()) => IPE.subjects.map(s => ({ id: s.id, name: s.kind === 'written' ? `${s.no}과목 ${s.title}` : '실기' }));
// 모든 문제를 { id, page, subject, ...문제 } 목록으로
function allQuestions(IPE) {
  const out = [];
  for (const s of IPE.subjects) for (const m of s.majors) for (const sub of m.subs) {
    const pid = `${s.id}-${m.no}-${sub.no}`;
    (sub.quiz || []).forEach((q, i) => out.push(Object.assign({ id: `${pid}#${i}`, pid, sid: s.id, sub }, q)));
  }
  return out;
}
// 채점 규칙(assets/grade.js). 화면과 같은 코드로 확인한다
const GRADE = (() => { const c = {}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/grade.js'), 'utf8'), c); return c.IPEGrade; })();

// Chrome 경로: CHROME_PATH 환경변수 → 흔한 설치 위치
function chromePath() {
  const cands = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  return cands.find(p => p && fs.existsSync(p));
}
async function launch(opts = {}) {
  let puppeteer;
  try { puppeteer = require('puppeteer-core'); } catch (e) { throw new Error('puppeteer-core가 없습니다. 저장소 폴더에서 npm install 을 실행하세요.'); }
  // pull로 package-lock.json이 바뀌었는데 설치본이 옛것이면 엉뚱한 오류(Session with given id not found 등)가 나므로 먼저 알린다
  const want = ((JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8')).packages || {})['node_modules/puppeteer-core'] || {}).version;
  const have = require('puppeteer-core/package.json').version;
  if (want && have !== want) throw new Error(`puppeteer-core ${have}이(가) 설치되어 있지만 package-lock.json은 ${want}입니다. 저장소 폴더에서 npm install 을 실행하세요.`);
  const executablePath = chromePath();
  if (!executablePath) throw new Error('Chrome을 찾지 못했습니다. CHROME_PATH 환경변수로 chrome 실행 파일 경로를 알려 주세요.');
  return puppeteer.launch(Object.assign({ executablePath, headless: true }, opts));
}

// 정적 파일 서버(서비스 워커·PWA 테스트용). port 0이면 빈 포트를 고른다.
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
// rewrite(경로, 글): 글을 바꿔 보낼 때만(예: 주소 설정을 로컬 서버로). undefined를 돌려주면 파일 그대로
function serve(root = ROOT, port = 0, rewrite = null) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(root, path.normalize(p).replace(/^([\\/])+/, ''));
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      const changed = rewrite && rewrite(p, fs.readFileSync(f, 'utf8'));
      if (changed !== undefined && changed !== null) res.end(changed); else fs.createReadStream(f).pipe(res);
    });
    srv.listen(port, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${srv.address().port}/`, close: () => new Promise(r => srv.close(r)) }));
  });
}

// 간단한 결과 집계
// GitHub Actions에서는 실패한 검사를 ::error:: 줄로도 내보낸다. 그러면 로그인하지 않아도 공개 API(check-runs/<id>/annotations)로 어느 검사가 실패했는지 볼 수 있다
function reporter(name) {
  let fails = 0, passes = 0;
  const gha = msg => String(msg).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A').slice(0, 900);
  // 검사가 실패한 것이 아니라 테스트가 도중에 멈췄을 때도(console.error(오류) 뒤 끝남) 까닭과 줄 번호를 남긴다. 없으면 'exit code 1'로만 보인다
  if (process.env.GITHUB_ACTIONS) { const ce = console.error; console.error = (...a) => { a.forEach(e => { if (e instanceof Error) console.log(`::error title=${name}::${gha(e.stack)}`); }); ce(...a); }; }
  return {
    ok(cond, msg) {
      if (cond) passes++; else fails++;
      if (!cond || process.env.VERBOSE) console.log((cond ? 'PASS ' : 'FAIL ') + msg);
      if (!cond && process.env.GITHUB_ACTIONS) console.log(`::error title=${name}::${gha(msg)}`);
    },
    done() { console.log(`[${name}] ${passes} 통과` + (fails ? `, ${fails} 실패` : '')); if (fails) process.exitCode = 1; return fails; }
  };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fileUrl = (root = ROOT) => 'file:///' + root.replace(/\\/g, '/') + '/index.html';

// act()가 화면을 새로고침한 뒤 새 화면이 다 뜰 때까지 기다린다. waitForNavigation은 history.replaceState로 주소만 바뀌어도 끝나서, 느린 기계에서는 뜨는 중인 화면을 보게 된다
async function reloaded(page, act) {
  await page.evaluate(() => { window.__before = true; });
  await act();
  await page.waitForFunction(() => !window.__before && document.readyState === 'complete', { timeout: 15000 });
}
module.exports = { ROOT, dataScripts, loadIPE, loadExam, loadSW, subjectList, allQuestions, GRADE, chromePath, launch, serve, reporter, reloaded, sleep, fileUrl };
