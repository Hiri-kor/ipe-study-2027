// 빅데이터분석기사(/bigdata/) 화면 테스트: 목차와 페이지, 정처기와 기록이 섞이지 않음, 로그인 합치기, 두 시험 오프라인, 좁은 화면
// 사용: node tests/bigdata-e2e.js
const path = require('path');
const { ROOT, loadIPE, loadExam, serve, launch, reporter, sleep, fileUrl } = require('./lib');
const { FAKE } = require('./fake-sync');
const T = reporter('bigdata-e2e'), ok = T.ok;
const KEY = 'bigdata2027-study-v1', KEY_IPE = 'ipe2027-study-v1';
const IPE = loadIPE(path.join(ROOT, 'bigdata')), EXAM = loadExam('bigdata/exam.js');
const pages = IPE.subjects.flatMap(s => s.majors.flatMap(m => m.subs.map(u => ({ id: `${s.id}-${m.no}-${u.no}`, u }))));
const written = pages.filter(p => p.id[0] === 's');

(async () => {
  const srv = await serve(), URL_BD = srv.url + 'bigdata/';
  const browser = await launch();
  const errs = [];
  async function open(url, setup) {
    const p = await browser.newPage();
    p.on('pageerror', e => errs.push(url + ' ' + e.message));
    p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(srv.url)) errs.push(r.status() + ' ' + r.url()); });
    p.on('dialog', d => d.accept());
    if (setup) await p.evaluateOnNewDocument(setup);
    await p.goto(url, { waitUntil: 'load' }); await sleep(100);
    return p;
  }
  const go = async (p, h, ms = 40) => { await p.evaluate(x => { location.hash = x; }, h); await sleep(ms); };
  const text = (p, sel) => p.$eval(sel, e => e.textContent).catch(() => '');
  const get = (p, k) => p.evaluate(x => JSON.parse(localStorage.getItem(x)), k);
  const seen = (p, sel) => p.$eval(sel, e => e.getClientRects().length > 0).catch(() => false);

  // 1) 처음 화면과 모든 페이지
  let page = await open(URL_BD);
  await page.setViewport({ width: 1280, height: 900 });
  ok((await page.title()) === EXAM.title && /빅데이터분석기사/.test(await text(page, '.brand')) && (await text(page, '.hero h1')) === EXAM.home.h1, '처음 화면: 제목과 이름');
  ok((await page.$$('.subject-row')).length === IPE.subjects.length && /데이터자격검정/.test(await text(page, '#siteFoot')) && !/정보처리|큐넷/.test(await text(page, 'body > .layout')), '처음 화면: 과목 4개, 정처기 문구 없음');
  ok(written.length === 27, `필기 27페이지 (${written.length})`);
  const bad = [];
  for (const p of pages) {
    await go(page, '#/p/' + p.id, 25);
    const r = await page.evaluate(() => ({ h2: document.querySelectorAll('.content > h2').length, act: (document.querySelector('#sidebar a.active') || { getAttribute() {} }).getAttribute('href') }));
    if (r.h2 !== p.u.topics.length || !r.h2 || r.act !== '#/p/' + p.id) bad.push(p.id + JSON.stringify(r));
  }
  ok(!bad.length, '모든 페이지: 세세항목 수만큼 제목, 목차에 현재 위치 ' + bad.join(' '));

  // 2) 나눈 페이지의 번호
  await go(page, '#/p/s3-1-4');
  ok((await text(page, '.crumb .code')) === '3.1.2 ①' && /3\.1\.1 ③/.test(await text(page, '.pager')) && /3\.1\.2 ②/.test(await text(page, '.pager')), '나눈 페이지는 공식 번호와 순서로 표시 ' + (await text(page, '.crumb .code')));
  ok(/심화 분석기법 ①/.test(await text(page, '#sidebar a.active')), '목차에도 순서 표시');

  // 3) 실기 메뉴는 준비될 때까지 숨김
  const side = await text(page, '#sidebar');
  if (!EXAM.pmock) {
    ok(!/실기/.test(side) && /필기 모의고사/.test(side), '실기 모의고사·랜덤 메뉴 숨김');
    await go(page, '#/pmock'); const a = !!(await page.$('.hero')); await go(page, '#/drill/all');
    ok(a && !!(await page.$('.hero')), '실기 주소로 들어오면 처음 화면');
    await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k) || '{}'); s.prefs = { examDate: { v: '2027-06-26', kind: '실기', t: 1 } }; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
    await page.reload({ waitUntil: 'load' }); await go(page, '#/');
    ok(!!(await page.$('#dday .dday-n')) && !(await page.$('#dday a[href="#/pmock"]')), 'D-day를 실기로 정해도 없는 화면으로 연결하지 않음');
  }

  // 4) 시험 전환 버튼
  ok(await seen(page, '.topbar .exam-switch') && !(await seen(page, '#sidebar .exam-switch')), '넓은 화면: 전환 버튼은 상단바에');
  ok((await text(page, '.topbar .exam-switch [aria-current]')) === '빅분기' && (await page.$eval('.topbar .exam-switch a', a => a.href)) === srv.url, '지금 시험 표시, 다른 시험으로 연결');
  await page.setViewport({ width: 390, height: 800 }); await page.click('#menuBtn'); await sleep(250);
  ok(!(await seen(page, '.topbar .exam-switch')) && await seen(page, '#sidebar .exam-switch') && await page.$eval('#sidebar', e => e.firstElementChild.classList.contains('exam-switch')), '좁은 화면: 전환 버튼은 목차 맨 위에');
  await page.close();
  page = await open(srv.url);
  ok(!!(await page.$('.exam-switch')) === !!loadExam().other, '정처기 쪽 버튼은 설정(other)을 켰을 때만');
  await page.close();
  page = await open(fileUrl(path.join(ROOT, 'bigdata')));
  ok(/\/index\.html$/.test(await page.$eval('.exam-switch a', a => a.href)) && !!(await page.$('.hero')), '파일로 열면 index.html로 연결');
  await page.close();

  // 5) 기록이 섞이지 않음
  page = await open(srv.url);
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' });
  await go(page, '#/p/s1-1-1'); await page.click('#doneBtn'); await sleep(80);
  const before = await page.evaluate(k => localStorage.getItem(k), KEY_IPE);
  await page.click('#themeBtn'); const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  await page.goto(URL_BD + '#/p/s2-1-1', { waitUntil: 'load' }); await sleep(100);
  await page.click('#doneBtn'); await sleep(80);
  const rec = await get(page, KEY);
  ok(Object.keys(rec.done).join() === 's2-1-1' && (await page.evaluate(k => localStorage.getItem(k), KEY_IPE)) === before, '빅분기 기록은 빅분기 저장 키에만, 정처기 기록은 그대로');
  ok((await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === theme, '화면 테마는 두 시험이 함께 씀');
  await page.close();

  // 6) 정처기에서 로그인한 뒤, 로그인 전 기록이 있는 빅분기를 열면 합칠지 묻고 빅분기 문서에만 저장
  page = await open(srv.url, FAKE);
  await page.evaluate(k => { localStorage.clear(); localStorage.setItem('fake-next', JSON.stringify({ uid: 'uidA', email: 'a@example.com', name: '가' })); localStorage.setItem(k, JSON.stringify({ done: { 's3-1-2': Date.now() } })); }, KEY);
  await page.reload({ waitUntil: 'load' }); await sleep(100);
  await page.click('#accountBtn'); await sleep(80); await page.click('#googleLogin'); await sleep(300);
  ok(!(await page.$('dialog[open]')) && !(await get(page, 'fake-server'))['uidA/bigdata'], '정처기에서 로그인할 때는 빅분기 기록을 건드리지 않음');
  await page.goto(URL_BD, { waitUntil: 'load' }); await sleep(200);
  ok(!!(await page.$('dialog[open] #mergeLocal')), '로그인된 채로 빅분기를 열면 로그인 전 기록을 합칠지 물음');
  await page.click('#mergeLocal'); await sleep(400);
  const sv = await get(page, 'fake-server');
  ok(sv['uidA/bigdata'].done['s3-1-2'] && !sv.uidA.done['s3-1-2'] && (await get(page, KEY)).owner === 'uidA', '합친 기록은 빅분기 문서에만 저장');
  await page.click('#accountBtn'); await sleep(80); await page.click('#logout'); await sleep(300);
  ok((await get(page, KEY_IPE)) === null && !(await get(page, KEY)).owner && (await get(page, 'fake-server')).uidA, '빅분기에서 로그아웃하면 정처기 계정 기록도 기기에서 지움(서버에는 남음)');
  await page.close();

  // 7) 좁은 화면 가로 넘침, 어두운 화면 글자 대비
  page = await open(URL_BD);
  const over = [];
  for (const w of [1280, 901, 900, 390, 320]) {
    await page.setViewport({ width: w, height: 800 });
    for (const h of ['#/', '#/mock', '#/wrong', '#/mine', '#/changes', '#/privacy', ...pages.map(p => '#/p/' + p.id)]) {
      await go(page, h, 15);
      if (await page.evaluate(() => { const e = document.querySelector('.topbar'); return document.documentElement.scrollWidth > window.innerWidth + 1 || e.scrollWidth > e.clientWidth + 1; })) over.push(w + h);
    }
  }
  ok(!over.length, '1280·901·900·390·320px 가로 넘침 없음 ' + over.slice(0, 5).join(' '));
  const box = [];
  for (const [w, min] of [[390, 80], [320, 50]]) {
    await page.setViewport({ width: w, height: 800 }); await sleep(60);
    const r = await page.evaluate(() => ({ w: Math.round(document.querySelector('#searchInput').getBoundingClientRect().width), gap: Math.round(document.querySelector('.top-links a:last-child').getBoundingClientRect().left - document.querySelector('#searchInput').getBoundingClientRect().right) }));
    if (r.w < min || r.gap < 3) box.push(w + JSON.stringify(r));
  }
  ok(!box.length, '휴대폰 폭에서도 검색칸을 쓸 수 있고 옆 글자와 겹치지 않음 ' + box.join(' '));
  await page.setViewport({ width: 1280, height: 900 }); await go(page, '#/p/s3-1-1');
  for (const t of ['light', 'dark']) {
    await page.evaluate(x => document.documentElement.setAttribute('data-theme', x), t); await sleep(60);
    const low = await page.evaluate(() => {
      const rgb = c => (c.match(/[\d.]+/g) || []).map(Number);
      const lum = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const bg = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length === 3 || c[3] > 0.99) return c; } return [255, 255, 255]; };
      return ['.brand', '.brand span', '.topbar .exam-switch [aria-current]', '.topbar .exam-switch a', '.lead', '.content p', '.content h2', '.crumb', '#sidebar a.active', '#sidebar a.active small'].map(s => {
        const e = document.querySelector(s); if (!e) return s + ' 없음';
        const a = lum(rgb(getComputedStyle(e).color)), b = lum(bg(e)), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        return r < 4.5 ? s + ' ' + r.toFixed(2) : '';
      }).filter(Boolean);
    });
    ok(!low.length, `${t === 'dark' ? '어두운' : '밝은'} 화면 글자 대비 4.5:1 이상 ` + low.join(', '));
  }
  await page.close();

  // 7-1) 필기 모의고사: 과목마다 20문항(80문항), 120분, 과목 40점 미만 과락, 평균 60점 이상 합격
  {
    const ansOf = {};
    pages.forEach(p => (p.u.quiz || []).forEach((q, i) => { ansOf[p.id + '#' + i] = q.a; }));
    page = await open(URL_BD + '#/mock');
    await page.setViewport({ width: 1280, height: 900 });
    await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' }); await sleep(1200);
    const secs = await page.$$eval('.quiz', ss => ss.map(s => ({ h: s.querySelector('h2').textContent, n: s.querySelectorAll('.q').length })));
    ok(JSON.stringify(secs.map(s => s.n)) === '[20,20,20,20]' && secs.map(s => s.h).join() === IPE.subjects.filter(s => s.kind === 'written').map(s => s.no + '과목 ' + s.title).join(), '모의고사: 빅분기 네 과목에서 20문항씩 ' + JSON.stringify(secs));
    const qids = await page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
    ok(qids.length === 80 && qids.every(q => q in ansOf) && new Set(qids).size === 80, '모의고사: 80문항 모두 빅분기 문제, 겹치지 않음');
    ok(/^119:5\d$/.test(await text(page, '#timer')) && /제한시간 2시간/.test(await text(page, '.mock .lead')), '모의고사: 제한시간 120분');
    const answer = plan => page.evaluate((ansOf, plan) => {
      document.querySelectorAll('.quiz').forEach((sec, si) => sec.querySelectorAll('.q').forEach((q, k) => {
        const a = ansOf[q.dataset.qid], n = q.querySelectorAll('.opts button').length;
        q.querySelector(`.opts button[data-i="${k >= plan[si] ? (a + 1) % n : a}"]`).click();
      }));
    }, ansOf, plan);
    await answer([20, 20, 20, 7]); await page.click('#submitMock'); await sleep(300);
    const r1 = await text(page, '#mockResult');
    ok(/불합격/.test(r1) && /35점/.test(r1) && (await page.$$('#mockResult td .fail')).length === 1, '과목 하나가 40점 미만이면 과락으로 불합격');
    await page.click('#newMock'); await sleep(200);
    await answer([16, 16, 8, 8]); await page.click('#submitMock'); await sleep(300);
    const r2 = await text(page, '#mockResult');
    ok(/평균 60점/.test(r2) && /합격/.test(r2) && !/불합격/.test(r2), '평균 60점·과락 없음이면 합격');
    const rec = await get(page, KEY);
    ok(rec.mocks.length === 2 && rec.mocks[1].pass && rec.mocks[1].s.join() === '80,80,40,40' && (await get(page, KEY_IPE)) === null, '모의고사 기록은 빅분기 저장 키에만');
    await go(page, '#/');
    ok(/모의고사 기록/.test(await text(page, '#main .stats')) && (await page.$$('#main .stats table')).length >= 2, '처음 화면 학습 통계에 모의고사 기록');
    await page.close();
  }

  // 8) 두 시험을 연 뒤 서버가 꺼져도(오프라인) 둘 다 열림
  page = await open(srv.url);
  await page.evaluate(() => navigator.serviceWorker.ready); await sleep(400);
  await page.goto(URL_BD, { waitUntil: 'load' });
  const scope = await page.evaluate(() => navigator.serviceWorker.ready.then(r => r.scope)); await sleep(600);
  await page.reload({ waitUntil: 'load' }); await sleep(200);
  const names = (await page.evaluate(() => caches.keys())).map(n => n.replace(/v\d+$/, '')).sort();
  ok(scope === URL_BD && names.join() === 'bigdata2027-,ipe2027-', '서비스 워커와 저장본이 시험마다 하나씩 ' + scope + ' ' + names);
  const n0 = errs.length;
  await srv.close();
  await page.reload({ waitUntil: 'load' }); await sleep(200);
  ok((await text(page, '.hero h1')) === EXAM.home.h1, '오프라인: 빅분기 새로고침');
  await go(page, '#/p/s4-1-1'); ok(!!(await page.$('.content h2')), '오프라인: 빅분기 다른 페이지');
  await page.goto(srv.url, { waitUntil: 'load' }); await sleep(200);
  ok((await text(page, '.hero h1')) === loadExam().home.h1, '오프라인: 정처기도 열림');
  errs.length = n0;   // 서버를 끈 뒤의 네트워크 오류는 세지 않음

  ok(!errs.length, 'JS 오류·없는 파일 없음 ' + JSON.stringify(errs.slice(0, 5)));
  await browser.close();
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
