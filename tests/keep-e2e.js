// 두 시험에 함께 있는 기록 보호와 처음 화면 바로가기 테스트
// - 저장 실패 안내, 읽을 수 없는 기록 따로 보관, 기록 백업·불러오기(#/backup), 로그아웃할 때 보관한 기록도 지우기
// - 처음 화면에서 문제 풀기로 바로 가기, 풀던 모의고사 이어 풀기
// - 앱으로 설치해 열었을 때(display-mode: standalone를 흉내 냄): 뒤로 버튼, 목차와 뒤로 가기, 이어 보기, 바닥글 버튼, 상태 표시줄 색
// 사용: node tests/keep-e2e.js
const fs = require('fs'), os = require('os'), path = require('path');
const { ROOT, loadIPE, allQuestions, serve, launch, reporter, reloaded, sleep } = require('./lib');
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
    // 첫 문항의 답칸을 모두 채운다(빅분기 제1유형은 소문항이 2개인 문제도 있어 하나만 채우면 답한 문제로 세지 않음)
    const pq = await p.$eval('.pm-field input[type=text]', i => i.closest('.q').dataset.qid);
    for (const i of await p.$$(`.q[data-qid="${pq}"] .pm-field input[type=text]`)) await i.type('3');
    await sleep(700);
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

    // ---- 연습문제에 쓰던 답: 채점하기 전에 다른 화면에 다녀오거나 새로고침해도 남는다
    {
      const kind = ex.id === 'ipe' ? 'essay' : 'task', F = '#main .q input[type=text], #main .q textarea';
      const q = QS.filter(x => x.type === kind)[0], at = '.q[data-qid="' + q.id + '"] ';
      const box = at + (kind === 'essay' ? 'textarea' : 'input'), val = () => p.$eval(box, e => e.value), raw = () => p.evaluate(() => JSON.stringify(Object.assign({}, sessionStorage)));
      p = await open(ex.dir + '#/p/' + q.pid);
      await p.focus(box); await p.keyboard.type('mytext 1'); await go(p, '#/memo'); await go(p, '#/p/' + q.pid);
      ok(await val() === 'mytext 1', say('쓰던 답이 다른 화면에 다녀와도 남음 ' + await val()));
      ok(await p.$$eval(F, a => a.filter(e => e.value).length) === 1, say('다른 문제의 답칸은 비어 있음'));
      await p.reload({ waitUntil: 'load' }); await sleep(200);
      ok(await val() === 'mytext 1', say('새로고침해도 남음 ' + await val()));
      ok(!/mytext/.test(await p.evaluate(() => JSON.stringify(Object.assign({}, localStorage)))), say('쓰던 답은 기록(동기화·백업)에 넣지 않음'));
      await click(p, at + 'button[type=submit]'); if (kind === 'essay') await click(p, at + '[data-self="0"]');
      await go(p, '#/memo'); await go(p, '#/p/' + q.pid);
      ok(await val() === '' && !/mytext/.test(await raw()), say('채점한 답은 남기지 않음 ' + await val()));
      if (kind === 'task') {
        await click(p, at + '.reveal'); await p.focus(box); await p.keyboard.type('peek'); await go(p, '#/memo'); await go(p, '#/p/' + q.pid);
        ok(await val() === '', say('정답을 본 뒤에 쓴 답은 남기지 않음 ' + await val()));
      }
      await p.focus(box); await p.keyboard.type('secret'); await p.evaluate(() => IPEStore.clearDraft()); await go(p, '#/p/' + q.pid);
      ok(!/secret/.test(await raw()), say('로그아웃하면 쓰던 답도 지움'));
      await p.ctx.close();
    }

    // ---- 랜덤 풀기: 개념을 보러 다녀오거나 새로고침해도 풀던 문제 그대로, 새로 들어오면 새로 뽑는다
    {
      p = await open(ex.dir + '#/practice');
      // 재는 도중에 웹 글꼴이 도착하면 줄바꿈이 바뀌어 한 줄(27px)쯤 달라진다. 글꼴 서버의 속도와 상관없게 막아 둔다
      const net = await p.createCDPSession(); await net.send('Network.enable'); await net.send('Network.setBlockedURLs', { urls: ['*cdn.jsdelivr.net*'] }); await p.setCacheEnabled(false); await reload(p);
      const st = () => p.evaluate(() => { const q = [...document.querySelectorAll('#main .q')]; return { ids: q.map(x => x.dataset.qid).join(), ord: q.map(x => x.dataset.order || '').join('|'), done: q.filter(x => !x.querySelector('.explain').hidden).map(x => x.dataset.qid).join(), y: Math.round(window.pageYOffset), at: q.filter(x => x.getBoundingClientRect().bottom > 120).slice(0, 1).map(x => [x.dataset.qid, Math.round(x.getBoundingClientRect().top)])[0], n: Object.values(IPEStore.get().stats).reduce((a, s) => a + s.c + s.w, 0) }; });
      const back = async () => { await p.goBack(); await sleep(300); }, same = (a, b) => ['ids', 'ord', 'done', 'n'].every(k => a[k] === b[k]) && a.done !== '' && a.at[0] === b.at[0] && Math.abs(a.at[1] - b.at[1]) <= 2;
      await p.$$eval('#main .q .opts', a => a.slice(0, 3).forEach(o => o.querySelector('button').click())); await p.evaluate(() => window.scrollTo(0, 900)); await sleep(300);
      const a = await st(); await go(p, '#/memo'); await back(); const b = await st();
      ok(same(a, b) && a.done.split(',').length === 3, say('필기 랜덤: 다녀와도 같은 문제·보기 순서·채점 표시·자리, 다시 기록하지 않음 ' + [a.at, b.at, a.n, b.n]));
      ok(await p.$$eval('#main .explain:not([hidden])', a => a.every(e => e.querySelector('.guess button, .note'))), say('채점 아래의 오답노트 안내와 "헷갈렸어요"도 그대로'));
      ok(await p.$eval('#main .q .opts', o => [...o.querySelectorAll('button')].every(x => x.disabled)), say('채점한 문제는 다시 고를 수 없음'));
      await p.reload({ waitUntil: 'load' }); await sleep(400); ok(same(a, await st()), say('필기 랜덤: 새로고침해도 그대로 ' + [a.at, (await st()).at]));
      await go(p, '#/'); await go(p, '#/practice'); let c = await st();
      ok(c.ids !== a.ids && !c.done && c.y === 0, say('링크로 새로 들어오면 새로 뽑고 맨 위부터'));
      await click(p, '#again'); const d = await st(); await go(p, '#/memo'); await back();
      ok(d.ids !== c.ids && (await st()).ids === d.ids, say('"다른 문제 뽑기"로 바꾼 묶음도 그대로'));
      await go(p, '#/drill'); const kind = ex.id === 'ipe' ? 'short' : 'task', f = '#main form.' + kind;
      await p.$eval(f, x => { x.querySelectorAll('input').forEach(i => { i.value = 'zzz'; }); x.querySelector('[type=submit]').click(); }); await sleep(100);
      // 채점한 문제는 돌아오면 직접 채점 단추가 빠져 조금 짧아진다. 그 문제가 끝자락만 보일 때도 보고 있던 다음 문제는 밀리지 않아야 한다
      await p.$eval(f, x => window.scrollBy(0, x.closest('.q').getBoundingClientRect().bottom - 100)); await sleep(300); const g = await st(); await go(p, '#/memo'); await back();
      ok(same(g, await st()) && await p.$eval(f, x => /오답/.test(x.closest('.q').querySelector('.explain').textContent)), say('실기 랜덤: 다녀와도 같은 문제와 채점 결과 ' + [g.at, (await st()).at]));
      ok(!/zzz/.test(await p.evaluate(() => JSON.stringify(history.state))), say('쓴 답은 방문 기록에 남기지 않음'));
      await go(p, '#/memo'); await p.evaluate(() => IPEStore.replace(IPEStore.get(), 'someone')); await back();
      ok(!(await st()).done, say('계정이 바뀌면 앞사람의 채점 표시가 보이지 않음'));
      await p.ctx.close();
    }

    // ---- 채점한 모의고사: 해설을 읽다가 다녀오거나 새로고침해도 결과가 남는다
    for (const kind of ['mock', 'pmock']) {
      const NM = kind === 'mock' ? '필기' : '실기', list = kind + 's';
      p = await open(ex.dir + '#/' + kind);
      const net = await p.createCDPSession(); await net.send('Network.enable'); await net.send('Network.setBlockedURLs', { urls: ['*cdn.jsdelivr.net*'] }); await p.setCacheEnabled(false); await reload(p);
      const st = () => p.evaluate(l => {
        const s = IPEStore.get(), q = [...document.querySelectorAll('#main .q')], top = q.filter(x => x.getBoundingClientRect().bottom > 160)[0];
        return { res: (document.querySelector('#mockResult') || {}).innerText || '', ids: q.map(x => x.dataset.qid).join(), ex: q.map(x => x.querySelector('.explain').hidden ? '' : x.querySelector('.explain').innerText).join('|'), val: q.map(x => [...x.querySelectorAll('.pm-field input, .pm-field textarea')].map(i => i.value)).join('|'),
          n: Object.values(s.stats).reduce((a, v) => a + v.c + v.w, 0), len: s[l].length, busy: IPEStore.isBusy(), at: top && [top.dataset.qid, Math.round(top.getBoundingClientRect().top)] };
      }, list);
      const back = async () => { await p.goBack(); await sleep(400); }, KEYS = ['res', 'ids', 'ex', 'val', 'n', 'len', 'busy'];
      const same = (a, b) => KEYS.filter(k => a[k] !== b[k]).concat(a.at && b.at && a.at[0] === b.at[0] && Math.abs(a.at[1] - b.at[1]) <= 2 ? [] : ['자리']).join();
      await p.evaluate(() => document.querySelectorAll('#main .q').forEach((q, i) => {
        const o = q.querySelector('.opts button'); if (o && i % 3) o.click();
        q.querySelectorAll('.pm-field input, .pm-field textarea').forEach(t => { if (t.type === 'checkbox') t.click(); else { t.value = '내답' + i; t.dispatchEvent(new Event('input', { bubbles: true })); } });
      }));
      await click(p, '#submitMock'); await sleep(900); await p.evaluate(() => window.scrollTo(0, 2500)); await sleep(300);
      const a = await st(); ok(/합격/.test(a.res) && a.len === 1 && !a.busy, say(NM + ' 모의고사를 채점함'));
      await go(p, '#/memo'); await back(); let d = same(a, await st());
      ok(!d, say(NM + ' 모의고사 결과: 다녀와도 점수·해설·쓴 답·자리 그대로, 다시 기록하지 않음 ' + d));
      await reload(p); await sleep(300); d = same(a, await st()); ok(!d, say(NM + ' 모의고사 결과: 새로고침해도 그대로 ' + d));
      ok(!/내답/.test(await p.evaluate(() => JSON.stringify(history.state))), say(NM + ' 모의고사 결과: 쓴 답은 방문 기록에 남기지 않음'));
      if (kind === 'pmock') {
        const sel = ex.id === 'ipe' ? '#main .q .verdict.pend' : '';
        const id = sel && await p.$eval(sel, e => e.closest('.q').dataset.qid).catch(() => ''), b = await st();
        if (id) {
          await click(p, '.q[data-qid="' + id + '"] [data-self="1"]'); const c = await st();
          ok(c.n === b.n + 1 && c.len === 1 && c.res !== b.res, say('돌아온 뒤에도 약술형을 직접 채점해 점수에 넣음 ' + [b.n, c.n, c.len]));
          await go(p, '#/memo'); await back(); d = same(c, await st()); ok(!d, say('직접 채점한 것도 남음 ' + d));
          await click(p, '.q[data-qid="' + id + '"] [data-self="0"]'); ok((await st()).n === c.n, say('돌아온 뒤 채점을 바꾸면 앞의 기록을 되돌리고 다시 기록'));
        }
      }
      // 그 사이 새로 풀던 모의고사는 결과 화면의 "새 모의고사 보기"가 버리지 않는다
      await go(p, '#/'); await go(p, '#/' + kind); const f = await st();
      ok(f.busy && !f.res && f.ids !== a.ids, say(NM + ' 모의고사: 링크로 들어오면 새 모의고사'));
      await p.evaluate(() => { const q = document.querySelector('#main .q'), o = q.querySelector('.opts button'), t = q.querySelector('.pm-field input, .pm-field textarea'); if (o) o.click(); else if (t.type === 'checkbox') t.click(); else { t.value = 'zz'; t.dispatchEvent(new Event('input', { bubbles: true })); } }); await sleep(900);
      await back(); await back(); ok((await st()).ids === a.ids && !(await st()).busy, say(NM + ' 모의고사: 뒤로 두 번이면 다시 채점 결과'));
      await click(p, '#newMock'); ok((await st()).ids === f.ids && (await st()).busy, say(NM + ' 모의고사: 풀던 새 모의고사를 이어서 엶'));
      await go(p, '#/'); await go(p, '#/' + kind); await click(p, '#submitMock'); await sleep(600);
      await go(p, '#/memo'); await p.evaluate(l => { IPEStore.get()[l].length = 0; }, list); await back();
      ok((await st()).len === 0 && !!(await st()).res, say(NM + ' 모의고사: 지운 점수 기록을 되살리지 않음'));
      await go(p, '#/memo'); await p.evaluate(() => IPEStore.replace(IPEStore.get(), 'someone')); await back();
      ok(!(await st()).res, say(NM + ' 모의고사: 계정이 바뀌면 앞사람의 결과가 보이지 않음'));
      await p.ctx.close();
    }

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
    await reloaded(p2, () => click(p2, '#backupApply')); await sleep(200);
    let s = await get(p2, ex.key);
    ok(s.stats[q1.id] && s.stats[q1.id].c === 5 && s.stats[q2.id] && s.done['s1-1-1'] && s.done['s1-1-2'] && s.mocks.length === 1 && s.custom.m1 && s.prefs.examDate.v === '2027-04-10', say('합치기: 더 최근 기록을 따르고 있던 기록은 남음'));
    ok((await get(p2, other.key)).done['s2-1-1'] === t, say('다른 시험 기록도 함께 불러옴'));
    ok(/불러왔습니다/.test(await toast(p2)), say('불러왔다고 알림 ' + await toast(p2)));
    // 백업 뒤에 지운 기록: 고르지 않으면 그대로, 고르면 되살린다
    await go(p2, '#/'); await click(p2, '#resetBtn');
    ok(!Object.keys((await get(p2, ex.key)).stats).length, say('모두 지우기'));
    await go(p2, '#/backup'); await upload(p2, file.text);
    ok(await p2.$eval('#backupRevive', e => !e.checked).catch(() => false) && /지운 기록 \d+개/.test(await text(p2, '#backupBox')), say('백업 뒤에 지운 기록이 있으면 되살릴지 물음 ' + (await text(p2, '#backupBox')).slice(-160)));
    await reloaded(p2, () => click(p2, '#backupApply')); await sleep(200);
    ok(!Object.keys((await get(p2, ex.key)).stats).length, say('고르지 않으면 지운 채로 둠'));
    await go(p2, '#/backup'); await upload(p2, file.text); await click(p2, '#backupRevive');
    await reloaded(p2, () => click(p2, '#backupApply')); await sleep(200);
    s = await get(p2, ex.key);
    ok(s.stats[q1.id] && s.stats[q1.id].t === t && s.wrong[q1.id] && s.mocks.length === 1 && s.custom.m1 && !Object.keys(s.del).some(k => /^(stats|wrong|mocks)/.test(k)), say('고르면 되살아남'));
    // 잘못된 파일
    await go(p2, '#/backup');
    for (const [name, c] of [['다른 JSON', { items: [] }], ['JSON이 아닌 파일', 'hello'], ['빈 백업', { kind: 'gisa-note-backup', v: 1, exams: {} }]]) {
      await upload(p2, c); ok(/백업 파일이 아닙니다|불러올 기록이 없습니다/.test(await text(p2, '#backupBox')) && !(await p2.$('#backupApply')), say('잘못된 파일: ' + name));
    }
    await upload(p2, { kind: 'gisa-note-backup', v: 1, exams: { [ex.id]: { stats: { [q1.id]: { c: '<img src=x onerror=window.pwn=1>', w: 1, s: 0, t } }, done: { 's1-1-1': t } } } });
    ok(/뺀 기록 1개/.test(await text(p2, '#backupBox')) && !(await p2.evaluate(() => window.pwn)), say('모양이 맞지 않는 기록은 뺌'));
    // 한글이 많은 기록: 글자마다 3바이트라 브라우저에 담기는 기록도 파일은 5MB를 넘을 수 있다
    {
      const many = {}; for (let i = 0; i < 1000; i++) many['b' + i] = { t, set: '큰 회차', sub: 's1', type: 'mc', q: '문제 ' + i, o: ['가', '나'], a: 1, my: 0, e: '긴해설'.repeat(600), code: '' };
      const big = JSON.stringify({ kind: 'gisa-note-backup', v: 1, exams: { [ex.id]: { custom: many } }, owner: [] });
      await go(p2, '#/'); await go(p2, '#/backup'); await upload(p2, big);
      await p2.waitForFunction(() => document.querySelector('#backupBox').textContent, { timeout: 10000 }).catch(() => {});
      ok(Buffer.byteLength(big) > 5000000 && /올린 문제 1000/.test(await text(p2, '#backupBox')) && !!(await p2.$('#backupApply')), say('5MB가 넘는 백업 파일도 읽음 ' + (await text(p2, '#backupBox')).slice(0, 60)));
    }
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
    await reloaded(p, () => click(p, '#backupApply')); await sleep(600);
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

  // 앱으로 설치해 열었을 때(display-mode: standalone): 뒤로 버튼, 목차와 뒤로 가기, 마지막 화면 이어 보기, 바닥글 버튼, 상태 표시줄 색
  const APP = () => { const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, addListener() {} } : mm(q); };
  async function appMode(ex) {
    const say = m => `[${ex.name}] 앱: ${m}`;
    const web = await open(ex.dir);
    ok(!(await web.$('.back-btn')) && !(await web.$('#reloadApp')), say('웹에서는 뒤로 버튼·새로고침 버튼이 없음(브라우저에 있음)'));
    await web.ctx.close();
    const p = await open(ex.dir, APP);
    const hash = () => p.evaluate(() => location.hash), shown = () => p.$eval('.back-btn', b => !b.hidden);
    const menuOpen = () => p.$eval('#sidebar', s => s.classList.contains('open'));
    const link = async h => { await p.evaluate(h => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }, h); await sleep(200); };
    ok(await p.evaluate(() => document.documentElement.classList.contains('app-mode')) && !(await shown()), say('처음 화면에서는 뒤로 버튼을 숨김'));
    ok(!!(await p.$('#shareHere')) && !!(await p.$('#reloadApp')), say('바닥글에 주소 공유·새로고침 버튼'));
    const pages = await p.$$eval('#sidebar a[href^="#/p/"]', as => as.slice(0, 2).map(a => a.getAttribute('href')));
    await link(pages[0]); await link('#/wrong');
    ok(await shown(), say('다른 화면에서는 뒤로 버튼이 보임'));
    await click(p, '.back-btn'); await sleep(300); ok(await hash() === pages[0], say('뒤로 버튼: 앞 화면으로 ' + await hash()));
    // 목차를 열고 뒤로 가면(버튼·휴대폰 뒤로 제스처) 목차만 닫힌다
    await click(p, '#menuBtn'); await sleep(250); ok(await menuOpen(), say('목차 열림'));
    await click(p, '.back-btn'); await sleep(300); ok(!(await menuOpen()) && await hash() === pages[0], say('목차를 연 채 뒤로 버튼: 목차만 닫힘'));
    await click(p, '#menuBtn'); await sleep(250); await p.evaluate(() => history.back()); await sleep(300);
    ok(!(await menuOpen()) && await hash() === pages[0], say('목차를 연 채 휴대폰 뒤로: 목차만 닫힘'));
    await click(p, '#menuBtn'); await sleep(250); await click(p, '#sidebar a[href="' + pages[1] + '"]'); await sleep(300);
    ok(!(await menuOpen()) && await hash() === pages[1], say('목차 링크로 이동'));
    await click(p, '.back-btn'); await sleep(400); ok(await hash() === pages[0], say('목차로 옮긴 뒤 뒤로 한 번에 앞 화면(목차 칸이 남지 않음) ' + await hash()));
    await click(p, '.back-btn'); await sleep(400); ok(await hash() === '' || await hash() === '#/', say('한 번 더 뒤로: 처음 화면'));
    // 바로 연 화면(돌아갈 기록 없음)에서 뒤로 버튼은 처음 화면으로
    const d = await open(ex.dir + '#/wrong', APP);
    ok(await d.$eval('.back-btn', b => !b.hidden), say('주소로 바로 연 화면에도 뒤로 버튼'));
    await click(d, '.back-btn'); await sleep(700);
    ok(await d.evaluate(() => location.hash) === '#/' && !!(await d.$('.hero')), say('돌아갈 기록이 없으면 처음 화면으로 ' + await d.evaluate(() => location.hash)));
    await d.ctx.close();
    // 멈춰 있던 화면은 다른 탭이 저장했다는 알림(storage)을 못 받을 수 있다. 돌아왔을 때 다시 읽지 않으면 다음에 저장할 때 덮어쓴다
    for (const [how, ev] of [['뒤로 가기로 되살아난 화면', "window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))"], ['다시 보인 화면', "document.dispatchEvent(new Event('visibilitychange'))"]]) {
      const r = await p.evaluate((k, ev) => {
        const s = JSON.parse(localStorage.getItem(k) || '{}'), id = 's1-1-1#' + (ev.length % 7 + 1); s.stats = s.stats || {}; s.stats[id] = { c: 1, w: 0, s: 1, t: Date.now() };
        localStorage.setItem(k, JSON.stringify(s)); (0, eval)(ev); IPEStore.replace(IPEStore.get(), IPEStore.get().owner);
        return [!!(JSON.parse(localStorage.getItem(k)).stats || {})[id], !!IPEStore.get().stats[id]];
      }, ex.key, ev);
      ok(r[0] && r[1], say(how + '이 다른 탭의 기록을 덮어쓰지 않음 ' + r));
    }
    // 아이콘으로 다시 열면 마지막 화면을 이어 볼 수 있다
    await link(pages[1]); await p.evaluate(() => window.scrollTo(0, 500)); await sleep(300);
    await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await p.goto(srv.url + ex.dir, { waitUntil: 'load' }); await sleep(300);
    const t = await p.$eval('#toast', e => e.classList.contains('show') ? e.textContent : '').catch(() => '');
    ok(/마지막으로 보던 화면/.test(t) && /이어 보기/.test(t), say('다시 열면 이어 보기 안내 ' + t));
    await click(p, '.toast-btn'); await sleep(400);
    ok(await hash() === pages[1] && Math.abs(await p.evaluate(() => window.pageYOffset) - 500) <= 2, say('이어 보기: 그 화면의 그 자리 ' + await hash()));
    // 어두운 화면이면 상태 표시줄 색도 어둡게
    const meta = () => p.$eval('meta[name="theme-color"]', m => m.content), base = await meta();
    await click(p, '#themeBtn'); const dark = await meta(); await click(p, '#themeBtn');
    ok(dark !== base && await meta() === base, say('테마에 따라 상태 표시줄 색 ' + base + ' / ' + dark));
    // 좁은 화면에서 뒤로 버튼이 더해져도 위 막대가 넘치지 않는다
    await p.setViewport({ width: 320, height: 700 }); await sleep(150);
    const over = await p.evaluate(() => { const b = document.querySelector('.topbar'); return document.documentElement.scrollWidth > innerWidth + 1 || [].some.call(b.children, c => c.getBoundingClientRect().right > innerWidth + 1); });
    ok(!over, say('320px에서 위 막대가 넘치지 않음'));
    await p.ctx.close();
  }

  await Promise.all([run(EXAMS[0]), run(EXAMS[1]), account(), appMode(EXAMS[0]), appMode(EXAMS[1])]);
  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  // 파일을 다 받지 못하고 열렸을 때: 앱을 시작하지 않고 알리며, 풀던 모의고사가 그대로 남는다
  for (const ex of EXAMS) {
    const p = await open(ex.dir + '#/mock'), n = errs.length; let block = '';
    await p.evaluate(() => [...document.querySelectorAll('.q')].slice(0, 5).forEach(q => q.querySelector('.opts button').click())); await sleep(1200);
    const picks = async () => { const d = (await get(p, ex.key)).drafts || {}; return Object.keys((d.mock || {}).picks || {}).length; }, before = await picks();
    await p.setBypassServiceWorker(true); await p.setRequestInterception(true); p.on('request', r => { if (block && r.url().endsWith(block)) r.abort(); else r.continue(); });
    const got = [];
    for (block of ['data/s3.js', 'assets/app.js', 'assets/core.js']) { await reload(p); got.push(/다 받지 못했습니다.*기록은 그대로/.test(await text(p, '#main')) && !(await p.$('.q')) && await picks() === before); }
    block = 'assets/sync.js'; await reload(p); const noSync = !!(await p.$('.q'));
    block = 'data/s3.js'; await reload(p); block = ''; await reloaded(p, () => p.click('#main .btn')); await sleep(150);
    ok(before === 5 && got.every(Boolean) && noSync && /^5 \//.test(await text(p, '#answered')), ex.name + ' 파일을 받지 못했을 때 ' + JSON.stringify([before, got, noSync, await text(p, '#answered')]));
    errs.length = n;   // 빠진 파일을 찾는 오류는 일부러 낸 것
    await p.ctx.close();
  }

  await browser.close(); await srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
