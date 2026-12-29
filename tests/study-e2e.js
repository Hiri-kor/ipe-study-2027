// 두 시험에 함께 있는 공부 도구 테스트: 시험 직전 요약(#/memo)과 "헷갈렸어요"(맞힌 문제도 오답노트에 넣기)
// 사용: node tests/study-e2e.js
const path = require('path');
const { ROOT, loadIPE, allQuestions, serve, launch, reporter, sleep } = require('./lib');
const T = reporter('study-e2e'), ok = T.ok;
const DAY = 86400000;
// 요약에 모이는 상자: 본문의 memo·trap. 공부 내용이 아닌 안내(class에 info)는 뺀다
const plain0 = h => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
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

    // ---- 검색 결과를 누르면 찾은 자리로
    {
      await page.setViewport({ width: 390, height: 800 });
      const hrefs = async w => { await go('#/search/' + encodeURIComponent(w)); return page.$$eval('.search-hit', a => a.map(x => x.getAttribute('href'))); };
      const open = async (w, href) => { await hrefs(w); await page.evaluate(h => document.querySelector('.search-hit' + (h ? '[href="' + h + '"]' : '')).click(), href || ''); await sleep(150); };
      const at = () => page.evaluate(() => { const m = [...document.querySelectorAll('mark.found')], r = m.map(x => x.getBoundingClientRect()), head = document.querySelector('.topbar').getBoundingClientRect().bottom, v = r.findIndex(b => b.top >= head && b.bottom <= innerHeight * 0.6 && b.left >= 0 && b.right <= innerWidth);
        return { y: Math.round(scrollY), n: m.length, seen: v < 0 ? '' : m[v].textContent, svg: document.querySelectorAll('svg mark').length }; });
      const plain = t => t.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, '');
      // [찾을 말, 화면에 보여야 할 말]
      for (const [w, want] of ex.name === '정처기' ? [['커버로스', /커버로스/], ['LRU', /LRU/], ['낙관적 검증', /낙관적|검증/], ['델파이', /델파이/]] : [['가명처리', /가명\s?처리/], ['왜도', /왜도/], ['주성분', /주성분/], ['ROC', /ROC/]]) {
        await open(w); const a = await at(); ok(a.y > 0 && a.n > 0 && want.test(a.seen) && !a.svg, say('검색 "' + w + '": 누르면 찾은 말이 보이는 자리로 가고 표시함 ' + JSON.stringify(a)));
      }
      const pid = await page.evaluate(() => location.hash.slice(4)), u = pages.find(p => p.id === pid).u;
      ok(plain(await page.$eval('#main .content', e => e.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, ''))) === plain(await page.evaluate(h => { const d = document.createElement('div'); d.innerHTML = h; return d.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, ''); }, u.html)), say('표시해도 본문 글은 그대로'));
      const y = (await at()).y; await go('#/privacy'); await page.goBack(); await sleep(300);
      ok(Math.abs((await at()).y - y) <= 2 && (await at()).n === 0, say('다녀오면 보던 자리, 표시는 없음 ' + [(await at()).y, y]));
      const T = pages.find(p => p.u.title.length >= 5 && p.id !== pid); await open(T.u.title, '#/p/' + T.id); ok((await at()).y === 0, say('제목이 찾은 말이면 맨 위부터 ' + T.u.title));
      await go('#/p/' + pid); ok((await at()).y === 0 && (await at()).n === 0, say('링크로 연 페이지는 전처럼 맨 위, 표시 없음'));
      // 본문에는 없고 연습문제 글에만 있는 말, 보기·해설에만 있는 말
      const sq = t => plain(t).toLowerCase().replace(/[\-‐–·]/g, ''), body = Object.fromEntries(pages.map(p => [p.id, sq(p.u.html + p.u.title + (p.u.topics || []).join(''))]));
      const only = (inStem) => { for (const q of QS) { if (!q.o) continue; const stem = sq(q.q), e = sq(q.e || '') + q.o.map(sq).join(' '); for (const t of plain((inStem ? q.q : q.e || '').replace(/\s+/g, '|')).match(/[가-힣]{4,8}/g) || []) if (!body[q.pid].includes(t) && (inStem ? stem.includes(t) : e.includes(t) && !QS.some(z => z.pid === q.pid && sq(z.q).includes(t)))) return { t, q }; } };
      const s1 = only(true), s2 = only(false);
      const has = async s => (await hrefs(s.t)).includes('#/p/' + s.q.pid);
      ok(await has(s1) && await has(s2), say('본문에 없는 말의 검색 결과 ' + [s1.t, s2.t]));
      await open(s1.t, '#/p/' + s1.q.pid);
      ok(await page.evaluate((t, id) => { const q = [...document.querySelectorAll('.q')].find(x => { const r = x.getBoundingClientRect(); return r.top > 0 && r.top < 200; }); return !!q && q.dataset.qid.startsWith(id) && q.querySelector('.q-head').textContent.replace(/[\s\-‐–·]+/g, '').includes(t) && q.querySelector('.explain').hidden; }, s1.t, s1.q.pid + '#'), say('연습문제에만 나오면 그 문제로 ' + s1.t));
      await open(s2.t, '#/p/' + s2.q.pid);
      ok(await page.evaluate(() => { const r = document.querySelector('.quiz h2').getBoundingClientRect(); return r.top > 0 && r.top < 200; }), say('보기·해설에만 나오면 답이 드러나지 않게 연습문제 맨 위로 ' + s2.t));
      await page.setViewport({ width: 1280, height: 900 }); await go('#/');
    }

    // ---- 쉬운 설명
    {
      const ids = Object.keys(IPE.easy), id = ids[0], p0 = pages.find(p => p.id === id), none = pages.find(p => !IPE.easy[p.id]);
      const v = () => page.evaluate(() => ({ on: [...document.querySelectorAll('.ver [aria-pressed="true"]')].map(b => b.dataset.ver).join(), easy: !!document.querySelector('.content.easy:not([hidden])'), full: !!document.querySelector('.content:not(.easy):not([hidden])'), y: Math.round(scrollY) }));
      const is = (x, w) => x.on === w && x.easy === (w === 'easy') && x.full === (w === 'full');
      await go('#/p/' + id); ok(is(await v(), 'full'), say('쉬운 설명이 있는 페이지: 처음에는 자세한 설명'));
      await click('[data-ver="easy"]'); ok(is(await v(), 'easy') && /\S/.test(await text('.content.easy .gist')), say('"쉬운 설명"을 누르면 바뀜'));
      if (none) { await go('#/p/' + none.id); const x = await v(); ok(!x.on && !x.easy && x.full, say('쉬운 설명이 없는 페이지는 전처럼 자세한 설명만')); }
      await go('#/p/' + id); ok(is(await v(), 'easy'), say('고른 쪽을 기억함'));
      await page.reload({ waitUntil: 'load' }); await sleep(150); ok(is(await v(), 'easy'), say('새로고침해도 기억함'));
      // 너비를 줄이면 옆 목차가 0.2초 동안 미끄러져 들어간다. 다 숨기 전에는 세세항목을 덮고 있어 누를 수 없다(2026-12-29 느린 서버에서 실패)
      await page.setViewport({ width: 390, height: 800 }); await page.waitForFunction(() => getComputedStyle(document.getElementById('sidebar')).visibility === 'hidden');
      ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('쉬운 설명: 휴대폰 너비에서 넘치지 않음'));
      const last = p0.u.topics.length - 1; await page.click('.topics a[data-t="' + last + '"]'); await sleep(900);
      ok(is(await v(), 'full') && (await v()).y > 0, say('세세항목을 누르면 자세한 설명의 그 자리로'));
      await go('#/privacy'); await page.goBack(); await sleep(250); ok(is(await v(), 'full'), say('다녀와도 보던 쪽 그대로'));
      await click('[data-ver="easy"]'); await click('#toFull'); ok(is(await v(), 'full') && await page.evaluate(() => { const r = document.querySelector('.ver').getBoundingClientRect(); return r.top > 40 && r.top < 200; }), say('쉬운 설명 끝의 단추: 자세한 설명 처음으로'));
      await click('[data-ver="easy"]'); const term = plain0(p0.u.html.match(/<h3>([^<]{3,20})<\/h3>/)[1]);
      await go('#/search/' + encodeURIComponent(term)); await page.evaluate(h => { const a = document.querySelector('.search-hit[href="' + h + '"]'); if (a) a.click(); }, '#/p/' + id); await sleep(150);
      ok(is(await v(), 'full') && !!(await page.$('.content:not(.easy) mark.found')), say('검색에서 오면 찾은 말이 있는 자세한 설명으로 ' + term));
      ok((await page.evaluate(k => localStorage.getItem(k), ex.key + '-easy')) === '1', say('그래도 고른 쪽은 바뀌지 않음'));
      await page.reload({ waitUntil: 'load' }); await sleep(150); ok(is(await v(), 'full'), say('검색으로 연 자세한 설명은 새로고침해도 그대로'));
      await go('#/'); await go('#/p/' + id); ok(is(await v(), 'easy'), say('나중에 새로 열면 고른 쪽'));
      // 읽던 쪽은 방문 기록마다: 다른 페이지에서 바꿔도, 돌아오면 읽던 설명의 읽던 자리
      await page.evaluate(() => scrollTo(0, 900)); await sleep(300); await go('#/p/' + ids[1]); await click('[data-ver="full"]'); await page.goBack(); await sleep(300);
      const back = await v(); ok(is(back, 'easy') && Math.abs(back.y - 900) < 5, say('다른 페이지에서 쪽을 바꾸고 돌아와도 읽던 그대로 ' + JSON.stringify(back)));
      await page.emulateMediaType('print'); ok(await page.evaluate(() => ['.ver', '#toFull'].every(s => !document.querySelector(s).getClientRects().length) && document.querySelector('.content.easy').getClientRects().length > 0), say('인쇄: 보던 설명만, 고르는 단추는 빼고')); await page.emulateMediaType(null);
      // 본문을 읽는 중의 단축키: 저 아래 보이지 않는 문제를 채점하지 않고, J는 첫 문제를 건너뛰지 않는다
      await page.setViewport({ width: 1100, height: 700 }); await page.goto('about:blank'); await page.goto(srv.url + ex.dir + '#/p/s1-1-1', { waitUntil: 'load' }); await sleep(200);
      const key = async k => { await page.keyboard.press(k); await sleep(100); return page.evaluate(() => { const q = [...document.querySelectorAll('.q')], c = document.querySelector('.q.cur'); return [q.filter(x => x.querySelector('.opts button:disabled')).length, c ? q.indexOf(c) + 1 : 0, Math.round(scrollY)]; }); };
      const k1 = await key('1'), kj = await key('j'), k2 = await key('1');
      ok(k1[0] === 0 && k1[2] === 0 && kj[0] === 0 && kj[1] === 1 && kj[2] > 300 && k2[0] === 1, say('본문을 읽는 중의 숫자 키와 J ' + JSON.stringify([k1, kj, k2])));
      // 말투가 붙은 검색어: 그대로는 없을 때만 조사·묻는 말을 떼거나 일부 낱말로 찾고, 누르면 그 자리로 간다
      const ask = async w => { await page.evaluate(h => { location.hash = h; }, '#/search/' + encodeURIComponent(w)); await sleep(100); return page.evaluate(() => [document.querySelector('.lead').textContent, [...document.querySelectorAll('.search-hit')].map(a => a.getAttribute('href')).join()]); };
      const S = ex.dir ? { base: '하둡', forms: ['하둡이란?', '하둡이 뭐야', '하둡의 개념'], some: '향상도 공식', head: '향상도' } : { base: '정규화', forms: ['정규화란', '정규화의 종류', '정규화가 뭐야'], some: '포인터 없는말xyz', head: '포인터' };
      const base = await ask(S.base), forms = []; for (const w of S.forms) forms.push(await ask(w));
      const head = await ask(S.head), some = await ask(S.some), zero = await ask('없는말xyz');
      ok(!/줄여서|일부/.test(base[0]) && base[1] && forms.every(x => x[0].includes('줄여서 찾았습니다: ' + S.base + '.') && x[1] === base[1]) && /일부 낱말/.test(some[0]) && some[1].split(',')[0] === head[1].split(',')[0] && !zero[1], say('말투가 붙은 검색어 ' + JSON.stringify([forms.map(x => x[0]), some[0], zero])));
      // 한/영 키를 잘못 두고 친 말
      const K = ex.dir ? [['rufcmrrkqt', '결측값'], ['ㅔㅊㅁ', 'pca']] : [['wjdrbghk', '정규화'], ['WJDRBGHK', '정규화'], ['ㅅ체', 'tcp'], ['dmdwlqeh rufgkqeh', '응집도 결합도']], kr = [];
      for (const [typed, want] of K) { const a = await ask(typed), b = await ask(want); kr.push(a[0].includes('한/영 키가 바뀐 것으로 보고 찾았습니다: ' + want + '.') && a[1] === b[1]); }
      ok(kr.every(Boolean), say('한/영 키가 바뀐 검색어 ' + JSON.stringify(kr)));
      // 다른 표기와 오타: 세 글자부터, 본문에 있는 가장 비슷한 말로
      const N = ex.dir ? [['빅데이타', '빅데이터'], ['다중공산성', '다중공선성']] : [['어플리케이션', '애플리케이션'], ['프로토골', '프로토콜'], ['결합도와 웅집도', '결합도 응집도']], nr = [];
      for (const [typed, want] of N) { const a = await ask(typed), b = await ask(want); nr.push(a[0].includes('비슷한 말로 찾았습니다: ' + want + '.') && a[1] === b[1]); }
      const far = [await ask('안녕하세요'), await ask('과락')];
      ok(nr.every(Boolean) && far.every(x => !x[1]), say('다른 표기와 오타로 검색 ' + JSON.stringify([nr, far])));
      await ask(S.forms[0]); await page.click('.search-hit'); await sleep(200);
      ok(await page.evaluate(w => [...document.querySelectorAll('mark.found')].some(m => m.textContent.includes(w)), S.base), say('줄여서 찾은 결과를 누르면 찾은 말을 표시'));
      // 고대비 화면(검은 바탕): 강조한 말이 보이고, 누른 단추와 고른 보기가 구별된다
      const hc = await page.createCDPSession(); await hc.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }, { name: 'prefers-color-scheme', value: 'dark' }] });
      await click('[data-ver="full"]'); await page.evaluate(() => document.querySelector('.q .opts button').click()); await sleep(100);
      const c = await page.evaluate(() => { const g = s => { const x = getComputedStyle(document.querySelector(s)); return [x.color, x.backgroundColor]; }; return { mark: g('.content:not(.easy) mark'), on: g('.ver [aria-pressed="true"]')[1], off: g('.ver [aria-pressed="false"]')[1], right: g('.opts .correct')[1], other: g('.opts button:not(.correct):not(.wrong)')[1] }; });
      ok(c.mark[0] !== c.mark[1] && !/^rgba\(.*, 0\)$/.test(c.mark[1]) && c.on !== c.off && c.right !== c.other, say('고대비 화면: 강조와 고른 것이 보임 ' + JSON.stringify(c)));
      await hc.send('Emulation.setEmulatedMedia', { features: [] }); await hc.detach();
      await page.evaluate(k => localStorage.removeItem(k), ex.key + '-easy'); await page.setViewport({ width: 1280, height: 900 }); await page.reload({ waitUntil: 'load' }); await go('#/');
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

    // ---- 오답노트·회차 풀기: 개념 페이지에 다녀와도 풀던 그대로
    {
      const net = await page.createCDPSession(); await net.send('Network.enable'); await net.send('Network.setBlockedURLs', { urls: ['*cdn.jsdelivr.net*'] }); await page.setCacheEnabled(false);
      const W = QS.filter(q => q.o).filter((q, i) => i % 7 === 0).slice(0, 45).map(q => q.id);
      const put = (ids, mine) => page.evaluate((ids, mine) => {
        const s = IPEStore.get(), t = Date.now() - 5 * 86400000; s.stats = {}; s.wrong = {}; s.del = {}; s.custom = {};
        ids.forEach((k, i) => { s.wrong[k] = { t: t - i * 1000 }; s.stats[k] = { c: 0, w: 1, s: i ? 0 : 2, t: t - 4 * 86400000 - i * 1000 }; });
        if (mine) for (let i = 0; i < 4; i++) s.custom['bk' + i] = { t: t + i, type: 'mc', set: '되살리기', sub: 's1', q: '올린 문제 ' + i, o: ['가', '나', '다', '라'], a: 1, e: '', code: '' };
        IPEStore.replace(s);
      }, ids, mine);
      const st = () => page.evaluate(() => {
        const q = [...document.querySelectorAll('#main .q')], top = q.filter(x => x.getBoundingClientRect().bottom > 160)[0], s = IPEStore.get();
        return { ids: q.map(x => x.dataset.qid).join(), no: q.map(x => x.querySelector('.n').textContent).join(''), opt: q.map(x => [...x.querySelectorAll('.opts button')].map(b => b.dataset.i + (b.className.match(/correct|wrong/) || '')).join('')).join('|'),
          ex: q.map(x => x.querySelector('.explain').hidden ? '' : x.querySelector('.explain').innerText).join('|'), rec: Object.values(s.stats).reduce((a, v) => a + v.c + v.w, 0), more: (document.querySelector('#moreWrong') || {}).textContent || '', at: top ? [top.dataset.qid, Math.round(top.getBoundingClientRect().top)] : 0 };
      });
      const diff = (a, b) => Object.keys(a).filter(k => k === 'at' ? !(a.at && b.at && a.at[0] === b.at[0] && Math.abs(a.at[1] - b.at[1]) <= 2) : a[k] !== b[k]).map(k => k === 'at' ? 'at ' + a.at + ' → ' + b.at : k).join();
      const answer = ns => page.evaluate(ns => ns.forEach(([i, right]) => { const q = document.querySelectorAll('#main .q')[i], a = IPE_ANS(q.dataset.qid); [...q.querySelectorAll('.opts button')].find(b => (+b.dataset.i === a) === right).click(); }), ns);
      const ans = () => page.evaluate(m => { window.IPE_ANS = k => k in m ? m[k] : 0; }, Object.fromEntries(QS.filter(q => q.o).map(q => [q.id, q.a])));
      const topTo = i => page.evaluate(i => document.querySelectorAll('#main .q')[i].scrollIntoView({ block: 'start' }), i).then(() => sleep(300));
      const back = async () => { await go('#/privacy'); await page.goBack(); await sleep(350); }, rel = async () => { await page.reload({ waitUntil: 'load' }); await sleep(350); await ans(); };
      await go('#/'); await rel(); await put(W, true);   // 글꼴을 막은 채로 다시 열어 앞뒤의 줄바꿈을 같게 한다
      await go('#/wrong'); await click('#moreWrong'); await answer([[0, true], [1, false], [24, true], [25, false]]); await topTo(25);
      const a = await st(); let d;
      ok(a.ids.split(',').length === 40 && /남은 5문제/.test(a.more) && /오답노트에서 뺐습니다/.test(a.ex), say('오답노트: 더 보기로 40문제를 펴고 넷을 채점 ' + a.more));
      await back(); d = diff(a, await st()); ok(!d, say('오답노트: 다녀와도 편 문제·보기 순서·채점·자리 그대로, 다시 기록하지 않음 ' + d));
      await rel(); d = diff(a, await st()); ok(!d, say('오답노트: 새로고침해도 그대로 ' + d));
      await click('#moreWrong'); ok((await st()).ids.split(',').length === 45 && new Set((await st()).ids.split(',')).size === 45, say('돌아온 뒤 더 보기를 누르면 나머지가 겹치지 않고 이어짐'));
      const cut = (await st()).ids.split(',')[2]; await click('.q[data-qid="' + cut + '"] .wrong-bar .btn.ok'); await back();
      ok(!(await st()).ids.includes(cut + ',') && (await st()).ids.split(',').length === 44, say('뺀 문제는 돌아와도 나오지 않음'));
      const u = (await st()).ids, u1 = u.split(',')[4]; await click('.q[data-qid="' + u1 + '"] .wrong-bar .btn.ok'); await click('#toast button'); await back();
      ok((await st()).ids === u, say('뺐다가 되돌린 문제는 돌아와도 제자리에 있음'));
      await page.select('#wrongSort', 'recent'); await sleep(80); const r = await st();
      ok(!r.ex.replace(/\|/g, '') && r.ids.split(',').length === 20, say('정렬을 바꾸면 처음부터 다시')); await back(); ok(await page.$eval('#wrongSort', e => e.value) === 'recent' && (await st()).ids === r.ids, say('고른 정렬도 그대로'));
      await page.select('#wrongSort', 'std'); await answer([[3, false]]);
      await go('#/'); await go('#/wrong'); ok(!(await st()).ex.replace(/\|/g, ''), say('링크로 새로 들어오면 지금 오답으로 새로 만듦'));
      await answer([[0, false]]); await go('#/privacy'); await page.evaluate(() => { const D = Date.now, n = () => D() + 86400000; Date.now = n; }); await page.goBack(); await sleep(300);
      ok(!(await st()).ex.replace(/\|/g, ''), say('다음 날 돌아오면 지난 채점 대신 그날의 목록')); await page.reload({ waitUntil: 'load' }); await sleep(200); await ans();
      await put(W, true); await go('#/'); await go('#/wrong/due'); await answer([[0, true], [1, false]]); const e = await st(); await back(); d = diff(e, Object.assign(await st(), { more: e.more }));
      ok(!d && e.ids.split(',').length === 20, say('오늘 복습할 오답: 다녀와도 푼 문제가 목록에서 사라지지 않음 ' + d));
      await go('#/mine/solve/' + encodeURIComponent('되살리기')); await answer([[0, true], [2, false]]); await topTo(2); const m = await st(); await back(); d = diff(m, await st());
      ok(!d && m.ids.split(',').length === 4, say('회차 풀기: 다녀와도 그대로 ' + d));
      await go('#/wrong'); await answer([[0, false]]); await go('#/privacy'); await page.evaluate(() => IPEStore.replace(IPEStore.get(), 'someone')); await page.goBack(); await sleep(300);
      ok(!(await st()).ex.replace(/\|/g, ''), say('계정이 바뀌면 앞사람의 채점이 보이지 않음'));
      await page.evaluate(() => { const s = IPEStore.get(); s.stats = {}; s.wrong = {}; s.custom = {}; s.del = {}; IPEStore.replace(s, ''); }); await go('#/');
      await net.send('Network.setBlockedURLs', { urls: [] }); await page.setCacheEnabled(true);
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
