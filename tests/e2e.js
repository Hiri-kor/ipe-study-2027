// 브라우저 전체 동작 테스트 (index.html을 파일로 연다)
// 사용: node tests/e2e.js [스크린샷 폴더]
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
  const badge = async () => +(await page.$eval('#wrongCount', e => e.textContent));

  await page.goto(fileUrl()); await sleep(400);
  await page.evaluate(() => localStorage.clear()); await page.reload(); await sleep(400);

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
  await go('#/'); await go('#/p/s1-1-1'); await pickMC(q0, a0);
  ok(await badge() === 1 && (await page.$eval(`.q[data-qid="${q0}"] .explain`, e => e.textContent)).includes('연속 정답 1/2'), '1번 맞힘 → 오답노트에 남고 1/2 안내');
  await go('#/'); await go('#/p/s1-1-1'); await pickMC(q0, a0);
  ok(await badge() === 0 && (await page.$eval(`.q[data-qid="${q0}"] .explain`, e => e.textContent)).includes('2번 연속 맞혀서'), '2번 연속 맞힘 → 자동으로 빠짐');
  const st0 = (await store()).stats[q0];
  ok(st0 && st0.c === 2 && st0.w === 1 && st0.s === 2, '풀이 통계 기록 ' + JSON.stringify(st0));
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
  await go('#/p/' + sq.pid);
  await page.focus(ssel + ' input'); await page.keyboard.type('12');
  ok(await page.$eval(ssel + ' input', e => e.value) === '12' && await page.$eval(ssel + ' .explain', e => e.hidden), '입력칸에서는 숫자키가 그대로 입력됨');

  // ---- 처음 화면 통계
  await go('#/');
  const stat = await page.$eval('.stats', e => ({ rows: e.querySelectorAll('tbody tr').length, txt: e.textContent }));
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
  ok(await page.$eval('.wrong-bar', e => /틀린 횟수 \d+회 · 연속 정답 \d\/2/.test(e.textContent)), '문제마다 틀린 횟수·연속 정답');
  await page.select('#wrongSort', 'shuffle'); await sleep(80);
  ok(!!(await page.$('#wrongReshuffle')) && (await page.$$('.q')).length === wn, '섞어서 풀기 전환');
  await page.select('#wrongSort', 'many'); await sleep(80);
  ok(await page.$$eval('.wrong-bar .muted', els => { const w = els.map(e => +e.textContent.match(/틀린 횟수 (\d+)회/)[1]); return w.every((x, i) => i === 0 || w[i - 1] >= x); }), '많이 틀린 문제 먼저 정렬');
  await page.select('#wrongSort', 'std'); await sleep(80);
  await shot('03-wrong');
  await page.click('.q .btn.ok'); await sleep(80);
  ok((await page.$$('.q')).length === wn - 1 && await badge() === wn - 1, '오답노트에서 빼기');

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
  ok(await page.$eval('#answered', e => e.textContent) === '3 / 80 답함', '답한 수');
  await shot('04-mock-grid');
  await page.click(`#mockGrid [data-go="${qids[40]}"]`); await sleep(150);
  const gy = await page.evaluate(q => { const r = document.querySelector(`.q[data-qid="${q}"]`).getBoundingClientRect(); const h = document.getElementById('mockHead').getBoundingClientRect().bottom; return r.top - h; }, qids[40]);
  ok(gy >= 0 && gy < 40, '번호판 41번 → 그 문제로 이동 (머리 아래 ' + Math.round(gy) + 'px)');
  const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('ipe2027-mock-draft')));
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
  const freshMock = async () => { await page.evaluate(() => localStorage.removeItem('ipe2027-mock-draft')); await go('#/'); await go('#/mock'); await sleep(150); };
  await freshMock();
  await answerMock([20, 20, 20, 7]);
  ok(await page.$eval('#answered', e => e.textContent) === '80 / 80 답함', '답한 수 80');
  await page.click('#submitMock'); await sleep(300);
  const r1 = await page.$eval('#mockResult', e => e.textContent);
  ok(r1.includes('불합격') && r1.includes('35점') && (await page.$$('#mockResult td .fail')).length === 1, '과락 → 불합격');
  ok(await badge() === 13, '틀린 13문제 → 오답노트');
  const gg = await page.evaluate(() => ({ ok: document.querySelectorAll('#mockGrid .g-ok').length, bad: document.querySelectorAll('#mockGrid .g-bad').length }));
  ok(gg.ok === 67 && gg.bad === 13, '채점 후 번호판 색 ' + JSON.stringify(gg));
  ok(!(await page.evaluate(() => localStorage.getItem('ipe2027-mock-draft'))) && (await store()).mocks.length === 1, '채점하면 임시 저장 삭제·기록 저장');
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
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('ipe2027-mock-draft')); d.left = 1500; localStorage.setItem('ipe2027-mock-draft', JSON.stringify(d)); });
  await go('#/'); await go('#/mock'); await sleep(2600);
  ok((await page.$eval('#mockResult', e => e.textContent)).includes('시간이 끝나 자동으로 제출'), '시간 종료 → 자동 제출');
  await go('#/');
  ok(await page.$eval('.stats', e => e.textContent.includes('모의고사 기록') && e.querySelectorAll('tbody tr').length >= 5 + 4), '처음 화면에 모의고사 기록');
  await shot('06-home-stats');

  // ---- 실기 영역별
  await go('#/drill');
  ok((await page.$$('.q')).length === 20 && await page.$$eval('.q', qs => qs.every(q => q.dataset.qid.startsWith('p-'))), '실기 랜덤 20문제');
  const areaRe = { code: /^p-3-/, c: /^p-3-1#/, java: /^p-3-2#/, py: /^p-3-3#/, sql: /^p-4-/, key: /^p-(1-|2-|5-1#|5-2#)/, essay: /^p-5-3#/ };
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

  // ---- 검색
  await page.type('#searchInput', '응집도'); await page.keyboard.press('Enter'); await sleep(150);
  const hits = (await page.$$('.search-hit')).length, hl = (await page.$$('.search-hit mark.hl')).length;
  ok(hits > 0 && hl >= hits, `검색 "응집도" ${hits}건`);
  await go('#/search/' + encodeURIComponent('없는단어xyz'));
  ok(!!(await page.$('.empty')), '검색 결과 없음 안내');
  await go('#/search/%E0%A4%A');
  ok(!!(await page.$('.page h1')), '깨진 검색 주소도 오류 없이 표시');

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
  await go('#/p/s1-1-1'); await page.evaluate(() => document.querySelector('.quiz').scrollIntoView()); await sleep(100); await shot('08-dark-quiz');
  await page.click('#themeBtn'); await sleep(50);

  // ---- 모바일: 목차 열기/닫기(바깥 누르기, Esc), 가로 넘침
  await page.setViewport({ width: 390, height: 800 });
  await go('#/p/s2-1-1'); await sleep(300);
  const vis = () => page.$eval('#sidebar', e => { const r = e.getBoundingClientRect(); return r.right > 10 && r.left < 380; });
  ok(!(await vis()), '모바일: 목차 기본 숨김');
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
    for (const h of ['#/', '#/mock', '#/wrong', '#/drill', ...pageInfo.map(p => '#/p/' + p.id)]) {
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

  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close();
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
