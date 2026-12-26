// 빅분기 실기 모의고사 화면 테스트: 출제 비율, 자동 저장·이어 풀기, 부분 점수, 제2유형 체크리스트, 채점 정정, 시간 종료, 랜덤 풀기
// 사용: node tests/bigdata-pmock-e2e.js
const path = require('path');
const { ROOT, loadIPE, serve, launch, reporter, sleep } = require('./lib');
const T = reporter('bigdata-pmock-e2e'), ok = T.ok;
const KEY = 'bigdata2027-study-v1';
const IPE = loadIPE(path.join(ROOT, 'bigdata')), QBY = {};
IPE.subjects.forEach(s => s.majors.forEach(m => m.subs.forEach(u => (u.quiz || []).forEach((q, i) => { QBY[`${s.id}-${m.no}-${u.no}#${i}`] = q; }))));

(async () => {
  const srv = await serve(), browser = await launch(), errs = [], dialogs = [];
  let dialogMode = 'accept';
  const page = await browser.newPage();
  page.on('pageerror', e => errs.push(e.message));
  page.on('dialog', d => { dialogs.push(d.message()); return dialogMode === 'accept' ? d.accept() : d.dismiss(); });
  await page.evaluateOnNewDocument(() => { navigator.clipboard.writeText = t => { window.__copied = t; return Promise.resolve(); }; });
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(srv.url + 'bigdata/', { waitUntil: 'load' }); await sleep(100);
  const go = async (h, ms = 80) => { await page.evaluate(x => { location.hash = x; }, h); await sleep(ms); };
  const text = sel => page.$eval(sel, e => e.textContent).catch(() => '');
  const store = () => page.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
  const qids = () => page.$$eval('.q', a => a.map(q => q.dataset.qid));
  const Q = qid => `.q[data-qid="${qid}"]`;
  const has = async sel => !!(await page.$(sel));
  // 답칸을 채운다. vals[qid]: 소문항 답 배열, 제2유형은 true(예측 파일을 만들었다)
  const fill = vals => page.evaluate(vals => {
    for (const [qid, v] of Object.entries(vals)) {
      const f = document.querySelectorAll(`.q[data-qid="${qid}"] .pm-field input`);
      if (v === true) f[0].click();
      else f.forEach((x, j) => { x.value = v[j]; x.dispatchEvent(new Event('input', { bubbles: true })); });
    }
  }, vals);
  const right = qid => QBY[qid].parts.map(p => p.ans[0]);

  // 1) 메뉴와 출제 비율
  ok(/실기 모의고사 \(6문제\)/.test(await text('#sidebar')) && /실기 랜덤/.test(await text('#sidebar')), '목차에 실기 모의고사(6문제)와 랜덤 메뉴');
  await go('#/pmock', 200);
  const list = await qids(), n = re => list.filter(x => re.test(x)).length;
  ok(list.length === 6 && new Set(list).size === 6 && n(/^p-2-/) === 3 && n(/^p-3-/) === 1 && n(/^p-4-/) === 2, '제1유형 3 · 제2유형 1 · 제3유형 2 ' + list);
  if (list.length !== 6) { T.done(); await browser.close(); await srv.close(); return; }
  const t1 = list.filter(x => /^p-2-/.test(x)), pj = list.find(x => /^p-3-/.test(x)), t3 = list.filter(x => /^p-4-/.test(x));
  await sleep(1100);
  ok(/^1(79:5\d)$/.test(await text('#timer')), '타이머 3시간 ' + await text('#timer'));
  ok(/제1유형 · 10점/.test(await text(Q(t1[0]) + ' .tag')) && /제2유형 · 40점/.test(await text(Q(pj) + ' .tag')) && /제3유형 · 15점/.test(await text(Q(t3[0]) + ' .tag')), '문제마다 유형과 배점');
  ok((await page.$$(Q(t3[0]) + ' .pm-field input')).length === QBY[t3[0]].parts.length, '소문항마다 답칸');
  ok(await has(Q(pj) + ' .pm-field input[type=checkbox]') && !/_answer\.csv/.test(await page.$eval(Q(pj), e => e.innerHTML)), '제2유형: 채점 전에는 정답 파일을 보여 주지 않음');
  await page.click(Q(pj) + ' .colab'); await sleep(40);
  ok(/pd\.read_csv\('https:\/\/gisa-note/.test(await page.evaluate(() => window.__copied || '')), '모의고사에서도 Colab용 코드 복사');
  await go('#/'); ok(!dialogs.length && !(await store()).drafts?.pmock, '열기만 했으면 저장도 확인도 없음');

  // 2) 자동 저장, Enter, 이어 풀기
  await go('#/pmock', 200);
  const l2 = await qids(), a3 = l2.filter(x => /^p-4-/.test(x)), a1 = l2.filter(x => /^p-2-/.test(x)), ap = l2.find(x => /^p-3-/.test(x));
  const in3 = await page.$$(Q(a3[0]) + ' .pm-field input');
  await in3[0].type('1.5'); await in3[0].press('Enter');
  ok(await page.evaluate(s => document.activeElement === document.querySelectorAll(s)[1], Q(a3[0]) + ' .pm-field input'), 'Enter → 같은 문제의 다음 답칸');
  ok(/^0 \/ 6/.test(await text('#answered')), '소문항을 다 쓰지 않은 문제는 답함으로 세지 않음 ' + await text('#answered'));
  await in3[in3.length - 1].press('Enter'); await sleep(60);
  ok(await page.evaluate((q, nx) => document.querySelector('.q.cur').dataset.qid === nx, a3[0], a3[1]), '마지막 답칸에서 Enter → 다음 문제');
  await page.click(Q(ap) + ' .pm-field input'); await sleep(900);
  const d = (await store()).drafts.pmock;
  ok(d.ans[a3[0]][0] === '1.5' && d.ans[a3[0]].every(x => typeof x === 'string') && d.ans[ap], '소문항 답과 제2유형 완료 표시 자동 저장');
  await go('#/'); await go('#/pmock', 200);
  ok((await qids()).join() === l2.join() && await page.$eval(Q(a3[0]) + ' .pm-field input', e => e.value) === '1.5' && await page.$eval(Q(ap) + ' .pm-field input', e => e.checked) && /^1 \/ 6/.test(await text('#answered')), '나갔다 와도 같은 문제·답으로 이어 풀기');

  // 3) 채점: 제1유형 2개 정답(20), 제3유형 한 문제는 3개 중 2개(10) 한 문제는 모두(15), 제2유형은 직접 채점 전 → 45점
  const vals = {}; a1.forEach((x, i) => { vals[x] = i ? right(x) : ['틀린값']; });
  vals[a3[0]] = right(a3[0]); vals[a3[0]][0] = '99999'; vals[a3[1]] = right(a3[1]);
  await fill(vals); dialogs.length = 0;
  await page.click('#submitMock'); await sleep(300);
  let r = await text('#mockResult'), s = await store();
  ok(!dialogs.length && /점수 45점/.test(r) && /불합격/.test(r) && /제2유형 1문제를 아직 채점하지 않았습니다/.test(r), '부분 점수 10점 포함 45점, 제2유형 직접 채점 안내 ' + r.slice(0, 160));
  ok(s.pmocks.length === 1 && s.pmocks[0].score === 45 && s.pmocks[0].pend === 1 && s.pmocks[0].n === 6 && s.pmocks[0].right === 3 && !s.drafts.pmock, '기록 저장 ' + JSON.stringify(s.pmocks));
  ok(/부분 점수 · 10점/.test(await text(Q(a3[0]) + ' .verdict')) && s.wrong[a3[0]] && !s.wrong[a3[1]] && s.wrong[a1[0]] && !s.wrong[ap] && !s.stats[ap], '일부만 맞힌 문제는 오답노트에, 제2유형은 채점 전이라 기록 없음');
  ok((await page.$$eval(Q(a3[0]) + ' .pm-field input', a => a.map(x => x.className).join())) === 'wrong,correct,correct' && (await page.$$(Q(a3[0]) + ' .part-ans li')).length === 3 && await has(Q(a3[0]) + ' .model'), '소문항별 맞음·틀림과 모범 코드');
  ok(/제1유형.*2 \/ 3.*20 \/ 30점/.test(r) && /제3유형.*1 \/ 2.*25 \/ 30점/.test(r), '유형별 점수 ' + r);

  // 4) 제2유형 체크리스트 → 점수. 제출 화면을 떠날 때 채점이 남았으면 확인
  dialogMode = 'dismiss'; await go('#/');
  ok(dialogs.some(x => x.includes('제2유형 1문제를 아직')) && await page.evaluate(() => location.hash) === '#/pmock', '제2유형 채점이 남았으면 떠날 때 확인');
  dialogMode = 'accept';
  ok(/_answer\.csv/.test(await page.$eval(Q(ap) + ' .explain', e => e.innerHTML)), '채점 화면에 정답 파일 링크');
  const pick = async pts => page.evaluate((sel, pts) => { let left = pts; document.querySelectorAll(sel).forEach(b => { const p = +b.dataset.pts, on = p <= left; if (on) left -= p; if (b.checked !== on) b.click(); }); return left; }, Q(ap) + ' .checks input', pts);
  await pick(30); await page.click(Q(ap) + ' .proj-rec'); await sleep(60);
  r = await text('#mockResult'); s = await store();
  ok(/점수 75점/.test(r) && /· 합격/.test(r) && !/아직 채점하지/.test(r) && s.pmocks.length === 1 && s.pmocks[0].score === 75 && s.pmocks[0].pend === 0 && s.pmocks[0].right === 4 && s.stats[ap].c === 1, '체크리스트 30점 → 75점 합격 ' + JSON.stringify(s.pmocks));
  await pick(20); await page.click(Q(ap) + ' .proj-rec'); await sleep(60); s = await store();
  ok(s.pmocks[0].score === 65 && s.pmocks[0].right === 3 && s.wrong[ap] && s.stats[ap].c === 0 && s.stats[ap].w === 1, '다시 기록하면 앞 기록을 되돌리고 65점(24점 미만이라 틀린 문제) ' + JSON.stringify(s.stats[ap]));
  // 내 result.csv를 고르면(여기서는 정답 그대로) 점수를 계산해 형식·점수 항목을 고름. 기록은 누를 때만 바뀜
  {
    const fs = require('fs'), os = require('os'), it = QBY[ap];
    const lab = fs.readFileSync(path.join(ROOT, 'bigdata/files', it.answer), 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split(',')[1]);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pm-up-')), f = path.join(tmp, 'result.csv');
    // ROC-AUC 문제는 0·1만 내면 형식 안내가 뜨므로 확률처럼 0.9·0.1로 낸다(모의고사는 문제를 무작위로 뽑음)
    const pred = it.goal.metric === 'roc_auc' ? lab.map(v => (+v ? '0.9' : '0.1')) : lab;
    fs.writeFileSync(f, 'pred\n' + pred.join('\n') + '\n');
    await (await page.$(Q(ap) + ' .proj-file input')).uploadFile(f);
    await page.waitForFunction(sel => /통과|미달|못했/.test(document.querySelector(sel).textContent), { timeout: 5000 }, Q(ap) + ' .proj-file-out').catch(() => {});
    const out = await text(Q(ap) + ' .proj-file-out');
    const st = await page.$$eval(Q(ap) + ' .chk-item', a => a.map(l => [/^(result\.csv|정답 파일과 비교한)/.test(l.querySelector('span').textContent), l.querySelector('input').checked, +l.querySelector('input').dataset.pts]));
    ok(/통과/.test(out) && /형식.*맞습니다/.test(out) && st.filter(x => x[0]).length === 2 && st.every(x => !x[0] || x[1]), '모의고사 제2유형: 정답과 같은 파일이면 통과, 형식·점수 항목을 고름 ' + out);
    ok((await text(Q(ap) + ' .proj-score')) === st.reduce((n, x) => n + (x[1] ? x[2] : 0), 0) + ' / 40점' && (await store()).pmocks[0].score === 65, '고른 점수 합만 바뀌고 기록은 그대로(점수 기록을 눌러야 바뀜)');
    await pick(20); fs.rmSync(tmp, { recursive: true, force: true });
  }

  // 5) 소문항 채점 정정
  await page.click(Q(a3[0]) + ' [data-fix="0"]'); await sleep(60); s = await store();
  ok(s.pmocks[0].score === 70 && s.pmocks[0].right === 4 && !s.wrong[a3[0]] && s.stats[a3[0]].w === 0 && s.stats[a3[0]].c === 1 && /정답 · 15점/.test(await text(Q(a3[0]) + ' .verdict')), '소문항을 맞음으로 고치면 15점, 기록도 바뀜');
  await page.click(Q(a3[0]) + ' [data-fix="0"]'); await sleep(60); s = await store();
  ok(s.pmocks[0].score === 65 && s.wrong[a3[0]] && s.stats[a3[0]].w === 1 && s.stats[a3[0]].c === 0, '다시 틀림으로 고치면 원래 점수, 횟수는 쌓이지 않음');
  const merged = await page.evaluate(() => { const a = JSON.parse(JSON.stringify(IPEStore.get())), b = JSON.parse(JSON.stringify(a)); b.pmocks[0].score = 45; b.pmocks[0].u -= 1000; return [IPESync.merge(a, b).pmocks, IPESync.merge(b, a).pmocks].map(x => x.length + ':' + x[0].score).join(); });
  ok(merged === '1:65,1:65', '동기화로 합쳐도 마지막 점수 유지 ' + merged);
  dialogs.length = 0; await go('#/');
  ok(!dialogs.length && /최고 65점/.test(await text('.stats')), '채점을 마쳤으면 확인 없이 이동, 처음 화면에 기록');

  // 6) 시간 종료: 쓴 소문항은 부분 점수, 완료 표시가 없는 제2유형은 0점(체크리스트로 나중에 채점 가능)
  await go('#/pmock', 200);
  const l3 = await qids(), b3 = l3.filter(x => /^p-4-/.test(x))[0], bp = l3.find(x => /^p-3-/.test(x));
  const half = right(b3).map((x, j) => j === 0 ? x : '');
  await fill({ [b3]: half }); await sleep(900);
  await go('#/'); await page.evaluate(() => { IPEStore.get().drafts.pmock.left = 1200; }); await go('#/pmock', 2400);
  r = await text('#mockResult'); s = await store();
  ok(/시간이 끝나 자동으로 제출/.test(r) && s.pmocks.length === 2 && s.pmocks[1].score === 5 && s.pmocks[1].pend === 0 && s.wrong[bp], '시간 종료: 3개 중 1개 맞힘 5점, 나머지 0점 ' + JSON.stringify(s.pmocks[1]));
  ok(await has(Q(bp) + ' .proj-rec'), '시간이 끝나도 제2유형을 체크리스트로 채점할 수 있음');

  // 7) 랜덤 풀기 영역, 좁은 화면
  await go('#/drill/t3', 100);
  ok((await qids()).every(x => /^p-4-/.test(x)) && (await page.$$('.drill-areas a')).length === 4 && !/단답형|약술형/.test(await text('.page .lead')), '랜덤: 유형별로 고르기, 안내 문구는 빅분기에 맞게');
  for (const w of [390, 320]) {
    await page.setViewport({ width: w, height: 800 });
    for (const h of ['#/drill/all', '#/pmock']) { await go(h, 120); ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${h} ${w}px 가로 넘침 없음`); }
  }
  ok(!errs.length, '자바스크립트 오류 없음 ' + errs.join(' | '));
  await browser.close(); await srv.close(); T.done();
})().catch(e => { console.error(e); process.exit(1); });
