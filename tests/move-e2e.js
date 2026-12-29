// 주소 옮기기(assets/move.js) 화면 테스트: 옛 주소 안내 띠, 새 창으로 기록 보내기·합치기, 파일로 옮기기, 계정 기록은 보내지 않음
// 사용: node tests/move-e2e.js
// 옛 주소와 새 주소를 로컬 서버 두 개(포트가 달라 주소도 다름)로 띄우고, core.js의 SITE 줄만 그 주소로 바꿔 보낸다.
const fs = require('fs'), os = require('os'), path = require('path');
const { ROOT, serve, launch, reporter, sleep } = require('./lib');
const T = reporter('move-e2e'), ok = T.ok;
const KEY = 'ipe2027-study-v1', KEY_BD = 'bigdata2027-study-v1';
const LINE = /var SITE = \{[^\n]*\};/;

(async () => {
  let site = null;
  const rewrite = (p, text) => p === '/assets/core.js' ? text.replace(LINE, 'var SITE = ' + JSON.stringify(site) + ';') : undefined;
  ok(LINE.test(fs.readFileSync(path.join(ROOT, 'assets/core.js'), 'utf8')), 'core.js에 바꿀 SITE 줄이 있음');
  const oldSrv = await serve(ROOT, 0, rewrite), newSrv = await serve(ROOT, 0, rewrite);
  const OLD = oldSrv.url.replace(/\/$/, ''), NEW = newSrv.url.replace(/\/$/, '');
  site = { home: NEW, old: [OLD] };
  const dl = fs.mkdtempSync(path.join(os.tmpdir(), 'ipe-move-'));
  const browser = await launch();
  const errs = [];
  async function open(url) {
    const p = await browser.newPage();
    p.on('pageerror', e => errs.push(url + ' ' + e.message));
    p.on('dialog', d => d.accept());
    await p.setViewport({ width: 1280, height: 900 });
    await p.goto(url, { waitUntil: 'load' }); await sleep(150);
    return p;
  }
  const text = (p, sel) => p.$eval(sel, e => e.textContent).catch(() => '');
  const get = (p, k) => p.evaluate(x => JSON.parse(localStorage.getItem(x)), k);
  const put = (p, k, v) => p.evaluate((x, y) => { if (y === null) localStorage.removeItem(x); else localStorage.setItem(x, JSON.stringify(y)); }, k, v);
  const t = Date.now() - 60000;
  const GUEST = {
    done: { 's1-1-1': t }, wrong: { 's1-1-1#0': { t }, 'c:m1': { t } }, stats: { 's1-1-1#0': { c: 0, w: 1, s: 0, t }, 'c:m1': { c: 1, w: 2, s: 0, t } },
    mocks: [{ t, avg: 70, pass: true, s: [70, 70, 70, 70], used: 100 }], pmocks: [], del: {}, prefs: {}, drafts: {},
    custom: { m1: { t, set: '옛 회차', sub: 's1', pg: 's1-1-1', type: 'mc', q: '옛 주소에서 올린 문제', o: ['가', '나'], a: 1, my: 2, e: '', code: '' } }
  };
  const GUEST_BD = { done: { 's2-1-1': t }, wrong: {}, stats: {}, mocks: [], pmocks: [], del: {}, custom: {}, prefs: {}, drafts: {} };

  // 0) 옛 주소는 새 주소의 같은 화면으로 자동 이동. 로그인하지 않고 쓴 기록이 남아 있을 때만 옮기기 화면을 먼저 보여 준다
  const oldPage = await open(OLD + '/#/move');
  ok(oldPage.url() === OLD + '/#/move' && !!(await oldPage.$('.move')), '옛 주소의 옮기기 화면은 직접 열 수 있음');
  const visit = async (u, w = 500) => { const p = await open(u); await sleep(w); const r = { url: p.url(), move: !!(await p.$('#moveOpen')) }; await p.close(); return r; };
  let v = await visit(OLD + '/bigdata/?a=1#/p/s1-1-1');
  ok(v.url === NEW + '/bigdata/?a=1#/p/s1-1-1', '기록이 없으면 새 주소의 같은 화면으로 자동 이동 ' + v.url);
  await put(oldPage, KEY, Object.assign({}, GUEST, { owner: 'uidA' }));
  v = await visit(OLD + '/');
  ok(v.url.startsWith(NEW + '/'), '계정 기록만 있으면 자동 이동(새 주소에서 로그인하면 이어짐) ' + v.url);
  await put(oldPage, KEY, { drafts: {}, prefs: { examDate: { v: '2027-03-01', kind: '필기', t } } });
  v = await visit(OLD + '/bigdata/#/p/s1-1-1');
  ok(v.url === OLD + '/bigdata/#/move' && v.move, '옮기지 않은 기록이 있으면 옮기기 화면을 먼저 보여 줌 ' + v.url);
  // 기록을 옮기지 않고 가기 → 그다음부터는 바로 이동, 기록은 지우지 않음
  const skip = await open(OLD + '/');
  await Promise.all([skip.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), skip.click('#moveSkip').catch(() => {})]); await sleep(200);
  ok(skip.url().startsWith(NEW + '/'), '"옮기지 않고 새 주소로" ' + skip.url()); await skip.close();
  v = await visit(OLD + '/');
  ok(v.url.startsWith(NEW + '/') && !!(await get(oldPage, KEY)), '옮기지 않기로 한 뒤에는 자동 이동하고, 옛 기록은 남겨 둠 ' + v.url);
  await oldPage.evaluate(() => localStorage.removeItem('ipe2027-moved'));

  // 1) 옛 주소: 안내 띠와 옮길 기록 요약
  await put(oldPage, KEY, GUEST); await put(oldPage, KEY_BD, GUEST_BD);
  await oldPage.reload({ waitUntil: 'load' }); await sleep(150);
  ok(/gisa-note|127\.0\.0\.1/.test(await text(oldPage, '.move-banner')) && !!(await oldPage.$('.move-banner a[href="#/move"]')), '옛 주소: 모든 화면 위에 새 주소 안내 띠');
  await oldPage.evaluate(() => { location.hash = '#/move'; }); await sleep(150);
  const sum = await text(oldPage, '.move-sum');
  ok(/정처기/.test(sum) && /읽은 페이지 1/.test(sum) && /오답노트 2/.test(sum) && /모의고사 1회/.test(sum) && /올린 문제 1/.test(sum) && /빅분기/.test(sum), '옛 주소: 두 시험의 옮길 기록 요약(올린 문제 포함) ' + sum);
  ok(!!(await oldPage.$('#moveOpen')) && !!(await oldPage.$('#moveSave')), '옛 주소: 새 창으로 옮기기·파일로 저장 버튼');

  // 2) 새 주소: 안내 띠 없음. 이미 기록이 조금 있음
  const newPage = await open(NEW + '/');
  ok(!(await newPage.$('.move-banner')), '새 주소에는 안내 띠 없음');
  await put(newPage, KEY, { done: { 's4-1-1': t + 1000 }, wrong: {}, stats: {}, mocks: [], pmocks: [], del: {}, custom: {}, prefs: {}, drafts: {} });
  await put(newPage, KEY_BD, null);
  // 엉뚱한 곳(같은 새 주소)에서 온 메시지는 받지 않음
  await newPage.evaluate(() => { location.hash = '#/move'; }); await sleep(150);
  await newPage.evaluate(o => window.postMessage(o, '*'), await oldPage.evaluate(() => IPEMove.pack())); await sleep(150);
  ok(!(await newPage.$('#moveApply')), '옛 주소가 보낸 것이 아닌 메시지는 무시');

  // 3) 새 창으로 옮기기
  const popupP = new Promise(r => oldPage.once('popup', r));
  await oldPage.bringToFront();
  await oldPage.$eval('#moveOpen', b => b.click());
  const pop = await popupP;
  pop.on('pageerror', e => errs.push('popup ' + e.message));
  await pop.waitForSelector('#moveApply', { timeout: 8000 }).catch(() => {});
  ok(pop.url().startsWith(NEW + '/') && pop.url().endsWith('#/move'), '새 주소의 같은 화면(#/move)이 새 창으로 열림 ' + pop.url());
  ok(/올린 문제 1/.test(await text(pop, '#moveBox')) && !!(await pop.$('#moveApply')), '새 창: 받은 기록 요약과 합치기 버튼');
  ok(/새 주소로 기록을 보냈습니다/.test(await text(oldPage, '#moveStatus')), '옛 주소: 보냈다고 표시');
  // 합치기 → 옛 창의 move-ack를 받은 뒤 다시 읽는다. 다시 읽은 새 문서는 클릭 전에 남긴 표시(__beforeApply)가 없다
  await pop.evaluate(() => { window.__beforeApply = 1; });
  await pop.click('#moveApply');
  await pop.waitForFunction(() => !window.__beforeApply && document.readyState === 'complete' && location.hash === '#/', { timeout: 8000 }).catch(() => {});
  await sleep(300);
  const got = await get(pop, KEY), gotBd = await get(pop, KEY_BD);
  ok(got.done['s1-1-1'] && got.done['s4-1-1'], '합치기: 새 주소에 있던 기록과 옛 주소 기록이 함께 남음');
  ok(got.custom.m1 && got.custom.m1.pg === 's1-1-1' && got.wrong['c:m1'] && got.stats['c:m1'].w === 2 && got.mocks.length === 1, '합치기: 올린 문제(세부항목 연결 포함)와 그 오답·풀이 기록, 모의고사 기록');
  ok(gotBd && gotBd.done['s2-1-1'], '합치기: 빅분기 기록도 함께');
  ok((await pop.evaluate(() => location.hash)) === '#/' && /정처기|정보처리/.test(await text(pop, '.brand')), '합친 뒤 처음 화면으로 다시 읽음');
  // 새 창은 옛 창이 move-done에 move-ack로 답할 때까지 다시 보낸 뒤 다시 읽는다(보내자마자 다시 읽으면 CI에서 알림이 사라진 적이 세 번 있음)
  await oldPage.waitForFunction(() => /기록을 옮겼습니다/.test((document.getElementById('moveStatus') || {}).textContent || ''), { timeout: 5000 }).catch(() => {});
  ok(/기록을 옮겼습니다/.test(await text(oldPage, '#moveStatus')), '옛 주소: 다 옮겼다고 표시');
  ok(JSON.stringify(await get(oldPage, KEY)) === JSON.stringify(GUEST), '옛 주소의 기록은 그대로 둠');
  await pop.close();
  v = await visit(OLD + '/');
  ok(v.url.startsWith(NEW + '/'), '기록을 옮긴 뒤에는 옛 주소를 열면 자동 이동 ' + v.url);

  // 4) 계정 기록은 보내지 않음
  await put(oldPage, KEY, Object.assign({}, GUEST, { owner: 'uidA' }));
  await oldPage.evaluate(() => { location.hash = '#/'; }); await oldPage.evaluate(() => { location.hash = '#/move'; }); await sleep(150);
  const pk = await oldPage.evaluate(() => IPEMove.pack());
  ok(!pk.exams.ipe && pk.owner.join() === 'ipe' && !!pk.exams.bigdata, '로그인해서 쓴 기록은 보내지 않고 표시만');
  ok(/같은 Google 계정으로 로그인하면/.test(await text(oldPage, '.move')), '옛 주소: 계정 기록은 로그인하면 이어진다고 안내');
  await put(oldPage, KEY, GUEST);

  // 5) 새 주소에서 이미 로그인해 있으면 계정 기록에 붙임(주인 유지, 옛 주소의 지운 기록은 쓰지 않음)
  await put(newPage, KEY, { owner: 'uidB', done: { 's1-1-1': t - 99999 }, wrong: {}, stats: {}, mocks: [], pmocks: [], del: {}, custom: {}, prefs: {}, drafts: {} });
  const r5 = await newPage.evaluate((p, k) => { IPEMove.apply(IPEMove.clean(p)); return JSON.parse(localStorage.getItem(k)); }, Object.assign({}, pk, { exams: { ipe: Object.assign({}, GUEST, { del: { 'done:s1-1-1': Date.now() } }) } }), KEY);
  ok(r5.owner === 'uidB' && r5.done['s1-1-1'] === t && r5.custom.m1, '로그인한 기기: 주인은 그대로, 옛 기록을 붙이고 지운 기록은 무시');

  // 5-1) 로그인하지 않은 새 주소에서도 옛 주소의 지운 기록은 쓰지 않음(옛 주소에서 전체 지우기를 했어도 새 주소 기록은 그대로)
  await put(newPage, KEY, { done: { 's4-1-1': t }, wrong: {}, stats: {}, mocks: [{ t, avg: 80, pass: true, s: [80, 80, 80, 80], used: 1 }], pmocks: [], del: {}, custom: {}, prefs: {}, drafts: {} });
  const r51 = await newPage.evaluate((p, k) => { IPEMove.apply(IPEMove.clean(p)); return JSON.parse(localStorage.getItem(k)); }, Object.assign({}, pk, { exams: { ipe: Object.assign({}, GUEST, { mocks: [], del: { 'done:s4-1-1': Date.now(), mocks: Date.now() } }) } }), KEY);
  ok(r51.done['s4-1-1'] === t && r51.mocks.length === 1 && r51.done['s1-1-1'], '로그인 전: 옛 주소에서 지운 기록이 새 주소의 기록을 지우지 않음');

  // 5-2) 기록 파일의 내용 검사: 이상한 값은 빼고 정상 값만 남긴다(화면에 스크립트로 들어가거나 화면이 멈추지 않게)
  const XSS = '<img src=x onerror="window.__xss=1">';
  // 점수 칸에 넣은 스크립트(처음 화면의 학습 통계)
  await put(newPage, KEY, null);
  await newPage.evaluate(p => { IPEMove.apply(IPEMove.clean(p)); }, { kind: 'gisa-note-move', v: 1, owner: [], exams: { ipe: { mocks: [{ t, avg: XSS, pass: true, s: [1, 2, 3, 4], used: 1 }], stats: { 's1-1-1#0': { c: 0, w: 1, s: 0, t } } } } });
  await newPage.goto(NEW + '/', { waitUntil: 'load' }); await newPage.reload({ waitUntil: 'load' }); await sleep(300);
  ok(!(await newPage.evaluate(() => window.__xss)), '기록 파일의 점수 칸에 넣은 스크립트가 실행되지 않음');
  const EVIL = {
    done: { 's1-1-1': t, 's1-1-2': XSS, ['"><img src=x onerror="window.__xss=1">']: t },
    wrong: { 's1-1-1#0': { t }, 's1-1-1#1': XSS, 'c:ok1': { t }, 'c:noopt': { t } },
    stats: { 's1-1-1#0': { c: 0, w: 1, s: XSS, t }, 's1-1-1#1': { c: 1, w: 3, s: 0, t }, 'c:ok1': { c: 0, w: 1, s: 0, t } },
    mocks: [{ t, avg: XSS, pass: true, s: [XSS, 1, 2, 3], used: 1 }, { t: t + 1, avg: 61, pass: true, s: 'x', used: 1 }, null, { t: t + 2, avg: 62, pass: true, s: [62, 62, 62, 62], used: 1 }],
    pmocks: [{ t, score: XSS, right: XSS, n: XSS, pend: XSS }, { t: t + 2, score: 63, pass: true, right: 12, n: 20, used: 5, pend: 0, u: t + 2 }],
    prefs: { examDate: { v: ['2027-03-01'], kind: '필기', t } },
    drafts: { mock: { u: t, left: 1000, sets: 'x' }, pmock: { u: t, left: 1000, qids: [XSS] } },
    custom: { ok1: { t, set: '회차', sub: 's1', type: 'mc', q: '정상 문제', o: ['가', '나'], a: 1, also: [2], my: 0, e: '' }, noopt: { t, set: '회차', sub: 's1', type: 'mc', q: '보기 없음', a: 1 }, '"><img src=x onerror="window.__xss=1">': { t, set: '회차', sub: 's1', type: 'mc', q: '이상한 id', o: ['가', '나'], a: 1 }, sh: { t, set: '회차', sub: 'p', type: 'short', q: '단답', ans: ['답'], myText: '내가 쓴 답', e: '해설' } },
    del: {}
  };
  await put(newPage, KEY, null);
  await newPage.evaluate(p => { IPEMove.apply(IPEMove.clean(p)); }, { kind: 'gisa-note-move', v: 1, owner: [], exams: { ipe: EVIL } });
  const ne = errs.length;
  await newPage.goto(NEW + '/', { waitUntil: 'load' }); await newPage.reload({ waitUntil: 'load' }); await sleep(300);
  for (const h of ['#/wrong', '#/mine', '#/mock', '#/pmock', '#/']) { await newPage.evaluate(x => { location.hash = x; }, h); await sleep(150); }
  const r52 = await get(newPage, KEY);
  ok(!(await newPage.evaluate(() => window.__xss)) && !(await newPage.$('#main img[src="x"]')), '기록 파일에 넣은 스크립트가 실행되지 않음');
  ok(errs.length === ne && /모의고사 기록/.test(await text(newPage, '#main .stats')), '모양이 이상한 기록이 있어도 화면이 멈추지 않음 ' + errs.slice(ne).join(' / '));
  ok(Object.keys(r52.done).join() === 's1-1-1' && Object.keys(r52.custom).sort().join() === 'ok1,sh' && r52.mocks.map(m => m.avg).join() === '62' && r52.pmocks.map(m => m.score).join() === '63' && r52.stats['s1-1-1#1'].w === 3, '정상인 기록은 그대로 옮김 ' + JSON.stringify([Object.keys(r52.done), Object.keys(r52.custom), r52.mocks.length, r52.pmocks.length]));
  ok(r52.custom.sh.myText === '내가 쓴 답' && r52.custom.sh.e === '해설' && r52.custom.sh.sub === 'p' && r52.custom.ok1.t === t && r52.custom.ok1.a === 1 && r52.custom.ok1.also.join() === '2', '올린 문제의 내용(내 답·해설·과목·시각)을 그대로 유지');
  // 화면에서 만든 실제 기록(필기·실기 모의고사를 푸는 중)은 검사를 거쳐도 바뀌지 않음
  await put(newPage, KEY, GUEST); await newPage.reload({ waitUntil: 'load' });
  await newPage.evaluate(() => { location.hash = '#/mock'; }); await sleep(200);
  await newPage.evaluate(() => { document.querySelector('.q .opts button').click(); document.querySelector('.q .flag').click(); }); await sleep(100);
  await newPage.evaluate(() => { location.hash = '#/pmock'; }); await sleep(300);
  await newPage.evaluate(() => { const i = document.querySelector('.pm-field input'); i.value = '답 <b>'; i.dispatchEvent(new Event('input')); }); await sleep(1000);
  await newPage.evaluate(() => { location.hash = '#/'; }); await sleep(200);
  await newPage.evaluate(() => { const s = IPEStore.get(); s.prefs.examDate = { v: '2027-03-01', kind: '실기', t: Date.now() }; IPEStore.replace(s, null); });
  const real = await get(newPage, KEY);
  const kept = await newPage.evaluate(r => { const c = IPEMove.clean({ kind: 'gisa-note-move', exams: { ipe: r } }).exams.ipe; const n = IPESync.norm(r); return Object.keys(n).filter(k => k !== 'del' && !IPESync.same({ [k]: c[k] }, { [k]: n[k] })).map(k => k + ' ' + JSON.stringify(c[k]).slice(0, 300) + ' ≠ ' + JSON.stringify(n[k]).slice(0, 300)); }, real);
  ok(real.drafts.mock && real.drafts.pmock && real.drafts.pmock.ans && !kept.length, '실제로 쓰던 기록(풀던 모의고사·시험일·올린 문제)은 검사해도 그대로 ' + kept.join(' | '));

  // 5-3) 풀던 모의고사나 시험 날짜만 있어도 옮길 수 있음
  const only = { done: {}, wrong: {}, stats: {}, mocks: [], pmocks: [], del: {}, custom: {}, prefs: { examDate: { v: '2027-03-01', kind: '필기', t } }, drafts: { mock: real.drafts.mock } };
  await put(oldPage, KEY, only); await put(oldPage, KEY_BD, null);
  await oldPage.evaluate(() => { location.hash = '#/'; }); await oldPage.evaluate(() => { location.hash = '#/move'; }); await sleep(150);
  ok(!!(await oldPage.$('#moveOpen')) && /풀던 모의고사 1/.test(await text(oldPage, '.move-sum')) && /시험 날짜/.test(await text(oldPage, '.move-sum')), '풀던 모의고사·시험 날짜만 있는 기기도 옮길 기록으로 표시 ' + await text(oldPage, '.move-sum'));
  await put(newPage, KEY, null);
  const r53 = await newPage.evaluate((p, k) => { IPEMove.apply(IPEMove.clean(p)); return JSON.parse(localStorage.getItem(k)); }, await oldPage.evaluate(() => IPEMove.pack()), KEY);
  ok(r53 && r53.drafts.mock && r53.drafts.mock.u === real.drafts.mock.u && r53.prefs.examDate.v === '2027-03-01', '풀던 모의고사와 시험 날짜를 새 주소에 합침');
  await put(oldPage, KEY, GUEST); await put(oldPage, KEY_BD, GUEST_BD);
  await newPage.evaluate(() => { location.hash = '#/move'; }); await sleep(100);

  // 6) 파일로 옮기기
  const cdp = await oldPage.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
  await oldPage.evaluate(() => { location.hash = '#/'; }); await oldPage.evaluate(() => { location.hash = '#/move'; }); await sleep(150);
  await oldPage.click('#moveSave');
  // 다른 테스트와 함께 돌아 느릴 때를 위해 파일이 생길 때까지 10초까지 기다린다(받는 중에는 .crdownload)
  let file;
  for (let i = 0; i < 50 && !(file = fs.readdirSync(dl).find(f => f.endsWith('.json'))); i++) await sleep(200);
  ok(!!file && /^기록-옮기기-/.test(file), '기록 파일로 저장 ' + file);
  await newPage.bringToFront();   // 뒤에 있는 탭은 클릭이 멈출 수 있다
  await put(newPage, KEY, null); await put(newPage, KEY_BD, null);
  await newPage.reload({ waitUntil: 'load' }); await sleep(200);
  ok(/받은 기록이 없습니다/.test(await text(newPage, '#moveBox')), '새 주소를 바로 열면 받은 기록 없음 안내');
  const inp = await newPage.$('#moveFile');
  await inp.uploadFile(path.join(dl, file)); await sleep(300);
  ok(/올린 문제 1/.test(await text(newPage, '#moveBox')), '파일을 고르면 받은 기록 요약');
  await Promise.all([newPage.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), newPage.click('#moveApply')]); await sleep(300);
  const g6 = await get(newPage, KEY);
  ok(g6 && g6.custom.m1 && g6.done['s1-1-1'] && (await get(newPage, KEY_BD)).done['s2-1-1'], '파일로 옮기기: 두 시험 기록 합침');
  // 뺀 기록이 있으면 몇 개인지 알림
  const part = path.join(dl, 'part.json'); fs.writeFileSync(part, JSON.stringify({ kind: 'gisa-note-move', v: 1, owner: [], exams: { ipe: EVIL } }));
  await newPage.evaluate(() => { location.hash = '#/'; }); await newPage.evaluate(() => { location.hash = '#/move'; }); await sleep(150);
  await (await newPage.$('#moveFile')).uploadFile(part); await sleep(300);
  ok(/모양이 맞지 않아 뺀 기록 13개/.test(await text(newPage, '#moveBox')) && !!(await newPage.$('#moveApply')), '모양이 맞지 않아 뺀 기록 수를 알림 ' + await text(newPage, '#moveBox'));
  // 아무 JSON이나 고르면 거부
  const bad = path.join(dl, 'bad.json'); fs.writeFileSync(bad, JSON.stringify({ items: [] }));
  await newPage.evaluate(() => { location.hash = '#/'; }); await newPage.evaluate(() => { location.hash = '#/move'; }); await sleep(150);
  await (await newPage.$('#moveFile')).uploadFile(bad); await sleep(300);
  ok(/기록 파일이 아닙니다/.test(await text(newPage, '#moveBox')) && !(await newPage.$('#moveApply')), '옛 주소의 기록 파일이 아니면 거부');

  // 7) 좁은 화면에서 안내 띠가 넘치지 않음
  await oldPage.bringToFront();
  for (const w of [390, 320]) {
    await oldPage.setViewport({ width: w, height: 800 }); await sleep(100);
    const over = await oldPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(over <= 0, `${w}px 옛 주소 화면 가로 넘침 없음 (${over})`);
  }

  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs.slice(0, 5)));
  await browser.close(); await oldSrv.close(); await newSrv.close();
  fs.rmSync(dl, { recursive: true, force: true });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
