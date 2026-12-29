// 코드가 있는 문제(C/Java/Python)를 실제로 컴파일·실행해 출력이 정답과 같은지 확인
// 사용: node tests/code.js
// 필요: C 컴파일러(CC 환경변수, 또는 gcc/clang/cc, 또는 pip로 설치한 ziglang), javac/java, python
//   예) CC="python -m ziglang cc" node tests/code.js
// 컴파일러가 없는 언어는 건너뛰고 알려 준다(STRICT=1이면 실패로 처리).
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync, spawnSync } = require('child_process');
const { loadIPE, allQuestions, GRADE } = require('./lib');

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ipe-code-'));
const has = (cmd, args) => { try { return spawnSync(cmd, args, { stdio: 'ignore', shell: false }).status === 0; } catch (e) { return false; } };
function findCC() {
  if (process.env.CC) return process.env.CC.split(' ').filter(Boolean);
  for (const c of ['gcc', 'clang', 'cc']) if (has(c, ['--version'])) return [c];
  for (const py of ['python', 'python3']) if (has(py, ['-m', 'ziglang', 'version'])) return [py, '-m', 'ziglang', 'cc'];
  return null;
}
const PY = ['python', 'python3'].find(p => has(p, ['--version']));
const tools = { c: findCC(), java: has('javac', ['-version']) && has('java', ['-version']), py: PY };

const langOf = code => /#include/.test(code) ? 'c' : /public class|System\.out/.test(code) ? 'java' : /^\s*(SELECT|UPDATE|DELETE|INSERT|CREATE|WITH)\b/i.test(code) ? 'sql' : /[πσ÷⋈⋉⟕⟖⟗]/.test(code) || /^\s*\[[^\]\s]+\]\s/.test(code) ? 'ra' : 'py';   // [학생]처럼 표 이름으로 시작하면 표
let bad = 0, ran = 0;
const skipped = {};
// E2E_PART=1~4(tests/run-par.sh의 code:1~code:4)면 네 문제에 하나씩만 돌린다. 없으면 전부
const PART = +process.env.E2E_PART || 0;
for (const q of allQuestions(loadIPE()).filter(q => q.code).filter((q, i) => !PART || i % 4 === PART - 1)) {
  const code = q.code.replace(/^\n/, '');
  const lang = langOf(code);
  if (lang === 'sql') continue;   // SQL은 tests/sql.js가 실행
  if (lang === 'ra') continue;    // 표와 관계대수식(π·σ·÷·⋈·⋉·⟕·⟗)은 코드가 아님. 문제를 더할 때 sqlite로 계산해 확인
  if (!tools[lang]) { skipped[lang] = (skipped[lang] || 0) + 1; continue; }
  const d = path.join(work, q.id.replace(/[#]/g, '_')); fs.mkdirSync(d, { recursive: true });
  let out;
  try {
    if (lang === 'c') {
      const exe = path.join(d, process.platform === 'win32' ? 'm.exe' : 'm');
      fs.writeFileSync(path.join(d, 'm.c'), code);
      const [cc, ...pre] = tools.c;
      execFileSync(cc, [...pre, '-std=c99', '-o', exe, path.join(d, 'm.c')], { stdio: 'pipe' });
      out = execFileSync(exe, { timeout: 5000 }).toString();
    } else if (lang === 'java') {
      fs.writeFileSync(path.join(d, 'Main.java'), code);
      execFileSync('javac', ['-encoding', 'UTF-8', path.join(d, 'Main.java')], { stdio: 'pipe' });
      out = execFileSync('java', ['-Dfile.encoding=UTF-8', '-cp', d, 'Main'], { timeout: 5000 }).toString();
    } else {
      fs.writeFileSync(path.join(d, 'm.py'), code);
      out = execFileSync(PY, ['-I', path.join(d, 'm.py')], { timeout: 5000, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }).toString();
    }
  } catch (e) { out = 'ERROR ' + String(e.stderr || e.message).slice(0, 300); }
  ran++;
  out = out.replace(/\r/g, '').replace(/\n$/, '');
  const expected = q.type === 'short' ? q.ans : [q.o[q.a]];
  // 첫 번째 정답(화면에 "정답"으로 보이는 값)은 실제 출력과 글자 그대로 같아야 하고, 나머지는 채점 규칙(IPEGrade.short)으로 같으면 된다.
  // 단답 정답은 한 줄 입력칸에 쓰므로 여러 줄 출력을 띄어쓰기로 잇는다(tests/check.js)
  const exact = expected[0] === out || (q.type === 'short' && expected[0] === out.replace(/\n/g, ' ')), loose = GRADE.short({ q: q.q, code, ans: expected }, out);
  if (!exact) { bad++; console.log('DIFF ' + lang.padEnd(5) + q.id.padEnd(12) + JSON.stringify(out) + '  정답 ' + JSON.stringify(expected) + (loose ? '  (채점은 통과)' : '')); }
  else if (process.env.VERBOSE) console.log('OK   ' + lang.padEnd(5) + q.id);
}
fs.rmSync(work, { recursive: true, force: true });
const sk = Object.entries(skipped).map(([l, n]) => `${l} ${n}문제`).join(', ');
console.log(`[code] ${ran}문제 실행, ${bad ? bad + '개 불일치' : '모두 일치'}` + (sk ? ` · 컴파일러가 없어 건너뜀: ${sk}` : ''));
if (bad || (sk && process.env.STRICT)) process.exitCode = 1;
