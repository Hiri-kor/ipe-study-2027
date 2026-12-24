// 풀이 흐름 테스트: 모의고사 저장 횟수·남은 시간, 이어 풀기 카드의 답한 수, 검색, 오답노트 빈 화면, 로그인한 기기의 백업 불러오기
// 사용: node tests/flow-e2e.js
const fs = require('fs'), os = require('os'), path = require('path');
const { ROOT, loadIPE, allQuestions, serve, launch, reporter, sleep } = require('./lib');
const { FAKE } = require('./fake-sync');
const T = reporter('flow-e2e'), ok = T.ok;
const IPE_KEY = 'ipe2027-study-v1', BD_KEY = 'bigdata2027-study-v1', DAY = 86400000;
const EXAMS = [{ name: '정처기', id: 'ipe', dir: '', key: IPE_KEY }, { name: '빅분기', id: 'bigdata', dir: 'bigdata/', key: BD_KEY }];
EXAMS.forEach(ex => { ex.IPE = loadIPE(path.join(ROOT, ex.dir)); ex.QS = allQuestions(ex.IPE); ex.Q = Object.fromEntries(ex.QS.map(q => [q.id, q])); });

(async () => {
  const srv = await serve(), browser = await launch(), errs = [];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ipe-flow-'));
  // 시험마다 새 저장 공간에서 연다. state: 미리 넣을 기록
  async function open(ex, { state, init, hash = '', width = 1280 } = {}) {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
    page.ctx = ctx; page.asked = []; page.answer = true;
    page.on('pageerror', e => errs.push(ex.name + ' ' + e.message));
    page.on('dialog', d => { page.asked.push(d.message()); return page.answer ? d.accept() : d.dismiss(); });
    await page.setViewport({ width, height: 900 });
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

  // ---- 로그인한 기기에서 두 시험이 담긴 백업을 불러온다
  const backupOf = exams => { const f = path.join(tmp, Math.random().toString(36).slice(2) + '.json'); fs.writeFileSync(f, JSON.stringify({ kind: 'gisa-note-backup', v: 1, exams })); return f; };
  async function restore(p, exams) {
    await go(p, '#/backup');
    await (await p.$('#backupFile')).uploadFile(backupOf(exams)); await sleep(250);
    await Promise.all([p.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), click(p, '#backupApply')]); await sleep(500);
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

  const jobs = [batch(EXAMS[0]), batch(EXAMS[1]), answered, timer('mock', 120), timer('pmock', 180), owner, search, remove, guess, update];
  // 한꺼번에 4개씩. 하나가 멈춰도 나머지는 끝까지 확인한다
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await j().catch(e => ok(false, '테스트 중단: ' + e.stack)); }));
  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close(); await srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
