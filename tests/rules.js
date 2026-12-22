// 저장 규칙(firestore.rules)을 Firestore 에뮬레이터에 올려 실제 요청으로 확인한다. 실제 서버·계정에는 접속하지 않는다.
// 사용: node tests/rules.js   (Java 25 이상과 Firebase CLI 필요. Java가 없으면 건너뛰고, STRICT=1이면 실패)
const fs = require('fs'), os = require('os'), path = require('path'), net = require('net');
const { spawnSync } = require('child_process');
const { ROOT } = require('./lib');

const RULES = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
const PROJECT = 'demo-ipe-study';   // demo- 로 시작하면 CLI가 실제 프로젝트에 접속하지 않는다
const JAVA_MIN = 25, CLI = 'firebase-tools@16.0.1';

if (process.env.FIRESTORE_EMULATOR_HOST && process.argv[2] === 'run') run().catch(e => { console.error(e); process.exit(1); });
else launch().catch(e => { console.error(e); process.exit(1); });

// ── 에뮬레이터를 띄우고 그 안에서 이 파일을 다시 실행한다 ──
async function launch() {
  const v = spawnSync('java', ['-version'], { encoding: 'utf8' });
  const m = /version "(\d+)(?:\.(\d+))?/.exec((v.stderr || '') + (v.stdout || ''));
  const major = m ? (m[1] === '1' ? +m[2] : +m[1]) : 0;
  if (major < JAVA_MIN) {
    console.log(`[rules] 건너뜀: Java ${JAVA_MIN} 이상이 필요합니다(현재 ${major || '없음'}). GitHub Actions에서는 실행됩니다.`);
    process.exit(process.env.STRICT ? 1 : 0);
  }
  // 설정·로그가 저장소에 남지 않도록 임시 폴더에서 실행한다. 포트는 비어 있는 것을 고른다.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ipe-rules-'));
  const port = await new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
  fs.writeFileSync(path.join(dir, 'firestore.rules'), RULES);
  fs.writeFileSync(path.join(dir, 'firebase.json'), JSON.stringify({ firestore: { rules: 'firestore.rules' }, emulators: { firestore: { host: '127.0.0.1', port }, ui: { enabled: false } } }));
  const has = spawnSync('firebase', ['--version'], { shell: true }).status === 0;
  const cli = has ? 'firebase' : `npx --yes ${CLI}`;
  const r = spawnSync(`${cli} emulators:exec --only firestore --project ${PROJECT} "node \\"${__filename}\\" run"`, { cwd: dir, shell: true, encoding: 'utf8', timeout: 240000 });
  const out = (r.stdout || '') + (r.stderr || '');
  const lines = out.split(/\r?\n/).filter(l => /^(FAIL|ok |\[rules\])/.test(l));
  console.log(lines.join('\n'));
  const passed = r.status === 0 && lines.some(l => /^\[rules\] \d+ 통과$/.test(l));
  if (!passed && !lines.some(l => /^FAIL/.test(l))) console.log(out.slice(-3000));   // 에뮬레이터가 뜨지 않은 경우
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch (e) {}
  process.exit(passed ? 0 : 1);
}

