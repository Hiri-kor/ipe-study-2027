// 로그인·동기화 화면 테스트: 실제 Firebase 대신 가짜 어댑터(서버를 localStorage에 흉내)를 넣어 확인한다.
// - 로그인 전 기록 합치기, 로그아웃 시 기기 기록 삭제, 다른 계정 기록이 섞이지 않음, 지운 기록 전달,
//   저장 권한 없음 안내, 공용 기기(세션 로그인), 내 기록 삭제, 개인정보 안내, 좁은 화면
// 사용: node tests/sync-e2e.js
const { serve, launch, reporter, sleep } = require('./lib');
const T = reporter('sync-e2e'), ok = T.ok;
const KEY = 'ipe2027-study-v1', KEY_BD = 'bigdata2027-study-v1';

const { FAKE } = require('./fake-sync');
const A = { uid: 'uidA', email: 'a@example.com', name: '가' }, B = { uid: 'uidB', email: 'b@example.com', name: '나' };

(async () => {
  const srv = await serve();
  const browser = await launch();
  const errs = [], asked = [];
  let refuse = null;   // 이 글이 든 확인 창은 취소
  async function open(url, fake = true) {
    const p = await browser.newPage();
    p.on('pageerror', e => errs.push(e.message));
    p.on('dialog', d => { asked.push(d.message()); return refuse && refuse.test(d.message()) ? d.dismiss() : d.accept(); });
    if (fake) await p.evaluateOnNewDocument(FAKE);
    else await p.evaluateOnNewDocument("Object.defineProperty(window, 'IPE_FIREBASE', { configurable: true, get: function () { return null; }, set: function () {} });");
    await p.goto(url || srv.url, { waitUntil: 'load' }); await sleep(150);
    return p;
  }
  const local = p => p.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
  const server = p => p.evaluate(() => JSON.parse(localStorage.getItem('fake-server') || '{}'));
  const text = (p, sel) => p.$eval(sel, e => e.textContent).catch(() => '');

  // 0-1) <dialog>를 모르는 옛 브라우저(iOS 15.3 이하): 로그인 창이 열리고, Esc·바깥 누르기로 닫히고, 로그인·로그아웃이 된다
  const old = await open('about:blank');
  await old.evaluateOnNewDocument(() => { ['showModal', 'show', 'close'].forEach(k => { delete HTMLDialogElement.prototype[k]; }); });
  for (const width of [1000, 320]) {
    await old.setViewport({ width, height: 600 }); await old.goto('about:blank'); await old.goto(srv.url, { waitUntil: 'load' }); await sleep(150);
    await old.evaluate(u => localStorage.setItem('fake-next', JSON.stringify(u)), A);
    const shown = () => old.evaluate(() => { const d = document.querySelector('.sync-dialog'); if (!d) return false; const r = d.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && d.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2)); });
    await old.click('#accountBtn'); await sleep(50);
    const a = await shown(), foc = await old.evaluate(() => document.activeElement.id);
    await old.keyboard.press('Tab'); const loop = await old.evaluate(() => document.querySelector('.sync-dialog').contains(document.activeElement) && document.activeElement.id !== 'googleLogin');
    await old.keyboard.press('Escape'); const b = await shown(), backFoc = await old.evaluate(() => document.activeElement.id);
    await old.click('#accountBtn'); await sleep(50); await old.mouse.click(4, 4); await sleep(50); const c = await shown();
    await old.click('#accountBtn'); await sleep(50); await old.click('#googleLogin'); await sleep(400);
    const inn = await old.$eval('#accountBtn', e => e.title), left = await old.evaluate(() => document.querySelectorAll('.sync-dialog, .old-back').length);
    ok(a && foc === 'googleLogin' && loop && !b && backFoc === 'accountBtn' && !c && /@example\.com/.test(inn) && left === 0, '옛 브라우저의 로그인 창(폭 ' + width + ') ' + JSON.stringify([a, foc, loop, b, backFoc, c, inn, left]));
    await old.click('#accountBtn'); await sleep(50); await old.click('#logout'); await sleep(400);
    ok((await text(old, '#accountBtn')) === '로그인', '옛 브라우저에서 로그아웃');
    await old.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  }
  await old.close();

  // 0) 설정이 없으면 로그인 버튼이 없다
  let page = await open(srv.url, false);
  ok(!(await page.$('#accountBtn')), '설정이 없으면 로그인 버튼 없음(기기에만 저장)');
  await page.close();

  // 1) 로그인 전 기록 + 서버에 있던 A의 기록 → 합치기
  page = await open();
  const t0 = Date.now();
  await page.evaluate((k, t) => {
    localStorage.clear();
    localStorage.setItem(k, JSON.stringify({ done: { 's1-1-1': t }, wrong: { 's1-1-1#0': { t } }, stats: { 's1-1-1#0': { c: 0, w: 1, s: 0, t } }, mocks: [] }));
    localStorage.setItem('fake-server', JSON.stringify({ uidA: { done: { 'p-4-1': t - 1000 }, wrong: {}, stats: {}, mocks: [{ t: t - 5000, avg: 70, pass: true, s: [70, 70, 70, 70], used: 100 }], del: {} } }));
  }, KEY, t0);
  await page.reload({ waitUntil: 'load' }); await sleep(150);
  ok((await text(page, '#accountBtn')) === '로그인', '로그인 버튼 표시');
  await page.evaluate(u => localStorage.setItem('fake-next', JSON.stringify(u)), A);
  await page.click('#accountBtn'); await sleep(100);
  const loginText = await text(page, 'dialog[open]');
  ok(/저장되는 정보/.test(loginText) && /테스트 운영자/.test(loginText) && /내 기록 삭제/.test(loginText) && await page.$('dialog[open] a[href="#/privacy"]'), '로그인 창에 개인정보 요약과 안내 링크');
  ok(!!(await page.$('dialog[open] #sharedDevice')) && /공용 기기/.test(loginText), '공용 기기 선택 표시');
  ok(await page.evaluate(() => { const d = document.querySelector('dialog[open]'), h = document.getElementById(d.getAttribute('aria-labelledby')); return document.activeElement.id === 'googleLogin' && !!h && h.tagName === 'H2'; }), '로그인 창: 제목 연결, 초점은 로그인 버튼');
  await page.keyboard.press('Escape'); await sleep(100);
  ok(await page.evaluate(() => !document.querySelector('dialog[open]') && document.activeElement.id === 'accountBtn'), '창을 닫으면 초점이 계정 버튼으로 돌아옴');
  await page.click('#accountBtn'); await sleep(100);
  await page.click('#googleLogin'); await sleep(150);
  ok(!!(await page.$('dialog[open] #mergeLocal')) && /푼 문제 1개, 오답 1개/.test(await text(page, 'dialog[open]')), '로그인 전 기록이 있으면 합칠지 물어봄');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.tagName === 'DIALOG'), '꼭 골라야 하는 창은 버튼이 아닌 창 자체에 초점(실수로 Enter를 눌러도 고르지 않음)');
  await page.keyboard.press('Escape'); await sleep(100);
  ok(!!(await page.$('dialog[open] #mergeLocal')) && !(await server(page)).uidA.done['s1-1-1'], '합칠지 묻는 창은 Esc로 닫히지 않고, 고르기 전엔 아무것도 보내지 않음');
  await page.click('#mergeLocal'); await sleep(400);
  let L = await local(page), Sv = await server(page);
  ok(L.owner === 'uidA' && L.done['s1-1-1'] && L.done['p-4-1'] && L.mocks.length === 1, '합치기: 기기 기록 + 계정 기록');
  ok(Sv.uidA && Sv.uidA.done['s1-1-1'] && Sv.uidA.wrong['s1-1-1#0'] && !('owner' in Sv.uidA), '합친 기록이 서버에 저장(기기 주인 정보는 보내지 않음)');
  ok(/a@example\.com/.test(await page.$eval('#accountBtn', e => e.title)), '계정 버튼에 로그인한 계정 표시');

  // 2) 완료 해제(지운 기록)가 서버로 전달되고 다시 살아나지 않음
  await page.evaluate(() => { location.hash = '#/p/p-4-1'; }); await sleep(150);
  await page.click('#doneBtn'); await sleep(450);
  Sv = await server(page);
  ok(!Sv.uidA.done['p-4-1'] && Sv.uidA.del['done:p-4-1'], '완료 해제가 서버에 전달');
  await page.reload({ waitUntil: 'load' }); await sleep(400);
  ok(!(await local(page)).done['p-4-1'] && /학습 완료/.test(await text(page, '#doneBtn')), '새로고침해도 완료 해제 유지(되살아나지 않음)');

  // 3) 다른 기기에서 바뀐 기록을 탭으로 돌아올 때 받아옴
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('fake-server')); s.uidA.wrong['s2-1-1#0'] = { t: Date.now() }; localStorage.setItem('fake-server', JSON.stringify(s)); });
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(300);
  ok(!!(await local(page)).wrong['s2-1-1#0'] && /2/.test(await text(page, '#wrongCount')), '다른 기기의 오답이 돌아오면 반영');
  // 오답노트를 푸는 중에는 화면을 다시 그리지 않음
  await page.evaluate(() => { location.hash = '#/wrong'; }); await sleep(150);
  await page.evaluate(() => { document.querySelector('#main .q').setAttribute('data-mark', '1'); const s = JSON.parse(localStorage.getItem('fake-server')); s.uidA.wrong['s2-1-2#0'] = { t: Date.now() }; localStorage.setItem('fake-server', JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(300);
  ok(!!(await page.$('#main .q[data-mark]')) && /3/.test(await text(page, '#wrongCount')), '오답노트 화면은 그대로 두고 오답 수만 갱신');
  // 다른 탭에서 바꾼 기록을 이 탭도 따라감
  const tab2 = await open(srv.url + '#/p/s4-1-1');
  await tab2.click('#doneBtn'); await sleep(200);
  ok(await page.evaluate(() => !!window.IPEStore.get().done['s4-1-1']), '다른 탭의 기록 변경이 이 탭에 반영');
  await tab2.close(); await sleep(300);

  // 3-1) 풀던 모의고사가 계정에 저장되고, 다른 기기에서 더 나중에 푼 것을 받아 이어 풀며, 채점하면 서버에서도 사라짐
  await page.evaluate(() => { location.hash = '#/mock'; }); await sleep(300);
  const mq = await page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
  await page.click(`.q[data-qid="${mq[0]}"] .opts button`); await sleep(450);
  Sv = await server(page);
  ok(Sv.uidA.drafts && Sv.uidA.drafts.mock && Object.keys(Sv.uidA.drafts.mock.picks).length === 1, '풀던 모의고사(고른 답)가 계정에 저장');
  // 다른 기기에서 두 문제를 더 풀고 남은 시간이 줄어든 상태를 흉내
  await page.evaluate(q => { const s = JSON.parse(localStorage.getItem('fake-server')), d = s.uidA.drafts.mock; d.picks[q[1]] = 0; d.picks[q[2]] = 1; d.left = 3000000; d.u = Date.now() + 60000; localStorage.setItem('fake-server', JSON.stringify(s)); }, mq);
  await page.evaluate(() => { location.hash = '#/'; }); await sleep(450);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await sleep(400);
  await page.evaluate(() => { location.hash = '#/mock'; }); await sleep(300);
  ok((await page.$$('.q[data-pick]')).length === 3 && (await page.$eval('#timer', e => e.textContent)) <= '50:00', '다른 기기에서 이어 푼 모의고사를 받아 이어 풀기');
  // 이 기기가 아직 받지 못한 상태에서 모의고사를 열어도 다른 기기에서 풀던 것을 덮어쓰지 않고 불러옴
  await page.evaluate(() => { location.hash = '#/'; }); await sleep(450);
  await page.evaluate(() => { IPEStore.get().drafts = {}; location.hash = '#/mock'; }); await sleep(500);
  Sv = await server(page);
  ok(Object.keys(Sv.uidA.drafts.mock.picks).length === 3 && (await page.$$('.q[data-pick]')).length === 3, '아직 못 받은 기기에서 열어도 풀던 답을 덮어쓰지 않고 이어 풀기');
  await page.click('#submitMock'); await sleep(600);
  Sv = await server(page);
  ok(!(Sv.uidA.drafts || {}).mock && Sv.uidA.del['drafts:mock'] && !(await local(page)).drafts.mock, '채점하면 계정의 풀던 모의고사도 지움');
  ok(Sv.uidA.mocks.length === 2, '채점한 모의고사 기록이 계정에 저장');
  await page.evaluate(() => { location.hash = '#/'; }); await sleep(150);

  // 4) 로그아웃 → 기기 기록 삭제, 서버에는 남음
  await page.click('#accountBtn'); await sleep(100);
  ok(/a@example\.com/.test(await text(page, 'dialog[open]')), '계정 메뉴에 이메일 표시');
  // 모의고사를 풀다가 로그아웃하면 그 답이 이 기기에 남지 않음
  await page.evaluate(() => { document.querySelector('dialog[open]').close(); location.hash = '#/mock'; }); await sleep(300);
  await page.click('.q .opts button'); await sleep(300);
  await page.click('#accountBtn'); await sleep(100);
  await page.click('#logout'); await sleep(300);
  ok(await page.evaluate(() => location.hash === '#/' && !Object.keys(IPEStore.get().drafts).length && !IPEStore.isBusy()), '모의고사 도중 로그아웃 → 풀던 답도 기기에서 삭제');
  L = await local(page);
  ok(!L.owner && !Object.keys(L.done).length && !Object.keys(L.wrong).length && !L.mocks.length, '로그아웃하면 이 기기의 기록 삭제');
  ok(/로그아웃되어/.test(await text(page, '#toast')), '로그아웃 안내 표시');
  ok((await server(page)).uidA.done['s1-1-1'], '로그아웃해도 계정(서버) 기록은 유지');

  // 5) 같은 기기에서 B 로그인 → A의 기록이 보이지 않음
  await page.evaluate(t => {
    const s = JSON.parse(localStorage.getItem('fake-server')); s.uidB = { done: { 's2-1-1': t }, wrong: {}, stats: {}, mocks: [], del: {} }; localStorage.setItem('fake-server', JSON.stringify(s));
  }, Date.now());
  // 로그인 전 기기에서 지운 기록(전체 지우기 등)은 계정 기록을 지우지 않아야 함
  await page.evaluate((k, t) => localStorage.setItem(k, JSON.stringify({ del: { 'done:s2-1-1': t, mocks: t } })), KEY, Date.now() + 1000);
  await page.reload({ waitUntil: 'load' }); await sleep(200);
  await page.evaluate(u => localStorage.setItem('fake-next', JSON.stringify(u)), B);
  await page.click('#accountBtn'); await sleep(100); await page.click('#googleLogin'); await sleep(400);
  L = await local(page); Sv = await server(page);
  ok(!(await page.$('dialog[open] #mergeLocal')), '기기에 기록이 없으면 묻지 않고 계정 기록을 받음');
  ok(L.owner === 'uidB' && L.done['s2-1-1'] && !L.done['s1-1-1'] && !Object.keys(L.wrong).length, 'B로 로그인하면 B의 기록만 보임');
  ok(!Sv.uidB.done['s1-1-1'] && !Sv.uidA.done['s2-1-1'], '서버에서도 A·B 기록이 섞이지 않음');

  // 6) 기기에 B의 기록이 남은 채 A로 로그인된 경우(세션이 바뀐 경우) → 합치지 않고 버림
  await page.evaluate(u => { localStorage.setItem('fake-user', JSON.stringify(u)); }, A);
  // 표시용 문제는 실기 약술형(p-5-3)으로 고른다. 3-1)에서 A가 푼 필기 모의고사 오답과 겹치지 않도록.
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.wrong['p-5-3#1'] = { t: Date.now() }; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.reload({ waitUntil: 'load' }); await sleep(400);
  L = await local(page); Sv = await server(page);
  ok(L.owner === 'uidA' && !L.done['s2-1-1'] && !L.wrong['p-5-3#1'] && L.done['s1-1-1'], '다른 계정의 기기 기록은 버리고 내 계정 기록을 불러옴');
  ok(!Sv.uidA.wrong['p-5-3#1'] && !Sv.uidA.done['s2-1-1'], '다른 계정의 기록이 내 계정 서버로 새지 않음');

  // 7) 저장 권한이 없는 계정(허용 목록 밖)
  await page.evaluate(() => localStorage.setItem('fake-deny', '1'));
  await page.evaluate(() => { location.hash = '#/p/s1-1-2'; }); await sleep(150);
  await page.click('#doneBtn'); await sleep(450);
  ok(/저장할 수 없습니다/.test(await text(page, '#toast')) && /권한 없음/.test(await page.$eval('#accountBtn', e => e.title)), '저장 권한이 없으면 안내 후 기기에만 저장');
  ok(!!(await local(page)).done['s1-1-2'], '권한이 없어도 기기 기록은 동작');
  await page.evaluate(() => localStorage.removeItem('fake-deny'));

  // 8) 개인정보 안내 화면
  await page.evaluate(() => { location.hash = '#/privacy'; }); await sleep(150);
  const priv = await text(page, '#main');
  ok(['로그인하면 저장되는 정보', '쓰는 목적', '볼 수 있는 사람', '보관과 삭제', '저장 위치', '테스트 운영자', 'help@example.com'].every(s => priv.includes(s)), '개인정보 안내 화면 내용');

  // 9) 내 기록 삭제
  await page.click('#accountBtn'); await sleep(100); await page.click('#deleteMe'); await sleep(400);
  L = await local(page); Sv = await server(page);
  ok(!Sv.uidA && Sv.uidB, '내 기록 삭제: 서버의 내 기록만 삭제');
  ok(!L.owner && !Object.keys(L.done).length && (await text(page, '#accountBtn')) === '로그인', '내 기록 삭제 후 로그아웃·기기 기록 삭제');
  await page.close();

  // 10) 공용 기기: 세션 로그인 → 새 탭(브라우저를 다시 연 상황)에서는 로그아웃되고 기록 삭제
  page = await open();
  await page.evaluate(u => localStorage.setItem('fake-next', JSON.stringify(u)), B);
  await page.click('#accountBtn'); await sleep(100);
  await page.click('#sharedDevice'); await page.click('#googleLogin'); await sleep(400);
  ok((await page.evaluate(() => localStorage.getItem('fake-last-shared'))) === 'true' && (await local(page)).owner === 'uidB', '공용 기기 선택이 로그인 방식에 전달');
  await page.close();
  page = await open();
  await sleep(200);
  L = await local(page);
  ok(!L.owner && !Object.keys(L.done).length && (await text(page, '#accountBtn')) === '로그인', '공용 기기: 브라우저를 다시 열면 로그아웃·기록 삭제');

  // 10-1) 정처기에서 로그아웃하면 다른 시험(빅분기)의 계정 기록도 저장한 뒤 지움
  const bd = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY_BD);
  const setBd = (p, s) => p.evaluate((k, v) => localStorage.setItem(k, JSON.stringify(v)), KEY_BD, s);
  const login = async (p, u) => { await p.evaluate(x => localStorage.setItem('fake-next', JSON.stringify(x)), u); await p.click('#accountBtn'); await sleep(100); await p.click('#googleLogin'); await sleep(400); };
  const logout = async p => { await p.click('#accountBtn'); await sleep(100); await p.click('#logout'); await sleep(400); };
  const T1 = Date.now();
  await login(page, A);
  await page.evaluate(() => { location.hash = '#/p/s1-1-1'; }); await sleep(150);
  await page.click('#doneBtn'); await sleep(400);
  await page.evaluate(t => { const s = JSON.parse(localStorage.getItem('fake-server')); s['uidA/bigdata'] = { done: { 's2-1-1': t } }; localStorage.setItem('fake-server', JSON.stringify(s)); }, T1);
  await setBd(page, { owner: 'uidA', done: { 's3-1-1': T1 }, drafts: { mock: { u: T1, sets: [] } } });
  await page.click('#accountBtn'); await sleep(100);
  ok(/정처기·빅분기 기록/.test(await text(page, 'dialog[open]')), '계정 메뉴: 로그아웃하면 두 시험 기록이 모두 지워진다고 안내');
  await page.keyboard.press('Escape'); await sleep(100);

  // 다른 시험 저장에 실패하면 확인 창 → 취소하면 로그아웃하지 않음
  await page.evaluate(() => localStorage.setItem('fake-fail', 'bigdata'));
  refuse = /저장하지 못했습니다/; asked.length = 0;
  await logout(page);
  ok(asked.some(m => /저장하지 못했습니다/.test(m)), '다른 시험 기록을 저장하지 못하면 로그아웃 전에 확인');
  ok((await local(page)).owner === 'uidA' && (await bd(page)).done['s3-1-1'] && (await text(page, '#accountBtn')) !== '로그인', '확인 창에서 취소하면 로그아웃하지 않고 두 기록 모두 유지');
  await page.evaluate(() => localStorage.removeItem('fake-fail')); refuse = null; asked.length = 0;

  await logout(page);
  Sv = await server(page);
  ok(!asked.length, '저장에 성공하면 확인 창 없이 로그아웃');
  ok(Sv['uidA/bigdata'].done['s3-1-1'] && Sv['uidA/bigdata'].done['s2-1-1'] && Sv['uidA/bigdata'].drafts.mock && !('owner' in Sv['uidA/bigdata']), '아직 보내지 않은 빅분기 기록을 로그아웃 전에 서버와 합쳐 저장');
  ok(Sv.uidA.done['s1-1-1'] && !Sv.uidA.done['s3-1-1'] && !Sv['uidA/bigdata'].done['s1-1-1'], '두 시험 기록이 서버에서 섞이지 않음');
  ok(!(await local(page)).owner && (await bd(page)) === null, '로그아웃하면 두 시험의 계정 기록을 기기에서 지움');

  // 로그인 전(주인 없는) 빅분기 기록은 로그아웃해도 보내지도 지우지도 않음
  await setBd(page, { done: { 's4-1-1': T1 } });
  await login(page, A); await logout(page);
  ok((await bd(page)).done['s4-1-1'] && !(await server(page))['uidA/bigdata'].done['s4-1-1'], '로그인 전 빅분기 기록은 로그아웃해도 남고 계정에 올라가지 않음');

  // 다른 계정의 빅분기 기록은 지금 계정에 올리지 않고 지움
  await setBd(page, { owner: 'uidB', done: { 's4-2-1': T1 } });
  await login(page, A); await logout(page);
  ok((await bd(page)) === null && !(await server(page))['uidA/bigdata'].done['s4-2-1'], '다른 계정의 빅분기 기록은 올리지 않고 지움');

  // 정처기 기록이 없어도 로그아웃된 상태로 열면(공용 기기) 남은 빅분기 계정 기록을 지움
  await setBd(page, { owner: 'uidA', done: { 's3-1-1': T1 } });
  await page.reload({ waitUntil: 'load' }); await sleep(300);
  ok((await bd(page)) === null && /로그아웃되어/.test(await text(page, '#toast')), '로그아웃된 채로 열면 빅분기 계정 기록도 지우고 안내');

  // 내 기록 삭제는 두 시험 모두
  await login(page, A);
  await setBd(page, { owner: 'uidA', done: { 's3-1-1': T1 } });
  asked.length = 0;
  await page.click('#accountBtn'); await sleep(100); await page.click('#deleteMe'); await sleep(400);
  Sv = await server(page);
  ok(asked.some(m => /정처기·빅분기 기록/.test(m)) && !Object.keys(Sv).some(k => /^uidA/.test(k)) && (await bd(page)) === null && !(await local(page)).owner, '내 기록 삭제: 두 시험 기록을 서버와 기기에서 모두 지움');
  await page.evaluate(() => { location.hash = '#/privacy'; }); await sleep(150);
  ok(/정처기·빅분기 기록/.test(await text(page, '#main')), '개인정보 안내에도 두 시험 기록이라고 적음');
  await page.evaluate(() => { location.hash = '#/'; }); await sleep(100);

  // 10-2) 탭을 두 개 열어 두고 한쪽에서 로그아웃하면, 다른 탭에서 풀던 모의고사도 끝난다(이전 계정의 답이 주인 없는 기록으로 남지 않게)
  await login(page, A);
  let tabB = await open(srv.url + '#/mock');
  await tabB.evaluate(() => document.querySelector('.q .opts button').click()); await sleep(100);
  ok(await tabB.evaluate(() => IPEStore.isBusy()) && !!(await local(page)).drafts.mock, '두 번째 탭에서 모의고사를 풀고 있음');
  await page.bringToFront(); await logout(page);
  await tabB.evaluate(() => window.dispatchEvent(new Event('pagehide')));   // 창을 떠날 때의 저장
  L = await local(page);
  ok(!L.owner && !Object.keys(L.drafts || {}).length && await tabB.evaluate(() => !IPEStore.isBusy() && location.hash === '#/'), '다른 탭에서 로그아웃하면 이 탭의 모의고사도 끝나고 답이 남지 않음 ' + JSON.stringify(Object.keys(L.drafts || {})));
  await tabB.close();
  // 채점 결과 화면(직접 채점이 남은 실기 모의고사)도 닫는다. 그대로 두면 채점할 때 이전 계정의 점수가 저장된다
  await login(page, A);
  tabB = await open(srv.url + '#/pmock');
  await tabB.evaluate(() => document.querySelector('#submitMock').click()); await sleep(200);
  ok(await tabB.evaluate(() => !!document.querySelector('#newMock')), '두 번째 탭에 실기 모의고사 채점 결과');
  await page.bringToFront(); await logout(page);
  await tabB.evaluate(() => { const b = document.querySelector('.q [data-self="1"]'); if (b) b.click(); });
  L = await local(page);
  ok(!(L.pmocks || []).length && !Object.keys(L.stats || {}).length && await tabB.evaluate(() => location.hash === '#/'), '다른 탭에서 로그아웃하면 채점 결과 화면도 닫힘');
  await tabB.close();

  // 10-3) 공용 기기 로그인은 탭마다 따로다. 로그인한 탭이 열려 있으면 새 탭이 로그아웃 상태로 열려도 그 기록을 지우지 않는다
  await page.evaluate(u => localStorage.setItem('fake-next', JSON.stringify(u)), B);
  await page.click('#accountBtn'); await sleep(100); await page.click('#sharedDevice'); await page.click('#googleLogin'); await sleep(400);
  await page.evaluate(() => { location.hash = '#/p/s1-1-1'; }); await sleep(150);
  if (!(await local(page)).done['s1-1-1']) await page.click('#doneBtn');
  await setBd(page, { owner: 'uidB', done: { 's3-1-1': T1 } });
  await page.evaluate(() => { location.hash = '#/mock'; }); await sleep(200);
  await page.click('.q .opts button'); await sleep(100);
  tabB = await open(srv.url + 'bigdata/'); await sleep(500);
  ok((await local(page)).owner === 'uidB' && (await local(page)).done['s1-1-1'] && (await bd(page)).done['s3-1-1'], '공용 기기: 다른 시험을 새 탭으로 열어도 로그인한 탭의 기록을 지우지 않음');
  ok(await page.evaluate(() => IPEStore.isBusy() && location.hash === '#/mock'), '공용 기기: 로그인한 탭에서 풀던 모의고사가 끊기지 않음');
  ok(/다른 탭에서 로그인/.test(await text(tabB, '#toast')), '새 탭에는 다른 탭에서 로그인해 쓰는 중이라고 안내');
  await page.reload({ waitUntil: 'load' }); await sleep(1800);
  ok((await local(page)).owner === 'uidB' && (await local(page)).done['s1-1-1'] && (await bd(page)).done['s3-1-1'], '공용 기기: 로그인한 탭을 새로고침해도 기록을 지우지 않음');
  // 앱은 탭이 닫히고 잠시 뒤에 지운다. 컴퓨터가 바쁘면 늦어지므로 지워질 때까지(최대 8초) 기다린다
  await page.close();
  for (let i = 0; i < 80 && (await local(tabB)).owner; i++) await sleep(100);
  await sleep(200); L = await local(tabB);
  ok(!L.owner && !Object.keys(L.done || {}).length && !(await bd(tabB) || {}).owner, '공용 기기: 로그인한 탭을 닫으면 남은 탭이 계정 기록을 지움');
  await tabB.close();
  page = await open();

  // 11) 좁은 화면(320px)에서 로그인 상태 상단바가 넘치지 않음
  await page.evaluate(u => localStorage.setItem('fake-next', JSON.stringify(u)), A);
  await page.click('#accountBtn'); await sleep(100); await page.click('#googleLogin'); await sleep(400);
  await page.setViewport({ width: 320, height: 640 }); await sleep(150);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const btnBox = await page.$eval('#accountBtn', e => { const r = e.getBoundingClientRect(); return r.right <= window.innerWidth && r.width > 0; });
  ok(over <= 0 && btnBox, `320px에서 넘침 없음 (${over}px)`);
  await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'ipe-sync-320.png') });
  await page.click('#accountBtn'); await sleep(100);
  const dlg = await page.$eval('dialog[open]', e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; });
  ok(dlg, '320px에서 계정 메뉴가 화면 안에 표시');
  await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'ipe-sync-menu-320.png') });

  ok((await page.evaluate(() => localStorage.getItem('ipe2027-auth-hint'))) === '1', '로그인하면 다음 방문부터 로그인 기능을 바로 불러옴');
  await page.close();

  // 12) 카카오톡 앱 안 브라우저: 로그인 대신 기본 브라우저로 열기 안내
  page = await browser.newPage();
  page.on('pageerror', e => errs.push(e.message));
  await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; SM-S921N Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 KAKAOTALK/10.9.0');
  await page.evaluateOnNewDocument(FAKE);
  await page.goto(srv.url, { waitUntil: 'load' }); await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' }); await sleep(150);
  await page.click('#accountBtn'); await sleep(100);
  const inApp = await text(page, 'dialog[open]');
  const ext = await page.$eval('dialog[open] #openExternal', a => a.getAttribute('href')).catch(() => '');
  ok(/로그인이 막혀 있습니다/.test(inApp) && !(await page.$('dialog[open] #googleLogin')) && ext.startsWith('kakaotalk://web/openExternal?url=' + encodeURIComponent(srv.url)), '카카오톡 앱 안: 기본 브라우저로 열기 안내');
  await page.close();
  page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 340.0');
  await page.evaluateOnNewDocument(FAKE);
  await page.goto(srv.url, { waitUntil: 'load' }); await sleep(150);
  await page.click('#accountBtn'); await sleep(100);
  ok(/Safari로 열기/.test(await text(page, 'dialog[open]')) && !!(await page.$('dialog[open] #copyUrl')), '아이폰 인스타그램 앱 안: Safari로 여는 방법·주소 복사');
  await page.close();

  // 13) 로그인한 적 없는 기기는 Firebase를 처음에 받지 않고, 로그인 버튼을 누를 때 받음(실제 설정, 외부 요청은 막음)
  page = await browser.newPage();
  page.on('pageerror', e => errs.push(e.message));
  const gs = [];
  await page.setRequestInterception(true);
  page.on('request', r => { if (/gstatic\.com/.test(r.url())) { gs.push(r.url()); r.abort(); } else r.continue(); });
  await page.goto(srv.url, { waitUntil: 'load' }); await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' }); await sleep(600);
  ok(gs.length === 0 && !(await page.$eval('#accountBtn', b => b.disabled)), '처음 방문: Firebase를 받지 않고 로그인 버튼은 켜짐');
  await page.click('#accountBtn'); await sleep(1500);
  ok(gs.length > 0 && /불러오지 못했습니다/.test(await page.$eval('#accountBtn', b => b.title)) && !(await page.$eval('#accountBtn', b => b.disabled)), '로그인을 누르면 Firebase를 받음(실패하면 안내·다시 시도 가능)');
  await page.close();

  // 14) 실제 Firebase 어댑터(assets/sync-firebase.js)가 시험별로 맞는 문서를 쓰는지: Firebase 모듈만 가짜로 바꿔 확인
  page = await browser.newPage();
  await page.setRequestInterception(true);
  const FB = {
    'firebase-app.js': 'export const initializeApp = () => ({});',
    'firebase-auth.js': 'export const getAuth = () => ({ currentUser: { delete: async () => { window.LOG.push("delete-account"); } } }); export const getRedirectResult = async () => null; export const onAuthStateChanged = () => {};',
    'firebase-firestore.js': `window.DOCS = {}; window.LOG = [];
      const snap = p => ({ exists: () => p in DOCS, data: () => DOCS[p] });
      export const getFirestore = () => ({}); export const doc = (db, ...p) => p.join('/'); export const getDoc = async p => snap(p); export const serverTimestamp = () => 'now';
      export const runTransaction = async (db, fn) => fn({ get: async p => snap(p), set: (p, v) => { DOCS[p] = v; } });
      export const writeBatch = () => { const d = []; return { delete: p => d.push(p), commit: async () => { LOG.push('batch ' + d.slice().sort().join(' ')); d.forEach(p => delete DOCS[p]); } }; };`
  };
  page.on('request', r => {
    const m = /gstatic\.com\/firebasejs\/[^/]+\/(.+)$/.exec(r.url());
    if (m) r.respond({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: FB[m[1]] }); else r.continue();
  });
  await page.goto(srv.url, { waitUntil: 'load' });
  const fb = await page.evaluate(async () => {
    const a = (await import('/assets/sync-firebase.js')).create({ config: {} }), merge = (x, y) => Object.assign({}, x, y);
    await a.sync('U', { i: 1 }, merge, 'ipe'); await a.sync('U', { b: 1 }, merge, 'bigdata');
    const docs = Object.fromEntries(Object.entries(DOCS).map(([k, v]) => [k, v.data]));
    await a.remove('U');
    return { docs, left: Object.keys(DOCS), log: LOG };
  });
  ok(JSON.stringify(fb.docs) === '{"users/U":"{\\"i\\":1}","users/U/exams/bigdata":"{\\"b\\":1}"}', '어댑터: 정처기는 users/{uid}, 빅분기는 users/{uid}/exams/bigdata에 저장 ' + JSON.stringify(fb.docs));
  ok(!fb.left.length && fb.log.join('|') === 'batch users/U users/U/exams/bigdata|delete-account', '어댑터: 두 문서를 한 번에 지운 뒤 계정 삭제 ' + fb.log.join('|'));
  await page.close();

  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close(); await srv.close();
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
