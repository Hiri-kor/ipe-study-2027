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

  // 3) 실기 시험일을 정하면 실기 모의고사로 연결(실기 모의고사 자체는 bigdata-pmock-e2e.js)
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k) || '{}'); s.prefs = { examDate: { v: '2027-06-26', kind: '실기', t: 1 } }; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.reload({ waitUntil: 'load' }); await go(page, '#/');
  ok(!!(await page.$('#dday .dday-n')) && !!(await page.$('#dday a[href="#/pmock"]')), 'D-day를 실기로 정하면 실기 모의고사로 연결');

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

  // 7-2) 실기 작업형(task·project): 정해진 값으로 확인하려고 시험용 과목(x)을 data/s4.js 끝에 붙인다
  {
    const FIX = `
IPE.add({ id: 'x', no: 9, kind: 'practical', title: '실기 시험용', desc: '', majors: [{ no: 1, title: '작업형', subs: [{ no: 1, title: '시험용', topics: ['시험용'], html: '<h2>시험용</h2><p>내용</p>', quiz: [
  { type: 'task', q: '두 값을 구하시오', files: ['sales.csv'], parts: [{ q: '평균 변화량', kind: 'num', ans: ['-0.5'] }, { q: '검정 결과', kind: 'text', ans: ['기각'] }, { q: '상관계수', kind: 'num', ans: ['0.85'], tol: 0.01 }], model: 'print(df.x.mean())', e: '해설 하나' },
  { type: 'project', q: '예측 파일을 만드시오', files: ['train.csv', 'test.csv'], answer: 'result_answer.csv', checks: [{ t: '결측값 처리', pts: 10 }, { t: '범주형 인코딩', pts: 10 }, { t: '검증 점수 확인', pts: 10 }, { t: '제출 형식', pts: 10 }], model: 'model.fit(X, y)', e: '해설 둘' },
  { type: 'project', q: '예측 파일로 채점하시오', files: ['train.csv', 'test.csv'], answer: 'churn_answer.csv', goal: { metric: 'f1', min: 0.6 }, checks: [{ t: '결측값 처리', pts: 10 }, { t: 'result.csv 제출 형식(pred 한 열, 행 수)', pts: 10 }, { t: '정답 파일과 비교한 F1 0.6 이상', pts: 20 }], model: 'model.fit(X, y)', e: '해설 셋' }
] }] }] });`;
    // 정답 파일은 짧은 것으로 바꿔 내준다(1이 3개): 1,1,0,0,1 → TP 2·FP 1·FN 1 → F1 0.6667
    const srv2 = await serve(ROOT, 0, p => p === '/bigdata/data/s4.js' ? require('fs').readFileSync(path.join(ROOT, 'bigdata/data/s4.js'), 'utf8') + FIX
      : p === '/bigdata/files/churn_answer.csv' ? 'cust_id,churn\nC1,1\nC2,0\nC3,1\nC4,0\nC5,1\n' : null);
    page = await open(srv2.url + 'bigdata/', () => { navigator.clipboard.writeText = t => { window.__copied = t; return Promise.resolve(); }; });
    await page.setViewport({ width: 1280, height: 900 });
    await go(page, '#/p/x-1-1', 80);
    const q0 = '.q[data-qid="x-1-1#0"]', q1 = '.q[data-qid="x-1-1#1"]';
    ok((await page.$$(q0 + ' .task input')).length === 3 && /sales\.csv/.test(await text(page, q0 + ' .files')), 'task: 소문항마다 답칸, 데이터 파일 표시');
    await page.click(q0 + ' .colab'); await sleep(50);
    ok((await page.evaluate(() => window.__copied)) === "import pandas as pd\ndf = pd.read_csv('https://gisa-note.web.app/bigdata/files/sales.csv')\n", 'Colab용 코드 복사(파일 하나는 df)');
    await page.click(q1 + ' .colab'); await sleep(50);
    ok(/^train = pd\.read_csv\('https:\/\/gisa-note\.web\.app\/bigdata\/files\/train\.csv'\)$/m.test(await page.evaluate(() => window.__copied)) && /^test = pd\.read_csv/m.test(await page.evaluate(() => window.__copied)), 'Colab용 코드 복사(파일 여럿은 파일 이름)');
    const ins = await page.$$(q0 + ' .task input');
    await ins[0].type('0.5'); await ins[0].press('Enter');
    ok((await page.evaluate(() => document.activeElement.getAttribute('data-j'))) === '1' && !(await seen(page, q0 + ' .explain')), 'task: Enter는 다음 답칸으로(채점 안 함)');
    await ins[1].type(' 기각 '); await ins[2].type('0.86'); await ins[2].press('Enter'); await sleep(50);
    let st = await get(page, KEY);
    ok(/오답/.test(await text(page, q0 + ' .explain .verdict')) && st.wrong['x-1-1#0'] && st.stats['x-1-1#0'].w === 1, 'task: 부호가 틀린 소문항이 있으면 틀린 문제로 기록 (0.5 ≠ -0.5)');
    ok((await page.$$eval(q0 + ' .task input', a => a.map(x => x.className).join())) === 'wrong,correct,correct' && /-0\.5/.test(await text(page, q0 + ' .part-ans')) && /±0\.01/.test(await text(page, q0 + ' .part-ans')), 'task: 소문항별 맞음/틀림, 정답과 허용 오차 표시');
    ok(/print\(df\.x\.mean\(\)\)/.test(await text(page, q0 + ' .model')) && !!(await page.$(q0 + ' [data-self="1"]')), 'task: 모범 코드와 직접 채점 버튼');
    await page.click(q0 + ' [data-self="1"]'); await sleep(30);
    st = await get(page, KEY);
    ok(!st.wrong['x-1-1#0'] && st.stats['x-1-1#0'].w === 0 && st.stats['x-1-1#0'].c === 1, 'task: 직접 채점으로 고치면 자동 채점 기록을 되돌림');
    // 틀린 뒤 '정답 보기'를 눌렀다가 직접 채점해도 한 번 푼 것으로만 기록(앞에서 채점한 0.5를 그대로 내면 다시 기록하지 않으므로 다른 오답을 쓴다)
    await ins[0].click({ count: 3 }); await ins[0].type('0.6'); await page.click(q0 + ' .task button[type="submit"]'); await sleep(30);
    await page.click(q0 + ' .reveal'); await sleep(30); await page.click(q0 + ' [data-self="1"]'); await sleep(30);
    st = await get(page, KEY);
    ok(!st.wrong['x-1-1#0'] && st.stats['x-1-1#0'].w === 0 && st.stats['x-1-1#0'].c === 2, 'task: 채점 → 정답 보기 → 직접 채점은 앞 기록을 되돌림 ' + JSON.stringify(st.stats['x-1-1#0']));
    await ins[0].click({ count: 3 }); await ins[0].type('-0.50'); await page.click(q0 + ' .task button[type="submit"]'); await sleep(30);
    ok(/정답/.test(await text(page, q0 + ' .explain .verdict')) && !(await page.$(q0 + ' [data-self]')), 'task: 모두 맞히면 정답');
    // project: 체크리스트 점수 24점(60%) 이상이면 맞힘
    ok((await page.$eval(q1 + ' .project a', a => a.getAttribute('href'))) === 'files/result_answer.csv' && /24점 이상/.test(await text(page, q1 + ' .project')), 'project: 정답 파일 링크와 기준 점수 안내');
    await page.click(q1 + ' .project button[type="submit"]'); await sleep(30);
    const boxes = await page.$$(q1 + ' .checks input');
    ok(boxes.length === 4 && /model\.fit/.test(await text(page, q1 + ' .model')), 'project: 모범 코드와 체크리스트');
    await boxes[0].click(); await boxes[1].click();
    ok((await text(page, q1 + ' .proj-score')) === '20 / 40점', 'project: 고른 항목의 점수 합');
    await page.click(q1 + ' .proj-rec'); await sleep(30);
    st = await get(page, KEY);
    ok(st.wrong['x-1-1#1'] && /20점으로 틀린/.test(await text(page, q1 + ' .proj-note')), 'project: 24점 미만이면 틀린 문제');
    await boxes[2].click(); await page.click(q1 + ' .proj-rec'); await sleep(30);
    st = await get(page, KEY);
    ok(!st.wrong['x-1-1#1'] && st.stats['x-1-1#1'].w === 0 && st.stats['x-1-1#1'].c === 1 && /30점으로 맞힌/.test(await text(page, q1 + ' .proj-note')), 'project: 다시 기록하면 앞 기록을 되돌리고 맞힌 문제로');
    // 오답노트와 인쇄
    await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.wrong['x-1-1#0'] = { t: Date.now() }; s.wrong['x-1-1#1'] = { t: Date.now() }; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
    await page.reload({ waitUntil: 'load' }); await go(page, '#/wrong', 80);
    ok(!!(await page.$('#main .q .task')) && !!(await page.$('#main .q .project')), '오답노트에 두 형식 표시');
    await go(page, '#/wrong/print', 80);
    const pr = await text(page, '#printSheet');
    ok(/\(1\) -0\.5 · \(2\) 기각 · \(3\) 0\.85/.test(pr) && /40점 중 24점 이상/.test(pr) && /sales\.csv/.test(pr) && /model\.fit/.test(pr) && /결측값 처리 \(10점\)/.test(pr), '오답 인쇄: 소문항 정답, 체크리스트, 데이터 파일, 모범 코드');
    // project: 내 result.csv를 고르면 정답 파일과 비교해 점수를 내고, 형식·점수 항목을 그 결과로 고름
    {
      const q2 = '.q[data-qid="x-1-1#2"]', os = require('os'), fs = require('fs');
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bd-up-')), up = async (name, body) => {
        const f = path.join(tmp, name); fs.writeFileSync(f, body);
        const inp = await page.$(q2 + ' .proj-file input'); await inp.uploadFile(f);
        await page.waitForFunction(s => !/채점하는 중/.test(document.querySelector(s).textContent) && document.querySelector(s).textContent, { timeout: 5000 }, q2 + ' .proj-file-out').catch(() => {});
        return text(page, q2 + ' .proj-file-out');
      };
      await go(page, '#/p/x-1-1', 80);
      ok(!(await page.$(q1 + ' .proj-file')), 'project: 기준(goal)이 없는 문제에는 파일 채점 칸이 없음');
      await page.click(q2 + ' .project button[type="submit"]'); await sleep(30);
      ok(!!(await page.$(q2 + ' .proj-file input[type="file"]')), 'project: 채점하면 내 예측 파일을 고르는 칸');
      let out = await up('result.csv', 'pred\n1\n1\n0\n0\n1\n');
      const chk = () => page.$$eval(q2 + ' .checks input', a => a.map(x => x.checked ? 1 : 0).join(''));
      ok(/F1 0\.6667/.test(out) && /통과/.test(out) && /형식.*맞습니다/.test(out), 'project: 파일 점수 F1 0.6667, 기준 통과 ' + out);
      ok((await chk()) === '011' && (await text(page, q2 + ' .proj-score')) === '30 / 40점', 'project: 형식·점수 항목만 자동으로 고름(결측값 처리는 그대로)');
      out = await up('result.csv', ',pred\n0,0\n1,0\n2,0\n3,0\n4,1\n');
      ok(/인덱스 열/.test(out) && /index=False/.test(out) && /미달/.test(out) && (await chk()) === '000', 'project: 인덱스 열까지 저장하면 알려 주고 형식·점수 항목을 끔 ' + out);
      out = await up('result.csv', 'pred\n1\n0\n1\n');
      ok(/행/.test(out) && (await chk()) === '000', 'project: 행 수가 다르면 알려 줌 ' + out);
      await page.setViewport({ width: 320, height: 800 }); await sleep(50);
      ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'project: 파일 채점 결과를 펼친 채 320px 가로 넘침 없음');
      await page.setViewport({ width: 1280, height: 900 });
      fs.rmSync(tmp, { recursive: true, force: true });
    }
    for (const w of [390, 320]) {
      await page.setViewport({ width: w, height: 800 }); await go(page, '#/p/x-1-1', 60);
      ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `작업형 문제 ${w}px 가로 넘침 없음`);
    }
    await page.close(); await srv2.close();
  }

  // 자주 쓰는 다른 말로도 검색된다
  page = await open(URL_BD);
  for (const [w, mark] of [['결측치', /결측값/], ['이상치', /이상값/], ['오버피팅', /과적합|과대적합/], ['랜덤포레스트', /랜덤 포레스트/], ['의사결정트리', /의사결정나무/], ['t-검정', /t.?검정/i]]) {
    await go(page, '#/search/' + encodeURIComponent(w), 80);
    const marks = await page.$$eval('.search-hit mark.hl', ms => ms.map(m => m.textContent));
    ok(marks.some(m => mark.test(m)), `검색 "${w}" ` + JSON.stringify(marks.slice(0, 3)));
  }
  ok(/검색.*빅데이터분석기사 2027 학습노트$/.test(await page.title()), '빅분기 화면 제목');
  await page.setViewport({ width: 390, height: 800 }); await go(page, '#/p/s2-1-2', 80);
  const wraps = await page.$$eval('.table-wrap', ts => ts.filter(t => t.offsetParent).map(t => [t.scrollWidth > t.clientWidth, t.tabIndex === 0 && t.getAttribute('role') === 'group' && !!t.getAttribute('aria-label')]));
  ok(wraps.some(t => t[0]) && wraps.every(t => t[0] === t[1]), '넘치는 표만 초점을 받음 ' + wraps.filter(t => t[0]).length + '/' + wraps.length);
  await page.close();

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
