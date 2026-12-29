// 두 시험에 함께 있는 공부 도구 테스트: 시험 직전 요약(#/memo)과 "헷갈렸어요"(맞힌 문제도 오답노트에 넣기)
// 사용: node tests/study-e2e.js
const path = require('path');
const { ROOT, loadIPE, allQuestions, serve, launch, reporter, sleep } = require('./lib');
const T = reporter('study-e2e'), ok = T.ok;
const DAY = 86400000;
// 요약에 모이는 상자: 본문의 memo·trap. 공부 내용이 아닌 안내(class에 info)는 뺀다
const boxesOf = u => [...u.html.matchAll(/<div class="(memo|trap)"><strong>/g)].map(m => m[1]);

(async () => {
  const srv = await serve(), browser = await launch(), errs = [];
  async function run(ex) {
    const IPE = loadIPE(path.join(ROOT, ex.dir)), QS = allQuestions(IPE);
    const pages = IPE.subjects.flatMap(s => s.majors.flatMap(m => m.subs.map(u => ({ id: `${s.id}-${m.no}-${u.no}`, sid: s.id, u }))));
    const page = await browser.newPage();
    page.on('pageerror', e => errs.push(ex.name + ' ' + e.message));
    page.on('dialog', d => d.accept());
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(srv.url + ex.dir, { waitUntil: 'load' }); await sleep(100);
    const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await sleep(80); };
    const store = () => page.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), ex.key);
    const text = sel => page.$eval(sel, e => e.textContent).catch(() => '');
    const click = sel => page.click(sel).then(() => sleep(40), () => ok(false, say('누를 것이 없음 ' + sel)));
    const say = m => `[${ex.name}] ${m}`;

    // ---- 시험 직전 요약
    const all = pages.flatMap(p => boxesOf(p.u).map(k => ({ k, sid: p.sid, id: p.id })));
    ok(await page.$$eval('#sidebar a[href="#/memo"]', es => es.length) === 1, say('목차의 도구에 "시험 직전 요약"'));
    await go('#/memo');
    const seen = () => page.$$eval('.memo-list .memo, .memo-list .trap', es => es.filter(e => e.getClientRects().length).map(e => e.className));
    ok(/시험 직전 요약/.test(await text('.page h1')) && (await page.title()).startsWith('시험 직전 요약'), say('요약 화면 제목'));
    ok((await seen()).length === all.length, say(`본문의 상자를 모두 모음 ${(await seen()).length}/${all.length}`));
    ok((await page.$$eval('.memo-list h3 a', as => as.map(a => a.getAttribute('href')))).join() === [...new Set(all.map(b => '#/p/' + b.id))].join(), say('페이지마다 제목이 있고 그 페이지로 이어짐'));
    ok(await page.$$eval('.memo-list .info', es => es.length) === 0, say('공부 내용이 아닌 안내 상자는 빠짐'));
    ok((await page.$$('.memo-list .mnemo')).length === pages.reduce((n, p) => n + (p.u.html.match(/class="mnemo"/g) || []).length, 0), say('두문자가 빠짐없이 들어감'));
    const sid = IPE.subjects[1].id;
    await click(`.drill-areas a[href="#/memo/${sid}"]`);
    ok((await seen()).length === all.filter(b => b.sid === sid).length && await page.$eval('.drill-areas a.on', a => a.getAttribute('aria-current')).catch(() => '') === 'true', say('과목 고르기'));
    await page.select('#memoKind', 'trap').catch(() => {}); await sleep(50);
    ok((await seen()).length === all.filter(b => b.sid === sid && b.k === 'trap').length && (await seen()).every(c => c === 'trap'), say('헷갈리는 점만 보기'));
    ok(await page.$$eval('.memo-list h3', hs => hs.filter(h => h.getClientRects().length && !h.parentNode.querySelector('.trap')).length) === 0, say('상자가 없는 페이지 제목은 숨김'));
    await go('#/memo');
    ok((await seen()).length === all.filter(b => b.k === 'trap').length && await page.$eval('#memoKind', e => e.value).catch(() => '') === 'trap', say('과목을 바꿔도 고른 종류가 남음'));
    await page.select('#memoKind', '').catch(() => {}); await sleep(50);
    await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; }; });
    await click('#printBtn');
    ok(await page.evaluate(() => window.printed) === 1, say('인쇄 버튼'));
    await page.emulateMediaType('print');
    const pv = await page.evaluate(() => { const v = (s, p) => { const e = document.querySelector(s); return e && getComputedStyle(e)[p]; }; return [v('.print-tools', 'display'), v('.topbar', 'display'), v('.memo-list .trap', 'breakInside')]; });
    ok(pv.join() === 'none,none,avoid' && (await seen()).length === all.length, say('인쇄: 도구는 숨기고 상자는 쪽 사이에서 잘리지 않음 ' + pv));
    await page.emulateMediaType('screen');
    await page.setViewport({ width: 390, height: 800 }); await sleep(80);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('휴대폰 너비에서 넘치지 않음'));
    await page.setViewport({ width: 1280, height: 900 });
    await go('#/memo/zzz'); ok((await seen()).length === all.length, say('없는 과목 주소면 전체를 보임'));

    // ---- 시험이 2주 안이면 처음 화면에서 바로 간다
    const setExam = n => page.evaluate(n => { const d = new Date(Date.now() + n * 86400000), p = x => String(x).padStart(2, '0'); IPEStore.get().prefs.examDate = { v: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), kind: '필기', t: Date.now() }; }, n);
    for (const [n, want] of [[30, 0], [14, 1], [0, 1], [-1, 0]]) {
      await setExam(n); await go('#/privacy'); await go('#/');
      ok((await page.$$('#dday a[href="#/memo"]')).length === want, say(`시험까지 ${n}일: 요약 링크 ${want ? '보임' : '없음'}`));
    }

    // ---- 채점한 문제 아래의 개념 페이지 링크
    {
      const bad = () => page.$$eval('#main .q', qs => qs.filter(q => { const a = [...q.querySelectorAll('.explain:not([hidden]) a.concept')], done = !q.querySelector('.explain').hidden; return a.length !== (done ? 1 : 0) || a.some(x => x.getAttribute('href') !== '#/p/' + q.dataset.qid.split('#')[0]); }).map(q => q.dataset.qid));
      await go('#/practice'); ok(!(await page.$('.concept')), say('개념 링크: 풀기 전에는 없음(힌트가 되지 않게)'));
      await page.$$eval('#main .q .opts', o => o.slice(0, 6).forEach(x => x.querySelector('button').click()));
      ok((await page.$$('.concept')).length >= 6 && !(await bad()).length, say('개념 링크: 필기 랜덤에서 채점한 문제마다 그 문제의 페이지로 ' + await bad()));
      const to = await page.$eval('.concept', a => a.getAttribute('href')).catch(() => '없음'); await click('.concept'); await sleep(80);
      ok(await page.evaluate(() => location.hash) === to && !!(await page.$('.content')), say('개념 링크를 누르면 그 페이지가 열림'));
      await go('#/p/' + QS.filter(q => q.o)[0].pid); await page.$eval('#main .q .opts button', b => b.click()); ok(!(await page.$('.concept')), say('개념 링크: 그 개념 페이지 안에서는 없음'));
      await go('#/drill');
      await page.$$eval('#main .q', qs => qs.forEach(q => { q.querySelectorAll('input[type=text], textarea').forEach(i => { i.value = 'zz'; }); const b = q.querySelector('form [type=submit]'); if (b) b.click(); })); await sleep(80);
      await page.$$eval('#main .q', qs => qs.forEach(q => { const b = q.querySelector('[data-self="0"], .proj-rec'); if (b) b.click(); const o = q.querySelector('.opts button'); if (o) o.click(); })); await sleep(80);
      ok((await page.$$('.concept')).length === (await page.$$('#main .q')).length && !(await bad()).length, say('개념 링크: 실기 랜덤에서 직접 채점해도 하나씩만 ' + await bad()));
      for (const k of ['mock', 'pmock']) {
        await go('#/' + k); ok(!(await page.$('.concept')), say('개념 링크: 모의고사는 채점 전에 없음 ' + k));
        await click('#submitMock'); await sleep(200);
        ok((await page.$$('.concept')).length === (await page.$$('#main .q')).length && !(await bad()).length, say('개념 링크: 채점한 모의고사의 모든 문제 ' + k + ' ' + await bad()));
      }
      await go('#/wrong'); await page.$$eval('#main .q .opts', o => o.slice(0, 3).forEach(x => x.querySelector('button').click())); await sleep(80);
      ok((await page.$$('#main .explain:not([hidden])')).length > 0 && !(await page.$('.concept')) && !!(await page.$('.wrong-bar a[href^="#/p/"]')), say('개념 링크: 오답노트에는 이미 "개념 다시 보기"가 있어 겹쳐 넣지 않음'));
      await page.evaluate(() => { const s = IPEStore.get(); s.stats = {}; s.wrong = {}; s.mocks = []; s.pmocks = []; s.del = {}; IPEStore.replace(s); }); await go('#/');
    }

    // ---- "헷갈렸어요": 맞힌 문제를 오답노트에 넣는다
    const mc = QS.filter(q => q.o && q.sid === 's1');
    const pick = (q, right) => page.evaluate((id, a, r) => { [...document.querySelectorAll(`.q[data-qid="${id}"] .opts button`)].find(b => (+b.dataset.i === a) === r).click(); }, q.id, q.a, right);
    const inQ = (q, sel) => `.q[data-qid="${q.id}"] ${sel}`;
    const [q1, q2] = mc;
    await go('#/p/' + q1.pid);
    ok(!(await page.$('.guess')), say('풀기 전에는 버튼이 없음'));
    await pick(q2, false); ok(!(await page.$(inQ(q2, '.guess'))), say('틀리면 버튼이 없음(이미 오답노트)'));
    await pick(q1, true); const before = await store();
    ok(!before.wrong[q1.id] && before.stats[q1.id].c === 1 && /헷갈렸어요/.test(await text(inQ(q1, '.guess'))), say('맞히면 "헷갈렸어요" 버튼, 누르기 전에는 오답노트에 없음'));
    const badge = +(await text('#wrongCount'));
    await click(inQ(q1, '.guess button'));
    let s = await store();
    ok(s.wrong[q1.id] && s.stats[q1.id].c === 1 && s.stats[q1.id].w === 0 && s.stats[q1.id].s === 0, say('누르면 오답노트에 들어가고 정답률은 그대로 ' + JSON.stringify(s.stats[q1.id])));
    ok(+(await text('#wrongCount')) === badge + 1 && /내일/.test(await text(inQ(q1, '.guess'))), say('오답 수가 늘고 내일부터 복습한다고 안내'));
    await click(inQ(q1, '.guess button'));
    s = await store();
    ok(!s.wrong[q1.id] && s.stats[q1.id].s === 1 && +(await text('#wrongCount')) === badge, say('취소하면 처음대로'));
    await click(inQ(q1, '.guess button'));
    await go('#/wrong');
    ok(/헷갈림 표시/.test(await text(inQ(q1, '.wrong-bar'))) && !/틀린 횟수/.test(await text(inQ(q1, '.wrong-bar'))) && /틀린 횟수 1회/.test(await text(inQ(q2, '.wrong-bar'))), say('오답노트에는 "틀린 횟수" 대신 "헷갈림 표시"'));
    await go('#/wrong/print');
    ok((await page.$$eval('.ps-head', es => es.map(e => e.textContent))).filter(t => /헷갈림 표시/.test(t)).length === 1, say('인쇄 화면도 "헷갈림 표시"'));
    // 1·3·7일 뒤 복습에 나오고, 서로 다른 날 세 번 맞히면 빠진다
    const ago = n => page.evaluate((q, t) => { const s = IPEStore.get(); if (s.stats[q]) s.stats[q].t = t; if (s.wrong[q]) s.wrong[q].t = t; }, q1.id, Date.now() - n * DAY);
    for (const [k, n] of [[1, 1], [2, 3], [3, 7]]) {
      await ago(n); await go('#/'); await go('#/wrong/due');
      const there = !!(await page.$(inQ(q1, '.opts')));
      ok(there, say(`${k}번째 복습: ${n}일 뒤에 나옴`));
      if (there) await pick(q1, true);
    }
    s = await store(); ok(!s.wrong[q1.id] && s.stats[q1.id].c === 4, say('세 번 맞히면 오답노트에서 빠짐'));
    await click(inQ(q1, '.guess button'));
    s = await store(); ok(s.wrong[q1.id] && s.stats[q1.id].s === 0 && s.stats[q1.id].c === 4, say('빠진 순간에도 헷갈렸다고 되돌릴 수 있음'));

    // ---- 직접 채점(맞혔음)과 필기 모의고사에서도
    const self = QS.find(q => ['short', 'essay', 'task'].includes(q.type));
    await go('#/p/' + self.pid);
    await page.evaluate(id => { const q = document.querySelector(`.q[data-qid="${id}"]`), r = q.querySelector('.reveal'); (r || q.querySelector('form [type=submit]')).click(); }, self.id); await sleep(30);
    ok(!(await page.$(inQ(self, '.guess'))), say('채점 전에는 버튼이 없음'));
    await click(inQ(self, '[data-self="1"]'));
    await click(inQ(self, '.guess button'));
    s = await store(); ok(s.wrong[self.id] && s.stats[self.id].s === 0 && s.stats[self.id].c === 1, say('직접 채점에서도 넣을 수 있음'));
    await go('#/mock');
    const ids = await page.$$eval('.q', qs => qs.map(q => q.dataset.qid)), A = Object.fromEntries(QS.map(q => [q.id, q]));
    await pick(A[ids[0]], true); await pick(A[ids[1]], false);
    ok(!(await page.$('.guess')), say('모의고사: 채점 전에는 버튼이 없음'));
    await click('#submitMock'); await sleep(150);
    ok((await page.$$('.guess')).length === 1, say('모의고사: 맞힌 문제에만 버튼'));
    await click(inQ(A[ids[0]], '.guess button'));
    s = await store(); ok(!!s.wrong[ids[0]] && s.stats[ids[0]].s === 0, say('모의고사에서 찍어 맞힌 문제도 오답노트로'));
    await page.close();
  }
  await run({ name: '정처기', dir: '', key: 'ipe2027-study-v1' });
  await run({ name: '빅분기', dir: 'bigdata/', key: 'bigdata2027-study-v1' });
  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close(); await srv.close();
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
