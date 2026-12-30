// 풀이 흐름 테스트: 모의고사 저장 횟수·남은 시간, 이어 풀기 카드의 답한 수, 검색, 오답노트 빈 화면, 로그인한 기기의 백업 불러오기
// 사용: node tests/flow-e2e.js
const fs = require('fs'), os = require('os'), path = require('path');
const { ROOT, loadIPE, allQuestions, serve, launch, reporter, reloaded, sleep } = require('./lib');
const { FAKE } = require('./fake-sync');
const T = reporter('flow-e2e'), ok = T.ok;
const IPE_KEY = 'ipe2027-study-v1', BD_KEY = 'bigdata2027-study-v1', DAY = 86400000;
const EXAMS = [{ name: '정처기', id: 'ipe', dir: '', key: IPE_KEY }, { name: '빅분기', id: 'bigdata', dir: 'bigdata/', key: BD_KEY }];
EXAMS.forEach(ex => { ex.IPE = loadIPE(path.join(ROOT, ex.dir)); ex.QS = allQuestions(ex.IPE); ex.Q = Object.fromEntries(ex.QS.map(q => [q.id, q])); });

(async () => {
  const srv = await serve(), browser = await launch(), errs = [];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ipe-flow-'));
  // 시험마다 새 저장 공간에서 연다. state: 미리 넣을 기록
  async function open(ex, { state, init, hash = '', width = 1280, noFont } = {}) {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
    page.ctx = ctx; page.asked = []; page.answer = true;
    page.on('pageerror', e => errs.push(ex.name + ' ' + e.message));
    page.on('requestfailed', r => { if (r.url().startsWith(srv.url) && !/ERR_ABORTED/.test(r.failure().errorText)) errs.push(`${ex.name} 파일을 받지 못함 ${r.url()} ${r.failure().errorText}`); });
    page.on('dialog', d => { page.asked.push(d.message()); return page.answer ? d.accept() : d.dismiss(); });
    await page.setViewport({ width, height: 900 });
    // 서비스 워커가 받는 요청은 여기서 막을 수 없으므로(새로고침 뒤 글꼴이 들어옴) 서비스 워커도 건너뛴다
    if (noFont) { await page.setBypassServiceWorker(true); await page.setRequestInterception(true); page.on('request', r => r.url().includes('jsdelivr') ? r.abort() : r.continue()); }
    if (init) await page.evaluateOnNewDocument(init);
    if (state) await page.evaluateOnNewDocument((k, s) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, s); } }, ex.key, JSON.stringify(state));
    await page.goto(srv.url + ex.dir + hash, { waitUntil: 'load' }); await sleep(120);
    return page;
  }
  const go = async (p, h, ms = 80) => { await p.evaluate(x => { location.hash = x; }, h); await sleep(ms); };
  const get = (p, k) => p.evaluate(x => JSON.parse(localStorage.getItem(x) || '{}'), k);
  const text = (p, sel) => p.$eval(sel, e => e.textContent).catch(() => '');
  const click = (p, sel) => p.$eval(sel, e => { e.click(); }).then(() => sleep(60), () => ok(false, '누를 것이 없음 ' + sel));
  const qids = p => p.$$eval('.q', a => a.map(q => q.dataset.qid));
  const inQ = (id, sel = '') => `.q[data-qid="${id}"] ${sel}`;
  const pick = (p, q, right) => p.evaluate((id, a, r) => { [...document.querySelectorAll(`.q[data-qid="${id}"] .opts button`)].find(b => (+b.dataset.i === a) === r).click(); }, q.id, q.a, right).then(() => sleep(30));
  // localStorage에 이 시험의 기록을 몇 번 쓰는지 센다
  const COUNT = `(function(){var o=Storage.prototype.setItem;window.writes=0;Storage.prototype.setItem=function(k,v){if(/study-v1$/.test(k))window.writes++;return o.call(this,k,v);};})()`;

  // ---- 모의고사를 제출할 때 기록을 한 번만 저장한다
  const batch = ex => async () => {
    const say = m => `[${ex.name}] ${m}`, p = await open(ex, { init: COUNT, hash: '#/mock' });
    const ids = await qids(p);
    await pick(p, ex.Q[ids[0]], true); await pick(p, ex.Q[ids[1]], false);
    await p.evaluate(() => { window.writes = 0; document.querySelector('#submitMock').click(); }); await sleep(100);
    let s = await get(p, ex.key);
    ok(await p.evaluate(() => window.writes) === 1, say('필기 모의고사 제출: 저장 1번 ' + await p.evaluate(() => window.writes)));
    ok(Object.keys(s.stats).length === 80 && Object.keys(s.wrong).length === 79 && s.stats[ids[0]].c === 1 && s.stats[ids[1]].w === 1 && s.mocks.length === 1 && !s.drafts.mock, say('필기 모의고사 제출: 80문제의 기록과 점수'));
    ok(+(await text(p, '#wrongCount')) === 79, say('오답 수 배지도 바뀜'));
    await go(p, '#/pmock');
    const n = (await qids(p)).length;
    await p.evaluate(() => { window.writes = 0; document.querySelector('#submitMock').click(); }); await sleep(100);
    s = await get(p, ex.key);
    ok(await p.evaluate(() => window.writes) === 1, say('실기 모의고사 제출: 저장 1번 ' + await p.evaluate(() => window.writes)));
    ok(Object.keys(s.stats).length === 80 + n && s.pmocks.length === 1 && s.pmocks[0].score === 0, say('실기 모의고사 제출: 모든 문제의 기록과 점수'));
    await p.ctx.close();
  };

  // ---- 이어 풀기 카드와 모의고사 화면이 답한 문제를 같은 기준으로 센다
  async function answered() {
    const ex = EXAMS[1], p = await open(ex, { hash: '#/pmock' });
    const t3 = (await qids(p)).find(x => /^p-4-/.test(x));
    await p.type(inQ(t3, '.pm-field input'), '1.5'); await sleep(900);
    ok(/^0 \/ 6/.test(await text(p, '#answered')), '제3유형 소문항 하나만 쓰면 모의고사 화면은 0 / 6');
    await go(p, '#/');
    ok(/ 0 \/ 6 답함/.test(await text(p, '.resume-card')), '이어 풀기 카드도 0 / 6 ' + await text(p, '.resume-card'));
    await p.ctx.close();
  }

  // ---- 화면이 가려져 타이머가 멈춰 있어도 남은 시간은 실제로 지난 만큼 줄어든다
  const SHIFT = `(function(){var o=Date.now;window.shift=0;Date.now=function(){return o()+window.shift;};Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return window.vis||'visible';}});window.setVis=function(v){window.vis=v;document.dispatchEvent(new Event('visibilitychange'));};})()`;
  const timer = (kind, minutes) => async () => {
    const ex = EXAMS[1], p = await open(ex, { init: SHIFT, hash: '#/' + kind });
    if (kind === 'mock') await pick(p, ex.Q[(await qids(p))[0]], true); else { await p.type('.pm-field input[type=text]', '3'); await sleep(900); }
    // 타이머가 돌 틈 없이 10분이 지난 뒤 화면을 떠난 것처럼 한 번에 실행한다
    const left = await p.evaluate((k, kind) => { window.shift = 600000; setVis('hidden'); return JSON.parse(localStorage.getItem(k)).drafts[kind].left; }, ex.key, kind);
    const want = minutes * 60000 - 600000;
    ok(left <= want && left > want - 20000, `[${kind}] 화면을 떠날 때 남은 시간이 실제와 같음 ${left} / ${want}`);
    const shown = await p.evaluate(() => { window.shift = 1200000; setVis('visible'); return document.querySelector('#timer').textContent; });
    ok(+shown.split(':')[0] >= minutes - 21 && +shown.split(':')[0] < minutes - 19, `[${kind}] 돌아오면 바로 남은 시간을 고쳐 보여 줌 ${shown}`);
    const done = await p.evaluate(() => { setVis('hidden'); window.shift = 4 * 3600000; setVis('visible'); return document.querySelector('#mockResult').textContent; });
    ok(/시간이 끝나 자동으로 제출/.test(done), `[${kind}] 떠난 사이 시간이 끝났으면 돌아오자마자 제출`);
    const s = await get(p, ex.key), m = s[kind + 's'];
    ok(m && m.length === 1 && m[0].used === minutes * 60, `[${kind}] 걸린 시간은 제한시간까지 ${m && m[0] && m[0].used}`);
    await p.ctx.close();
  };

  // ---- 폴더블 등 특수한 크기: 아주 좁은 커버 화면, 세로가 짧은 화면, 접었다 펴기
  const fold = ex => async () => {
    const wrong = {}; ex.QS.slice(0, 235).forEach(x => { wrong[x.id] = { t: Date.now() }; });
    const custom = { m1: { t: Date.now(), set: '아주 긴 회차 이름 2024년 2회 필기 CBT 복원 문제', sub: 's1', type: 'mc', q: '문제', o: ['가', 'VeryLongIdentifierNameWithoutBreaks_ABCDEFGHIJKLMN'], a: 1, e: '' } };
    const p = await open(ex, { state: { wrong, custom } }), say = m => '[' + ex.name + '] ' + m;
    const size = async (w, h) => { await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true }); await sleep(80); };
    // 앱으로 설치해 열면 뒤로 버튼이 하나 더 있다
    const app = await open(ex, { state: { wrong }, noFont: true, init: "(function(){var m=window.matchMedia.bind(window);window.matchMedia=function(q){return /display-mode:\\s*standalone/.test(q)?{matches:true,media:q,addEventListener:function(){},addListener:function(){}}:m(q);};})()" });
    await go(app, '#/mock');
    for (const [w, h] of [[280, 653], [260, 280]]) for (const [v, back] of [[p, false], [app, true]]) {
      await v.setViewport({ width: w, height: h, isMobile: true, hasTouch: true }); await sleep(80);
      const r = await v.evaluate(() => { const e = document.querySelector('.back-btn'); const i = document.querySelector('#searchInput').getBoundingClientRect(), a = document.querySelector('.top-links a:last-child').getBoundingClientRect(); return [Math.round(i.width), Math.round(a.left - i.right), document.documentElement.scrollWidth, !!e && !e.hidden]; });
      ok(r[0] >= 40 && r[1] >= 2 && r[2] <= w && r[3] === back, say(w + 'px' + (back ? ' 뒤로 버튼' : '') + ' 검색칸이 눌릴 만큼 남고 겹치지 않음 ' + r));
    }
    await app.ctx.close();
    for (const h of ['#/mine/edit/m1', '#/p/p-3-1', '#/mock']) for (const w of [280, 260]) { await size(w, 653); await go(p, h); ok(await p.evaluate(w => document.documentElement.scrollWidth <= w, w), say(h + ' ' + w + 'px 옆으로 넘치지 않음')); }
    for (const [w, h] of [[260, 280], [653, 280], [844, 390], [280, 653]]) {
      await size(w, h); await go(p, '#/'); await go(p, '#/mock');
      const r = await p.evaluate(() => { window.scrollTo(0, 3000); const m = document.querySelector('#mockHead'), a = Math.round(m.getBoundingClientRect().bottom), t = document.querySelector('#timer').getBoundingClientRect(), bar = document.querySelector('.topbar').getBoundingClientRect().bottom; document.querySelector('#gridBtn').click(); return [a, Math.round(document.querySelector('.mock-grid').getBoundingClientRect().bottom), t.top >= bar && document.querySelector('#submitMock, #mockHead .btn:not(#gridBtn)').getBoundingClientRect().top >= bar]; });
      ok(r[0] <= h * .4 && r[1] <= h && r[2], say(w + 'x' + h + ' 모의고사의 고정 머리와 번호판이 화면을 다 가리지 않음 ' + r));
    }
    // 읽던 문제가 접기 전후에 같은 자리에 있다
    for (const h of ['#/mock', '#/p/s1-1-1']) for (const [A, B] of [[[344, 882], [673, 841]], [[280, 653], [653, 512]], [[844, 390], [390, 844]], [[540, 720], [1114, 720]]]) {
      await size(...A); await go(p, '#/'); await go(p, h);
      const at = () => p.evaluate(() => { const m = document.querySelector('#mockHead') || document.querySelector('.topbar'); return Math.round(document.querySelectorAll('.q')[6].getBoundingClientRect().top - m.getBoundingClientRect().bottom); });
      await p.evaluate(() => { const q = document.querySelectorAll('.q')[6]; q.scrollIntoView(); window.scrollBy(0, -170); }); await sleep(300);
      const a = await at(); await size(...B); await sleep(250); const b = await at(); await size(...A); await sleep(250); const c = await at();
      ok(Math.abs(b - a) < 120 && Math.abs(c - a) < 60, say(h + ' ' + A.join('x') + ' → ' + B.join('x') + ' 접었다 펴도 보던 문제가 그대로 ' + [a, b, c]));
    }
    await size(673, 841); await go(p, '#/'); await size(344, 882); ok(await p.evaluate(() => window.pageYOffset) === 0, say('맨 위에서는 움직이지 않음'));
    await p.ctx.close();
  };

  // ---- 오답노트에서 뺀 문제 되돌리기, 같은 약술형 답을 두 번 비교해도 한 번만 기록
  const undo = ex => async () => {
    const say = m => '[' + ex.name + '] ' + m, t = Date.now() - 3 * DAY, ids = ex.QS.slice(0, 3).map(q => q.id), wrong = {}, stats = {};
    ids.forEach(id => { wrong[id] = { t }; stats[id] = { c: 1, w: 2, s: 1, t }; });
    const p = await open(ex, { state: { wrong, stats }, hash: '#/wrong' }), order = () => p.$$eval('.q', a => a.map(q => q.dataset.qid)), cut = i => p.evaluate(i => document.querySelectorAll('.wrong-bar .btn.ok')[i].click(), i), back = () => p.evaluate(() => [...document.querySelectorAll('#toast button')].find(b => b.textContent === '되돌리기').click());
    const first = await order(); await cut(1); await sleep(40);
    const gone = await get(p, ex.key), seen = await order();
    ok(!gone.wrong[first[1]] && seen.length === 2 && /오답노트에서 뺐습니다/.test(await text(p, '#toast')), say('빼면 되돌리기를 보여 줌'));
    await back(); await sleep(40); const s = await get(p, ex.key);
    ok(s.wrong[first[1]] && s.wrong[first[1]].t > gone.del['wrong:' + first[1]] && !s.del['wrong:' + first[1]] && JSON.stringify(s.stats[first[1]]) === JSON.stringify(stats[first[1]]) && (await order()).join() === first.join() && await text(p, '#wrongCount') === '3', say('되돌리면 제자리에 다시 나오고 풀이 기록은 그대로, 다른 기기와 합쳐도 남는 시각 ' + JSON.stringify(s.wrong[first[1]])));
    for (let i = 0; i < 3; i++) { await cut(0); await sleep(30); }
    ok((await order()).length === 0, say('모두 뺌')); await back(); await sleep(60); ok((await order()).join() === first[2] && /전체 1/.test(await text(p, '.drill-areas')), say('마지막 문제를 되돌리면 목록을 다시 그림'));
    await cut(0); await sleep(30); await go(p, '#/'); await back(); await sleep(40);
    ok((await get(p, ex.key)).wrong[first[2]] && await p.evaluate(() => !!document.querySelector('.hero')) && await text(p, '#wrongCount') === '1', say('다른 화면에 간 뒤에 눌러도 되돌리고 화면은 그대로'));
    await p.ctx.close();
    const es = ex.QS.find(q => q.type === 'essay'); if (!es) return;
    const v = await open(ex, { hash: '#/p/' + es.pid }), q = `.q[data-qid="${es.id}"]`, send = () => v.evaluate(q => document.querySelector(q + ' [type=submit]').click(), q), self = n => v.evaluate((q, n) => document.querySelector(q + ' [data-self="' + n + '"]').click(), q, n), st = async () => (await get(v, ex.key)).stats[es.id];
    await v.type(q + ' textarea', '답안'); await send(); await self(1); await send(); await self(0); const a = await st();
    ok(a.c === 0 && a.w === 1, say('같은 약술형 답을 다시 비교해 채점을 바꾸면 앞의 기록을 고침 ' + JSON.stringify(a)));
    await v.type(q + ' textarea', ' 새로'); await send(); await self(1); const b = await st(); ok(b.c === 1 && b.w === 1, say('답안을 고쳐 다시 비교하면 새로 푼 것 ' + JSON.stringify(b)));
    await v.ctx.close();
  };

  // ---- 로그아웃하면 내 문제 올리기에 쓰던 글도 지운다(공용 기기에서 다음 사람에게 보이지 않게)
  const leave = async () => {
    const A = { uid: 'uidA', email: 'a@example.com', name: '가' };
    const p = await open(EXAMS[0], { init: `if(!sessionStorage.getItem('fk')){sessionStorage.setItem('fk','1');localStorage.setItem('fake-user',${JSON.stringify(JSON.stringify(A))});}` + FAKE, state: { owner: 'uidA', wrong: { 's1-1-1#0': { t: Date.now() } }, custom: { m1: { t: Date.now(), set: '내 회차', type: 'mc', q: '올린 문제', o: ['가', '나'], a: 1, e: '' } } }, hash: '#/mine' }); await sleep(300);
    ok(/내 회차/.test(await text(p, '.mine-list')), '올린 문제가 보임'); await p.type('#mText', '내가 쓰던 글'); await p.evaluate(() => { document.activeElement.blur(); sessionStorage.setItem('mine-edit-bigdata', JSON.stringify({ owner: 'uidA', id: 'x', form: ['고치던 글'] })); });
    const kept = () => p.evaluate(() => [document.querySelector('#mText').value, Object.keys(sessionStorage).filter(k => /^mine-/.test(k) && /글/.test(sessionStorage.getItem(k))).join()]);
    ok((await kept())[1].includes('mine-draft-ipe'), '로그인해 쓰던 글 보관 ' + await kept());
    await click(p, '#accountBtn'); await click(p, '#logout'); await sleep(500);
    ok((await kept()).join('') === '', '로그아웃하면 화면과 보관한 글이 모두 지워짐 ' + await kept()); ok(!/내 회차/.test(await text(p, '#main')), '올린 문제 목록도 화면에서 사라짐');
    await p.reload({ waitUntil: 'load' }); await sleep(200); ok((await kept()).join('') === '', '새로고침해도 나타나지 않음 ' + await kept());
    await p.evaluate(a => localStorage.setItem('fake-user', a), JSON.stringify(A)); await go(p, '#/wrong'); await p.reload({ waitUntil: 'load' }); await sleep(500); await go(p, '#/'); await go(p, '#/wrong');
    ok((await qids(p)).length === 1, '다시 로그인하면 계정의 오답이 보임'); await click(p, '.wrong-bar .btn.ok'); await p.evaluate(() => [...document.querySelectorAll('#toast button')].find(b => b.textContent === '되돌리기').click()); await sleep(40); await click(p, '.wrong-bar .btn.ok');
    await click(p, '#accountBtn'); await click(p, '#logout'); await sleep(500); ok(!/되돌리기/.test(await text(p, '#toast')), '로그아웃하면 앞에서 뺀 문제의 되돌리기 버튼이 남지 않음'); ok(!(await qids(p)).length && /아직 틀린 문제가 없습니다/.test(await text(p, '#main')), '오답노트에서 로그아웃해도 문제가 화면에 남지 않음');
    await p.ctx.close();
  };

  // ---- 탭 두 개에서 쓰다가 한쪽에서 로그아웃하면 다른 탭의 화면과 쓰던 글도 비운다
  const HOOK = FAKE + `(function(){var a=window.IPE_SYNC_TEST_ADAPTER,on=a.onAuth;a.onAuth=function(f){window.__auth=f;on(f);};})();`;
  const loginAs = (u, more) => `if(!sessionStorage.getItem('fk')){sessionStorage.setItem('fk','1');localStorage.setItem('fake-user',${JSON.stringify(JSON.stringify(u))});}` + HOOK + (more || '');
  const otherTab = async () => {
    const A = { uid: 'uidA', email: 'a@example.com', name: '가' }, ex = EXAMS[0];
    const state = { owner: 'uidA', wrong: { 's1-1-1#0': { t: Date.now() } }, custom: { m1: { t: Date.now(), set: '내 회차', type: 'mc', q: '올린 문제', o: ['가', '나'], a: 1, e: '' } } };
    const p = await open(ex, { init: loginAs(A), state, hash: '#/' }); await sleep(300);
    const tab = async h => { const q = await p.ctx.newPage(); q.on('dialog', d => d.accept()); await q.evaluateOnNewDocument(`sessionStorage.setItem('fk','1');` + HOOK); await q.goto(p.url().split('#')[0] + h, { waitUntil: 'load' }); await sleep(300); return q; };
    const w = await tab('#/wrong'), m = await tab('#/mine'), g = await tab('#/p/s1-1-1');
    await g.evaluate(() => document.querySelector('.q .opts button').click()); await sleep(60); ok(await g.evaluate(() => !!document.querySelector('.q .opts button:disabled, .q .explain, .q.answered, .q .opts .ok, .q .opts .bad, .q .opts .right, .q .opts .wrong')), '문제 페이지에서 답을 고름');
    const fresh = await (async () => { const n = await tab('#/p/s1-1-1'), h = await n.$eval('.q', e => e.className + '|' + e.querySelectorAll('button:disabled').length); await n.close(); return h; })();
    ok((await qids(w)).length === 1 && /내 회차/.test(await text(m, '#main')), '다른 탭에 기록이 보임');
    await m.evaluate(() => { const t = document.querySelector('#mText'); t.value = '다른 탭에서 쓰던 글'; t.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(500);
    await p.bringToFront(); await click(p, '#accountBtn'); await click(p, '#logout'); await sleep(400);
    for (const q of [w, m, g]) await q.evaluate(() => window.__auth(null)); await sleep(400);   // Firebase는 다른 탭에도 로그아웃을 알린다
    ok(!(await qids(w)).length, '다른 탭의 오답노트도 비움');
    ok(await g.$eval('.q', e => e.className + '|' + e.querySelectorAll('button:disabled').length) === fresh, '다른 탭의 문제 페이지에 고른 답이 남지 않음');
    ok(!/내 회차/.test(await text(m, '#main')) && !await m.evaluate(() => document.querySelector('#mText').value + Object.keys(sessionStorage).filter(k => /^mine-/.test(k)).join()), '다른 탭의 내 문제와 쓰던 글도 비움');
    await p.ctx.close();
  };

  // ---- 두 기기의 기록을 합쳐 계정 한도를 넘으면 까닭과 할 일을 알리고, 줄이면 다시 저장된다
  const tooBig = async () => {
    const A = { uid: 'uidA', email: 'a@example.com', name: '가' }, ex = EXAMS[0], big = (set, n) => ({ t: Date.now(), set, type: 'short', q: '가'.repeat(n), ans: ['x'], e: '' });
    const limit = `(function(){var a=window.IPE_SYNC_TEST_ADAPTER,s=a.sync;a.sync=function(u,l,m,x){var all=JSON.parse(localStorage.getItem('fake-server')||'{}'),v=JSON.stringify(m(all[u]||null,l));
      if(new Blob([v]).size>1048000)return Promise.reject({code:'invalid-argument'});if(v.length>=900000)return Promise.reject({code:'permission-denied'});return s.call(a,u,l,m,x);};})();`;
    for (const [name, a, b] of [['바이트 한도', '가', 200000], ['글자 수 한도', 'a', 500000]]) {
      const mk = (s) => { const c = big(s, b); c.q = a.repeat(b); return c; };
      const p = await open(ex, { init: `if(!sessionStorage.getItem('fk'))localStorage.setItem('fake-server',${JSON.stringify(JSON.stringify({ uidA: { custom: { srv: mk('다른 기기 회차') } } }))});` + loginAs(A, limit), state: { owner: 'uidA', custom: { loc: mk('이 기기 회차') } }, hash: '#/' }); await sleep(600);
      const say = await text(p, '#toast'), title = await p.$eval('#accountBtn', e => e.title);
      ok(/한도/.test(say) && /내 문제/.test(say) && !/허용된 사용자/.test(say) && /한도/.test(title), name + '를 넘으면 까닭을 알림 "' + say + '" / ' + title);
      await p.evaluate(() => { const s = IPEStore.get(); delete s.custom.loc; s.del['custom:loc'] = Date.now() + 1; IPEStore.syncNow(); }); await sleep(500);
      ok(/저장됨/.test(await p.$eval('#accountBtn', e => e.title)) && Object.keys((await get(p, ex.key)).custom).join() === 'srv', name + ': 줄이면 다시 저장되고 다른 기기의 회차를 받음');
      await p.ctx.close();
    }
  };

  // ---- 평균이 60점을 넘어도 과락이 있으면 합격선 위라고 하지 않는다
  const failSubject = async () => {
    const t = Date.now(), m = (i, s) => ({ t: t - i * DAY, avg: Math.round(s.reduce((a, b) => a + b) / 4), pass: s.every(x => x >= 40), s, used: 60 }), dday = async mocks => { const p = await open(EXAMS[0], { state: { mocks, prefs: { examDate: { v: '2027-04-10', kind: '필기', t } } } }), v = await text(p, '#dday'); await p.ctx.close(); return v; };
    const a = await dday([m(2, [80, 80, 80, 80]), m(1, [90, 90, 90, 35])]), b = await dday([m(1, [80, 80, 80, 80])]), c = await dday([m(1, [50, 50, 50, 30])]);
    ok(/평균은 합격선 위지만 과락\(40점 미만\)이 1회 있었습니다: 4과목/.test(a), '과락이 있으면 과목과 함께 알림 ' + a);
    ok(/합격선 위/.test(b) && !/과락/.test(b) && /합격선\(60점\)까지 15점/.test(c), '과락이 없거나 평균이 모자라면 그대로 ' + c);
  };

  // ---- 켜 둔 처음 화면으로 다음 날 돌아오면 D-day와 오늘 복습을 다시 센다
  const nextDay = async () => {
    const ex = EXAMS[0], now = Date.now(), pad = n => (n < 10 ? '0' : '') + n, d = new Date(now + 10 * DAY), v = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const p = await open(ex, { init: SHIFT.replace('window.shift=0;', 'window.shift=0;var D=Date;window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(o()+window.shift);}};window.Date.now=function(){return o()+window.shift;};'), state: { prefs: { examDate: { v, kind: '필기', t: now } }, wrong: { 's1-1-1#0': { t: now } }, stats: { 's1-1-1#0': { c: 0, w: 1, s: 0, t: now } } } });
    const see = async () => [await text(p, '.dday-n'), await text(p, '#review')].join(' / ');
    const a = await see(); ok(/^D-10 /.test(a) && /오늘 복습할 오답이 없습니다/.test(a), '처음 화면: 오늘의 D-day와 복습 ' + a);
    await p.evaluate(() => { window.keepMe = document.querySelector('#dday'); setVis('hidden'); setVis('visible'); });
    ok(await p.evaluate(() => window.keepMe === document.querySelector('#dday')), '같은 날 돌아오면 화면을 다시 그리지 않음');
    await p.evaluate(() => { setVis('hidden'); window.shift = 86400000; setVis('visible'); }); await sleep(60);
    const b = await see(); ok(/^D-9 /.test(b) && /^D-9 \/ 1오늘 복습할 오답/.test(b), '다음 날 돌아오면 D-day와 오늘 복습이 바뀜 ' + b);
    await p.ctx.close();
  };

  // ---- 로그인한 기기에서 두 시험이 담긴 백업을 불러온다
  const backupOf = exams => { const f = path.join(tmp, Math.random().toString(36).slice(2) + '.json'); fs.writeFileSync(f, JSON.stringify({ kind: 'gisa-note-backup', v: 1, exams })); return f; };
  async function restore(p, exams) {
    await go(p, '#/backup');
    await (await p.$('#backupFile')).uploadFile(backupOf(exams)); await sleep(250);
    await reloaded(p, () => click(p, '#backupApply')); await sleep(500);
  }
  async function owner() {
    const ex = EXAMS[0], A = { uid: 'uidA', email: 'a@example.com', name: '가' }, t = Date.now() - 2 * DAY;
    const login = `if(!sessionStorage.getItem('fk')){sessionStorage.setItem('fk','1');localStorage.setItem('fake-user',${JSON.stringify(JSON.stringify(A))});}`;
    const both = { ipe: { done: { 's1-1-1': t } }, bigdata: { done: { 's2-1-1': t } } };
    let p = await open(ex, { init: login + FAKE }); await sleep(300);
    ok((await get(p, IPE_KEY)).owner === 'uidA', '로그인한 상태로 시작');
    await restore(p, both);
    ok((await get(p, BD_KEY)).owner === 'uidA' && (await get(p, BD_KEY)).done['s2-1-1'] === t, '열어 본 적 없는 다른 시험의 기록도 내 기록으로 저장');
    await click(p, '#accountBtn'); await click(p, '#logout'); await sleep(500);
    ok(!(await get(p, IPE_KEY)).owner && !Object.keys((await get(p, IPE_KEY)).done || {}).length && await p.evaluate(k => localStorage.getItem(k), BD_KEY) === null, '로그아웃하면 두 시험의 기록이 모두 기기에서 지워짐');
    const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('fake-server')));
    ok(sv.uidA.done['s1-1-1'] === t && sv['uidA/bigdata'] && sv['uidA/bigdata'].done['s2-1-1'] === t, '지우기 전에 두 시험 모두 계정에 저장됨');
    await p.ctx.close();
    // 다른 사람의 계정 기록이 남아 있으면 섞지 않는다
    p = await open(ex, { init: login + FAKE }); await sleep(300);
    await p.evaluate((k, t) => localStorage.setItem(k, JSON.stringify({ owner: 'uidB', done: { 's3-1-1': t } })), BD_KEY, t);
    await restore(p, both);
    const o = await get(p, BD_KEY);
    ok(o.owner === 'uidB' && !o.done['s2-1-1'] && o.done['s3-1-1'] === t && (await get(p, IPE_KEY)).done['s1-1-1'] === t, '다른 계정의 기록에는 합치지 않음 ' + JSON.stringify(o));
    ok(/빅분기 기록은 빼고 불러왔습니다/.test(await text(p, '#toast')), '빼고 불러온 시험을 알려 줌 ' + await text(p, '#toast'));
    await p.ctx.close();
  }

  // ---- 검색: 모범 답안·모범 코드, 검색칸
  async function search() {
    const b = await open(EXAMS[1], { hash: '#/search/ttest_ind' });
    const hrefs = p => p.$$eval('.search-hit', a => a.map(x => x.getAttribute('href')));
    // 모범 코드에만 있는 낱말(본문·문제 글·해설에는 없음)도 찾는다
    const rest = EXAMS[1].QS.map(q => q.sub.html + JSON.stringify([q.q, q.e, q.code, q.parts])).join(' ').toLowerCase();
    const only = [...new Set(EXAMS[1].QS.flatMap(q => (q.model || '').match(/[A-Za-z_]{8,}/g) || []))].filter(w => !rest.includes(w.toLowerCase())).slice(0, 3);
    ok(only.length === 3, '모범 코드에만 있는 낱말 ' + only);
    for (const w of ['ttest_ind', 'RandomForestClassifier', 'chi2_contingency', ...only]) {
      await go(b, '#/search/' + w); const want = EXAMS[1].QS.filter(q => (q.model || '').includes(w)).map(q => '#/p/' + q.pid), got = await hrefs(b);
      ok(want.length && want.every(x => got.includes(x)), `모범 코드에 나오는 ${w} 검색 ` + want.filter(x => !got.includes(x)));
    }
    await b.ctx.close();
    const p = await open(EXAMS[0], { hash: '#/search/ERD' });
    ok(await p.$eval('#searchInput', e => e.value) === 'ERD', '주소로 열어도 검색칸에 검색어가 있음');
    await go(p, '#/search/' + encodeURIComponent('응집도')); await p.goBack(); await sleep(100);
    ok(await p.$eval('#searchInput', e => e.value) === 'ERD', '뒤로 가면 검색칸도 앞 검색어로');
    await go(p, '#/p/s1-1-1'); ok(await p.$eval('#searchInput', e => e.value) === '', '검색 결과가 아닌 화면으로 옮기면 검색칸을 비움');
    // 띄어쓰기를 빼고 찾아도 짧은 영문 약어가 영어 낱말 안쪽(Wrapper Object의 rpo, relationship의 ip)에 걸리지 않는다
    await go(p, '#/search/RPO'); const rpo = await p.$$eval('.search-hit', a => a.map(x => x.getAttribute('href')));
    ok(rpo.slice().sort().join() === '#/p/p-2-2,#/p/s2-4-1', 'RPO는 정말 RPO가 나오는 페이지만 ' + rpo);
    // 표 안의 긴 말(SELECT·INSERT·UPDATE·DELETE)은 기호 자리에서 줄을 바꿔 휴대전화에서 옆으로 넘치지 않고, 검색 색인과 찾은 말 표시는 그대로다
    const vp = p.viewport(); await p.setViewport({ width: 390, height: 844 }); await go(p, '#/p/p-2-2');
    const wide = await p.$$eval('.content:not(.easy) .table-wrap', ts => ts.filter(t => t.scrollWidth > t.clientWidth + 1).length);
    ok(wide === 0, '390 폭에서 옆으로 넘치는 표가 없음 ' + wide);
    await go(p, '#/search/' + encodeURIComponent('INSERT·UPDATE')); await p.click('.search-hit[href="#/p/p-2-2"]'); await sleep(200);
    ok((await p.$$eval('mark.found', m => m.map(x => x.textContent).join(''))).includes('INSERT·UPDATE'), '줄바꿈 자리가 낀 말도 찾은 말로 표시');
    await p.setViewport(vp);
    await go(p, '#/search/LRU'); const lru = await p.$$eval('.search-hit', a => a.map(x => x.getAttribute('href')));
    ok(lru.includes('#/p/s3-3-1') && lru.length <= 2, 'LRU는 페이지 교체가 나오는 운영체제 페이지 ' + lru);
    await go(p, '#/search/' + encodeURIComponent('C언어')); ok((await p.$$eval('.search-hit', a => a.length)) > 0, '한글이 붙은 영문 검색어(C언어)도 찾음');
    // 연습문제 안내는 페이지에 있는 문제 유형에 맞게
    await go(p, '#/p/p-3-1'); const how = await p.$eval('.quiz > p', e => e.textContent);
    ok(/단답은 답을 쓰고/.test(how) && !/선택하면/.test(how), '실기 코드 페이지: 단답 채점 안내 ' + how);
    await go(p, '#/p/s1-1-1'); ok(/선택하면 바로 채점/.test(await p.$eval('.quiz > p', e => e.textContent)), '필기 페이지: 객관식 안내');
    // 약술형 키워드: 문제 글·해설에는 없고 핵심 키워드나 모범 답안에만 있는 말
    const plain = h => h.replace(/<[^>]+>/g, ' '), sq = t => t.replace(/[\s\-‐–·]/g, '').toLowerCase();
    let word = '';
    const essays = EXAMS[0].QS.filter(q => q.type === 'essay'), pageText = u => sq(plain(u.sub.html + u.sub.title + u.sub.topics.join(' ')) + EXAMS[0].QS.filter(x => x.pid === u.pid).map(x => plain([x.q, x.e, x.code, ...(x.ans || [])].join(' '))).join(' '));
    for (const q of essays) for (const k of q.keys || []) for (const w of k.split('|')) if (!word && !pageText(q).includes(sq(w))) word = w;
    await go(p, '#/search/' + encodeURIComponent(word));
    const hit = await p.$$eval('.search-hit', a => a.filter(x => x.getAttribute('href') === '#/p/p-5-3').map(x => x.textContent));
    ok(word && hit.length === 1, '약술형의 핵심 키워드도 찾음 ' + word);
    await p.ctx.close();
  }

  // ---- 오답노트에서 빼기: 과목 칩 숫자와 빈 화면
  async function remove() {
    const ex = EXAMS[0], t = Date.now(), a = ex.QS.filter(q => q.sid === 's1' && q.o).slice(0, 22), b = ex.QS.filter(q => q.sid === 's2' && q.o).slice(0, 1);
    const wrong = {}, stats = {}; a.concat(b).forEach(q => { wrong[q.id] = { t }; stats[q.id] = { c: 0, w: 1, s: 0, t }; });
    const p = await open(ex, { state: { wrong, stats }, hash: '#/wrong/s1' });
    const chip = h => p.$eval(`.drill-areas a[href="${h}"] .n`, e => +e.textContent).catch(() => null);
    const out = () => click(p, '.wrong-bar .btn.ok');
    await out();
    ok(await chip('#/wrong') === 22 && await chip('#/wrong/s1') === 21, '빼면 과목 칩 숫자도 줄어듦 ' + [await chip('#/wrong'), await chip('#/wrong/s1')]);
    for (let i = 0; i < 19; i++) await out();
    ok((await qids(p)).length === 2 && !(await p.$('#moreWrong')), '보이던 문제를 다 빼면 남은 문제가 바로 나옴 ' + (await qids(p)).length);
    await out(); await out();
    ok(!(await p.$('.q')) && /틀린 문제가 없습니다/.test(await text(p, '.empty')) && await chip('#/wrong') === 1, '마지막 문제를 빼면 빈 안내');
    await go(p, '#/wrong'); await out();
    ok(/아직 틀린 문제가 없습니다/.test(await text(p, '.empty')), '오답노트가 비면 처음 안내');
    await p.ctx.close();
  }

  // ---- "헷갈렸어요"를 누르면 앞의 안내("오답노트에서 뺐습니다")는 숨긴다
  async function guess() {
    const ex = EXAMS[0], q = ex.QS.find(x => x.o), t = Date.now() - 8 * DAY;
    const p = await open(ex, { state: { wrong: { [q.id]: { t } }, stats: { [q.id]: { c: 2, w: 1, s: 2, t } } }, hash: '#/p/' + q.pid });
    await pick(p, q, true);
    const seen = () => p.$eval(inQ(q.id, '.explain'), e => e.innerText);
    ok(/오답노트에서 뺐습니다/.test(await seen()), '세 번째 맞히면 오답노트에서 뺐다고 안내');
    await click(p, inQ(q.id, '.guess button'));
    ok(!/뺐습니다/.test(await seen()) && /오답노트에 넣었습니다/.test(await seen()), '헷갈렸어요를 누르면 넣었다는 안내만 보임');
    await click(p, inQ(q.id, '.guess button'));
    ok(/오답노트에서 뺐습니다/.test(await seen()) && !/넣었습니다/.test(await seen()), '취소하면 앞의 안내가 다시 보임');
    await p.ctx.close();
  }

  // ---- 직접 채점이 남았을 때 새 버전 새로고침
  async function update() {
    const ex = EXAMS[0], p = await open(ex, { hash: '#/pmock' });
    const es = (await qids(p)).find(x => ex.Q[x].type === 'essay');
    await p.type(inQ(es, 'textarea'), '답안'); await click(p, '#submitMock'); p.asked.length = 0; p.answer = false;
    const msg = () => p.evaluate(() => navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { type: 'updated' } })));
    await p.evaluate(() => { window.same = 1; }); await msg(); await sleep(60);
    await click(p, '#toast .toast-btn'); await sleep(200);
    ok(p.asked.length === 1 && /약술형 1문제를 아직 직접 채점하지/.test(p.asked[0]) && await p.evaluate(() => window.same) === 1, '채점이 남았으면 새로고침 전에 물음 ' + JSON.stringify(p.asked));
    p.answer = true; p.asked.length = 0; await msg(); await sleep(60);
    await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 5000 }).catch(() => {}), click(p, '#toast .toast-btn')]); await sleep(200);
    ok(p.asked.length === 1 && !(await p.evaluate(() => window.same)), '확인하면 한 번만 묻고 새로고침 ' + p.asked.length);
    await p.ctx.close();
  }

  // ---- 모의고사 문항 필터(전체·안 푼 문제·다시 볼 문제 → 채점 뒤 틀린 문제·직접 채점 남음)
  const seen = p => p.$$eval('.q', a => a.filter(q => q.offsetParent).map(q => q.dataset.qid));
  const chipN = (p, f) => p.$eval(`#mockFilter [data-f="${f}"]`, b => b.offsetParent ? b.textContent.replace(/\s+/g, ' ').trim() : '').catch(() => null);
  const key = async (p, k) => { await p.keyboard.press(k); await sleep(40); };
  const cur = p => p.$eval('.q.cur', q => q.dataset.qid).catch(() => '');
  async function mockFilter() {
    const ex = EXAMS[0], p = await open(ex, { hash: '#/mock' }), ids = await qids(p);
    ok(await chipN(p, 'all') === '전체 80' && await chipN(p, 'todo') === '안 푼 문제 80' && await chipN(p, 'flag') === '다시 볼 문제 0' && !(await chipN(p, 'bad')), '[mock] 채점 전 필터와 개수');
    // 1과목 20문제를 모두 풀고(둘은 정답), 21번과 3번에 별표
    for (let i = 0; i < 20; i++) await pick(p, ex.Q[ids[i]], i < 2);
    await click(p, inQ(ids[2], '.flag')); await click(p, inQ(ids[20], '.flag'));
    await click(p, '#mockFilter [data-f="todo"]');
    ok((await seen(p)).join() === ids.slice(20).join() && await chipN(p, 'todo') === '안 푼 문제 60', '[mock] 안 푼 문제만 ' + (await seen(p)).length);
    ok(await p.$$eval('section.quiz', a => a.map(s => !!s.offsetParent).join()) === 'false,true,true,true', '[mock] 보일 문항이 없는 과목은 제목도 숨김');
    ok(await p.$eval('#mockFilter [data-f="todo"]', b => b.getAttribute('aria-pressed')) === 'true' && await p.$eval('#mockFilter [data-f="all"]', b => b.getAttribute('aria-pressed')) === 'false', '[mock] 고른 필터 표시(aria-pressed)');
    await pick(p, ex.Q[ids[20]], true);
    ok((await seen(p)).includes(ids[20]) && await chipN(p, 'todo') === '안 푼 문제 59', '[mock] 답을 골라도 바로 사라지지 않고 개수만 줄어듦');
    await click(p, '#mockFilter [data-f="todo"]');
    ok(!(await seen(p)).includes(ids[20]), '[mock] 필터를 다시 누르면 빠짐');
    await p.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0); });
    await key(p, 'j'); const first = await cur(p); await key(p, 'j');
    ok([ids[21], ids[22]].includes(first) && await cur(p) === ids[ids.indexOf(first) + 1], '[mock] 키보드는 보이는 문항만 옮겨 다님 ' + ids.indexOf(first));
    await click(p, '#mockFilter [data-f="flag"]');
    ok((await seen(p)).join() === [ids[2], ids[20]].join(), '[mock] 다시 볼 문제만');
    await p.evaluate(() => { document.activeElement.blur(); }); await click(p, inQ(ids[2])); await key(p, 'j'); ok(await cur(p) === ids[20], '[mock] 숨은 문항을 건너뛰어 다음 문항으로');
    await key(p, 'k'); ok(await cur(p) === ids[2], '[mock] 이전 문항도');
    await click(p, `#mockGrid [data-go="${ids[50]}"]`);
    ok((await seen(p)).length === 80 && await cur(p) === ids[50] && await p.$eval('#mockFilter [data-f="all"]', b => b.getAttribute('aria-pressed')) === 'true', '[mock] 번호판에서 숨은 문항을 누르면 전체로 돌아가 그 문항으로');
    // 채점: 필터는 전체로 돌아가고 틀린 문제를 고를 수 있다
    await click(p, '#mockFilter [data-f="flag"]'); await click(p, '#submitMock');
    ok((await seen(p)).length === 80 && await chipN(p, 'bad') === '틀린 문제 77' && !(await chipN(p, 'todo')) && await chipN(p, 'flag') === '다시 볼 문제 2', '[mock] 채점하면 전체가 보이고 필터가 바뀜 ' + await chipN(p, 'bad'));
    await click(p, '#mockFilter [data-f="bad"]');
    ok((await seen(p)).length === 77 && !(await seen(p)).includes(ids[0]) && (await p.$('#mockResult .result')), '[mock] 틀린 문제만(점수 표는 그대로)');
    await p.setViewport({ width: 320, height: 800 });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '[mock] 320px에서 넘치지 않음');
    await p.ctx.close();
  }
  async function pmockFilter() {
    const ex = EXAMS[1], p = await open(ex, { hash: '#/pmock' }), ids = await qids(p), pj = ids.find(x => /^p-3-/.test(x)), t1 = ids.filter(x => /^p-2-/.test(x));
    // 제1유형은 소문항이 1~2개라, 첫 문제의 답칸을 모두 채워야 "푼 문제"가 된다
    const t1in = await p.$$(inQ(t1[0], '.pm-field input'));
    for (let i = 0; i < t1in.length; i++) await t1in[i].type(String(ex.Q[t1[0]].parts[i].ans[0]));
    await p.click(inQ(pj, '.pm-field input'));
    ok(await chipN(p, 'todo') === '안 푼 문제 4', '[pmock] 안 푼 문제 수 ' + await chipN(p, 'todo'));
    await click(p, '#mockFilter [data-f="todo"]');
    ok((await seen(p)).length === 4 && !(await seen(p)).includes(pj), '[pmock] 안 푼 문제만');
    // 마지막 답칸에서 Enter: 숨은 문항을 건너뛴다
    await (await p.$$(inQ(t1[1], '.pm-field input'))).pop().focus(); await key(p, 'Enter');
    ok(await cur(p) === (await seen(p))[1], '[pmock] Enter도 보이는 다음 문항으로');
    await click(p, '#submitMock');
    ok(await chipN(p, 'pend') === '직접 채점 남음 1' && await chipN(p, 'bad') === '틀린 문제 4', '[pmock] 채점 뒤 직접 채점 남음·틀린 문제 ' + [await chipN(p, 'pend'), await chipN(p, 'bad')]);
    await click(p, '#mockFilter [data-f="pend"]'); ok((await seen(p)).join() === pj, '[pmock] 직접 채점 남은 문제만');
    await p.evaluate(s => document.querySelectorAll(s).forEach(b => b.click()), inQ(pj, '.checks input')); await click(p, inQ(pj, '.proj-rec'));
    ok(!(await chipN(p, 'pend')) && (await seen(p)).includes(pj), '[pmock] 채점을 마치면 칩은 사라지고 보던 문제는 남음');
    await p.ctx.close();
    const q = await open(EXAMS[0], { hash: '#/pmock' }); await click(q, '#submitMock');
    ok(!(await chipN(q, 'pend')) && await chipN(q, 'bad') === '틀린 문제 20', '[pmock] 직접 채점할 것이 없으면 그 칩은 없음'); await q.ctx.close();
  }

  // ---- 개념 페이지 연습문제: 풀이 상태 배지와 필터
  const fchip = (p, f) => p.$eval(`#qFilter [data-f="${f}"]`, b => b.textContent.replace(/\s+/g, ' ').trim()).catch(() => null);
  const badge = (p, id) => p.$eval(inQ(id, '.q-state'), e => e.textContent).catch(() => '');
  const pageFilter = ex => async () => {
    const say = m => `[${ex.name}] ${m}`, pid = 's4-1-1', qs = ex.QS.filter(q => q.pid === pid && q.o), t = Date.now() - 3 * DAY, n = ex.QS.filter(q => q.pid === pid).length;
    const p = await open(ex, { hash: '#/p/' + pid, state: { wrong: { [qs[1].id]: { t } }, stats: { [qs[0].id]: { c: 1, w: 0, s: 1, t }, [qs[1].id]: { c: 0, w: 1, s: 0, t } } } });
    ok(new RegExp(`푼 문제 2 / ${n}`).test(await text(p, '#qFilter')) && await fchip(p, 'todo') === '안 푼 문제 ' + (n - 2) && await fchip(p, 'wrong') === '오답노트 1', say('풀이 현황과 필터 ' + await text(p, '#qFilter')));
    ok(await badge(p, qs[0].id) === '풀이함' && await badge(p, qs[1].id) === '오답노트' && !(await badge(p, qs[2].id)), say('푼 문제에만 배지'));
    ok(await p.$$eval('.opts .correct, .explain:not([hidden])', a => a.length) === 0, say('배지가 정답을 드러내지 않음'));
    await click(p, '#qFilter [data-f="todo"]');
    ok((await seen(p)).length === n - 2 && !(await seen(p)).includes(qs[0].id), say('안 푼 문제만'));
    await pick(p, qs[2], false); await sleep(30);
    ok((await seen(p)).includes(qs[2].id) && await p.$eval(inQ(qs[2].id, '.explain'), e => !!e.offsetParent) && await fchip(p, 'todo') === '안 푼 문제 ' + (n - 3), say('푼 문제는 바로 사라지지 않고 해설이 보임'));
    ok(await badge(p, qs[2].id) === '오답노트' && await fchip(p, 'wrong') === '오답노트 2' && new RegExp(`푼 문제 3 / ${n}`).test(await text(p, '#qFilter')), say('풀면 배지와 숫자가 바로 바뀜'));
    await click(p, '#qFilter [data-f="todo"]'); ok(!(await seen(p)).includes(qs[2].id), say('필터를 다시 누르면 빠짐'));
    await click(p, '#qFilter [data-f="wrong"]'); ok((await seen(p)).sort().join() === [qs[1].id, qs[2].id].sort().join(), say('오답노트에 있는 문제만'));
    await click(p, '#qFilter [data-f="all"]'); await pick(p, qs[3], true); await click(p, inQ(qs[3].id, '.guess button')); await sleep(30);
    ok(await badge(p, qs[3].id) === '오답노트' && await fchip(p, 'wrong') === '오답노트 3', say('헷갈렸어요도 배지에 반영'));
    await p.setViewport({ width: 320, height: 800 });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('320px에서 넘치지 않음'));
    await p.ctx.close();
  };

  // ---- 처음 화면: 과목 카드는 아직 안 끝낸 첫 페이지로, 오늘 푼 문제 수
  const home = ex => async () => {
    const say = m => `[${ex.name}] ${m}`, ids = [...new Set(ex.QS.filter(q => q.sid === 's1').map(q => q.pid))], t = Date.now(), all2 = [...new Set(ex.QS.filter(q => q.sid === 's2').map(q => q.pid))];
    const done = {}; [ids[0], ids[1], ids[3], ...all2].forEach(x => { done[x] = t; });
    const q = ex.QS.filter(x => x.o), stats = { [q[0].id]: { c: 1, w: 0, s: 1, t }, [q[1].id]: { c: 0, w: 1, s: 0, t }, [q[2].id]: { c: 1, w: 0, s: 1, t: t - 2 * DAY } };
    let p = await open(ex); ok(!(await p.$('#today')), say('푼 적이 없으면 오늘 푼 문제를 보이지 않음'));
    ok(await p.$eval('.subject-row', a => a.getAttribute('href')) === '#/p/' + ids[0], say('처음이면 첫 페이지로')); await p.ctx.close();
    // 방금 올린 CBT 오답(틀린 횟수 1로 시작)은 오늘 푼 것이 아니다
    p = await open(ex, { state: { done, stats: { ...stats, 'c:m1': { c: 0, w: 1, s: 0, t } }, custom: { m1: { t, set: '회차', sub: 's1', type: 'mc', q: '올린 문제', o: ['가', '나'], a: 1 } } } });
    const rows = await p.$$eval('.subject-row', a => a.map(x => [x.getAttribute('href'), x.textContent]));
    ok(rows[0][0] === '#/p/' + ids[2] && /다음: /.test(rows[0][1]), say('과목 카드가 아직 안 끝낸 첫 페이지로 ' + rows[0][0]));
    ok(rows[1][0] === '#/p/' + all2[0] && !/다음: /.test(rows[1][1]), say('모두 끝낸 과목은 첫 페이지로'));
    ok(/오늘 푼 문제 2개/.test(await text(p, '#today')), say('오늘 푼 문제 수 ' + await text(p, '#today')));
    await p.setViewport({ width: 320, height: 800 });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('320px에서 넘치지 않음'));
    await p.ctx.close();
  };

  // ---- 시험 회차 고르기: 오늘 이후 회차만, 누르면 바로 저장
  const at = (y, m, d) => `(function(){var R=Date,o=new R(${y},${m - 1},${d},9).getTime()-R.now();class F extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+o);}static now(){return R.now()+o;}}window.Date=F;})()`;
  async function rounds() {
    for (const [ex, first, rest] of [[EXAMS[0], ['1회 필기', '필기', '2027-02-12'], 6], [EXAMS[1], ['14회 필기', '필기', '2027-04-10'], 4]]) {
      const say = m => `[${ex.name}] ${m}`; let p = await open(ex, { init: at(2027, 1, 5), width: 390 });
      await click(p, '#ddayEdit');
      const bs = await p.$$eval('#ddayForm [data-round]', a => a.map(b => b.textContent));
      ok(bs.length === rest && bs[0].includes(first[0]), say('회차 버튼 ' + bs.join(' / ')));
      ok(await p.$eval('#ddayForm input[type=date]', e => !!e.offsetParent), say('날짜 직접 입력도 그대로'));
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('390px에서 넘치지 않음'));
      await click(p, '#ddayForm [data-round]');
      const e = (await get(p, ex.key)).prefs.examDate;
      ok(e.v === first[2] && e.kind === first[1] && /D-\d+/.test(await text(p, '#dday')), say('누르면 바로 저장하고 D-day 표시 ' + JSON.stringify(e)));
      await p.ctx.close();
      p = await open(ex, { init: at(2027, 7, 1) }); await click(p, '#ddayEdit');
      const later = await p.$$eval('#ddayForm [data-round]', a => a.map(b => b.textContent));
      ok(later.length === (ex === EXAMS[0] ? 3 : 2), say('지난 회차는 빠짐 ' + later.join(' / '))); await p.ctx.close();
      p = await open(ex, { init: at(2028, 1, 2) }); await click(p, '#ddayEdit');
      ok(!(await p.$('#ddayForm [data-round]')) && await p.$('#ddayForm input[type=date]'), say('남은 회차가 없으면 직접 입력만')); await p.ctx.close();
    }
    // 기간 동안 치르는 회차: 첫날이 지나도 끝날 때까지는 "기간 중"이고 회차 버튼도 남는다
    const seen = [];
    for (const [m, d] of [[2, 11], [2, 12], [2, 20], [3, 2], [3, 3]]) {
      const p = await open(EXAMS[0], { init: at(2027, m, d), state: { prefs: { examDate: { v: '2027-02-12', kind: '필기', t: 1 } } } });
      seen.push([await text(p, '.dday-n'), (await p.$$eval('#ddayForm [data-round]', a => a.map(b => b.textContent))).some(t => t.includes('1회 필기')), /다음 시험일을 정해/.test(await text(p, '#dday'))].join()); await p.ctx.close();
    }
    ok(seen.join(' / ') === 'D-1,true,false / 기간 중,true,false / 기간 중,true,false / 기간 중,true,false / 지남,false,true', '시험 기간의 전날·첫날·중간·마지막 날·다음 날 ' + seen.join(' / '));
  }

  // ---- 모범 코드 복사, 실기 모의고사의 "헷갈렸어요", 기록 표와 점수 추이, 인쇄 정렬
  async function copy() {
    const ex = EXAMS[1], q = ex.QS.find(x => x.type === 'task'), pj = ex.QS.find(x => x.type === 'project');
    const p = await open(ex, { hash: '#/p/' + q.pid, init: `navigator.clipboard.writeText=function(t){window.copied=t;return Promise.resolve();}` });
    await click(p, inQ(q.id, '.reveal')); await click(p, inQ(q.id, '.copy-model'));
    const trim = s => s.replace(/^\n/, '').replace(/\n\s*$/, '');
    ok(await p.evaluate(() => window.copied) === trim(q.model) && /모범 코드를 복사했습니다/.test(await text(p, '#toast')), '모범 코드를 그대로 복사');
    await go(p, '#/p/' + pj.pid); await click(p, inQ(pj.id, 'form button[type=submit]')); await click(p, inQ(pj.id, '.copy-model'));
    ok(await p.evaluate(() => window.copied) === trim(pj.model), '제2유형 모범 코드도');
    await p.ctx.close();
  }
  async function pmockGuess() {
    const p = await open(EXAMS[1], { hash: '#/pmock' }), ex = EXAMS[1], ids = await qids(p), t1 = ids.filter(x => /^p-2-/.test(x)), pj = ids.find(x => /^p-3-/.test(x));
    await p.evaluate((s, v) => document.querySelectorAll(s).forEach((i, j) => { i.value = v[j]; i.dispatchEvent(new Event('input', { bubbles: true })); }), inQ(t1[0], '.pm-field input'), ex.Q[t1[0]].parts.map(x => x.ans[0]));
    await p.click(inQ(pj, '.pm-field input')); await click(p, '#submitMock');
    ok((await p.$$('.guess')).length === 1 && await p.$(inQ(t1[0], '.guess')), '[pmock] 맞힌 문제에만 헷갈렸어요(직접 채점 전에는 없음)');
    await click(p, inQ(t1[0], '.guess button')); let s = await get(p, ex.key);
    ok(s.wrong[t1[0]] && s.stats[t1[0]].c === 1 && s.stats[t1[0]].s === 0 && s.pmocks[0].right === 1, '[pmock] 오답노트에 넣어도 점수는 그대로');
    await click(p, inQ(t1[0], '[data-fix="0"]')); ok(!(await p.$(inQ(t1[0], '.guess'))), '[pmock] 틀림으로 고치면 버튼이 사라짐');
    await click(p, inQ(t1[0], '[data-fix="0"]')); s = await get(p, ex.key);
    ok(await p.$(inQ(t1[0], '.guess')) && !s.wrong[t1[0]] && s.stats[t1[0]].c === 1 && s.stats[t1[0]].w === 0, '[pmock] 다시 맞음으로 고치면 처음 상태로');
    await p.evaluate(s => document.querySelectorAll(s).forEach(b => b.click()), inQ(pj, '.checks input')); await click(p, inQ(pj, '.proj-rec'));
    ok(await p.$(inQ(pj, '.guess')), '[pmock] 제2유형도 맞힌 것으로 채점하면 버튼'); await p.ctx.close();
    const e = EXAMS[0], g = await open(e, { hash: '#/pmock' }), sh = (await qids(g)).find(x => e.Q[x].type === 'short');
    await g.type(inQ(sh, 'input'), e.Q[sh].ans[0]); await click(g, '#submitMock');
    ok((await g.$$('.guess')).length === 1 && await g.$(inQ(sh, '.guess')), '[pmock] 정처기 단답도'); await g.ctx.close();
  }
  async function trend() {
    const t = Date.now() - 20 * DAY, mk = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const mocks = mk(12, i => ({ t: t + i * DAY, avg: 40 + i * 4, pass: i > 5, s: [50, 50, 50, 50], used: 3600 + i * 60 })), pmocks = mk(2, i => ({ t: t + i, score: 55 + i * 10, pass: i > 0, right: 10, n: 20, used: 1830, pend: 0, u: t }));
    delete mocks[11].used;
    const p = await open(EXAMS[0], { state: { mocks, pmocks } });
    const st = await p.$eval('.stats', e => e.innerText);
    ok(/걸린 시간/.test(st) && /70분/.test(st) && /31분/.test(st), '모의고사 기록에 걸린 시간');
    const svgs = await p.$$eval('.stats svg.fig', a => a.map(s => ({ role: s.getAttribute('role'), label: s.getAttribute('aria-label'), pts: s.querySelectorAll('circle').length, raw: s.outerHTML })));
    ok(svgs.length === 2 && svgs[0].pts === 10 && svgs[1].pts === 2 && svgs.every(s => s.role === 'img' && /합격선 60점/.test(s.label)) && /84점/.test(svgs[0].label), '점수 추이 그림(최근 10회, 합격선) ' + svgs.map(s => s.label));
    ok(svgs.every(s => !/#[0-9a-f]{3,6}\b|rgb\(/i.test(s.raw)), '색을 직접 적지 않음');
    await p.setViewport({ width: 320, height: 800 }); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '320px에서 넘치지 않음');
    await p.ctx.close();
    const o = await open(EXAMS[0], { state: { mocks: mocks.slice(0, 1) } }); ok(!(await o.$('.stats svg')), '기록이 1회면 그림 없음'); await o.ctx.close();
  }
  async function printSort() {
    const ex = EXAMS[0], q = ex.QS.filter(x => x.o && x.sid === 's1').slice(0, 5), t = Date.now(), wrong = {}, stats = {};
    q.forEach((x, i) => { wrong[x.id] = { t: t - i * 1000 }; stats[x.id] = { c: 0, w: [1, 5, 2, 4, 3][i], s: 0, t: t - i * 1000 }; });
    const p = await open(ex, { state: { wrong, stats }, hash: '#/wrong' });
    const order = () => p.$$eval('.ps-item .ps-q', a => a.map(e => e.textContent)), plain = x => x.q.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    await p.select('#wrongSort', 'many'); await sleep(60); const screen = await qids(p);
    await go(p, '#/wrong/print');
    ok((await order()).join('|') === screen.map(id => plain(ex.Q[id])).join('|') && screen[0] === q[1].id, '인쇄도 오답노트에서 고른 순서대로');
    ok(await p.$eval('#printSort', e => e.value) === 'many', '인쇄 화면의 정렬 선택도 같음');
    await p.select('#printSort', 'std'); await sleep(60);
    ok((await order()).join('|') === q.map(plain).join('|'), '인쇄 화면에서 정렬 바꾸기');
    await go(p, '#/wrong'); await p.select('#wrongSort', 'shuffle'); await sleep(60); const mixed = await qids(p);
    await go(p, '#/wrong/print'); ok((await order()).join('|') === mixed.map(id => plain(ex.Q[id])).join('|'), '섞은 순서도 화면과 같게 인쇄');
    await p.ctx.close();
  }

  // ---- 그림: 좁은 화면에서 넘치지 않고, 그림 글자끼리 겹치거나 그림 밖으로 나가지 않는다
  const FIGS = [{ 's2-2-1': 1, 's2-2-2': 4, 's2-3-2': 5, 's3-3-1': 1, 's4-2-2': 1 }, { 's1-1-4': 1, 's3-1-2': 2, 's4-1-1': 6 }]   // 쪽마다 있어야 하는 그림 수;
  const figures = i => async () => {
    const ex = EXAMS[i], p = await open(ex, { width: 360 });
    for (const id in FIGS[i]) {
      await go(p, '#/p/' + id);
      const r = await p.evaluate(() => {
        const bad = [], svgs = [...document.querySelectorAll('.content svg.fig')];
        svgs.forEach(s => {
          const b = s.getBoundingClientRect(), t = [...s.querySelectorAll('text')].map(x => [x.textContent, x.getBoundingClientRect()]);
          if (b.right > innerWidth) bad.push('넘침');
          t.forEach(([w, c], k) => {
            if (c.left < b.left - 1 || c.right > b.right + 1 || c.top < b.top - 1 || c.bottom > b.bottom + 1) bad.push('그림 밖: ' + w);
            t.slice(k + 1).forEach(([v, d]) => { if (Math.min(c.right, d.right) - Math.max(c.left, d.left) > 1 && Math.min(c.bottom, d.bottom) - Math.max(c.top, d.top) > 3) bad.push('겹침: ' + w + ' / ' + v); });
          });
        });
        return { n: svgs.length, bad };
      });
      ok(r.n >= FIGS[i][id] && !r.bad.length, `[${ex.name}] ${id} 그림 ${r.n}개 ${r.bad.slice(0, 4).join(', ')}`);
    }
    await p.ctx.close();
  };
  // ---- 필기 랜덤의 단답형, 실기 랜덤의 객관식은 실제 시험과 다르다고 알려 준다
  async function mixed() {
    const p = await open(EXAMS[0], { hash: '#/practice' }), b = await open(EXAMS[1], { hash: '#/practice' });
    ok(/단답형도 \d+문제/.test(await text(p, '.lead')) && !/단답형도/.test(await text(b, '.lead')), '필기 랜덤: 단답형이 섞인 시험에만 안내');
    await go(p, '#/practice/s1'); ok(!/단답형도/.test(await text(p, '.lead')), '필기 랜덤: 단답형이 없는 과목에는 안내 없음');
    await go(p, '#/drill/all'); await go(b, '#/drill/all');
    ok(/객관식도 4문제/.test(await text(p, '.lead')) && !/객관식도/.test(await text(b, '.lead')), '실기 랜덤: 객관식이 섞인 시험에만 안내');
    await p.ctx.close(); await b.ctx.close();
  }
  // ---- 휴대폰 머리줄: 오답이 세 자리여도 검색칸이 눌릴 만큼 남고 "오답노트"와 겹치지 않는다. 모의고사의 고정 머리는 두 줄까지
  // noFont: 글꼴을 받지 못해 폭이 넓은 기본 글꼴로 나올 때
  const narrow = (ex, noFont) => async () => {
    const wrong = {}; ex.QS.slice(0, 235).forEach(x => { wrong[x.id] = { t: Date.now() }; });
    const p = await open(ex, { state: { wrong }, noFont }), font = noFont ? ' 기본 글꼴' : '';
    for (const w of [320, 360, 390, 412]) {
      await p.setViewport({ width: w, height: 800 }); await sleep(60);
      const r = await p.evaluate(() => { const i = document.querySelector('#searchInput').getBoundingClientRect(), a = document.querySelector('.top-links a:last-child').getBoundingClientRect(); return [Math.round(i.width), Math.round(a.left - i.right)]; });
      ok(r[0] >= 44 && r[1] >= 4, `[${ex.name}] ${w}px${font} 검색칸 ${r[0]}px, 오답노트와 간격 ${r[1]}px`);
    }
    for (const h of ['#/mock', '#/pmock']) {
      await go(p, h);
      for (const w of [320, 360, 390]) {
        await p.setViewport({ width: w, height: 800 }); await sleep(60);
        const r = await p.evaluate(() => { const m = document.querySelector('#mockHead'); return { h: Math.round(document.querySelector('.topbar').getBoundingClientRect().height + m.getBoundingClientRect().height), btn: Math.min(...[...m.querySelectorAll('.btn')].map(b => b.getBoundingClientRect().height)), over: document.documentElement.scrollWidth > innerWidth }; });
        ok(r.h <= 150 && r.btn >= 32 && !r.over, `[${ex.name}] ${h} ${w}px${font} 고정 머리 ${r.h}px, 버튼 ${Math.round(r.btn)}px`);
      }
    }
    await p.ctx.close();
  };
  // ---- 뒤로·앞으로 가면 읽던 자리로, 링크로 새로 열면 맨 위로. 새로고침해도 자리를 지킨다
  // 글꼴이 늦게 오면 브라우저가 보던 내용에 맞춰 스크롤 숫자를 바꾸므로, 숫자를 비교할 수 있게 글꼴을 막는다
  const back = ex => async () => {
    const p = await open(ex, { width: 390, hash: '#/p/s2-1-1', noFont: true }), y = () => p.evaluate(() => Math.round(window.pageYOffset));
    const near = (a, b) => Math.abs(a - b) <= 2, to = async v => { await p.evaluate(v => window.scrollTo(0, v), v); await sleep(150); };
    const hist = async n => { await p.evaluate(n => history.go(n), n); await sleep(350); };
    const say = m => `[${ex.name}] ${m}`;
    // 실제처럼 링크를 눌러 옮긴다
    const link = async h => { await p.evaluate(h => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }, h); await sleep(200); };
    await to(1500); await link('#/search/' + encodeURIComponent('데이터')); ok(await y() === 0, say('링크로 새 화면을 열면 맨 위'));
    await to(900); await link('#/memo'); await to(700); await link('#/p/s2-1-1'); ok(await y() === 0, say('전에 본 쪽도 링크로 열면 맨 위'));
    await hist(-1); ok(near(await y(), 700), say('뒤로: 외우기 ' + await y()));
    await hist(-1); ok(near(await y(), 900), say('뒤로: 검색 결과 ' + await y()));
    await hist(-1); ok(near(await y(), 1500), say('뒤로: 개념 ' + await y()));
    await hist(1); ok(near(await y(), 900), say('앞으로: 검색 결과 ' + await y()));
    await hist(-1); await to(1300); await p.reload({ waitUntil: 'load' }); await sleep(400);
    ok(near(await y(), 1300), say('새로고침해도 자리를 지킴 ' + await y()));
    await link('#/changes'); await hist(-1); ok(near(await y(), 1300), say('새로고침한 뒤에도 뒤로 가면 읽던 자리 ' + await y()));
    // 스크롤하자마자 브라우저의 앞으로·뒤로 버튼을 눌러도(클릭 없음) 그 자리를 적어 둔다
    await p.evaluate(() => window.scrollTo(0, 600)); await sleep(60); await hist(1); await hist(-1);
    ok(near(await y(), 600), say('스크롤 직후 앞으로 갔다 돌아와도 그 자리 ' + await y()));
    // 모의고사에서 나가기를 취소해도 자리와 기록이 어긋나지 않는다
    await link('#/mock'); await pick(p, ex.Q[(await qids(p))[0]], true); await to(800);
    p.answer = false; await hist(-1); ok(await p.evaluate(() => location.hash) === '#/mock' && near(await y(), 800), say('모의고사 나가기 취소: 그 자리 그대로 ' + await y()));
    p.answer = true; await link('#/changes'); ok(await y() === 0, say('모의고사에서 나가면 맨 위'));
    await p.ctx.close();
  };
  async function synonyms() {
    for (const [ex, list] of [[EXAMS[0], [['Agile', '애자일'], ['White-box', '화이트박스'], ['침입탐지', 'IDS'], ['Rollback', '롤백'], ['커맨드', 'Command'], ['메멘토', 'Memento'], ['체크포인트', '검사점'], ['카프카', 'Kafka'], ['디피헬만', 'Diffie-Hellman'], ['더티 리드', 'Dirty Read'], ['분기커버리지', '결정커버리지'], ['디도스', 'DDoS'], ['뮤텍스', '상호배제'], ['페이지폴트', '페이지부재'], ['라이센스', '라이선스'], ['미니명세서', 'Mini-Spec'], ['애트리뷰트', '속성'], ['이분 탐색', '이진 탐색'], ['리플레이', '재전송공격'], ['RESTful', 'REST'], ['퀵소트', '퀵 정렬']]], [EXAMS[1], [['스피어먼', '스피어만'], ['카프카', 'Kafka'], ['스쿱', 'Sqoop'], ['몽고DB', 'MongoDB'], ['에이다부스트', 'AdaBoost'], ['그리드 서치', '그리드 탐색'], ['박스-콕스', 'Box-Cox'], ['만-휘트니', '맨-휘트니'], ['절사평균', '절단평균'], ['승산비', '오즈비'], ['서포트 벡터 머신', 'SVM'], ['연관성 분석', '연관규칙'], ['Kruskal', '크루스칼'], ['z-score', 'Z-점수'], ['k-fold', 'k-겹'], ['스모트', 'SMOTE'], ['엘보우', '엘보'], ['영가설', '귀무가설'], ['최소자승법', '최소제곱법'], ['능형회귀', '릿지 회귀'], ['기대값', '기댓값'], ['순서척도', '서열척도'], ['위양성', '거짓 양성'], ['머신러닝', '기계학습'], ['훈련데이터', '학습데이터'], ['3시그마', '3σ']]]]) {
      const p = await open(ex), hits = async w => { await go(p, '#/search/' + encodeURIComponent(w)); return p.$$eval('.search-hit', a => a.map(x => x.getAttribute('href')).sort().join()); };
      for (const w of ex === EXAMS[0] ? ['SSTF', 'C-SCAN', 'EIGRP', 'WEP', '공용체', '스캐터넷', '플룸', '스타 스키마', 'OCSP', '스모크 테스트'] : ['기하평균', '파이계수', '다항분포', '음이항', '베타분포', '딕슨', '합성 데이터', '포아송 회귀', 'He 초기화', '협업 필터링', '던 지수', 'F-베타', 'MCC', '로그 손실', '시계열 교차 검증']) ok(await hits(w), `[${ex.name}] ${w} 검색됨`);
      for (const [a, b] of list) { const x = await hits(a), y = await hits(b); ok(x && x === y, `[${ex.name}] ${a} = ${b} 검색 결과가 같음`); }
      await p.ctx.close();
    }
  }

  // ---- 채점한 답을 그대로 두고 Enter를 누르면 다시 기록하지 않고 다음 문제로. 답을 바꾸면 다시 채점한다
  const again = ex => async () => {
    const say = m => `[${ex.name}] ${m}`, type = ex.id === 'ipe' ? 'short' : 'task', nextId = q => q.pid + '#' + (+q.id.split('#')[1] + 1);
    const a = ex.QS.find(q => q.type === type && !(q.code && /출력/.test(q.q)) && (type === 'short' || q.parts.length === 1) && ex.Q[nextId(q)]);
    const right = type === 'short' ? a.ans[0] : a.parts[0].ans[0], input = inQ(a.id, 'form input');
    const p = await open(ex, { hash: '#/p/' + a.pid }), st = async () => (await get(p, ex.key)).stats[a.id], verdict = () => text(p, inQ(a.id, '.verdict'));
    const cur = () => p.evaluate(() => { const c = document.querySelector('.q.cur'); return c && c.dataset.qid; });
    const enter = async () => { await p.focus(input); await p.keyboard.press('Enter'); await sleep(60); };
    await p.focus(input); await p.keyboard.type('zz틀린답'); await enter();
    ok((await st()).w === 1 && await cur() === a.id, say('Enter로 채점하면 그 문제에 머묾'));
    await click(p, inQ(a.id, 'button[type=submit]'));
    ok((await st()).w === 1 && /오답/.test(await verdict()), say('같은 답으로 채점을 다시 눌러도 한 번만 기록'));
    await enter(); ok((await st()).w === 1 && await cur() === nextId(a), say('채점한 답에서 Enter → 다음 문제 ' + await cur()));
    await p.$eval(input, e => { e.value = ''; }); await p.focus(input); await p.keyboard.type(right); await enter();
    ok((await st()).c === 1 && /정답/.test(await verdict()) && await cur() === a.id, say('답을 바꾸면 다시 채점'));
    await click(p, inQ(a.id, '.reveal')); await click(p, inQ(a.id, 'button[type=submit]'));
    ok((await st()).c === 1 && /정답/.test(await verdict()), say('정답 보기를 눌렀다가 채점을 눌러도 결과만 다시 보임'));
    // 풀기 전에 정답을 보고 베껴 쓴 답은 맞힌 것으로 기록하지 않고 직접 고르게 한다
    const b = ex.QS.find(q => q.id !== a.id && q.type === type && !(q.code && /출력/.test(q.q)) && (type === 'short' || q.parts.length === 1)), bin = inQ(b.id, 'form input'), bst = async () => (await get(p, ex.key)).stats[b.id];
    {
      await p.evaluate(h => { location.hash = h; }, '#/p/' + b.pid); await sleep(150);
      await click(p, inQ(b.id, '.reveal')); await p.focus(bin); await p.keyboard.type(type === 'short' ? b.ans[0] : b.parts[0].ans[0]); await click(p, inQ(b.id, 'button[type=submit]'));
      ok(!(await bst()) && /정답/.test(await text(p, inQ(b.id, '.verdict'))) && /정답을 본 뒤에 쓴 답/.test(await text(p, inQ(b.id, '.self'))), say('정답을 먼저 보고 쓴 답은 기록하지 않고 직접 고르게 함'));
      await click(p, inQ(b.id, '[data-self="0"]')); ok((await bst()).w === 1 && (await bst()).c === 0, say('정답을 본 뒤 "틀렸음"을 고르면 틀린 문제로 기록'));
    }
    await p.ctx.close();
  };
  // ---- 학습 통계: 실기를 푼 뒤에는 영역마다 푼 문제와 정답률
  const areas = ex => async () => {
    const say = m => `[${ex.name}] ${m}`, now = Date.now(), [pid, area, name, count] = ex.id === 'ipe' ? ['p-3-2', 'java', 'Java', 6] : ['p-4-1', 't3', '제3유형', 3];
    const none = await open(ex, { state: { stats: { 's1-1-1#0': { c: 1, w: 0, s: 1, t: now } } } });
    ok(await none.$('.stats table') && !(await none.$('.stats .area')), say('실기를 풀지 않았으면 영역 줄이 없음')); await none.ctx.close();
    const p = await open(ex, { state: { stats: { [pid + '#0']: { c: 3, w: 1, s: 0, t: now }, [pid + '#1']: { c: 0, w: 1, s: 0, t: now } } } });
    const rows = await p.$$eval('.stats .area', a => a.map(r => [r.querySelector('a').getAttribute('href'), r.textContent]));
    const total = ex.QS.filter(q => ex.id === 'ipe' ? q.pid === pid : q.pid.startsWith('p-4-')).length, row = rows.find(r => r[0] === '#/drill/' + area) || ['', ''];
    ok(rows.length === count && row[1].includes(name) && row[1].includes(`2 / ${total}`) && row[1].includes('60%'), say('영역마다 푼 문제·정답률 ' + JSON.stringify([rows.length, row])));
    ok(rows.filter(r => /%/.test(r[1])).length === 1, say('안 푼 영역은 정답률 없음'));
    await p.setViewport({ width: 320, height: 800 }); await sleep(60);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('좁은 화면에서 옆으로 넘치지 않음'));
    await click(p, `.stats .area a[href="#/drill/${area}"]`); ok((await text(p, 'h1')).includes(name), say('영역을 누르면 그 영역 랜덤 풀기'));
    await p.ctx.close();
  };

  const jobs = [otherTab, tooBig, leave, undo(EXAMS[0]), undo(EXAMS[1]), failSubject, fold(EXAMS[0]), fold(EXAMS[1]), nextDay, again(EXAMS[0]), again(EXAMS[1]), areas(EXAMS[0]), areas(EXAMS[1]), back(EXAMS[0]), back(EXAMS[1]), narrow(EXAMS[0]), narrow(EXAMS[1]), narrow(EXAMS[0], true), narrow(EXAMS[1], true), figures(0), figures(1), mixed, synonyms, pageFilter(EXAMS[0]), pageFilter(EXAMS[1]), home(EXAMS[0]), home(EXAMS[1]), rounds, copy, pmockGuess, trend, printSort, mockFilter, pmockFilter, batch(EXAMS[0]), batch(EXAMS[1]), answered, timer('mock', 120), timer('pmock', 180), owner, search, remove, guess, update];
  // 한꺼번에 4개씩. 하나가 멈춰도 나머지는 끝까지 확인한다
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await j().catch(e => ok(false, '테스트 중단: ' + e.stack)); }));
  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close(); await srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
