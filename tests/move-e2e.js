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
    custom: { m1: { t, set: '옛 회차', sub: 's1', pg: 's1-1-1', type: 'mc', q: '옛 주소에서 올린 문제', o: ['가', '나'], a: 1, my: 2, e: '' } }
  };
  const GUEST_BD = { done: { 's2-1-1': t }, wrong: {}, stats: {}, mocks: [], pmocks: [], del: {}, custom: {}, prefs: {}, drafts: {} };

  // 1) 옛 주소: 안내 띠와 옮길 기록 요약
  const oldPage = await open(OLD + '/');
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
  await Promise.all([pop.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), pop.click('#moveApply')]); await sleep(300);
  const got = await get(pop, KEY), gotBd = await get(pop, KEY_BD);
  ok(got.done['s1-1-1'] && got.done['s4-1-1'], '합치기: 새 주소에 있던 기록과 옛 주소 기록이 함께 남음');
  ok(got.custom.m1 && got.custom.m1.pg === 's1-1-1' && got.wrong['c:m1'] && got.stats['c:m1'].w === 2 && got.mocks.length === 1, '합치기: 올린 문제(세부항목 연결 포함)와 그 오답·풀이 기록, 모의고사 기록');
  ok(gotBd && gotBd.done['s2-1-1'], '합치기: 빅분기 기록도 함께');
  ok((await pop.evaluate(() => location.hash)) === '#/' && /정처기|정보처리/.test(await text(pop, '.brand')), '합친 뒤 처음 화면으로 다시 읽음');
  await sleep(200);
  ok(/기록을 옮겼습니다/.test(await text(oldPage, '#moveStatus')), '옛 주소: 다 옮겼다고 표시');
  ok(JSON.stringify(await get(oldPage, KEY)) === JSON.stringify(GUEST), '옛 주소의 기록은 그대로 둠');
  await pop.close();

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

  // 6) 파일로 옮기기
  const cdp = await oldPage.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
  await oldPage.evaluate(() => { location.hash = '#/'; }); await oldPage.evaluate(() => { location.hash = '#/move'; }); await sleep(150);
  await oldPage.click('#moveSave'); await sleep(800);
  const file = fs.readdirSync(dl).find(f => f.endsWith('.json'));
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
