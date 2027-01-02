// 브라우저 전체 동작 테스트 (index.html을 파일로 연다)
// 사용: node tests/e2e.js [스크린샷 폴더]
// E2E_PART=1(학습·채점·오답노트), 2(모의고사), 3(복습·출제·랜덤 풀기부터 인쇄까지), 4(실기 출제·부정형 밑줄·오답노트 나눠 보기·입력칸)이면 그 부분만 돌린다. 부분마다 기록을 비우고 시작하므로 동시에 돌려도 된다.
const fs = require('fs'), path = require('path');
const { loadIPE, allQuestions, launch, reporter, sleep, fileUrl } = require('./lib');
const shots = process.argv[2] || null;
if (shots) fs.mkdirSync(shots, { recursive: true });
const T = reporter('e2e'), ok = T.ok;
const IPE = loadIPE(), QS = allQuestions(IPE);
const pageInfo = IPE.subjects.flatMap(s => s.majors.flatMap(m => m.subs.map(sub => ({ id: `${s.id}-${m.no}-${sub.no}`, topics: (sub.topics || []).length, quiz: (sub.quiz || []).length }))));
const ansOf = Object.fromEntries(QS.map(q => [q.id, q.a]));

(async () => {
  const browser = await launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  const shot = async name => { if (shots) await page.screenshot({ path: path.join(shots, name + '.png') }); };
  const errs = [], dialogs = [];
  let dialogMode = 'accept';
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/pretendard|ERR_|net::|Failed to load resource/i.test(m.text())) errs.push(m.text()); });
  page.on('dialog', d => { dialogs.push(d.type() + ':' + d.message().slice(0, 30)); dialogMode === 'accept' ? d.accept() : d.dismiss(); });
  const go = async h => { await page.evaluate(h => { location.hash = h; }, h); await sleep(120); };
  const store = () => page.evaluate(() => JSON.parse(localStorage.getItem('ipe2027-study-v1') || '{}'));
  // 쓴 답은 멈춘 지 0.8초 뒤에 저장된다. 느린 기계에서는 0.9초를 기다려도 모자라서, 저장된 것을 보고 넘어간다(끝내 안 되면 다음 검사가 실패로 알림)
  const draftHas = w => page.waitForFunction(w => JSON.stringify(IPEStore.get().drafts.pmock || 0).includes(w), { timeout: 8000 }, w).catch(() => {});
  const badge = async () => +(await page.$eval('#wrongCount', e => e.textContent));
  // 그 문제를 n일 전에 푼 것으로 바꾼다(복습 간격 확인용)
  const ago = (qid, n) => page.evaluate((q, n) => { const s = IPEStore.get(), t = Date.now() - n * 86400000; if (s.stats[q]) s.stats[q].t = t; if (s.wrong[q]) s.wrong[q].t = t; }, qid, n);

  await page.goto(fileUrl()); await sleep(400);
  await page.evaluate(() => localStorage.clear()); await page.reload(); await sleep(400);

  const PART = process.env.E2E_PART || '';
  if (!PART || PART === '1') {
  // ---- 처음 화면
  ok(await page.$eval('.hero h1', e => !!e.textContent), '처음 화면 표시');
  ok((await page.$$('.subject-row')).length === 5, '과목 5개');
  const shown = await page.$eval('#main', e => +e.textContent.match(/수록 문제 (\d+)개/)[1]);
  ok(shown === QS.length, `수록 문제 수 표시 ${shown} = 데이터 ${QS.length}`);
  ok(await page.$eval('.stats', e => e.textContent.includes('아직 푼 문제가 없습니다')), '통계: 처음엔 빈 안내');
  ok(await page.evaluate(() => !!document.querySelector('meta[name=description]') && !!document.querySelector('link[rel=icon]')), '메타 설명·매니페스트·아이콘 링크');
  await shot('01-home');

  // ---- 모든 페이지: h2 = 세세항목 칩, 문제 수, 사이드바 현재 위치
  const bad = [];
  for (const p of pageInfo) {
    await go('#/p/' + p.id);
    const r = await page.evaluate(() => ({ h1: !!document.querySelector('.page h1'), heads: document.querySelectorAll('.content > h2').length, chips: document.querySelectorAll('.topics a').length, qs: document.querySelectorAll('.quiz .q').length, active: (document.querySelector('.sidebar a.active') || { getAttribute: () => null }).getAttribute('href') }));
    if (!r.h1 || r.heads !== p.topics || r.chips !== p.topics || r.qs !== p.quiz || r.active !== '#/p/' + p.id) bad.push([p.id, r]);
  }
  ok(!bad.length, `${pageInfo.length}개 페이지 모두 정상 ` + (bad.length ? JSON.stringify(bad.slice(0, 3)) : ''));

  // ---- 세세항목 칩 → 해당 h2로 이동, 사이드바 펼침
  await go('#/p/s1-1-1');
  await page.click('.topics li:nth-child(3) a'); await sleep(900);
  const top = await page.evaluate(() => document.querySelectorAll('.content > h2')[2].getBoundingClientRect().top);
  ok(top >= -5 && top < 200, '칩 누르면 3번째 h2로 이동 (top=' + Math.round(top) + ')');
  ok((await page.$$eval('.tree-subject[open] > summary', es => es.map(e => e.textContent))).some(t => t.includes('소프트웨어 개발')), '사이드바가 현재 과목을 펼침');

  // ---- 이전/다음, 학습 완료
  await go('#/p/s1-1-2');
  ok(await page.$eval('.pager a', a => a.getAttribute('href')) === '#/p/s1-1-1', '이전 페이지 링크');
  await page.click('#doneBtn'); await sleep(200);
  ok(await page.evaluate(() => location.hash) === '#/p/s1-2-1', '학습 완료 → 다음 페이지로');
  ok(!!(await store()).done['s1-1-2'], '완료 저장');
  ok(await page.$eval('.sidebar a[href="#/p/s1-1-2"] .chk', e => e.textContent === '✓'), '사이드바 완료 표시');

  // ---- 객관식 채점 + 오답노트 연속 정답 규칙
  const q0 = 's1-1-1#0', a0 = ansOf[q0], w0 = a0 === 0 ? 1 : 0;
  const pickMC = async (qid, i) => { await page.click(`.q[data-qid="${qid}"] .opts button[data-i="${i}"]`); await sleep(80); };
  await go('#/p/s1-1-1'); await pickMC(q0, w0);
  const mc = await page.evaluate(q => { const e = document.querySelector(`.q[data-qid="${q}"]`); return { correct: e.querySelectorAll('.correct').length, wrong: e.querySelectorAll('.wrong').length, ex: !e.querySelector('.explain').hidden, dis: e.querySelector('.opts button').disabled, note: e.querySelector('.explain').textContent }; }, q0);
  ok(mc.correct === 1 && mc.wrong === 1 && mc.ex && mc.dis && mc.note.includes('오답노트에 넣었습니다'), '객관식 오답 → 표시·해설·안내');
  ok(await badge() === 1, '오답 배지 1');
  const correctBtn = await page.$eval(`.q[data-qid="${q0}"] .correct`, e => e.dataset.i);
  ok(+correctBtn === a0, '보기 섞여도 정답 위치 표시가 정확');
  // 서로 다른 날에 연속 3번 맞혀야 빠지고, 맞힐수록 다음 복습이 1일 → 3일 → 7일 뒤로 늘어난다
  const solve = async i => { await go('#/'); await go('#/p/s1-1-1'); await pickMC(q0, i); return page.$eval(`.q[data-qid="${q0}"] .explain`, e => e.textContent); };
  let nt = await solve(a0);
  ok(await badge() === 1 && nt.includes('오늘 이미 푼 문제') && nt.includes('연속 정답 0/3') && nt.includes('다음 복습 내일'), '틀린 날 바로 맞히면 연속 정답으로 세지 않음 ' + nt.slice(-70));
  await ago(q0, 1); nt = await solve(a0);
  ok(await badge() === 1 && nt.includes('연속 정답 1/3') && nt.includes('다음 복습 3일 뒤'), '다음 날 맞힘 → 1/3, 3일 뒤 ' + nt.slice(-60));
  nt = await solve(a0);
  ok((await store()).stats[q0].s === 1 && nt.includes('오늘 이미 푼 문제'), '같은 날 또 맞혀도 1/3 그대로');
  await ago(q0, 3); nt = await solve(a0);
  ok(await badge() === 1 && nt.includes('연속 정답 2/3') && nt.includes('다음 복습 7일 뒤'), '3일 뒤 맞힘 → 2/3, 7일 뒤');
  await ago(q0, 7); nt = await solve(a0);
  ok(await badge() === 0 && nt.includes('3번 연속 맞혀서'), '7일 뒤 맞힘 → 자동으로 빠짐');
  const st0 = (await store()).stats[q0];
  ok(st0 && st0.c === 5 && st0.w === 1 && st0.s === 3, '풀이 통계 기록 ' + JSON.stringify(st0));
  await page.evaluate(() => document.querySelector('.quiz').scrollIntoView()); await shot('02-quiz');

  // ---- 단답형: 다른 표기 인정, 오답, 직접 채점 정정, 정답 보기
  const sq = QS.find(q => q.type === 'short' && q.ans.length > 1);
  const ssel = `.q[data-qid="${sq.id}"]`;
  await go('#/p/' + sq.pid);
  const variant = ' ' + sq.ans[1].toUpperCase().split('').join(' ') + ' ';
  await page.type(ssel + ' input', variant); await page.click(ssel + ' button[type=submit]'); await sleep(80);
  ok(await page.$eval(ssel + ' .verdict', e => e.textContent) === '정답', `단답: 다른 표기 "${variant.trim()}" 인정`);
  await page.$eval(ssel + ' input', e => e.value = ''); await page.type(ssel + ' input', 'zzz'); await page.click(ssel + ' button[type=submit]'); await sleep(80);
  ok(await page.$eval(ssel + ' .verdict', e => e.textContent) === '오답' && !!(await store()).wrong[sq.id], '단답: 오답 → 오답노트');
  await page.click(ssel + ' [data-self="1"]'); await sleep(50);
  const sst = await store();
  ok(!sst.wrong[sq.id] && sst.stats[sq.id].w === 0 && sst.stats[sq.id].c === 2, '직접 채점 "맞혔음" → 자동 채점 기록을 정정 ' + JSON.stringify(sst.stats[sq.id]));
  await page.click(ssel + ' .reveal'); await sleep(50);
  ok(await page.$eval(ssel + ' .explain', e => !e.hidden && e.textContent.includes('정답') && !!e.querySelector('[data-self]')), '정답 보기 → 정답과 직접 채점 버튼');
  {
    // 틀린 뒤 '정답 보기'를 눌렀다가 직접 채점해도 한 번 푼 것으로만 기록
    const qid = await page.$eval(ssel, e => e.dataset.qid), b = (await store()).stats[qid] || { c: 0, w: 0 };
    await page.$eval(ssel + ' input', e => { e.value = ''; }); await page.type(ssel + ' input', 'zzz틀림'); await page.click(ssel + ' button[type=submit]'); await sleep(50);
    await page.click(ssel + ' .reveal'); await sleep(50); await page.click(ssel + ' [data-self="1"]'); await sleep(50);
    const n = (await store()).stats[qid];
    ok(n.w === b.w && n.c === b.c + 1, '단답형: 채점 → 정답 보기 → 직접 채점은 앞 기록을 되돌림 ' + JSON.stringify([b, n]));
  }

  // ---- 약술형
  await go('#/p/p-5-3');
  const esel = '.q[data-qid="p-5-3#0"]';
  await page.type(esel + ' textarea', '모듈 간 결합도는 낮추고 응집도는 높인다.');
  await page.click(esel + ' button[type=submit]'); await sleep(80);
  const es = await page.$eval(esel + ' .explain', e => ({ shown: !e.hidden, hits: e.querySelectorAll('.keys li.hit').length, total: e.querySelectorAll('.keys li').length, model: !!e.querySelector('.model') }));
  ok(es.shown && es.model && es.hits === 2 && es.total === 4, '약술형: 키워드 비교 ' + JSON.stringify(es));
  const b0 = await badge();
  await page.click(esel + ' [data-self="0"]'); await sleep(50);
  ok(await badge() === b0 + 1, '약술형: 틀렸음 → 오답노트');

  // ---- 키보드로 풀기
  await go('#/p/s1-1-2');
  await page.evaluate(() => document.querySelector('.quiz').scrollIntoView()); await sleep(100);
  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('2'); await sleep(80);
  const k1 = await page.evaluate(() => { const q = document.querySelector('.quiz .q'); return { cur: q.classList.contains('cur'), answered: !q.querySelector('.explain').hidden, picked: [...q.querySelectorAll('.opts button')].findIndex(b => b.classList.contains('correct') || b.classList.contains('wrong')) }; });
  ok(k1.cur && k1.answered, '키보드 2 → 첫 문제의 ②번 선택 ' + JSON.stringify(k1));
  await page.keyboard.press('j'); await sleep(80);
  ok(await page.evaluate(() => document.querySelectorAll('.quiz .q')[1].classList.contains('cur')), 'J → 다음 문제로 이동');
  await page.keyboard.press('k'); await sleep(80);
  ok(await page.evaluate(() => document.querySelectorAll('.quiz .q')[0].classList.contains('cur')), 'K → 이전 문제로 이동');
  // Mac은 한글 자판이면 J·K가 'ㅓ'·'ㅏ'로 들어온다
  const ko = async k => { await page.evaluate(k => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })), k); await sleep(80); return page.evaluate(() => [...document.querySelectorAll('.quiz .q')].findIndex(q => q.classList.contains('cur'))); };
  ok(await ko('ㅓ') === 1 && await ko('ㅏ') === 0, '한글 자판의 J(ㅓ)·K(ㅏ)로도 이동');
  await go('#/p/' + sq.pid);
  await page.focus(ssel + ' input'); await page.keyboard.type('12');
  ok(await page.$eval(ssel + ' input', e => e.value) === '12' && await page.$eval(ssel + ' .explain', e => e.hidden), '입력칸에서는 숫자키가 그대로 입력됨');

  // ---- 처음 화면 통계
  await go('#/');
  const stat = await page.$eval('.stats', e => ({ rows: e.querySelectorAll('tbody tr:not(.area)').length, txt: e.textContent }));
  ok(stat.rows === 5 && /%/.test(stat.txt), '통계: 과목별 정답률 표');

  // ---- 오답노트: 과목 필터, 섞기, 정보, 빼기
  await go('#/wrong');
  const wn = (await page.$$('.q')).length;
  ok(wn >= 1 && wn === await badge(), '오답노트 목록 = 배지 ' + wn);
  const chipHrefs = await page.$$eval('.drill-areas a', as => as.map(a => a.getAttribute('href')));
  ok(chipHrefs[0] === '#/wrong' && chipHrefs.length >= 2, '오답노트 과목 칩 ' + JSON.stringify(chipHrefs));
  const sub1 = chipHrefs[1];
  await go(sub1);
  const sid = sub1.split('/').pop();
  ok(await page.$$eval('.q', (qs, sid) => qs.length > 0 && qs.every(q => q.dataset.qid.startsWith(sid + '-')), sid), '과목 필터 ' + sid);
  await go('#/wrong');
  ok(await page.$eval('.wrong-bar', e => /틀린 횟수 \d+회 · 연속 정답 \d\/3 · 다음 복습 (오늘|내일|\d일 뒤)/.test(e.textContent)), '문제마다 틀린 횟수·연속 정답');
  await page.select('#wrongSort', 'shuffle'); await sleep(80);
  ok(!!(await page.$('#wrongReshuffle')) && (await page.$$('.q')).length === wn, '섞어서 풀기 전환');
  await page.select('#wrongSort', 'many'); await sleep(80);
  ok(await page.$$eval('.wrong-bar .muted', els => { const w = els.map(e => +e.textContent.match(/틀린 횟수 (\d+)회/)[1]); return w.every((x, i) => i === 0 || w[i - 1] >= x); }), '많이 틀린 문제 먼저 정렬');
  await page.select('#wrongSort', 'std'); await sleep(80);
  await shot('03-wrong');
  await page.click('.q .btn.ok'); await sleep(80);
  ok((await page.$$('.q')).length === wn - 1 && await badge() === wn - 1, '오답노트에서 빼기');

  }
  if (!PART || PART === '2') {
  // ---- 모의고사: 저장·이어 풀기·나가기 확인·번호판·표시
  await page.evaluate(() => localStorage.clear()); await page.reload(); await sleep(300);
  await go('#/mock'); await sleep(1200);
  ok(JSON.stringify(await page.$$eval('.quiz', ss => ss.map(s => s.querySelectorAll('.q').length))) === '[20,20,20,20]', '모의고사 과목별 20문항');
  ok(await page.$$eval('.q', qs => qs.every(q => q.querySelector('.opts'))), '모의고사는 객관식만');
  ok(/^119:5\d$/.test(await page.$eval('#timer', e => e.textContent)), '타이머 진행');
  ok((await page.$$eval('.q .n', es => es.map(e => +e.textContent.replace('.', '')))).join() === Array.from({ length: 80 }, (_, i) => i + 1).join(), '문항 번호 1~80');
  ok((await page.$$('#mockGrid [data-go]')).length === 80, '번호판 80칸');
  const qids = await page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
  for (const k of [0, 1, 2]) await page.click(`.q[data-qid="${qids[k]}"] .opts button[data-i="${ansOf[qids[k]]}"]`);
  await page.click(`.q[data-qid="${qids[5]}"] .flag`); await sleep(80);
  await page.click('#gridBtn'); await sleep(80);
  const g = await page.evaluate(() => ({ done: document.querySelectorAll('#mockGrid [data-go].g-done').length, flag: document.querySelectorAll('#mockGrid [data-go].g-flag').length, open: !document.getElementById('mockGrid').hidden }));
  ok(g.open && g.done === 3 && g.flag === 1, '번호판: 답함 3, 표시 1 ' + JSON.stringify(g));
  ok(await page.$eval(`#mockGrid [data-go="${qids[0]}"]`, b => b.getAttribute('aria-label')) === '1번, 답함' && await page.$eval(`#mockGrid [data-go="${qids[5]}"]`, b => b.getAttribute('aria-label')) === '6번, 안 푼 문제, 다시 볼 문제', '번호판 칸: 색 말고 글로도 상태 설명');
  ok(await page.$eval('#answered', e => e.textContent) === '3 / 80 답함', '답한 수');
  await shot('04-mock-grid');
  await page.click(`#mockGrid [data-go="${qids[40]}"]`); await sleep(150);
  const gy = await page.evaluate(q => { const r = document.querySelector(`.q[data-qid="${q}"]`).getBoundingClientRect(); const h = document.getElementById('mockHead').getBoundingClientRect().bottom; return r.top - h; }, qids[40]);
  ok(gy >= 0 && gy < 40, '번호판 41번 → 그 문제로 이동 (머리 아래 ' + Math.round(gy) + 'px)');
  const draft = (await store()).drafts.mock;
  ok(draft && Object.keys(draft.picks).length === 3 && draft.flags[qids[5]] && draft.sets.length === 4, '풀던 답·표시 자동 저장');
  // 나가기 취소 → 그대로
  dialogMode = 'dismiss'; dialogs.length = 0;
  await page.click('.sidebar a[href="#/wrong"]'); await sleep(200);
  ok(dialogs.some(d => d.startsWith('confirm:모의고사를 풀고 있습니다')) && await page.evaluate(() => location.hash) === '#/mock' && (await page.$$('.q[data-pick]')).length === 3, '나가기 확인에서 취소 → 모의고사 유지');
  // 나가기 → 다시 들어오면 이어 풀기
  dialogMode = 'accept';
  await page.click('.sidebar a[href="#/wrong"]'); await sleep(200);
  ok(await page.evaluate(() => location.hash) === '#/wrong', '나가기 확인에서 확인 → 이동');
  await go('#/mock'); await sleep(300);
  const re = await page.evaluate(() => ({ note: !!document.getElementById('restartMock'), qids: [...document.querySelectorAll('.q')].map(q => q.dataset.qid), picks: document.querySelectorAll('.q[data-pick]').length, flagged: document.querySelectorAll('.q.flagged').length, timer: document.getElementById('timer').textContent }));
  ok(re.note && re.qids.join() === qids.join() && re.picks === 3 && re.flagged === 1 && re.timer < '120:00', '다시 들어오면 같은 문제·답·표시·남은 시간으로 이어 풀기');
  ok(await page.$$eval('.q', (qs, d) => qs.every(q => q.dataset.order === d.orders[q.dataset.qid].join(',')), draft), '이어 풀 때 보기 순서도 그대로');
  // 새로고침해도 이어 풀기
  await page.reload(); await sleep(400);
  ok((await page.$$('.q[data-pick]')).length === 3, '새로고침해도 이어 풀기');

  // 채점 시나리오 3가지
  const answerMock = async plan => page.evaluate((ansOf, plan) => {
    document.querySelectorAll('.quiz').forEach((sec, si) => sec.querySelectorAll('.q').forEach((q, k) => {
      const a = ansOf[q.dataset.qid], n = q.querySelectorAll('.opts button').length;
      q.querySelector(`.opts button[data-i="${k >= plan[si] ? (a + 1) % n : a}"]`).click();
    }));
  }, ansOf, plan);
  const freshMock = async () => { await go('#/'); await page.evaluate(() => { delete IPEStore.get().drafts.mock; }); await go('#/mock'); await sleep(150); };
  await freshMock();
  await answerMock([20, 20, 20, 7]);
  ok(await page.$eval('#answered', e => e.textContent) === '80 / 80 답함', '답한 수 80');
  await page.click('#submitMock'); await sleep(300);
  const r1 = await page.$eval('#mockResult', e => e.textContent);
  ok(r1.includes('불합격') && r1.includes('35점') && (await page.$$('#mockResult td .fail')).length === 1, '과락 → 불합격');
  ok(await badge() === 13, '틀린 13문제 → 오답노트');
  const gg = await page.evaluate(() => ({ ok: document.querySelectorAll('#mockGrid .g-ok').length, bad: document.querySelectorAll('#mockGrid .g-bad').length }));
  ok(gg.ok === 67 && gg.bad === 13, '채점 후 번호판 색 ' + JSON.stringify(gg));
  const sg = await store();
  ok(!sg.drafts.mock && sg.del['drafts:mock'] && sg.mocks.length === 1, '채점하면 임시 저장 삭제(지운 기록 남김)·기록 저장');
  ok(await page.$eval('#mockGrid [data-go]', b => /^\d+번, (맞힘|틀림)$/.test(b.getAttribute('aria-label'))), '번호판 칸에 채점 결과 설명(aria-label)');
  await shot('05-mock-result');
  dialogs.length = 0;
  await go('#/'); ok(!dialogs.length, '채점 후에는 나가기 확인 없음');
  await freshMock(); await answerMock([12, 12, 12, 9]); await page.click('#submitMock'); await sleep(300);
  const r2 = await page.$eval('#mockResult', e => e.textContent);
  ok(r2.includes('평균 56점') && r2.includes('불합격') && (await page.$$('#mockResult td .fail')).length === 0 && r2.includes('지난번 평균 84점 (-28)'), '평균 미달 → 불합격, 지난번과 비교');
  await freshMock(); await answerMock([16, 16, 8, 8]); await page.click('#submitMock'); await sleep(300);
  const r3 = await page.$eval('#mockResult', e => e.textContent);
  ok(r3.includes('평균 60점') && r3.includes('합격') && !r3.includes('불합격'), '평균 60·과락 없음 → 합격');
  await page.click('#newMock'); await sleep(200);
  ok((await page.$$('.q[data-pick]')).length === 0 && (await page.$$('.q')).length === 80, '새 모의고사 보기');
  // 시간 종료 → 자동 제출
  await go('#/'); await page.evaluate(() => { IPEStore.get().drafts.mock.left = 1500; }); await go('#/mock'); await sleep(2600);
  ok((await page.$eval('#mockResult', e => e.textContent)).includes('시간이 끝나 자동으로 제출'), '시간 종료 → 자동 제출');
  await go('#/');
  ok(await page.$eval('.stats', e => e.textContent.includes('모의고사 기록') && e.querySelectorAll('tbody tr').length >= 5 + 4), '처음 화면에 모의고사 기록');
  await shot('06-home-stats');

  // ---- 예전 버전에서 기기에만 저장하던 풀던 모의고사 → 기록 안으로 옮김
  await go('#/');
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('ipe2027-study-v1')); delete s.drafts; localStorage.setItem('ipe2027-study-v1', JSON.stringify(s));
    localStorage.setItem('ipe2027-mock-draft', JSON.stringify({ sets: [], orders: {}, picks: {}, flags: {}, left: 5000, started: 1 }));
  });
  await page.reload(); await sleep(300);
  const mig = await page.evaluate(() => ({ old: localStorage.getItem('ipe2027-mock-draft'), d: (JSON.parse(localStorage.getItem('ipe2027-study-v1')).drafts || {}).mock }));
  ok(!mig.old && mig.d && mig.d.left === 5000 && mig.d.u > 0, '예전 버전의 풀던 모의고사를 기록 안으로 옮김');

  // ---- 실기 모의고사: 영역 비율, 저장·이어 풀기, 자동 채점·직접 채점, 점수 고치기, 기록
  const QBY = Object.fromEntries(QS.map(q => [q.id, q]));
  // 여러 칸 문제(실기): 보기에서 기호나 이름으로 쓰고, 모두 맞아야 맞힌 문제로 기록
  {
    const mq = QS.find(q => q.type === 'task' && /class="bank"/.test(q.q)), at = '.q[data-qid="' + mq.id + '"] ';
    const keep = JSON.stringify(await store());
    await go('#/p/' + mq.id.split('#')[0]); await sleep(200);
    const names = await page.$$eval(at + '.bank li', e => e.map(x => x.textContent)), want = mq.parts.map(p => names.find(x => x.slice(3) === p.ans[0]));
    ok(want.every(Boolean) && (await page.$$(at + '.task input')).length === mq.parts.length && !(await page.$(at + '.files')), '여러 칸 문제: 보기와 답칸, 데이터 파일 없음');
    const fill = v => page.evaluate((s, v) => document.querySelectorAll(s).forEach((x, j) => { x.value = v[j]; x.dispatchEvent(new Event('input', { bubbles: true })); }), at + '.task input', v);
    await fill(want.map((x, j) => j ? x[0] : '')); await page.click(at + 'button[type=submit]'); await sleep(80);
    ok((await page.$$(at + '.part-ans .miss')).length === 1 && (await page.$eval(at + '.part-ans .miss', e => e.textContent)).includes('정답 ' + want[0]) && (await store()).wrong[mq.id], '한 칸이라도 비면 오답, 정답은 기호와 이름으로 표시');
    await fill(want.map((x, j) => j ? x.slice(3) : x[0])); await page.click(at + 'button[type=submit]'); await sleep(80);
    ok(await page.$eval(at + '.verdict', e => e.textContent) === '정답' && (await store()).stats[mq.id].c === 1, '기호와 이름을 섞어 써도 정답');
    // 뒤의 확인(오답 수, 문제 뽑기)에 섞이지 않게 기록을 되돌린다
    await page.evaluate(k => { const o = JSON.parse(k); IPEStore.replace(o, o.owner); }, keep); await sleep(80);
  }
  await go('#/pmock'); await sleep(300);
  const pq = await page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
  const areaCount = re => pq.filter(x => re.test(x)).length;
  ok(pq.length === 20 && new Set(pq).size === 20 && pq.every(x => x.startsWith('p-') && QBY[x].type), '실기 모의고사 20문제(객관식 없음, 중복 없음)');
  ok(areaCount(/^p-3-1#/) === 3 && areaCount(/^p-3-2#/) === 3 && areaCount(/^p-3-3#/) === 2 && areaCount(/^p-4-/) === 3 && areaCount(/^p-5-3#/) === 2, '영역 비율: C 3 · Java 3 · Python 2 · SQL 3 · 약술형 2');
  await sleep(1100);
  ok(/^149:5\d$/.test(await page.$eval('#timer', e => e.textContent)), '실기 타이머 2시간 30분(진행 중)');
  ok(await page.$$eval('.q', qs => qs.every(q => q.querySelector('.pm-field input, .pm-field textarea'))), '문제마다 답칸');
  // 답 쓰기 → 나갔다 오면 그대로
  const firstShort = pq.find(x => QBY[x].type === 'short');
  await page.type(`.q[data-qid="${firstShort}"] input`, 'abc'); await draftHas('"abc"');
  ok((await store()).drafts.pmock.ans[firstShort] === 'abc', '쓴 답 자동 저장');
  await page.keyboard.press('Enter'); await sleep(100);
  ok(await page.evaluate(q => { const c = document.querySelector('.q.cur'); return c && c.previousElementSibling && c.previousElementSibling.dataset.qid === q; }, firstShort), '답칸에서 Enter → 다음 문제');
  await go('#/'); await go('#/pmock'); await sleep(200);
  ok(!!(await page.$('#restartMock')) && await page.$eval(`.q[data-qid="${firstShort}"] input`, e => e.value) === 'abc' && (await page.$$eval('.q', qs => qs.map(q => q.dataset.qid))).join() === pq.join(), '다시 들어오면 같은 문제·쓴 답으로 이어 풀기');
  ok(await page.$eval('#answered', e => e.textContent) === '1 / 20 답함', '실기 답한 수');
  // 단답·여러 칸 18문제 중 14개 정답, 4개 오답, 약술형 2개는 직접 채점 대기 → 70점
  // 여러 칸 문제는 보기가 있으면 기호로, 없으면 값으로 모두 맞게 쓴다
  const multis = pq.filter(x => QBY[x].type === 'task');
  const letter = (q, p) => { const li = (q.q.match(/<li>[^<]*/g) || []).map(x => x.slice(4).replace(/&amp;/g, '&')).find(x => x.slice(3) === p.ans[0]); return li ? li[0] : p.ans[0]; };
  ok(multis.length >= 2, '여러 칸 문제가 두 개 이상 ' + multis.length);
  const shorts = pq.filter(x => QBY[x].type === 'short'), essays = pq.filter(x => QBY[x].type === 'essay');
  const wrongOnes = shorts.slice(0, 4);
  await page.evaluate((QA, wrongOnes) => {
    document.querySelectorAll('.q').forEach(q => {
      const f = q.querySelector('input, textarea'), a = QA[q.dataset.qid];
      if (Array.isArray(a)) { q.querySelectorAll('.pm-field input').forEach((x, j) => { x.value = a[j]; x.dispatchEvent(new Event('input', { bubbles: true })); }); return; }
      f.value = a === null ? '결합도는 낮추고 응집도는 높인다' : wrongOnes.includes(q.dataset.qid) ? 'zzz' : a;
      f.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }, Object.fromEntries(pq.map(x => [x, QBY[x].type === 'essay' ? null : QBY[x].type === 'task' ? QBY[x].parts.map(p => letter(QBY[x], p)) : QBY[x].ans[0]])), wrongOnes);
  const b0p = await badge();
  dialogs.length = 0;
  await page.click('#submitMock'); await sleep(400);
  const pr1 = await page.$eval('#mockResult', e => e.textContent);
  ok(!dialogs.length && pr1.includes('점수 70점') && pr1.includes('합격') && pr1.includes('약술형 2문제를 아직 채점하지 않았습니다'), '실기 채점: 70점 · 합격 · 약술형 직접 채점 안내');
  ok(await badge() === b0p + 4, '틀린 단답 4문제 → 오답노트');
  let ps = await store();
  ok(ps.pmocks.length === 1 && ps.pmocks[0].score === 70 && ps.pmocks[0].pend === 2 && !ps.drafts.pmock && ps.del['drafts:pmock'], '실기 기록 저장·풀던 모의고사 삭제');
  ok(await page.$eval(`.q[data-qid="${essays[0]}"] .explain`, e => !e.hidden && !!e.querySelector('.model') && e.querySelector('.verdict').textContent === '직접 채점'), '약술형: 모범 답안과 직접 채점 버튼');
  await page.click(`.q[data-qid="${essays[0]}"] [data-self="1"]`); await sleep(100);
  await page.click(`.q[data-qid="${essays[1]}"] [data-self="0"]`); await sleep(100);
  await page.click(`.q[data-qid="${wrongOnes[0]}"] [data-self="1"]`); await sleep(100);
  const pr2 = await page.$eval('#mockResult', e => e.textContent);
  ps = await store();
  ok(pr2.includes('점수 80점') && !pr2.includes('아직 채점하지') && ps.pmocks.length === 1 && ps.pmocks[0].score === 80 && ps.pmocks[0].pend === 0 && ps.pmocks[0].right === 16, '직접 채점·정정 → 점수와 기록이 함께 바뀜(80점) ' + JSON.stringify(ps.pmocks[0]));
  ok(!ps.wrong[wrongOnes[0]] && ps.wrong[essays[1]] && ps.stats[wrongOnes[0]].w === 0, '정정한 문제는 오답노트에서 빠지고 틀렸음 고른 약술형은 들어감');
  ok(await page.$eval(`.q[data-qid="${wrongOnes[0]}"] [data-self="1"]`, b => b.getAttribute('aria-pressed')) === 'true', '고른 채점 버튼 표시(aria-pressed)');
  await shot('11-pmock-result');
  // 여러 칸 문제: 한 칸을 틀림으로 고치면 그 칸만큼 점수가 빠지고(소수 첫째 자리까지 표시), 총점은 버림한다. 되돌리면 그대로
  {
    const m = multis[0], n = QBY[m].parts.length, at = '.q[data-qid="' + m + '"] ', got = Math.round(5 * (n - 1) / n * 10) / 10;
    await page.click(at + '[data-fix="0"]'); await sleep(80);
    let now = await store();
    ok(await page.$eval(at + '.verdict', e => e.textContent) === '부분 점수 · ' + got + '점' && now.pmocks[0].score === Math.floor(75 + 5 * (n - 1) / n) && now.wrong[m], '여러 칸 문제의 부분 점수 ' + got);
    await page.click(at + '[data-fix="0"]'); await sleep(80);
    now = await store();
    ok(now.pmocks[0].score === 80 && !now.wrong[m], '고친 칸을 되돌리면 점수와 기록도 그대로');
  }
  // 전에 풀어 본 문제의 직접 채점을 여러 번 바꿔도 횟수가 쌓이지 않음 + 약술형을 채점하지 않고 떠날 때 확인
  await page.click('#newMock'); await sleep(200);
  const pq2 = await page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
  const again = pq2.find(x => QBY[x].type === 'short'), es2 = pq2.filter(x => QBY[x].type === 'essay');
  await page.evaluate(q => { IPEStore.get().stats[q] = { c: 5, w: 0, s: 5, t: 1 }; }, again);
  await page.type(`.q[data-qid="${es2[0]}"] textarea`, '답안');
  await page.click('#submitMock'); await sleep(300);
  for (const v of [1, 0, 1, 0]) { await page.click(`.q[data-qid="${again}"] [data-self="${v}"]`); await sleep(40); }
  const ast = (await store()).stats[again];
  ok(ast.c === 5 && ast.w === 1, '직접 채점을 여러 번 바꿔도 마지막 선택만 기록 ' + JSON.stringify(ast));
  dialogMode = 'dismiss'; dialogs.length = 0;
  await go('#/');
  ok(dialogs.some(d => d.includes('약술형 1문제를 아직')) && await page.evaluate(() => location.hash) === '#/pmock' && !!(await page.$('#mockResult .result')), '약술형 채점이 남았으면 떠날 때 확인, 취소하면 채점 화면 유지');
  dialogMode = 'accept';
  await page.click(`.q[data-qid="${es2[0]}"] [data-self="0"]`); await sleep(60);
  dialogs.length = 0; await go('#/');
  ok(!dialogs.length && await page.evaluate(() => location.hash) === '#/', '모두 채점하면 확인 없이 이동');
  await page.evaluate(() => { IPEStore.get().pmocks.pop(); });   // 아래 기록 수 확인에 섞이지 않게
  // 열기만 한 새 모의고사는 저장하지 않고, 떠날 때도 묻지 않음
  await go('#/pmock');
  ok(!(await store()).drafts.pmock, '열기만 한 모의고사는 저장하지 않음');
  dialogs.length = 0; await go('#/');
  ok(!dialogs.length, '손대지 않은 모의고사는 확인 없이 나감');
  // 시계가 빠른 기기에서 온 지운 기록이 있어도 새로 푸는 모의고사가 지워지지 않음
  await page.evaluate(() => { IPEStore.get().del['drafts:pmock'] = Date.now() + 600000; });
  await go('#/pmock'); await page.type('.q input', 'a'); await draftHas('"a"');
  ok(await page.evaluate(() => !!IPESync.merge(IPEStore.get(), { del: { 'drafts:pmock': Date.now() + 590000 } }).drafts.pmock), '기기 시계가 달라도 새 모의고사 유지');
  // 시간 종료 → 자동 제출, 미응답은 0점
  await go('#/'); await page.evaluate(() => { IPEStore.get().drafts.pmock.left = 1500; }); await go('#/pmock'); await sleep(2600);
  const pr3 = await page.$eval('#mockResult', e => e.textContent);
  ok(pr3.includes('시간이 끝나 자동으로 제출') && pr3.includes('점수 0점') && pr3.includes('불합격') && (await store()).pmocks.length === 2, '실기: 시간 종료 → 자동 제출, 미응답 0점');
  await go('#/');
  ok(await page.$eval('.stats', e => e.textContent.includes('실기 모의고사 기록') && e.textContent.includes('최고 80점')), '처음 화면에 실기 모의고사 기록');
  // D-day를 실기로 정하면 실기 모의고사 추이
  await page.click('#ddayEdit'); await page.select('#ddayForm select', '실기');
  await page.$eval('#ddayForm input[type=date]', e => { e.value = '2027-07-01'; });
  await page.click('#ddayForm button[type=submit]'); await sleep(150);
  ok((await page.$eval('#dday', e => e.textContent)).includes('최근 실기 모의고사 2회 평균 40점'), 'D-day 실기: 실기 모의고사 추이 ' + (await page.$eval('#dday', e => e.textContent)).slice(0, 80));

  }
  if (!PART || PART === '3') {
  await page.evaluate(() => localStorage.clear()); await page.reload(); await sleep(300);
  await page.evaluate(() => { IPEStore.get().prefs.examDate = { v: '2027-07-01', kind: '실기', t: Date.now() }; });
  for (const pid of ['s1-1-1', 's2-1-1']) {   // 시험일과 오답 6개를 만들고 시작
    await go('#/p/' + pid);
    await page.evaluate(ans => [...document.querySelectorAll('.q')].filter(q => q.querySelector('.opts button')).slice(0, 3).forEach(q => [...q.querySelectorAll('.opts button')].find(b => +b.dataset.i !== ans[q.dataset.qid]).click()), ansOf);
  }
  await go('#/');
  // ---- 오늘 복습할 오답: 연속 정답 0·1·2번이면 마지막으로 푼 날부터 1·3·7일 뒤
  const wAll = Object.keys((await store()).wrong);
  ok(await page.$eval('#review', e => /오늘 복습할 오답이 없습니다.*다음 복습은 내일 \d+문제/.test(e.textContent)), '오늘 푼 오답뿐이면 다음 복습 날과 문제 수 안내');
  const old3 = wAll.slice(0, 3);
  await page.evaluate(ids => { const s = JSON.parse(localStorage.getItem('ipe2027-study-v1')); const t = Date.now() - 5 * 86400000; ids.forEach((k, i) => { s.wrong[k].t = t - i * 86400000; if (s.stats[k]) s.stats[k].t = t - i * 86400000; }); localStorage.setItem('ipe2027-study-v1', JSON.stringify(s)); }, old3);
  await page.reload(); await sleep(300);
  ok(await page.$eval('#review .review-n', e => e.textContent) === '3' && (await page.$eval('#review', e => e.textContent)).includes('7일 전'), '처음 화면: 복습할 오답 3개 · 가장 오래된 날');
  await page.click('#review a.btn'); await sleep(200);
  const dueIds = await page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
  ok(await page.evaluate(() => location.hash) === '#/wrong/due' && dueIds.join() === [...old3].reverse().join(), '바로 풀기 → 오래된 순서로 3문제 ' + JSON.stringify(dueIds));
  ok(await page.$eval('.drill-areas a.on', a => a.textContent.includes('오늘 복습')), '오답노트에 "오늘 복습" 칩');

  const step = await page.evaluate(ids => {
    const s = IPEStore.get(), keep = JSON.stringify([s.wrong, s.stats]), out = [];
    // 날짜로 센다: 어젯밤 늦게 푼 것도 오늘 복습에 나온다
    const at = n => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 23, 59).getTime(); };
    for (const [st, n] of [[0, 1], [1, 2], [1, 3], [2, 6], [2, 7]]) {
      Object.keys(s.wrong).forEach(k => delete s.wrong[k]);
      s.wrong[ids[0]] = { t: at(n) }; s.stats[ids[0]] = { c: st, w: 1, s: st, t: at(n) };
      location.hash = '#/wrong'; window.dispatchEvent(new Event('hashchange')); location.hash = '#/wrong/due'; window.dispatchEvent(new Event('hashchange'));
      out.push(document.querySelectorAll('.q').length);
    }
    const [w, t] = JSON.parse(keep); Object.keys(s.wrong).forEach(k => delete s.wrong[k]); Object.assign(s.wrong, w); s.stats[ids[0]] = t[ids[0]];
    return out;
  }, old3);
  ok(step.join() === '1,0,1,0,1', '복습 간격 1일 → 3일 → 7일(날짜 기준) ' + step);

  // ---- 필기 모의고사 출제: 주요항목마다 고르게, 안 푼 문제 → 오래전에 푼 문제 순
  await go('#/');
  const poolOf = {}; QS.filter(q => q.sid !== 'p' && q.o).forEach(q => { const g = q.pid.split('-').slice(0, 2).join('-'); (poolOf[q.sid] = poolOf[q.sid] || {}); (poolOf[q.sid][g] = poolOf[q.sid][g] || []).push(q.id); });
  const keepStats = await page.evaluate(ids => { const s = IPEStore.get(), k = JSON.stringify(s.stats); delete s.drafts.mock; ids.forEach((q, i) => { if (i % 10) s.stats[q] = { c: 1, w: 0, s: 1, t: 1e12 + (i * 7919 % 1000) * 1e6 }; else delete s.stats[q]; }); return k; }, Object.values(poolOf).flatMap(x => Object.values(x).flat()));
  const badMock = [], spread = new Set();
  for (let r = 0; r < 4; r++) {
    await go('#/mock');
    const { ids, st } = await page.evaluate(() => ({ ids: [...document.querySelectorAll('.q')].map(q => q.dataset.qid), st: IPEStore.get().stats }));
    const got = new Set(ids), rank = q => st[q] ? st[q].t : 0;
    if (ids.length !== 80 || got.size !== 80) badMock.push('문제 수 ' + ids.length);
    for (const sid in poolOf) {
      const all = Object.values(poolOf[sid]).flat().length;
      for (const g in poolOf[sid]) {
        const P = poolOf[sid][g], inn = P.filter(q => got.has(q)), out = P.filter(q => !got.has(q)), want = 20 * P.length / all;
        if (Math.abs(inn.length - want) >= 1) badMock.push(`${g} ${inn.length}문제(기대 ${want.toFixed(1)})`);
        if (inn.length && out.length && Math.max(...inn.map(rank)) > Math.min(...out.map(rank))) badMock.push(g + ' 푼 문제가 먼저 나옴');
      }
    }
    spread.add(ids.join()); await go('#/');
  }
  ok(!badMock.length && spread.size > 1, '모의고사: 주요항목 비율대로, 안 푼 문제 → 오래된 문제 순 ' + badMock.slice(0, 4).join(' | '));

  // ---- 필기 랜덤 풀기: 과목·약한 세부항목
  await go('#/practice');
  const pr = () => page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
  let pi = await pr();
  ok(pi.length === 20 && new Set(pi).size === 20 && pi.every(x => /^s[1-4]-/.test(x)), '필기 랜덤 20문제');
  ok(await page.evaluate(ids => ids.every(q => !IPEStore.get().stats[q]), pi), '안 푼 문제가 남아 있으면 안 푼 문제만 나옴');
  ok((await page.$$eval('.drill-areas a', as => as.map(a => a.getAttribute('href').split('/').pop()))).join() === 'all,s1,s2,s3,s4,weak' && /안 푼 문제 \d+개/.test(await page.$eval('.page .lead', e => e.textContent)), '전체·과목·약한 세부항목 고르기, 남은 문제 수');
  await go('#/practice/s2'); pi = await pr();
  ok(pi.length === 20 && pi.every(x => x.startsWith('s2-')) && await page.$eval('.drill-areas a.on', a => a.getAttribute('href')) === '#/practice/s2', '과목을 고르면 그 과목만');
  await page.click('#again'); await sleep(80); const pi2 = await pr();
  ok(pi2.every(x => x.startsWith('s2-')) && pi2.length === 20, '다시 뽑기도 같은 과목');
  await go('#/practice/weak');
  ok(/약한 세부항목이 아직 없습니다/.test(await page.$eval('.page', e => e.textContent)) && !(await pr()).length, '약한 세부항목이 없으면 안내');
  await go('#/practice/nope');
  ok(await page.$eval('.drill-areas a.on', a => a.getAttribute('href')) === '#/practice/all', '없는 과목 → 전체');
  await go('#/');
  await page.evaluate(() => { const s = IPEStore.get(); for (const p of ['s3-2-1', 's1-1-1', 'p-3-1']) for (let i = 0; i < 4; i++) s.stats[p + '#' + i] = { c: 0, w: 9, s: 0, t: 1 }; });
  await go('#/practice/weak'); pi = await pr();
  ok(pi.length > 0 && pi.every(x => /^(s3-2-1|s1-1-1)#/.test(x)) && pi.some(x => x.startsWith('s3-2-1#')) && pi.some(x => x.startsWith('s1-1-1#')), '약한 세부항목만(실기 제외), 항목마다 섞여 나옴 ' + pi.length);
  await go('#/');
  ok(!!(await page.$('.stats a[href="#/practice/weak"]')) && !!(await page.$('.sidebar a[href="#/practice"]')), '처음 화면 약한 세부항목과 목차에서 들어가기');
  await page.evaluate(k => { const s = IPEStore.get(), old = JSON.parse(k); Object.keys(s.stats).forEach(q => delete s.stats[q]); Object.assign(s.stats, old); }, keepStats);

  // ---- 오답노트 인쇄·PDF
  await go('#/wrong');
  const wN = (await page.$$('.q')).length;
  await page.click('a[href="#/wrong/print"]'); await sleep(200);
  ok((await page.$$('.ps-item')).length === wN && await page.$$eval('.ps-item', els => els.every(e => getComputedStyle(e.querySelector('.ps-ans')).display !== 'none')), `인쇄 화면: 오답 ${wN}문제, 정답·해설 펼침`);
  const cv = () => page.$eval('.ps-item', e => getComputedStyle(e).contentVisibility), onScreen = await cv(); await page.emulateMediaType('print'); const onPaper = await cv(); await page.emulateMediaType(null);
  ok(onScreen === 'auto' && onPaper === 'visible', '화면에서만 화면 밖 문제를 나중에 그림(인쇄에는 모두 그림) ' + onScreen + '/' + onPaper);
  ok(await page.$$eval('.ps-item', els => els.filter(e => e.querySelector('.ps-opts')).every(e => e.querySelectorAll('.ps-correct').length === 1)), '객관식은 정답 보기 표시');
  await page.click('#printSep'); await sleep(80);
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('.ps-ans')).display === 'none' && getComputedStyle(document.querySelector('.ps-key')).display !== 'none' && document.querySelectorAll('.ps-key li').length === document.querySelectorAll('.ps-item').length), '문제지 모드: 정답은 맨 뒤 정답표로');
  await page.click('#themeBtn'); await sleep(50);
  await page.emulateMediaType('print');
  const pv = await page.evaluate(() => ({ dark: ['--hl', '--bad-soft', '--ok-soft', '--blue-soft', '--code-bg'].filter(v => { const h = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); return parseInt(h.slice(1, 3), 16) < 0x80; }).length, tools: getComputedStyle(document.querySelector('.print-tools')).display, top: getComputedStyle(document.querySelector('.topbar')).display, foot: getComputedStyle(document.getElementById('siteFoot')).display, bg: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.querySelector('.ps-q')).color }));
  ok(pv.tools === 'none' && pv.top === 'none' && pv.foot === 'none' && pv.bg === 'rgb(255, 255, 255)' && pv.ink === 'rgb(0, 0, 0)' && pv.dark === 0, '인쇄: 도구·상단바·아래쪽 숨김, 어두운 모드여도 흰 바탕 ' + JSON.stringify(pv));
  await page.emulateMediaType('screen');
  await page.click('#themeBtn'); await sleep(50);
  await page.click('#printSep'); await sleep(50);
  await go('#/wrong/print/s1');
  ok(await page.$$eval('.ps-src', es => es.length > 0 && es.every(e => /^1\./.test(e.textContent))) && (await page.$eval('.print-sheet h1', e => e.textContent)) === '오답노트 · 1과목', '과목별 인쇄 ' );
  await shot('12-wrong-print');

  // ---- 버전·변경 내역
  const ver = await page.evaluate(() => IPE_CHANGES[0].v);
  ok((await page.$eval('#siteFoot', e => e.textContent)).includes('버전 ' + ver), '화면 아래 버전 표시 ' + ver);
  await page.click('#siteFoot a[href="#/changes"]'); await sleep(150);
  ok((await page.$$('.changes h2')).length === await page.evaluate(() => IPE_CHANGES.length), '변경 내역 화면');
  await page.evaluate(() => localStorage.setItem('ipe2027-seen-version', '2000.01.01')); await page.reload(); await sleep(300);
  ok((await page.$eval('#toast', e => e.textContent)).includes('새 버전(' + ver + ')') && await page.evaluate(() => localStorage.getItem('ipe2027-seen-version')) === ver, '새 버전으로 처음 열면 한 번 알림');
  await page.click('#toast .toast-btn'); await sleep(150);
  ok(await page.evaluate(() => location.hash) === '#/changes', '알림의 "바뀐 내용" → 변경 내역');
  await page.reload(); await sleep(300);
  ok(!(await page.$eval('#toast', e => e.classList.contains('show')).catch(() => false)), '같은 버전이면 다시 알리지 않음');

  // ---- 접근성: 내 문제 탭 키보드 이동
  await go('#/mine');
  await page.focus('#mtab-text'); await page.keyboard.press('ArrowRight'); await sleep(50);
  const tb = await page.evaluate(() => ({ f: document.activeElement.id, sel: document.getElementById('mtab-json').getAttribute('aria-selected'), pane: !document.getElementById('mpane-json').hidden, ti: [...document.querySelectorAll('.mine-tab')].map(t => t.tabIndex).join(), ctl: document.getElementById('mtab-json').getAttribute('aria-controls') }));
  ok(tb.f === 'mtab-json' && tb.sel === 'true' && tb.pane && tb.ti === '-1,0,-1' && tb.ctl === 'mpane-json', '내 문제 탭: → 키로 다음 탭, aria-controls·tabindex ' + JSON.stringify(tb));
  await page.keyboard.press('End'); await sleep(50);
  await page.keyboard.press('ArrowRight'); await sleep(50);
  ok(await page.evaluate(() => document.activeElement.id === 'mtab-text' && !document.getElementById('mpane-text').hidden), 'End → 마지막, → 다시 처음으로');
  ok(await page.$eval('#mpane-text', e => e.getAttribute('role') === 'tabpanel' && e.getAttribute('aria-labelledby') === 'mtab-text'), '탭 내용에 role·이름 연결');

  // ---- 실기 영역별
  await go('#/drill');
  ok((await page.$$('.q')).length === 20 && await page.$$eval('.q', qs => qs.every(q => q.dataset.qid.startsWith('p-'))), '실기 랜덤 20문제');
  const areaRe = { code: /^p-3-/, c: /^p-3-1#/, java: /^p-3-2#/, py: /^p-3-3#/, sql: /^p-4-/, key: /^p-(1-|2-|5-1#|5-2#|5-4#)/, essay: /^p-5-3#/ };
  const cnt = await page.$$eval('.drill-areas a', as => Object.fromEntries(as.map(a => [a.getAttribute('href').split('/').pop(), +a.querySelector('.n').textContent])));
  ok(cnt.all === QS.filter(q => q.sid === 'p').length && cnt.code + cnt.sql + cnt.key + cnt.essay === cnt.all && cnt.c + cnt.java + cnt.py === cnt.code, '영역 칩 개수 ' + JSON.stringify(cnt));
  for (const [id, rx] of Object.entries(areaRe)) {
    await go('#/drill/' + id);
    const ids = await page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
    ok(ids.length === Math.min(20, cnt[id]) && ids.every(x => rx.test(x)) && await page.$eval('.drill-areas a.on', a => a.getAttribute('href')) === '#/drill/' + id, `영역 ${id}: ${ids.length}문제`);
  }
  await go('#/drill/sql'); await page.click('#again'); await sleep(80);
  ok(await page.$$eval('.q', qs => qs.every(q => /^p-4-/.test(q.dataset.qid))), '다시 뽑기도 같은 영역');
  await go('#/drill/nope');
  ok(await page.$eval('.drill-areas a.on', a => a.getAttribute('href')) === '#/drill/all', '없는 영역 → 전체');

  // ---- 단답 채점: 소수점·부호가 다르면 오답, 용어 뒤에 갈래 이름을 붙여도 정답
  const short = async (qid, v) => { await page.$eval(`.q[data-qid="${qid}"] input`, (e, v) => { e.value = v; }, v); await page.click(`.q[data-qid="${qid}"] button[type=submit]`); await sleep(60); return page.$eval(`.q[data-qid="${qid}"] .verdict`, e => e.textContent); };
  await go('#/p/p-3-2');
  ok(await short('p-3-2#5', '190') === '오답' && await short('p-3-2#5', '19.0') === '정답', '단답: 19.0의 소수점을 빼면 오답');
  ok(await short('p-3-2#23', '10 2 6 odd') === '오답' && await short('p-3-2#23', '10 2 -6 odd') === '정답', '단답: 음수 부호를 빼면 오답');
  ok(/띄어쓰기까지/.test(await page.$eval('.q[data-qid="p-3-2#5"] input', e => e.placeholder)), '코드 출력 문제는 띄어쓰기까지 쓰라고 안내');
  await go('#/p/p-3-1');
  ok(await short('p-3-1#37', 'gisa2027 note 4') === '오답' && /대소문자가 다릅니다/.test(await page.$eval('.q[data-qid="p-3-1#37"] .explain', e => e.textContent)) && await short('p-3-1#37', 'gISA2027 nOTE 4') === '정답', '단답: 출력의 대소문자가 다르면 오답이고 이유를 알림');
  await go('#/p/p-5-1');
  ok(!/띄어쓰기/.test(await page.$eval('.q[data-qid="p-5-1#1"] input', e => e.placeholder)), '용어 문제의 안내는 그대로');
  for (const [qid, vs] of [['p-5-1#1', ['싱글톤 패턴', '싱글턴']], ['p-5-1#0', ['옵저버 패턴', '옵서버']], ['p-5-1#5', ['경곗값 분석']]]) for (const v of vs) ok(await short(qid, v) === '정답', `단답: "${v}" 인정`);
  await go('#/p/p-5-2');
  for (const [qid, v] of [['p-5-2#0', '랜드 공격'], ['p-5-2#17', '워터링 홀 공격'], ['p-5-2#11', '네트워크층']]) ok(await short(qid, v) === '정답', `단답: "${v}" 인정`);

  // ---- 검색
  await page.type('#searchInput', '응집도'); await page.keyboard.press('Enter'); await sleep(150);
  const hits = (await page.$$('.search-hit')).length, hl = (await page.$$('.search-hit mark.hl')).length;
  ok(hits > 0 && hl >= hits, `검색 "응집도" ${hits}건`);
  await go('#/search/' + encodeURIComponent('없는단어xyz'));
  ok(!!(await page.$('.empty')), '검색 결과 없음 안내');
  // 띄어쓰기·같은 뜻의 다른 말·문제에만 나오는 말도 찾는다
  const find = async w => { await go('#/search/' + encodeURIComponent(w)); return page.$$eval('.search-hit', hs => hs.map(h => ({ href: h.getAttribute('href'), mark: [...h.querySelectorAll('mark.hl')].map(m => m.textContent), t: h.textContent }))); };
  for (const [w, id, mark] of [['회귀테스트', 's1-8-1', /회귀 테스트/], ['SQL 인젝션', 's4-2-1', /삽입|Injection/i], ['스머프', 's4-3-1', /Smurf/i], ['벨-라파둘라', 's2-2-2', /라파듈라/], ['라운드로빈', 's3-3-1', /라운드 로빈/]]) {
    const r = await find(w), h = r.find(x => x.mark.some(m => mark.test(m)));
    ok(r.length && h, `검색 "${w}" ${r.length}건, 찾은 말 강조 ` + JSON.stringify((r[0] || {}).mark));
  }
  const norm1 = await find('정규화');
  ok(norm1.length > 1 && /정규화/.test(norm1[0].t), '검색 "정규화" ' + norm1.length + '건');
  const dp = await find('객체지향 설계');
  ok(dp[0] && dp[0].href === '#/p/s1-3-2', '제목이 맞는 페이지가 맨 위 ' + JSON.stringify(dp.slice(0, 2).map(x => x.href)));
  const only = await find('kpaBSDlicense없음'); ok(!only.length, '없는 말은 0건');
  const qonly = await find('감성공학 접근 방법 중');
  ok(qonly.some(x => x.href === '#/p/s1-2-2' && /연습문제 \d+개/.test(x.t)), '문제에만 나오는 글은 연습문제로 표시 ' + JSON.stringify(qonly.map(x => x.t.slice(0, 80))));
  ok(!(await find('-')).length && !(await find(' ')).length, '기호나 빈칸만 찾으면 0건');
  await go('#/search/%E0%A4%A');
  ok(!!(await page.$('.page h1')), '깨진 검색 주소도 오류 없이 표시');

  // ---- 휴대폰: 검색칸을 누르면 넓어지고, 찾은 뒤에는 돌아온다
  for (const w of [390, 320]) {
    await page.setViewport({ width: w, height: 800 }); await go('#/');
    const sw = () => page.$eval('#searchInput', e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { w: Math.round(r.width), top: t === e, over: document.documentElement.scrollWidth > innerWidth }; });
    const rest = await sw(); await page.click('#searchInput'); await sleep(80); const open = await sw();
    await page.$eval('#searchInput', e => { e.value = ''; }); await page.keyboard.type('LRU'); await page.keyboard.press('Enter'); await sleep(150); const after = await sw();
    ok(open.w >= w - 60 && open.top && !open.over && after.w === rest.w && !!(await page.$('.search-hit')), `검색칸 ${w}px: 누르면 넓어지고 찾은 뒤 돌아옴 ` + JSON.stringify([rest, open, after]));
  }
  await page.$eval('#searchInput', e => { e.value = ''; });
  await page.setViewport({ width: 1280, height: 900 });

  // ---- 화면마다 다른 제목, 옆으로 넘치는 코드 상자는 키보드로 밀 수 있음
  const titles = [];
  for (const h of ['#/', '#/p/s1-3-2', '#/wrong', '#/practice', '#/changes', '#/search/ERD']) { await go(h); titles.push(await page.title()); }
  ok(titles[0] === '정보처리기사 2027 학습노트' && /1\.3\.2 객체지향 설계/.test(titles[1]) && /오답노트/.test(titles[2]) && /ERD/.test(titles[5]) && titles.every(t => /정보처리기사 2027 학습노트$/.test(t)) && new Set(titles).size === titles.length, '화면마다 다른 제목 ' + JSON.stringify(titles));
  await page.setViewport({ width: 390, height: 800 }); await go('#/p/p-3-2');
  const pres = await page.$$eval('pre.code', ps => ps.filter(p => p.offsetParent).map(p => [p.scrollWidth > p.clientWidth, p.tabIndex === 0 && !!p.getAttribute('aria-label')]));
  ok(pres.some(p => p[0]) && pres.every(p => p[0] === p[1]), '넘치는 코드 상자만 초점을 받음 ' + pres.filter(p => p[0]).length + '/' + pres.length);
  await page.setViewport({ width: 1280, height: 900 });

  // ---- 숫자 보기는 크기순, 인쇄 화면의 번호도 같음
  await go('#/p/s3-2-1');
  const numOpts = await page.$eval('.q[data-qid="s3-2-1#5"]', q => [...q.querySelectorAll('.opts button')].map(b => +b.lastElementChild.textContent));
  ok(numOpts.length === 4 && numOpts.every((v, i) => !i || v > numOpts[i - 1]), '숫자 보기는 크기순 ' + numOpts);
  await page.evaluate(() => { const s = IPEStore.get(); s.wrong['s3-2-1#5'] = { t: Date.now() }; });
  await go('#/wrong/print');
  const pOpts = await page.$$eval('.ps-item', is => is.filter(i => /정점이 6개인 무방향/.test(i.textContent)).map(i => ({ o: [...i.querySelectorAll('.ps-opts li')].map(l => +l.lastChild.textContent), a: i.querySelector('.ps-ans').textContent.slice(0, 8) }))[0]);
  ok(pOpts && pOpts.o.join() === numOpts.join() && pOpts.a.includes('①②③④'[numOpts.indexOf(15)] + ' 15'), '인쇄 화면의 숫자 보기 번호가 화면과 같음 ' + JSON.stringify(pOpts));
  await page.evaluate(() => { delete IPEStore.get().wrong['s3-2-1#5']; });

  // ---- 다크 모드
  await go('#/p/p-3-1');
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.click('#themeBtn'); await sleep(80);
  const dark = await page.evaluate(() => ({ t: document.documentElement.getAttribute('data-theme'), bg: getComputedStyle(document.body).backgroundColor, saved: localStorage.getItem('ipe2027-theme') }));
  ok(dark.t === 'dark' && dark.saved === 'dark' && dark.bg !== lightBg, '다크 모드 전환·저장');
  await page.reload(); await sleep(300);
  ok(await page.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'dark', '새로고침해도 다크 모드 유지');
  // 진한 배경 버튼의 글자와 배경이 충분히 다른지(대비 3:1 이상)
  const contrast = await page.evaluate(() => {
    const L = c => { const v = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(x => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = el => { const s = getComputedStyle(el); const a = L(s.color), b = L(s.backgroundColor); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
    return { primary: ratio(document.getElementById('doneBtn')), body: ratio(document.body), badge: ratio(document.getElementById('wrongCount')) };
  });
  ok(contrast.primary >= 3 && contrast.body >= 7 && contrast.badge >= 3, '다크 모드 글자 대비 ' + JSON.stringify(contrast));
  await shot('07-dark-page');
  // 새로 넣은 요소(D-day·복습 숫자, 다시 볼 문제 표시, 직접 채점 표시, 안내 버튼)의 글자 대비: 밝은·어두운 화면 모두 4.5:1 이상
  const newContrast = async () => { await go('#/'); return page.evaluate(() => {
    const L = c => { const v = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(x => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const r = (fg, bg) => { const a = L(fg), b = L(bg); return Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 10) / 10; };
    const surf = getComputedStyle(document.querySelector('.review')).backgroundColor;
    const tmp = document.createElement('div'); tmp.innerHTML = '<button class="flag" aria-pressed="true">x</button><span class="explain"><span class="verdict pend">x</span></span>'; tmp.style.background = surf; document.getElementById('main').appendChild(tmp);
    const t = document.getElementById('toast') || (() => { const x = document.createElement('div'); x.id = 'toast'; x.innerHTML = '<button class="toast-btn">x</button>'; document.body.appendChild(x); return x; })();
    const tb = t.querySelector('.toast-btn') || (() => { const b = document.createElement('button'); b.className = 'toast-btn'; t.appendChild(b); return b; })();
    const out = {
      dday: r(getComputedStyle(document.querySelector('.dday-n')).color, getComputedStyle(document.querySelector('.dday')).backgroundColor),
      review: r(getComputedStyle(document.querySelector('.review-n')).color, surf),
      flag: r(getComputedStyle(tmp.querySelector('.flag')).color, getComputedStyle(tmp.querySelector('.flag')).backgroundColor),
      pend: r(getComputedStyle(tmp.querySelector('.verdict')).color, surf),
      toast: r(getComputedStyle(t).color, getComputedStyle(t).backgroundColor),
      toastBtn: r(getComputedStyle(tb).color, getComputedStyle(tb).backgroundColor),
      foot: r(getComputedStyle(document.querySelector('#siteFoot a')).color, getComputedStyle(document.body).backgroundColor)
    };
    tmp.remove();
    return out;
  }); };
  const cd = await newContrast();
  ok(Object.values(cd).every(x => x >= 4.5), '어두운 화면: 새 요소 글자 대비 ' + JSON.stringify(cd));
  await page.click('#themeBtn'); await sleep(50);
  const cl = await newContrast();
  ok(Object.values(cl).every(x => x >= 4.5), '밝은 화면: 새 요소 글자 대비 ' + JSON.stringify(cl));
  await page.click('#themeBtn'); await sleep(50);
  await go('#/p/s1-1-1'); await page.evaluate(() => document.querySelector('.quiz').scrollIntoView()); await sleep(100); await shot('08-dark-quiz');
  await page.click('#themeBtn'); await sleep(50);

  // ---- 모바일: 목차 열기/닫기(바깥 누르기, Esc), 가로 넘침
  await page.setViewport({ width: 390, height: 800 });
  await go('#/p/s2-1-1'); await sleep(300);
  const vis = () => page.$eval('#sidebar', e => { const r = e.getBoundingClientRect(); return r.right > 10 && r.left < 380; });
  ok(!(await vis()), '모바일: 목차 기본 숨김');
  // 닫힌 목차의 링크에는 Tab이 들어가지 않는다(화면 밖이라 초점이 사라진 것처럼 보임). 열면 들어간다
  const tabIn = async n => { let c = 0; for (; n > 0; n--) { await page.keyboard.press('Tab'); if (await page.evaluate(() => !!document.activeElement.closest('#sidebar'))) c++; } return c; };
  await page.focus('#themeBtn'); ok(await tabIn(5) === 0 && await page.evaluate(() => !!document.activeElement.closest('#main')), '모바일: 닫힌 목차에는 Tab이 들어가지 않고 본문으로 감');
  await page.click('#menuBtn'); await sleep(350); await page.focus('#themeBtn'); ok(await tabIn(5) >= 4, '모바일: 열린 목차에는 Tab이 들어감');
  ok(await page.$eval('#sidebar', e => { const r = e.getBoundingClientRect(); return r.top === 56 && r.bottom === innerHeight; }), '모바일: 목차가 화면 아래 끝까지');
  await page.keyboard.press('Escape'); await sleep(350);
  await page.click('#menuBtn'); await sleep(350);
  ok(await vis() && await page.$eval('#menuBtn', b => b.getAttribute('aria-expanded')) === 'true' && await page.$eval('#backdrop', b => !b.hidden), '모바일: 목차 열기');
  await shot('09-mobile-drawer');
  await page.mouse.click(370, 400); await sleep(350);
  ok(!(await vis()) && await page.$eval('#backdrop', b => b.hidden), '모바일: 바깥 누르면 목차 닫힘');
  await page.click('#menuBtn'); await sleep(350); await page.keyboard.press('Escape'); await sleep(350);
  ok(!(await vis()), '모바일: Esc로 목차 닫힘');
  await page.click('#menuBtn'); await sleep(350);
  await page.click('#sidebar a[href="#/p/s2-1-2"]'); await sleep(400);
  ok(!(await vis()) && await page.evaluate(() => location.hash) === '#/p/s2-1-2', '모바일: 링크 누르면 이동·닫힘');
  const ov = [];
  for (const w of [390, 320]) {
    await page.setViewport({ width: w, height: 800 });
    for (const h of ['#/', '#/mock', '#/pmock', '#/wrong', '#/wrong/due', '#/wrong/print', '#/changes', '#/drill', '#/practice', '#/practice/weak', ...pageInfo.map(p => '#/p/' + p.id)]) {
      await go(h);
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) ov.push(w + ' ' + h);
    }
  }
  ok(!ov.length, '모바일 390/320px: 가로 넘침 없음 ' + JSON.stringify(ov.slice(0, 5)));
  await page.setViewport({ width: 390, height: 800 }); await go('#/mock'); await page.click('#gridBtn'); await sleep(100); await shot('10-mobile-mock-grid');
  await go('#/');

  // ---- 인쇄
  await page.setViewport({ width: 1280, height: 900 });
  await go('#/p/s3-1-1');
  await page.emulateMediaType('print');
  ok(await page.evaluate(() => getComputedStyle(document.getElementById('sidebar')).display === 'none' && getComputedStyle(document.querySelector('.topbar')).display === 'none'), '인쇄: 목차·상단바 숨김');
  await page.emulateMediaType('screen');

  }
  if (!PART || PART === '4') {
  await page.evaluate(() => localStorage.clear()); await page.reload(); await sleep(300);
  const pr = () => page.$$eval('.q', qs => qs.map(q => q.dataset.qid));
  // ---- 실기 랜덤·실기 모의고사도 안 푼 문제 → 오래전에 푼 문제 순
  const pIds = QS.filter(q => q.sid === 'p').map(q => q.id);
  const setSeen = (ids, unseen) => page.evaluate((ids, un) => { const s = IPEStore.get(); s.drafts.pmock = undefined; ids.forEach((q, i) => { s.stats[q] = un.includes(q) ? undefined : { c: 1, w: 0, s: 1, t: 1e12 + (i * 7919 % 1000) * 1e6 }; }); s.stats = JSON.parse(JSON.stringify(s.stats)); s.drafts = JSON.parse(JSON.stringify(s.drafts)); }, ids, unseen);
  const keepP = await page.evaluate(() => JSON.stringify(IPEStore.get().stats));
  const un20 = pIds.filter((q, i) => i % Math.floor(pIds.length / 20) === 0).slice(0, 20);
  await setSeen(pIds, un20);
  await go('#/drill'); const d1 = await pr();
  ok([...d1].sort().join() === [...un20].sort().join(), '실기 랜덤: 안 푼 20문제가 먼저 나옴 ' + d1.filter(q => un20.includes(q)).length + '/20');
  ok(/안 푼 문제 20개/.test(await page.$eval('.page .lead', e => e.textContent)), '실기 랜덤: 안 푼 문제 수 안내');
  await page.click('#again'); await sleep(80); const d2 = await pr();
  ok(d2.length === 20 && !d2.some(q => d1.includes(q)), '풀지 않고 "다른 문제 뽑기"를 눌러도 방금 본 문제는 다시 나오지 않음 ' + d2.filter(q => d1.includes(q)).length);
  await go('#/drill/essay'); const e1 = await pr(); await page.click('#again'); await sleep(80); const e2 = await pr();
  ok(e1.length === 20 && e2.length === 20 && e2.filter(q => !e1.includes(q)).length === Math.min(20, pIds.filter(q => q.startsWith('p-5-3#')).length - 20), '문제가 적은 영역도 못 본 문제부터 20문제');
  const areas = await page.evaluate(() => EXAM.pmock.plan.map(pl => [pl[1], EXAM.drillAreas.find(a => a.id === pl[0]).pre]));
  await setSeen(pIds, pIds.filter((q, i) => i % 10 === 0));
  const badP = [], roundP = new Set();
  for (let r = 0; r < 4; r++) {
    await go('#/pmock');
    const { ids, st } = await page.evaluate(() => ({ ids: [...document.querySelectorAll('.q')].map(q => q.dataset.qid), st: IPEStore.get().stats }));
    const rank = q => st[q] ? st[q].t : 0; roundP.add(ids.join());
    for (const [n, pre] of areas) {
      const P = QS.filter(q => q.sid === 'p' && q.type && pre.some(x => x.endsWith('-') ? q.pid.startsWith(x) : q.pid === x)).map(q => q.id), inn = P.filter(q => ids.includes(q)), out = P.filter(q => !ids.includes(q));
      if (inn.length !== n) badP.push(pre + ' ' + inn.length + '문제'); else if (Math.max(...inn.map(rank)) > Math.min(...out.map(rank))) badP.push(pre + ' 푼 문제가 먼저 나옴');
    }
    await go('#/');
  }
  ok(!badP.length && roundP.size > 1, '실기 모의고사: 영역마다 안 푼 문제 → 오래된 문제 순 ' + badP.slice(0, 4).join(' | '));
  await page.evaluate(k => { IPEStore.get().stats = JSON.parse(k); }, keepP);

  // ---- 부정형 문제: 묻는 말("아닌 것은?")에 밑줄. 설명에 들어간 부정어("후보키가 아닌 것을 제거한")와 단답에는 긋지 않는다
  const NEG = /(아닌|틀린|먼|않은|않는|없는) (것|경우)은\?/, neg = { hit: 0, miss: [], extra: [] };
  for (const p of pageInfo) {
    await go('#/p/' + p.id);
    const rows = await page.$$eval('.q', qs => qs.map(q => { const h = q.querySelector('.q-head > div'); return [q.dataset.qid, h.textContent, [...h.querySelectorAll('.neg')].map(x => [x.textContent, getComputedStyle(x).textDecorationLine])]; }));
    for (const [id, q, u] of rows) {
      const want = ansOf[id] !== undefined && q.match(NEG);
      if (!want) { if (u.length) neg.extra.push(id + ' ' + u); continue; }
      neg.hit++;
      if (u.length !== 1 || !u[0][0].endsWith(want[1]) || u[0][1] !== 'underline') neg.miss.push(id + ' ' + u);
    }
  }
  ok(neg.hit > 90 && !neg.miss.length && !neg.extra.length, `부정형 ${neg.hit}문제에 밑줄 ` + JSON.stringify([neg.miss.length, neg.miss.slice(0, 3), neg.extra.slice(0, 5)]));

  // ---- 오답이 많으면 20문제씩 보여 주기
  const keepW = await page.evaluate(() => JSON.stringify([IPEStore.get().wrong, IPEStore.get().stats]));
  const many = QS.filter(q => q.sid === 's1' && q.o).slice(0, 45).map(q => q.id);
  await page.evaluate(ids => { const s = IPEStore.get(); s.wrong = {}; ids.forEach(q => { s.wrong[q] = { t: Date.now() }; s.stats[q] = { c: 0, w: 1, s: 0, t: Date.now() }; }); }, many);
  await go('#/'); await go('#/wrong');
  const nums = () => page.$$eval('.q .n', es => es.map(e => parseInt(e.textContent)));
  const upTo = n => Array.from({ length: n }, (_, i) => i + 1).join();
  const moreT = () => page.$eval('#moreWrong', e => e.textContent).catch(() => '');
  ok((await nums()).join() === upTo(20) && /25문제/.test(await moreT()), '오답 45개: 처음에는 20문제와 "더 보기" ' + await moreT());
  ok(await page.$eval('.drill-areas a.on .n', e => e.textContent) === '45', '칩에는 전체 오답 수');
  if (await page.$('#moreWrong')) await page.click('#moreWrong');
  await sleep(80);
  ok((await nums()).join() === upTo(40) && /5문제/.test(await moreT()) && await page.evaluate(() => document.activeElement === document.querySelectorAll('.q')[20]), '더 보기: 번호가 이어지고 21번으로 초점 이동');
  if ((await nums()).length === 40) {
    // 새로 나온 문제도 한 번만 채점되고, 앞에서 푼 결과는 그대로 남는다
    const id21 = await page.$$eval('.q', qs => qs[20].dataset.qid);
    await page.evaluate((id, a) => [...document.querySelectorAll(`.q[data-qid="${id}"] .opts button`)].find(b => +b.dataset.i === a).click(), id21, ansOf[id21]); await sleep(40);
    ok((await store()).stats[id21].c === 1 && await page.$$eval('.q', qs => qs.every(q => q.querySelectorAll('.wrong-bar').length === 1)), '더 보기로 나온 문제도 한 번만 채점');
    await page.evaluate(() => { document.activeElement.blur(); const q = document.querySelectorAll('.q'); q[39].click(); q[39].scrollIntoView(); });
    await page.keyboard.press('j'); await sleep(80);
    ok((await nums()).join() === upTo(45) && !(await page.$('#moreWrong')) && await page.$eval('.q.cur .n', e => e.textContent) === '41.' && await page.$eval(`.q[data-qid="${id21}"] .explain`, e => !e.hidden), '마지막 문제에서 J: 나머지를 보여 주고 41번으로 이동, 푼 결과는 유지');
  } else ok(false, '더 보기로 나온 문제 채점·키보드');
  await page.select('#wrongSort', 'many'); await sleep(80);
  ok((await nums()).join() === upTo(20), '정렬을 바꾸면 처음 20문제부터');
  await page.select('#wrongSort', 'std'); await sleep(80);
  await go('#/wrong/print');
  ok((await page.$$('.ps-item')).length === 45 && await page.$$eval('.ps-q', es => { const n = es.filter(e => /(아닌|틀린|먼|않은|않는) 것은\?/.test(e.textContent)); return n.length > 0 && n.every(e => e.querySelector('.neg')); }), '인쇄 화면은 오답 전체, 부정어 밑줄도 같음');
  await go('#/');
  await page.evaluate(k => { const s = IPEStore.get(), v = JSON.parse(k); s.wrong = v[0]; s.stats = v[1]; }, keepW);

  // ---- 휴대폰: 입력칸 글자가 16px보다 작으면 iPhone Safari가 누를 때 화면을 확대한다
  await page.setViewport({ width: 390, height: 800 });
  const small = new Set(); let fields = 0;
  for (const h of ['#/', '#/wrong', '#/mine', '#/pmock', '#/drill/essay', '#/p/p-3-1', '#/p/p-5-1']) {
    await go(h);
    const r = await page.$$eval('input, select, textarea', es => es.filter(e => !/^(checkbox|radio|file)$/.test(e.type)).map(e => [e.tagName + (e.id || e.name || e.className), parseFloat(getComputedStyle(e).fontSize)]));
    fields += r.length; r.filter(x => x[1] < 16).forEach(x => small.add(h + ' ' + x));
  }
  ok(fields > 40 && !small.size, '휴대폰 입력칸 글자 16px 이상 ' + JSON.stringify([fields, small.size, [...small].slice(0, 3)]));
  await go('#/'); await page.setViewport({ width: 1280, height: 900 });

  }
  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close();
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