// ── 검사 ──
async function run() {
  const host = 'http://' + process.env.FIRESTORE_EMULATOR_HOST;
  const docs = `${host}/v1/projects/${PROJECT}/databases/(default)/documents`;
  let pass = 0, fail = 0;
  const ok = (c, name) => { if (c) { pass++; if (process.env.VERBOSE) console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name); } };

  // 에뮬레이터는 서명 없는 토큰을 받는다(실제 서버는 거부). who가 없으면 로그인하지 않은 요청
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const token = who => {
    const now = Math.floor(Date.now() / 1000);
    return b64({ alg: 'none', typ: 'JWT' }) + '.' + b64({
      iss: 'https://securetoken.google.com/' + PROJECT, aud: PROJECT, sub: who.uid, user_id: who.uid, iat: now, auth_time: now, exp: now + 3600,
      email: who.email, email_verified: who.verified !== false, firebase: { sign_in_provider: 'google.com', identities: {} }
    }) + '.';
  };
  const call = async (who, method, url, body) => {
    const headers = { 'Content-Type': 'application/json' };
    if (who) headers.Authorization = 'Bearer ' + (who === 'admin' ? 'owner' : token(who));
    const r = await fetch(url, { method, headers, body: body && JSON.stringify(body) });
    const text = await r.text();
    return { status: r.status, text };
  };
  const str = s => ({ stringValue: s });
  const get = (who, p) => call(who, 'GET', `${docs}/${p}`);
  const del = (who, p) => call(who, 'DELETE', `${docs}/${p}`);
  const set = (who, p, fields) => call(who, 'PATCH', `${docs}/${p}`, { fields });
  // 앱(assets/sync-firebase.js)과 같은 모양의 저장: data 문자열 + 서버 시각
  // where: 시험별 기록 위치(정처기는 '', 빅분기는 '/exams/bigdata')
  const save = (who, uid, data, where = '') => call(who, 'POST', `${docs}:commit`, { writes: [{
    update: { name: `projects/${PROJECT}/databases/(default)/documents/users/${uid}${where}`, fields: { data: str(data) } },
    updateTransforms: [{ fieldPath: 'updated', setToServerValue: 'REQUEST_TIME' }] }] });
  const allowed = (r, name) => ok(r.status === 200, `${name} → 허용 (${r.status} ${r.status === 200 ? '' : r.text.slice(0, 160)})`);
  // 404·400 같은 다른 실패를 거부로 잘못 세지 않도록 권한 오류(403)만 거부로 본다
  const denied = (r, name) => ok(r.status === 403 && /PERMISSION_DENIED/.test(r.text), `${name} → 거부 (${r.status})`);
  const load = async (content, name) => {
    const r = await call('admin', 'PUT', `${host}/emulator/v1/projects/${PROJECT}:securityRules`, { rules: { files: [{ name: 'firestore.rules', content }] } });
    ok(r.status === 200, `규칙 불러오기: ${name} ${r.status === 200 ? '' : r.text.slice(0, 300)}`);
  };
  const reset = () => call('admin', 'DELETE', `${host}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`);

  const A = { uid: 'userA', email: 'a@example.com' }, B = { uid: 'userB', email: 'b@example.com' };
  await load(RULES, '저장소의 firestore.rules');

  // 1. 본인 문서
  ok((await get(A, 'users/userA')).status === 404, '처음 로그인: 아직 없는 내 문서 읽기 → 허용(없음)');
  allowed(await save(A, 'userA', '{"v":1}'), '내 문서 만들기');
  const mine = await get(A, 'users/userA');
  allowed(mine, '내 문서 읽기');
  ok(/"updated"/.test(mine.text) && /timestampValue/.test(mine.text), '저장한 시각이 함께 기록됨');
  allowed(await save(A, 'userA', '{"v":2}'), '내 문서 고치기');

  // 2. 남의 문서·로그인하지 않은 사람
  for (const [who, name] of [[B, '다른 사람'], [null, '로그인 안 함']]) {
    denied(await get(who, 'users/userA'), `${name}: 문서 읽기`);
    denied(await get(who, 'users/nobody'), `${name}: 없는 문서 읽기(계정이 있는지도 알 수 없음)`);
    denied(await save(who, 'userA', '{"hacked":1}'), `${name}: 문서 덮어쓰기`);
    denied(await save(who, 'nobody', '{}'), `${name}: 남의 이름으로 문서 만들기`);
    denied(await del(who, 'users/userA'), `${name}: 문서 지우기`);
    denied(await get(who, 'users'), `${name}: 전체 사용자 목록 보기`);
  }
  denied(await get(A, 'users'), '본인도 전체 사용자 목록은 볼 수 없음');
  ok(/\\"v\\":2/.test((await get(A, 'users/userA')).text), '거부된 요청 뒤에도 내 기록이 그대로임');

  // 3. 문서 모양·크기
  denied(await set(A, 'users/userA', { data: str('{}'), role: str('admin') }), '정해지지 않은 필드 추가');
  denied(await set(A, 'users/userA', { data: { integerValue: '1' } }), 'data가 글이 아님');
  denied(await set(A, 'users/userA', { updated: str('x') }), 'data가 없음');
  allowed(await save(A, 'userA', 'x'.repeat(899999)), '크기 한도 바로 아래(899,999자)');
  denied(await save(A, 'userA', 'x'.repeat(900000)), '크기 한도(900,000자)');
  denied(await save({ uid: 'userC', email: 'c@example.com' }, 'userC', 'x'.repeat(900000)), '처음 만들 때도 크기 한도 적용');

  // 4. 그 밖의 위치
  await set('admin', 'allowlist/a@example.com', { note: str('x') });
  denied(await get(A, 'allowlist/a@example.com'), '허용 목록 읽기');
  denied(await get(A, 'allowlist'), '허용 목록 전체 보기');
  denied(await set(A, 'allowlist/b@example.com', { note: str('x') }), '허용 목록에 스스로 추가');
  denied(await del(A, 'allowlist/a@example.com'), '허용 목록 지우기');
  denied(await set(A, 'users/userA/extra/1', { data: str('{}') }), '내 문서 아래 다른 위치에 쓰기');
  denied(await set(A, 'other/1', { data: str('{}') }), '다른 컬렉션에 쓰기');

  allowed(await del(A, 'users/userA'), '내 기록 삭제');

  // 5. 시험별 기록(users/{uid}/exams/bigdata): 본인 문서와 같은 규칙
  const BD = '/exams/bigdata', bd = 'users/userA' + BD;
  allowed(await save(A, 'userA', '{"b":1}', BD), '빅분기 기록 만들기');
  allowed(await get(A, bd), '빅분기 기록 읽기');
  allowed(await save(A, 'userA', '{"b":2}', BD), '빅분기 기록 고치기');
  for (const [who, name] of [[B, '다른 사람'], [null, '로그인 안 함']]) {
    denied(await get(who, bd), `${name}: 빅분기 기록 읽기`);
    denied(await save(who, 'userA', '{"hacked":1}', BD), `${name}: 빅분기 기록 덮어쓰기`);
    denied(await save(who, 'nobody', '{}', BD), `${name}: 남의 이름으로 빅분기 기록 만들기`);
    denied(await del(who, bd), `${name}: 빅분기 기록 지우기`);
    denied(await get(who, 'users/userA/exams'), `${name}: 시험별 기록 목록 보기`);
  }
  ok(/\\"b\\":2/.test((await get(A, bd)).text), '거부된 요청 뒤에도 빅분기 기록이 그대로임');
  denied(await save(A, 'userA', '{}', '/exams/other'), '정하지 않은 시험 이름으로 저장');
  denied(await get(A, 'users/userA/exams/other'), '정하지 않은 시험 이름 읽기');
  denied(await set(A, bd + '/deep/1', { data: str('{}') }), '빅분기 기록 아래 다른 위치에 쓰기');
  denied(await set(A, bd, { data: str('{}'), role: str('admin') }), '빅분기 기록에 정해지지 않은 필드 추가');
  denied(await set(A, bd, { data: { integerValue: '1' } }), '빅분기 기록의 data가 글이 아님');
  allowed(await save(A, 'userA', 'x'.repeat(899999), BD), '빅분기 기록 크기 한도 바로 아래');
  denied(await save(A, 'userA', 'x'.repeat(900000), BD), '빅분기 기록 크기 한도(900,000자)');
  // 내 기록 삭제: 앱처럼 두 문서를 한 번에 지운다(한쪽이 없어도 됨)
  const wipe = who => call(who, 'POST', `${docs}:commit`, { writes: ['', BD].map(w => ({ delete: `projects/${PROJECT}/databases/(default)/documents/users/userA${w}` })) });
  denied(await wipe(B), '다른 사람: 두 시험 기록을 한 번에 지우기');
  allowed(await wipe(A), '두 시험 기록을 한 번에 지우기(정처기 기록이 없는 상태)');
  ok((await get(A, bd)).status === 404, '빅분기 기록이 지워짐');

  // 6. 파일에 주석으로 적어 둔 사용자 제한 방법 A·B가 켰을 때 실제로 동작하는지
  const enable = key => {
    const lines = RULES.split(/\r?\n/), at = lines.findIndex(l => l.includes(`// 방법 ${key}:`));
    const from = lines.findIndex((l, i) => i > at && /^\s*\/\/ return /.test(l));
    if (at < 0 || from < 0) return null;
    for (let i = from; i < lines.length; i++) { const end = /;\s*$/.test(lines[i]); lines[i] = lines[i].replace('// ', ''); if (end) break; }
    return lines.filter(l => l.trim() !== 'return true;').join('\n');
  };
  for (const [key, inside] of [['A', 'friend1@gmail.com'], ['B', 'friend@example.com']]) {
    const rules = enable(key);
    ok(rules && !/^\s*return true;/m.test(rules), `방법 ${key}를 켠 규칙 만들기`);
    if (!rules) continue;
    await reset(); await load(rules, `방법 ${key}`);
    if (key === 'B') await set('admin', 'allowlist/' + inside, { note: str('친구') });
    allowed(await save({ uid: 'in', email: inside }, 'in', '{}'), `방법 ${key}: 목록에 있는 사람`);
    denied(await save({ uid: 'in2', email: inside, verified: false }, 'in2', '{}'), `방법 ${key}: 이메일이 확인되지 않은 사람`);
    denied(await save({ uid: 'out', email: 'stranger@example.com' }, 'out', '{}'), `방법 ${key}: 목록에 없는 사람`);
    allowed(await save({ uid: 'in', email: inside }, 'in', '{}', BD), `방법 ${key}: 목록에 있는 사람의 빅분기 기록`);
    denied(await save({ uid: 'out', email: 'stranger@example.com' }, 'out', '{}', BD), `방법 ${key}: 목록에 없는 사람의 빅분기 기록`);
    denied(await save({ uid: 'in', email: inside }, 'out', '{}'), `방법 ${key}: 목록에 있어도 남의 문서는 못 씀`);
  }

  console.log(`[rules] ${pass} 통과${fail ? `, ${fail} 실패` : ''}`);
  process.exitCode = fail ? 1 : 0;
}
