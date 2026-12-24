// 두 시험에 함께 있는 기록 보호와 처음 화면 바로가기 테스트
// - 저장 실패 안내, 읽을 수 없는 기록 따로 보관, 기록 백업·불러오기(#/backup), 로그아웃할 때 보관한 기록도 지우기
// - 처음 화면에서 문제 풀기로 바로 가기, 풀던 모의고사 이어 풀기
// 사용: node tests/keep-e2e.js
const fs = require('fs'), os = require('os'), path = require('path');
const { ROOT, loadIPE, allQuestions, serve, launch, reporter, sleep } = require('./lib');
const { FAKE } = require('./fake-sync');
const T = reporter('keep-e2e'), ok = T.ok;
const IPE_KEY = 'ipe2027-study-v1', BD_KEY = 'bigdata2027-study-v1', DAY = 86400000;
const EXAMS = [{ name: '정처기', id: 'ipe', dir: '', key: IPE_KEY }, { name: '빅분기', id: 'bigdata', dir: 'bigdata/', key: BD_KEY }];

(async () => {
  const srv = await serve(), browser = await launch(), errs = [];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ipe-keep-'));
  // 시험마다 새 브라우저 저장 공간에서 연다. init: 페이지보다 먼저 실행할 코드
  async function open(dir, init, ctx) {
    ctx = ctx || await browser.createBrowserContext();
    const page = await ctx.newPage(); page.ctx = ctx; page.asked = [];
    page.on('pageerror', e => errs.push(dir + ' ' + e.message));
    page.on('dialog', d => { page.asked.push(d.message()); d.accept(); });
    await page.setViewport({ width: 390, height: 844 });
    if (init) await page.evaluateOnNewDocument(init);
    await page.goto(srv.url + dir, { waitUntil: 'load' }); await sleep(150);
    return page;
  }
  const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await sleep(80); };
  const raw = (p, k) => p.evaluate(x => localStorage.getItem(x), k);
  const get = async (p, k) => JSON.parse(await raw(p, k) || '{}');
  const put = (p, k, v) => p.evaluate((x, y) => localStorage.setItem(x, y), k, typeof v === 'string' ? v : JSON.stringify(v));
  const reload = async p => { await p.reload({ waitUntil: 'load' }); await sleep(150); };
  const text = (p, sel) => p.$eval(sel, e => e.textContent).catch(() => '');
  const toast = p => p.$eval('#toast', e => e.classList.contains('show') ? e.textContent : '').catch(() => '');
  const click = (p, sel) => p.$eval(sel, e => { e.click(); }).then(() => sleep(80), () => ok(false, '누를 것이 없음 ' + sel));
  const pick = (p, q, right) => p.waitForSelector(`.q[data-qid="${q.id}"] .opts button`, { timeout: 5000 }).then(() => p.evaluate((id, a, r) => { [...document.querySelectorAll(`.q[data-qid="${id}"] .opts button`)].find(b => (+b.dataset.i === a) === r).click(); }, q.id, q.a, right)).then(() => sleep(60));   // 컴퓨터가 바쁘면 화면이 늦게 그려지므로 나올 때까지 기다린다
  // 내려받는 파일을 파일로 저장하지 않고 가로챈다
  const grab = async (p, sel) => {
    await p.evaluate(() => { window.saved = null; const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(t => { window.saved = t; }); return o.call(URL, b); }; HTMLAnchorElement.prototype.click = function () { window.savedName = this.download; }; });
    await click(p, sel); await sleep(80);
    return p.evaluate(() => ({ name: window.savedName, text: window.saved || '' }));
  };
  let n = 0;
  const upload = async (p, content) => { const f = path.join(tmp, 'f' + (++n) + '.json'); fs.writeFileSync(f, typeof content === 'string' ? content : JSON.stringify(content)); const i = await p.$('#backupFile'); if (!i) return ok(false, '백업 파일 고르기 칸이 없음'); await i.uploadFile(f); await sleep(200); };

  async function run(ex) {
    const say = m => `[${ex.name}] ${m}`, QS = allQuestions(loadIPE(path.join(ROOT, ex.dir))), mc = QS.filter(q => q.o && q.sid === 's1');
    const t = Date.now() - 2 * DAY;
    const [q1, q2] = mc;

    // ---- 처음 화면 바로가기
    let p = await open(ex.dir);
    ok((await p.$$eval('#quick a', as => as.map(a => a.getAttribute('href')))).join() === '#/mock,#/practice,#/pmock,#/drill', say('처음 화면에서 필기·실기 문제 풀기로 바로 감'));
    ok(await p.$eval('#quick', e => e.getBoundingClientRect().top < 844).catch(() => false), say('휴대폰 첫 화면 안에 보임'));
    ok(!(await p.$('.resume-card')), say('풀던 모의고사가 없으면 이어 풀기 안내 없음'));
    await go(p, '#/mock');
    const mids = await p.$$eval('.q', qs => qs.map(q => q.dataset.qid)), A = Object.fromEntries(QS.map(q => [q.id, q]));
    await pick(p, A[mids[0]], true); await pick(p, A[mids[1]], false);
    await go(p, '#/');
    ok(/풀던 필기 모의고사/.test(await text(p, '.resume-card')) && /2 \/ 80 답함/.test(await text(p, '.resume-card')) && /남은 시간 (2시간|1시간 59분)/.test(await text(p, '.resume-card')), say('풀던 필기 모의고사: 답한 수와 남은 시간 ' + await text(p, '.resume-card')));
    await click(p, '.resume-card a');
    ok(await p.$$eval('.q[data-pick]', qs => qs.length) === 2, say('이어 풀기를 누르면 고른 답이 그대로'));
    await click(p, '#submitMock'); await go(p, '#/');
    ok(!(await p.$('.resume-card')), say('채점하면 안내가 사라짐'));
    await go(p, '#/pmock');
    await p.$eval('.pm-field input[type=text]', i => { i.focus(); }); await p.keyboard.type('3'); await sleep(700);
    await go(p, '#/');
    ok(/풀던 실기 모의고사/.test(await text(p, '.resume-card')) && /1 \/ \d+ 답함/.test(await text(p, '.resume-card')), say('풀던 실기 모의고사도 보임 ' + await text(p, '.resume-card')));
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('휴대폰 너비에서 넘치지 않음'));
    // 문제가 바뀌어 이어 풀 수 없는 모의고사는 안내하지 않는다
    await p.evaluate(() => { IPEStore.get().drafts = { mock: { u: 1, left: 1000, sets: [{ sid: 's1', qids: ['s1-1-1#9999'] }], picks: {}, orders: {}, flags: {} } }; }); await go(p, '#/privacy'); await go(p, '#/');
    ok(!(await p.$('.resume-card')), say('이어 풀 수 없는 모의고사는 안내하지 않음'));
    await p.ctx.close();

    // ---- 저장 실패 안내
    p = await open(ex.dir, `(function(){var o=Storage.prototype.setItem;window.full=true;Storage.prototype.setItem=function(k,v){if(window.full&&/study-v1$/.test(k))throw new DOMException('full','QuotaExceededError');return o.call(this,k,v);};})()`);
    await go(p, '#/p/' + q1.pid);
    ok(!/저장하지 못/.test(await toast(p)), say('아무것도 저장하지 않을 때는 안내 없음'));
    await pick(p, q1, false);
    ok(/저장하지 못했습니다/.test(await toast(p)) && /백업/.test(await toast(p)), say('기록을 저장하지 못하면 알림 ' + await toast(p)));
    await click(p, '#toast .toast-x'); await pick(p, q2, false);
    ok(!(await toast(p)), say('같은 안내를 문제마다 되풀이하지 않음'));
    await p.evaluate(() => { window.full = false; }); await pick(p, mc.filter(q => q.pid === q1.pid)[2], true);
    await p.evaluate(() => { window.full = true; }); await pick(p, mc.filter(q => q.pid === q1.pid)[3], true);
    ok(/저장하지 못했습니다/.test(await toast(p)), say('저장됐다가 다시 실패하면 또 알림'));
    await click(p, '#toast .toast-btn');
    ok(/기록 백업/.test(await text(p, '.page h1')), say('알림에서 백업 화면으로'));
    let file = await grab(p, '#backupSave'), F = {}; try { F = JSON.parse(file.text); } catch (e) {}
    ok(F.exams && F.exams[ex.id] && F.exams[ex.id].stats[q1.id] && F.exams[ex.id].stats[q2.id], say('저장하지 못한 기록도 백업 파일에 들어감'));
    await p.ctx.close();

    // ---- 읽을 수 없는 기록
    const HALF = '{"done":{"s1-1-1":1},"wrong":{"s1-1-1#0":{"t":1';
    for (const [name, bad] of [['잘린 기록', HALF], ['모양이 다른 기록', '{"done":5,"wrong":[]}'], ['객체가 아닌 기록', '[1,2]']]) {
      p = await open(ex.dir); await put(p, ex.key, bad); await reload(p);
      ok(/읽지 못/.test(await toast(p)), say(name + ': 읽지 못했다고 알림 ' + await toast(p)));
      await go(p, '#/p/' + q1.pid); await pick(p, q1, true);
      ok(await raw(p, ex.key + ':broken') === bad && (await get(p, ex.key)).stats[q1.id], say(name + ': 원본을 따로 보관하고 새 기록은 정상 저장'));
      if (bad === HALF) {
        await reload(p); ok(!/읽지 못/.test(await toast(p)), say('다음에 열 때는 다시 알리지 않음'));
        await go(p, '#/backup');
        ok(/읽지 못한 기록/.test(await text(p, '#main')), say('백업 화면에 읽지 못한 기록이 보임'));
        ok((await grab(p, '#brokenSave')).text === bad, say('읽지 못한 원본을 파일로 받을 수 있음'));
        await click(p, '#brokenDrop');
        ok(await raw(p, ex.key + ':broken') === null && !/읽지 못한 기록/.test(await text(p, '#main')) && p.asked.length === 1, say('확인을 받고 보관한 원본을 지움'));
      }
      await p.ctx.close();
    }
    p = await open(ex.dir); await reload(p); ok(!(await toast(p)) && await raw(p, ex.key + ':broken') === null, say('처음 쓰는 기기에서는 안내 없음'));
    // 원본을 복사해 둘 공간이 없어도 원본을 잃지 않는다
    await p.ctx.close();
    p = await open(ex.dir, `(function(){var o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/:broken$/.test(k)&&localStorage.getItem(k.replace(':broken','')))throw new DOMException('full','QuotaExceededError');return o.call(this,k,v);};})()`);
    await put(p, ex.key, HALF); await reload(p);
    ok(await raw(p, ex.key + ':broken') === HALF, say('공간이 모자라면 옮겨서 보관'));
    await p.ctx.close();

    // ---- 백업·불러오기
    const other = EXAMS.find(e => e !== ex);
    const REC = {
      done: { 's1-1-1': t }, wrong: { [q1.id]: { t } }, stats: { [q1.id]: { c: 1, w: 2, s: 0, t }, [q2.id]: { c: 1, w: 0, s: 1, t } },
      mocks: [{ t, avg: 70, pass: true, s: [70, 70, 70, 70], used: 100 }], pmocks: [], del: {}, prefs: { examDate: { v: '2027-04-10', kind: '필기', t } }, drafts: {},
      custom: { m1: { t, set: '회차', sub: 's1', pg: 's1-1-1', type: 'mc', q: '올린 문제', o: ['가', '나'], a: 1, my: 0, e: '', code: '' } }
    };
    p = await open(ex.dir); await put(p, ex.key, REC); await put(p, other.key, { done: { 's2-1-1': t } }); await reload(p);
    ok(await p.$$eval('#sidebar a[href="#/backup"]', a => a.length) === 1 && await p.$$eval('#main a[href="#/backup"]', a => a.length) >= 1, say('목차와 처음 화면에서 백업 화면으로 갈 수 있음'));
    await go(p, '#/backup');
    ok((await p.title()).startsWith('기록 백업') && /7일/.test(await text(p, '#main')), say('백업 화면: 제목과 브라우저가 기록을 지울 수 있다는 안내'));
    file = await grab(p, '#backupSave'); F = JSON.parse(file.text || '{}');
    ok(/^gisa-note-백업-\d{4}-\d{2}-\d{2}\.json$/.test(file.name) && F.exams && F.exams.ipe && F.exams.bigdata, say('두 시험 기록이 한 파일에 ' + file.name));
    // 새 기기: 이미 있는 더 최근 기록은 그대로 두고 합친다
    const p2 = await open(ex.dir); await put(p2, ex.key, { stats: { [q1.id]: { c: 5, w: 2, s: 3, t: t + 1000 } }, done: { 's1-1-2': t } }); await reload(p2); await go(p2, '#/backup');
    await upload(p2, file.text);
    ok(/푼 문제 2/.test(await text(p2, '#backupBox')) && /정처기/.test(await text(p2, '#backupBox')) && /빅분기/.test(await text(p2, '#backupBox')), say('불러오기 전에 내용을 보여 줌'));
    ok(!(await get(p2, ex.key)).stats[q2.id] && !(await p2.$('#backupRevive')), say('누르기 전에는 바꾸지 않고, 지운 기록이 없으면 되살리기를 묻지 않음'));
    await Promise.all([p2.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), click(p2, '#backupApply')]); await sleep(200);
    let s = await get(p2, ex.key);
    ok(s.stats[q1.id] && s.stats[q1.id].c === 5 && s.stats[q2.id] && s.done['s1-1-1'] && s.done['s1-1-2'] && s.mocks.length === 1 && s.custom.m1 && s.prefs.examDate.v === '2027-04-10', say('합치기: 더 최근 기록을 따르고 있던 기록은 남음'));
    ok((await get(p2, other.key)).done['s2-1-1'] === t, say('다른 시험 기록도 함께 불러옴'));
    ok(/불러왔습니다/.test(await toast(p2)), say('불러왔다고 알림 ' + await toast(p2)));
    // 백업 뒤에 지운 기록: 고르지 않으면 그대로, 고르면 되살린다
    await go(p2, '#/'); await click(p2, '#resetBtn');
    ok(!Object.keys((await get(p2, ex.key)).stats).length, say('모두 지우기'));
    await go(p2, '#/backup'); await upload(p2, file.text);
    ok(await p2.$eval('#backupRevive', e => !e.checked).catch(() => false) && /지운 기록 \d+개/.test(await text(p2, '#backupBox')), say('백업 뒤에 지운 기록이 있으면 되살릴지 물음 ' + (await text(p2, '#backupBox')).slice(-160)));
    await Promise.all([p2.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), click(p2, '#backupApply')]); await sleep(200);
    ok(!Object.keys((await get(p2, ex.key)).stats).length, say('고르지 않으면 지운 채로 둠'));
    await go(p2, '#/backup'); await upload(p2, file.text); await click(p2, '#backupRevive');
    await Promise.all([p2.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), click(p2, '#backupApply')]); await sleep(200);
    s = await get(p2, ex.key);
    ok(s.stats[q1.id] && s.stats[q1.id].t === t && s.wrong[q1.id] && s.mocks.length === 1 && s.custom.m1 && !Object.keys(s.del).some(k => /^(stats|wrong|mocks)/.test(k)), say('고르면 되살아남'));
    // 잘못된 파일
    await go(p2, '#/backup');
    for (const [name, c] of [['다른 JSON', { items: [] }], ['JSON이 아닌 파일', 'hello'], ['빈 백업', { kind: 'gisa-note-backup', v: 1, exams: {} }]]) {
      await upload(p2, c); ok(/백업 파일이 아닙니다|불러올 기록이 없습니다/.test(await text(p2, '#backupBox')) && !(await p2.$('#backupApply')), say('잘못된 파일: ' + name));
    }
    await upload(p2, { kind: 'gisa-note-backup', v: 1, exams: { [ex.id]: { stats: { [q1.id]: { c: '<img src=x onerror=window.pwn=1>', w: 1, s: 0, t } }, done: { 's1-1-1': t } } } });
    ok(/뺀 기록 1개/.test(await text(p2, '#backupBox')) && !(await p2.evaluate(() => window.pwn)), say('모양이 맞지 않는 기록은 뺌'));
    await p.ctx.close(); await p2.ctx.close();
  }

  // ---- 로그인한 기기: 되살린 기록이 계정에서도 살아나고, 읽지 못한 원본은 로그아웃할 때 지운다
  async function account() {
    const A = { uid: 'uidA', email: 'a@example.com', name: '가' }, B = { uid: 'uidB', email: 'b@example.com', name: '나' };
    const q = allQuestions(loadIPE(ROOT)).find(x => x.o), t = Date.now() - 2 * DAY, d = t + DAY;
    const p = await open('', FAKE);
    await p.evaluate((k, u, q, t, d) => {
      localStorage.setItem('fake-user', JSON.stringify(u));
      const s = { done: { 's1-1-2': t }, stats: {}, del: { ['stats:' + q]: d } };
      localStorage.setItem('fake-server', JSON.stringify({ [u.uid]: s })); localStorage.setItem(k, JSON.stringify(Object.assign({ owner: u.uid }, s)));
    }, IPE_KEY, A, q.id, t, d);
    await reload(p); await go(p, '#/backup');
    const f = await grab(p, '#backupSave');
    ok(f.text && !/uidA|example\.com/.test(f.text) && JSON.parse(f.text).exams.ipe.done['s1-1-2'], '로그인한 기록도 백업하고, 파일에 계정 정보는 넣지 않음');
    await upload(p, { kind: 'gisa-note-backup', v: 1, exams: { ipe: { stats: { [q.id]: { c: 1, w: 0, s: 1, t } } } } });
    await click(p, '#backupRevive');
    await Promise.all([p.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), click(p, '#backupApply')]); await sleep(600);
    const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('fake-server')).uidA);
    ok(sv.stats[q.id] && sv.stats[q.id].c === 1 && (await get(p, IPE_KEY)).stats[q.id] && (await get(p, IPE_KEY)).owner === 'uidA', '계정에서 지운 기록도 되살아나 동기화 뒤에 남음');
    // 읽지 못한 원본: 로그인해 쓰던 기기에서는 로그아웃하면 지운다
    await put(p, IPE_KEY, '{"done":{"s1'); await put(p, BD_KEY + ':broken', '{"x'); await reload(p); await sleep(400);
    ok(await raw(p, IPE_KEY + ':broken') === '{"done":{"s1' && (await get(p, IPE_KEY)).stats[q.id], '로그인한 기기의 기록이 깨지면 계정 기록을 다시 받음');
    await p.evaluate(() => IPE_SYNC_TEST_ADAPTER.signOut()); await sleep(300);
    ok(await raw(p, IPE_KEY + ':broken') === null && await raw(p, BD_KEY + ':broken') === null, '로그아웃하면 따로 보관한 원본도 지움(두 시험 모두)');
    // 다른 계정으로 로그인하면 앞 사람의 원본을 지운다
    await put(p, IPE_KEY, { owner: 'uidA', done: { 's1-1-1': t } }); await put(p, IPE_KEY + ':broken', '{"y'); await p.evaluate(u => localStorage.setItem('fake-user', JSON.stringify(u)), B); await reload(p); await sleep(300);
    ok(await raw(p, IPE_KEY + ':broken') === null, '다른 계정으로 로그인하면 앞 사람의 원본을 지움');
    await p.ctx.close();
    // 로그인한 적 없는 기기에서는 로그아웃 상태로 열려도 원본을 지우지 않는다
    const g = await open('', FAKE); await put(g, IPE_KEY, '{"z'); await reload(g); await sleep(300); await reload(g); await sleep(300);
    ok(await raw(g, IPE_KEY + ':broken') === '{"z', '로그인한 적 없는 기기의 원본은 그대로 둠');
    await g.ctx.close();
  }

  await Promise.all([run(EXAMS[0]), run(EXAMS[1]), account()]);
  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close(); await srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
