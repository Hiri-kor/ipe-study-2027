// 내 문제 올리기(#/mine) 화면 테스트: 붙여넣기·JSON 파일·직접 입력 → 오답노트 → 다시 풀기·고치기·내보내기·삭제
// 사용: node tests/mine-e2e.js
const fs = require('fs'), os = require('os'), path = require('path');
const { launch, fileUrl, reporter, sleep } = require('./lib');
const T = reporter('mine-e2e'), ok = T.ok;
const KEY = 'ipe2027-study-v1';

const TEXT = `2024년 2회 필기
1과목 : 소프트웨어 설계
1. UML 다이어그램 중 정적 다이어그램이 아닌 것은?
① 클래스 다이어그램
② 컴포넌트 다이어그램
③ 배치 다이어그램
④ 시퀀스 다이어그램
정답 : ④
내 답 : ②
해설 : 시퀀스는 동적 <img src=x onerror="window.__xss=1"> 다이어그램
2과목 : 데이터베이스 구축
2. 정규화에서 이행적 함수 종속을 제거하는 단계는?
① 1NF ② 2NF ③ 3NF ④ BCNF
정답: ③
3. 정답이 없는 문제
① a
② b`;

(async () => {
  const dl = fs.mkdtempSync(path.join(os.tmpdir(), 'ipe-mine-'));
  const browser = await launch();
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  const dialogs = [];
  page.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
  const cdp = await page.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
  // 받은 .json 파일 이름들. 다른 테스트와 함께 돌아 느릴 때를 위해 생길 때까지 10초까지 기다린다(받는 중에는 .crdownload)
  const saved = async () => { for (let i = 0; i < 50; i++) { const a = fs.readdirSync(dl).filter(f => f.endsWith('.json')); if (a.length) return a; await sleep(200); } return []; };
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(fileUrl() + '#/mine', { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' }); await sleep(200);
  const st = () => page.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
  const text = sel => page.$eval(sel, e => e.textContent).catch(() => '');
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await sleep(200); };

  ok(/내 문제 올리기/.test(await text('#main h1')) && (await page.$$('.mine-tab')).length === 3, '내 문제 화면과 붙여넣기·JSON·직접 입력 탭');
  ok(!!(await page.$('#sidebar a[href="#/mine"]')), '사이드바에 내 문제 올리기 링크');

  // 1) 붙여넣기
  await page.type('#mSet', '2024년 2회 필기');
  await page.$eval('#mText', (e, v) => { e.value = v; }, TEXT);
  await page.click('#mParseText'); await sleep(150);
  const pv = await text('#mPreview');
  ok(/2문제/.test(pv) && /못 읽은 문제 1개/.test(pv) && /3번: 정답 번호를 찾지 못함/.test(pv), '미리 보기: 읽은 문제 수와 못 읽은 문제 이유');
  ok(/1과목/.test(pv) && /2과목/.test(pv) && /정답 ④ 시퀀스/.test(pv), '미리 보기: 과목·정답');
  const pgs = await page.$$eval('#mPreview .mine-pg', ss => ss.map(s => s.value));
  ok(pgs.length === 2 && pgs[0] === 's1-1-1' && /^s2-/.test(pgs[1]), '미리 보기: 문제마다 세부항목 추천(과목 안에서) ' + pgs);
  const near = await page.$eval('#mPreview .mine-pg', s => { const g = s.querySelector('optgroup'); return { label: g && g.label, ids: g ? [...g.querySelectorAll('option')].map(o => o.value) : [], sel: [...s.querySelectorAll('option')].filter(o => o.selected).map(o => o.parentNode.label) }; });
  ok(near.label === '비슷한 세부항목' && near.ids.length >= 1 && near.ids.length <= 3 && near.ids[0] === pgs[0] && near.sel.length === 1 && near.sel[0] === '비슷한 세부항목', '미리 보기: 목록 맨 위에 비슷한 세부항목(최대 3개), 고른 표시는 한 곳만 ' + JSON.stringify(near));
  ok(!(await page.$('#mPreview .mine-other')), '정처기 문제를 정처기에 붙여 넣으면 다른 시험 안내가 없음');
  await page.select('#mPreview .mine-pg[data-i="1"]', '');
  await page.click('#mAdd'); await sleep(250);
  let S = await st();
  const ids = Object.keys(S.custom);
  ok(Object.values(S.custom).some(c => c.q.includes('UML') && c.pg === 's1-1-1') && Object.values(S.custom).some(c => c.q.includes('정규화') && !('pg' in c)), '고른 세부항목을 저장하고, "연결 안 함"이면 저장하지 않음');
  ok(!!(await page.$('.mine-items a.tag[href="#/p/s1-1-1"]')), '올린 문제 목록에 연결한 세부항목');
  ok(ids.length === 2 && ids.every(id => S.wrong['c:' + id] && S.stats['c:' + id].w === 1), '추가하면 오답노트에 들어감');
  ok((await text('#wrongCount')) === '2' && /2문제를 추가했습니다/.test(await text('#toast')), '오답 수 배지와 안내');
  ok((await page.$eval('#mSet', e => e.value)) === '2024년 2회 필기', '추가 후에도 회차 이름 유지');

  // 같은 글을 다시 올리면 건너뜀
  await page.$eval('#mText', (e, v) => { e.value = v; }, TEXT);
  await page.click('#mParseText'); await sleep(100); await page.click('#mAdd'); await sleep(250);
  ok(Object.keys((await st()).custom).length === 2 && /이미 있는 2문제는 건너뛰었습니다/.test(await text('#toast')), '같은 문제를 다시 올리면 건너뜀');

  // 2) 오답노트에서 풀기 — 글은 이스케이프되어야 함
  await go('#/wrong');
  ok(/내가 올린 문제\s*2/.test(await text('#main .drill-areas')) && /1과목\s*1/.test(await text('#main .drill-areas')), '오답노트에 "내가 올린 문제"와 과목별로 표시');
  const q1 = await page.$$eval('#main .q', qs => qs.map(q => q.querySelector('.q-head').textContent));
  ok(q1.some(t => /정적 다이어그램/.test(t)), '오답노트에 올린 문제 표시');
  // 정답 고르기
  const pick = async (qid, right) => page.evaluate((qid, right) => {
    const q = document.querySelector('.q[data-qid="' + qid + '"]');
    const ans = window.IPEStore.get().custom[qid.slice(2)].a - 1;
    const b = [...q.querySelectorAll('.opts button')].find(x => right ? +x.dataset.i === ans : +x.dataset.i !== ans);
    b.click();
    return q.querySelector('.explain').innerHTML;
  }, qid, right);
  const umlId = ids.find(id => S.custom[id].q.includes('UML'));
  let ex = await pick('c:' + umlId, true);
  ok(/CBT에서 고른 답: 컴포넌트 다이어그램/.test(ex) && /오늘 이미 푼 문제라 .*연속 정답 0\/3/.test(ex), '풀면 해설에 CBT에서 고른 답과 연속 정답 표시(오늘 올린 오답은 오늘 맞혀도 세지 않음)');
  ok(!(await page.evaluate(() => window.__xss)) && /&lt;img/.test(ex) && !(await page.$('#main .explain img')), '올린 글의 HTML은 실행되지 않음(이스케이프)');
  ok(!!(await page.$('#main a[href^="#/mine/edit/"]')), '오답노트에 "문제 고치기" 링크');
  ok(await page.evaluate(id => { const q = document.querySelector('.q[data-qid="c:' + id + '"]'); return !!q.querySelector('.wrong-bar a[href="#/p/s1-1-1"]'); }, umlId) &&
    await page.evaluate(() => [...document.querySelectorAll('.q[data-qid^="c:"]')].some(q => !q.querySelector('.wrong-bar a[href^="#/p/"]'))), '세부항목을 연결한 문제만 오답노트에 "개념 다시 보기"');

  // 3) 회차 풀기에서 다시 맞히면 오답노트에서 빠짐
  await go('#/mine/solve/' + encodeURIComponent('2024년 2회 필기'));
  ok((await page.$$('#main .q')).length === 2 && /2024년 2회 필기/.test(await text('#main h1')), '회차 풀기 화면');
  // 서로 다른 날에 연속 3번: 2번 맞힌 것으로 두고 7일 전으로 바꾼 뒤 한 번 더
  await page.evaluate(q => { const s = window.IPEStore.get(); s.stats[q].s = 2; s.stats[q].t -= 7 * 86400000; }, 'c:' + umlId);
  ex = await pick('c:' + umlId, true);
  ok(/오답노트에서 뺐습니다/.test(ex) && !(await st()).wrong['c:' + umlId] && (await text('#wrongCount')) === '1', '다른 날에 연속 3번 맞히면 오답노트에서 빠짐');
  ok(!!(await st()).custom[umlId], '오답노트에서 빠져도 문제는 남음');
  await page.evaluate(() => [...document.querySelectorAll('#main .q')].forEach(q => { const b = q.querySelector('.opts button:not([disabled])'); if (b) b.click(); })); await sleep(80);
  ok((await page.$$eval('#main .q', qs => qs.map(q => [q.dataset.qid, [...q.querySelectorAll('.concept')].map(a => a.getAttribute('href')).join()].join('=')))).sort().join() === ids.map(id => 'c:' + id + '=' + (id === umlId ? '#/p/s1-1-1' : '')).sort().join(), '회차 풀기: 세부항목을 연결한 문제에만 개념 링크');

  // 4) 직접 입력: 객관식·단답형
  await go('#/mine');
  await page.click('[data-tab=form]');
  await page.$eval('#mSet', e => { e.value = '직접 입력 회차'; e.dispatchEvent(new Event('input')); });
  await page.click('#mForm button[type=submit]'); await sleep(100);
  ok(/문제가 비어 있음/.test(await text('#mForm .mf-err')), '직접 입력: 빈 문제는 오류 표시');
  await page.select('#mfSub', 's3');
  await page.type('#mForm textarea[name=q]', '다음 코드의 출력은?');
  await page.evaluate(() => { document.querySelector('#mForm details').open = true; });
  await page.type('#mForm textarea[name=code]', 'int a = 1;\nprintf("%d", a << 2);');
  for (let i = 1; i <= 4; i++) await page.type(`#mForm input[name=o${i}]`, String(i * 2));
  await page.click('#mForm input[name=a][value="2"]');
  await page.select('#mForm select[name=my]', '1');
  await page.type('#mForm textarea[name=e]', '시프트 연산');
  await page.click('#mForm button[type=submit]'); await sleep(250);
  S = await st();
  let mc = Object.values(S.custom).find(c => c.set === '직접 입력 회차');
  ok((await page.$eval('#mForm select[name=pg]', e => e.value)) === '*', '직접 입력: 세부항목은 기본이 자동 추천');
  ok(mc && mc.sub === 's3' && mc.a === 2 && mc.my === 1 && mc.code.includes('printf') && mc.o.length === 4 && mc.e === '시프트 연산', '직접 입력: 객관식 저장(과목·코드·정답·내 답·해설)');
  ok((await page.$eval('#mSet', e => e.value)) === '직접 입력 회차' && (await page.$eval('#mfSub', e => e.value)) === 's3', '직접 입력 후 회차·과목 유지(이어서 입력)');
  await page.click('#mForm input[name=type][value=short]');
  ok(await page.$eval('#mForm .mf-mc', e => e.hidden) && !(await page.$eval('#mForm .mf-short', e => e.hidden)), '단답형으로 바꾸면 정답 칸 표시');
  await page.type('#mForm textarea[name=q]', '트랜잭션의 특성 중 모두 반영되거나 전혀 반영되지 않는 것은?');
  await page.type('#mForm input[name=ans]', '원자성 | Atomicity');
  await page.click('#mForm button[type=submit]'); await sleep(250);
  S = await st();
  const sh = Object.values(S.custom).find(c => c.type === 'short');
  ok(sh && JSON.stringify(sh.ans) === '["원자성","Atomicity"]' && sh.set === '직접 입력 회차', '직접 입력: 단답형(인정 답 여러 개)');

  // 단답형 채점
  await go('#/wrong/mine');
  const shId = Object.keys(S.custom).find(id => S.custom[id].type === 'short');
  await page.$eval('.q[data-qid="c:' + shId + '"] input', e => { e.value = 'atomicity'; });
  await page.$eval('.q[data-qid="c:' + shId + '"] form', f => f.requestSubmit());
  await sleep(100);
  ok(/정답/.test(await text('.q[data-qid="c:' + shId + '"] .verdict')), '올린 단답형 채점(인정 답, 대소문자 무시)');

  // 5) 고치기
  await go('#/mine/edit/' + umlId);
  ok(/내 문제 고치기/.test(await text('#main h1')) && (await page.$eval('#mForm textarea[name=q]', e => e.value)).includes('UML'), '고치기 화면에 기존 내용');
  ok((await page.$eval('#mForm select[name=pg]', e => e.value)) === 's1-1-1', '고치기 화면에 연결한 세부항목');
  await page.$eval('#mForm textarea[name=q]', e => { e.value = 'UML 정적 다이어그램이 아닌 것은? (고침)'; });
  await page.select('#mForm select[name=pg]', 's1-1-2');
  await page.click('#mForm button[type=submit]'); await sleep(250);
  S = await st();
  ok(S.custom[umlId].pg === 's1-1-2', '고치기에서 세부항목 바꾸기');
  ok(S.custom[umlId].q.includes('(고침)') && (await page.evaluate(() => location.hash)) === '#/mine', '고친 내용 저장 후 목록으로');

  // 5-2) 보기가 5개인 문제를 고쳐도 ⑤와 정답이 그대로
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.custom.five1 = { t: Date.now(), type: 'mc', set: '보기 다섯', sub: 's1', q: '보기가 다섯인 문제', o: ['가', '나', '다', '라', '마'], a: 5, my: 2, e: '', code: '' }; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.reload({ waitUntil: 'load' }); await go('#/mine/edit/five1');
  await page.$eval('#mForm textarea[name=q]', e => { e.value += ' (고침)'; });
  await page.click('#mForm button[type=submit]'); await sleep(250);
  S = await st();
  ok(S.custom.five1.q.includes('(고침)') && S.custom.five1.o.length === 5 && S.custom.five1.o[4] === '마' && S.custom.five1.a === 5 && S.custom.five1.my === 2, '보기 5개 문제를 고쳐도 ⑤와 정답 유지: ' + JSON.stringify(S.custom.five1) + ' ' + await page.evaluate(() => (document.querySelector('.mf-err') || {}).textContent));
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); delete s.custom.five1; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await go('#/mine'); await page.reload({ waitUntil: 'load' }); await sleep(250);
  ok((await page.$$('#mForm .mf-opt')).length === 4, '새로 입력할 때는 보기 4칸');

  // 6) 내보내기 → 다시 올리기
  for (const f of fs.readdirSync(dl)) fs.unlinkSync(path.join(dl, f));
  await page.click('#mExportAll');
  const files = await saved();
  const exported = files.length ? JSON.parse(fs.readFileSync(path.join(dl, files[0]), 'utf8')) : null;
  ok(exported && exported.items.some(x => x.page === 's1-1-2'), '내보낸 JSON에 연결한 세부항목(page)');
  ok(exported && exported.items.length === 4 && exported.items.every(x => x.set) && exported.items.some(x => x.type === 'short') && exported.items.some(x => x.code), '전체 JSON 내보내기(' + (exported ? exported.items.length : 0) + '문제)');
  // 내보낸 파일을 지운 뒤 파일로 다시 올리기
  await page.evaluate(() => { const s = window.IPEStore.get(); Object.keys(s.custom).forEach(id => { delete s.custom[id]; delete s.wrong['c:' + id]; }); window.IPEStore.replace(s, s.owner); });
  await go('#/mine');
  await page.click('[data-tab=json]');
  const input = await page.$('#mFile');
  await input.uploadFile(path.join(dl, files[0])); await sleep(400);
  ok(/4문제/.test(await text('#mPreview')), 'JSON 파일 올리기 → 미리 보기');
  await page.click('#mAdd'); await sleep(250);
  // page가 객체 기본 속성 이름이어도 멈추지 않고 연결하지 않음
  await page.$eval('#mJson', e => { e.value = JSON.stringify({ title: '이상한 page', items: [{ q: '이상한 page 값', o: ['a', 'b'], a: 1, page: 'constructor' }] }); });
  await page.click('#mParseJson'); await sleep(150);
  ok(/1문제/.test(await text('#mPreview')) && (await page.$eval('#mPreview .mine-pg', e => e.value)) !== 'constructor', "JSON의 page가 'constructor'여도 미리 보기가 멈추지 않음");
  S = await st();
  ok(Object.keys(S.custom).length === 4 && new Set(Object.values(S.custom).map(c => c.set)).size === 2, '내보낸 파일로 되살리기(회차 유지)');
  ok(Object.values(S.custom).some(c => c.pg === 's1-1-2'), '되살릴 때 세부항목 연결도 유지(추천으로 덮지 않음)');

  // 양식 받기
  for (const f of fs.readdirSync(dl)) fs.unlinkSync(path.join(dl, f));
  await page.click('[data-tab=json]'); await page.click('#mTemplate');
  const tpl = (await saved())[0];
  ok(tpl && JSON.parse(fs.readFileSync(path.join(dl, tpl), 'utf8')).items.length === 3, '양식 받기');

  // 7) 회차 삭제
  const before = +(await text('#wrongCount'));
  const setCount = (await page.$$('.mine-set')).length;
  await page.click('[data-delset="0"]'); await sleep(250);
  ok((await page.$$('.mine-set')).length === setCount - 1 && +(await text('#wrongCount')) < before, '회차 삭제 → 오답노트에서도 빠짐');
  S = await st();
  ok(Object.keys(S.del).some(k => k.startsWith('custom:')), '삭제는 지운 기록으로 남김(동기화 시 되살아나지 않음)');

  // 8) 좁은 화면
  for (const w of [390, 320]) {
    await page.setViewport({ width: w, height: 800 });
    await page.waitForFunction(() => document.querySelector('#sidebar').getBoundingClientRect().right <= 0);   // 좁아지면 목차가 옆으로 미끄러져 나간다(0.2초)
    for (const t of ['text', 'json', 'form']) {
      await page.click('[data-tab=' + t + ']'); await sleep(80);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(over <= 0, `${w}px ${t} 탭 가로 넘침 없음 (${over})`);
    }
  }
  await page.setViewport({ width: 390, height: 800 });
  await page.click('[data-tab=form]');
  await page.screenshot({ path: path.join(os.tmpdir(), 'ipe-mine-390.png'), fullPage: true });

  // 9) 검색·통계에 올린 문제 포함
  await go('#/search/' + encodeURIComponent('원자성'));
  ok(/내가 올린 문제 1개/.test(await text('#main .lead')) && !!(await page.$('#main a.search-hit[href^="#/mine/edit/"]')), '검색 결과에 올린 문제');
  await go('#/');
  ok(/내가 올린 문제\s*2 \/ 2\s*0%/.test(await text('#main .stats')), '학습 통계에 올린 문제 정답률(푼 수 / 전체)');
  const siteN = require('./lib').allQuestions(require('./lib').loadIPE()).length;
  ok((await text('#main')).includes('수록 문제 ' + siteN + '개'), '수록 문제 수는 사이트 문제만 (' + siteN + ')');

  // 10) 시험일 D-day
  ok(/시험 날짜를 정하면/.test(await text('#dday')), 'D-day: 날짜를 정하기 전 안내');
  await page.click('#ddayEdit');
  const ymd = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  await page.$eval('#ddayForm input[type=date]', (e, v) => { e.value = v; }, ymd);
  await page.select('#ddayForm select', '실기');
  await page.click('#ddayForm button[type=submit]'); await sleep(150);
  ok(/D-30/.test(await text('#dday .dday-n')) && /실기 시험/.test(await text('#dday')) && /모의고사 기록이 없습니다/.test(await text('#dday')), 'D-day 표시(D-30, 실기)');
  ok((await st()).prefs.examDate.v === ymd, '시험일은 기록에 저장(동기화 포함)');

  // 세부항목에 연결한 문제는 약한 세부항목에서 그 페이지로 센다
  {
    const keep0 = await page.evaluate(k => localStorage.getItem(k), KEY);
    await page.evaluate(k => {
      const s = JSON.parse(localStorage.getItem(k)), t = Date.now();
      s.custom.wk = { q: '약점 확인', type: 'mc', o: ['a', 'b'], a: 1, set: '약점 회차', sub: 's2', pg: 's2-1-1', t };
      s.stats['c:wk'] = { c: 0, w: 3, s: 0, t };
      localStorage.setItem(k, JSON.stringify(s));
    }, KEY);
    await page.reload({ waitUntil: 'load' }); await go('#/');
    const weak = await page.$$eval('#main .weak a', as => as.map(a => a.getAttribute('href')));
    ok(weak.includes('#/p/s2-1-1') && !weak.some(h => h.includes(encodeURIComponent('약점 회차'))), '약한 세부항목: 연결한 문제는 회차가 아니라 페이지로 ' + weak);
    await page.evaluate((k, v) => localStorage.setItem(k, v), KEY, keep0); await page.reload({ waitUntil: 'load' }); await sleep(200);
  }

  // 저장 공간은 글자 수가 아니라 바이트로 잰다(서버 한도가 약 1MB이고 한글은 3바이트라서, 글자 수로 재면 저장이 거부될 때까지 모름)
  const keep = await page.evaluate(k => localStorage.getItem(k), KEY);
  await page.evaluate(k => {
    const s = JSON.parse(localStorage.getItem(k)); s.custom.big = { q: '가'.repeat(290000), type: 'short', ans: ['x'], set: '큰 회차', sub: '', t: Date.now() };
    localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await page.reload({ waitUntil: 'load' }); await go('#/mine');
  ok(/저장 공간 100% 사용/.test(await text('.mine')) || /저장 공간 100% 사용/.test(await text('#main')), '한글 29만 자(87만 바이트)면 저장 공간이 가득 찬 것으로 표시');
  ok(/그중 올린 문제 \d+%/.test(await text('.mine-size')) && /공간이 얼마 남지 않았습니다/.test(await text('.mine-size')), '저장 공간 중 올린 문제 몫과 부족 안내');
  const nBefore = Object.keys((await st()).custom).length; dialogs.length = 0;
  await page.click('[data-tab="text"]').catch(() => {});
  await page.$eval('#mText', e => { e.value = '1. 용량 확인용 문제\n① a\n② b\n③ c\n④ d\n정답: ①'; });
  await page.click('#mParseText'); await sleep(200); await page.click('#mAdd'); await sleep(200);
  ok(dialogs.some(d => d.includes('저장 공간이 부족합니다')) && Object.keys((await st()).custom).length === nBefore, '가득 차면 안내하고 추가하지 않음');
  await page.evaluate((k, v) => localStorage.setItem(k, v), KEY, keep); await page.reload({ waitUntil: 'load' }); await sleep(200);

  // 11) 전체 지우기에 포함
  await go('#/');
  await page.click('#resetBtn'); await sleep(250);
  S = await st();
  ok(!Object.keys(S.custom).length && (await text('#wrongCount')) === '0', '전체 지우기에 올린 문제도 포함');
  ok(S.prefs.examDate && /D-30/.test(await text('#dday')), '전체 지우기 후에도 시험일은 유지');

  // 주소에 객체 기본 속성 이름(constructor 등)을 넣어도 멈추지 않고 "없음" 안내
  for (const [h, msg] of [['p/constructor', '없는 페이지'], ['p/__proto__', '없는 페이지'], ['p/toString', '없는 페이지'], ['mine/edit/constructor', '없는 문제'], ['mine/edit/__proto__', '없는 문제']]) {
    const n0 = errs.length;
    await go('#/' + h);
    ok(errs.length === n0 && (await text('#main')).includes(msg), `#/${h} → "${msg}" 안내`);
  }

  // 12) 빅분기에서 정처기 문제를 붙여 넣으면 정처기에서 올리도록 안내하고 내용을 옮김
  await page.goto(fileUrl(path.join(require('./lib').ROOT, 'bigdata')) + '#/mine', { waitUntil: 'load' }); await sleep(200);
  await page.$eval('#mText', e => { e.value = '1과목 : 빅데이터 분석 기획\n1. 빅데이터 3V가 아닌 것은?\n① Volume\n② Value\n정답: ②'; });
  await page.click('#mParseText'); await sleep(150);
  ok(!(await page.$('#mPreview .mine-other')), '빅분기 문제에는 안내가 없음');
  await page.type('#mSet', '옮길 회차');
  await page.$eval('#mText', (e, v) => { e.value = v; }, TEXT);
  await page.click('#mParseText'); await sleep(150);
  ok(/정처기 문제로 보입니다/.test(await text('#mPreview .mine-other')), '빅분기에서 정처기 문제를 붙여 넣으면 안내');
  await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('#mOther')]); await sleep(300);
  ok(!page.url().includes('/bigdata/') && page.url().endsWith('#/mine'), '정처기 내 문제 화면으로 이동');
  ok((await page.$eval('#mText', e => e.value)) === TEXT && (await page.$eval('#mSet', e => e.value)) === '옮길 회차' && /2문제/.test(await text('#mPreview')), '붙여 넣은 내용과 회차 이름을 가져와 바로 읽음');
  ok(await page.evaluate(() => sessionStorage.getItem('mine-carry') === null), '가져온 뒤 임시 저장 지움');
  // 반대로 정처기에서 빅분기 문제를 붙여 넣으면 빅분기로
  const BD_TEXT = '1과목 : 빅데이터 분석 기획\n1. 빅데이터 3V가 아닌 것은?\n① Volume\n② Value\n정답: ②';
  await page.$eval('#mText', (e, v) => { e.value = v; }, BD_TEXT);
  await page.click('#mParseText'); await sleep(150);
  ok(/빅분기 문제로 보입니다/.test(await text('#mPreview .mine-other')), '정처기에서 빅분기 문제를 붙여 넣으면 안내');
  await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('#mOther')]); await sleep(300);
  ok(page.url().includes('/bigdata/') && (await page.$eval('#mText', e => e.value)) === BD_TEXT && /1문제/.test(await text('#mPreview')), '빅분기 내 문제 화면으로 내용을 가져가 바로 읽음');

  // 13) 과목을 모를 때: 추천한 과목임을 표시하고, 다른 과목의 세부항목도 고를 수 있으며, 고른 세부항목의 과목으로 저장
  await page.goto(fileUrl() + '#/mine', { waitUntil: 'load' }); await sleep(200);
  await page.evaluate(k => localStorage.removeItem(k), KEY); await page.reload({ waitUntil: 'load' }); await sleep(200);
  await page.$eval('#mText', e => { e.value = '1. 정규화에서 이행적 함수 종속을 제거하는 단계는?\n① 1NF\n② 2NF\n③ 3NF\n④ BCNF\n정답: ③'; });
  await page.click('#mParseText'); await sleep(150);
  const tag = () => text('#mPreview .mine-items .tag');
  ok(/자동/.test(await tag()), '과목이 없으면 추천으로 정한 과목임을 표시 ' + await tag());
  const subs = await page.$$eval('#mPreview .mine-pg option', os => [...new Set(os.map(o => o.value.split('-')[0]).filter(Boolean))].sort().join());
  ok(subs === 'p,s1,s2,s3,s4', '과목이 없으면 모든 과목의 세부항목에서 고름 ' + subs);
  await page.select('#mPreview .mine-pg', 's3-1-1'); await sleep(50);
  ok(/3과목/.test(await tag()), '세부항목을 바꾸면 과목 표시도 바뀜 ' + await tag());
  await page.click('#mAdd'); await sleep(200);
  let c13 = Object.values((await st()).custom)[0];
  ok(c13.pg === 's3-1-1' && c13.sub === 's3', '고른 세부항목의 과목으로 저장 ' + c13.sub + ' ' + c13.pg);

  // 14) 과목과 다른 과목의 세부항목이 연결된 파일: 숨기지 않고 고른 상태로 보여 줌
  await page.click('[data-tab=json]');
  const J = x => page.$eval('#mJson', (e, v) => { e.value = v; }, JSON.stringify({ title: '연결 확인', items: [Object.assign({ subject: 1, q: '아무 낱말도 겹치지 않는 문장', o: ['a', 'b'], a: 1 }, x)] }));
  await J({ page: 's4-1-1' }); await page.click('#mParseJson'); await sleep(150);
  ok((await page.$eval('#mPreview .mine-pg', e => e.value)) === 's4-1-1' && /1과목/.test(await tag()), '다른 과목의 세부항목이 연결된 문제도 연결을 그대로 보여 줌');

  // 15) 내보낸 파일에 시험을 적고, 다른 시험에서 읽으면 세부항목을 다시 추천
  for (const f of fs.readdirSync(dl)) fs.unlinkSync(path.join(dl, f));
  await go('#/'); await go('#/mine');
  await page.click('#mExportAll');
  const n15 = (await saved())[0], f15 = n15 ? fs.readFileSync(path.join(dl, n15), 'utf8') : '{"items":[]}';
  ok(n15 && JSON.parse(f15).items.every(x => x.exam === 'ipe'), '내보낸 JSON에 시험 표시');
  await page.goto(fileUrl(path.join(require('./lib').ROOT, 'bigdata')) + '#/mine', { waitUntil: 'load' }); await sleep(200);
  await page.click('[data-tab=json]');
  await page.$eval('#mJson', (e, v) => { e.value = v; }, f15); await page.click('#mParseJson'); await sleep(150);
  ok((await page.$eval('#mPreview .mine-pg', e => e.value)) !== 's3-1-1', '다른 시험에서 내보낸 파일의 세부항목은 쓰지 않음');

  // 16) 올린 문제가 보기를 번호나 자리로 가리키면 보기를 섞지 않고, 아니면 섞는다
  await page.evaluate(() => {
    const s = window.IPEStore.get(), t = Date.now(), o = ['가', '나', '다', '라', '마'];
    s.custom.mix = { t, set: '순서', sub: 's1', type: 'mc', q: '섞는 문제', o, a: 1, my: 0, e: '다는 이렇고 라는 저렇다' };
    s.custom.no = { t, set: '순서', sub: 's1', type: 'mc', q: '번호 해설', o, a: 1, my: 0, e: '②번은 이런 이유로 틀렸다' };
    s.custom.all = { t, set: '순서', sub: 's1', type: 'mc', q: '모두 보기', o: ['가', '나', '다', '라', '위의 것 모두'], a: 5, my: 0, e: '' };
    ['1) 옳다 2) 그르다', 'A. 옳다\nB. 그르다', '보기 B는 그르다', '(2)는 옳지 않다', '가. 옳다\n나. 그르다'].forEach((e, i) => { s.custom['lab' + i] = { t, set: '순서', sub: 's1', type: 'mc', q: '표시 해설 ' + i, o, a: 1, my: 0, e }; });
    window.IPEStore.replace(s, s.owner);
  });
  const orders = { mix: new Set(), no: new Set(), all: new Set(), lab0: new Set(), lab1: new Set(), lab2: new Set(), lab3: new Set(), lab4: new Set() };
  for (let i = 0; i < 8; i++) {
    await go('#/'); await go('#/mine/solve/' + encodeURIComponent('순서'));
    for (const id in orders) orders[id].add(await page.$$eval(`.q[data-qid="c:${id}"] .opts button`, a => a.map(b => b.dataset.i).join('')));
  }
  ok([...orders.no].join() === '01234' && [...orders.all].join() === '01234', '보기를 번호("②번은")나 자리("위의 것 모두")로 가리키면 적은 순서 그대로 ' + [...orders.no, ...orders.all]);
  ok([0, 1, 2, 3, 4].every(i => [...orders['lab' + i]].join() === '01234'), '해설이 보기를 1)·A.·보기 B·(2)·가.로 가리켜도 적은 순서 그대로 ' + [0, 1, 2, 3, 4].map(i => orders['lab' + i].size));
  // 17) 정답이 여러 개인 문제: 어느 것을 골라도 정답, 나머지는 오답. 내보내기·고치기에서도 정답이 줄지 않는다
  {
    await go('#/mine'); await page.click('#mtab-text'); await page.$eval('#mSet', e => { e.value = ''; e.dispatchEvent(new Event('input')); }); await page.type('#mSet', '복수');
    await page.$eval('#mText', e => { e.value = '1. 복수 문제\n① 하나\n② 둘\n③ 셋\n④ 넷\n정답: ①, ③\n해설: 까닭'; });
    await page.click('#mParseText'); await sleep(60);
    const pv = await page.$eval('.mine-preview', e => e.textContent);
    ok(/1문제를 읽었습니다/.test(pv) && !/복수 정답|여러 개/.test(pv.replace('복수 문제', '')), '복수 정답 문제를 안내 없이 읽음 ' + pv.slice(0, 120));
    await page.click('#mAdd'); await sleep(80);
    const cid = await page.evaluate(() => { const c = IPEStore.get().custom; return Object.keys(c).find(k => c[k].q === '복수 문제'); }), one = `.q[data-qid="c:${cid}"]`;
    const pickOne = async i => { await go('#/'); await go('#/mine/solve/' + encodeURIComponent('복수')); await page.click(`${one} .opts button[data-i="${i}"]`); await sleep(40); return page.$eval(one, e => ({ v: e.querySelector('.verdict').textContent, t: e.querySelector('.explain').textContent, right: [...e.querySelectorAll('.opts button.correct')].map(b => b.dataset.i).sort().join('') })); };
    const p0 = await pickOne(0), p2 = await pickOne(2), p1 = await pickOne(1);
    ok(p0.v === '정답' && p2.v === '정답' && p1.v === '오답' && [p0, p1, p2].every(x => x.right === '02' && !/복수 정답/.test(x.t)), '두 정답 가운데 어느 것을 골라도 정답 ' + JSON.stringify([p0, p2, p1]));
    await go('#/mine/edit/' + cid); 
    ok(await page.$eval('#mForm', f => f.multi.checked && [...f.querySelectorAll('input[name=a]:checked')].map(x => x.value).join() === '1,3'), '고치기 화면에 두 정답이 표시됨');
    await page.click('#mForm button[type=submit]'); await sleep(60);
    const c1 = await page.evaluate(k => IPEStore.get().custom[k], cid); ok(c1.a === 1 && JSON.stringify(c1.also) === '[3]', '그대로 저장해도 두 정답 유지 ' + JSON.stringify(c1));
    await go('#/mine/edit/' + cid); await page.click('#mForm input[name=multi]'); await page.click('#mForm input[name=a][value="2"]'); await page.click('#mForm button[type=submit]'); await sleep(60);
    const c2 = await page.evaluate(k => IPEStore.get().custom[k], cid); ok(c2.a === 2 && !c2.also, '정답 하나로 바꾸면 하나만 저장 ' + JSON.stringify(c2));
  }
  ok(orders.mix.size > 1, '그 밖의 올린 문제는 보기를 섞음 ' + orders.mix.size + '가지');

  // 쓰던 글: 휴대폰에서 CBT 앱에 다녀오면 화면이 새로 열릴 수 있다. 추가하기 전까지는 붙여 넣은 글과 입력하던 내용이 남아 있어야 한다
  {
    const v = s => page.$eval(s, e => e.value), again = async () => { await page.reload({ waitUntil: 'load' }); await sleep(200); };
    await go('#/'); await go('#/mine'); await page.click('#mtab-text');
    await page.$eval('#mSet', e => { e.value = ''; }); await page.type('#mSet', '쓰던 회차'); await page.type('#mText', '1. 쓰던 문제');
    await again();
    ok(await v('#mText') === '1. 쓰던 문제' && await v('#mSet') === '쓰던 회차', '새로고침해도 붙여 넣은 글과 회차가 남음');
    await page.click('#mtab-form'); await page.type('#mForm [name=q]', '직접 쓰던 문제'); await page.type('#mForm [name=o1]', '가'); await page.type('#mForm [name=o2]', '나'); await page.select('#mForm [name=sub]', 's2');
    await page.click('#mForm input[name=multi]'); await page.click('#mForm input[name=a][value="1"]'); await page.click('#mForm input[name=a][value="2"]');
    await go('#/wrong'); await again(); await go('#/mine');
    const f = await page.$eval('#mForm', f => [f.q.value, f.o1.value, f.o2.value, f.sub.value, f.multi.checked, [...f.querySelectorAll('input[name=a]:checked')].map(x => x.value).join(), !f.closest('[hidden]')]);
    ok(JSON.stringify(f) === JSON.stringify(['직접 쓰던 문제', '가', '나', 's2', true, '1,2', true]), '다른 화면에 다녀오고 새로고침해도 직접 입력하던 내용과 탭이 남음 ' + JSON.stringify(f));
    await page.click('#mForm button[type=submit]'); await sleep(100); await again();
    ok(await v('#mForm [name=q]') === '' && await v('#mText') === '1. 쓰던 문제', '추가한 뒤에는 입력칸이 비고, 붙여넣기 칸에 쓰던 글은 남음');
    await page.click('#mtab-form'); await page.click('#mForm input[name=type][value=short]'); await page.type('#mForm [name=ans]', '답'); await again();
    ok(await page.$eval('#mForm', f => f.ans.value === '답' && !f.querySelector('.mf-short').hidden && f.querySelector('.mf-mc').hidden), '단답형으로 쓰던 것도 그대로');
    await page.click('#mtab-text'); await page.$eval('#mText', (e, t) => { e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, '1. 쓰던 문제\n① 가\n② 나\n정답: ①');
    await page.click('#mParseText'); await sleep(60); await page.click('#mAdd'); await sleep(80); await again();
    ok(await v('#mText') === '', '붙여 넣은 문제를 추가하면 칸이 비고 다시 나타나지 않음');
    // 고치던 내용도 저장하거나 취소하기 전까지 남는다
    const eid = await page.evaluate(() => Object.keys(IPEStore.get().custom)[0]), was = await page.evaluate(k => IPEStore.get().custom[k].q, eid);
    await go('#/mine/edit/' + eid); await page.type('#mForm [name=e]', '고치던 해설'); await again();
    ok(/고치던 해설/.test(await v('#mForm [name=e]')) && /저장하지 않은/.test(await text('#toast')), '고치던 내용이 새로고침해도 남고 알려 줌 ' + await text('#toast'));
    await page.evaluate(() => [...document.querySelectorAll('#mForm .actions a')].find(a => a.textContent === '취소').click()); await sleep(150); await go('#/mine/edit/' + eid);
    ok(!/고치던 해설/.test(await v('#mForm [name=e]')) && await page.evaluate(k => IPEStore.get().custom[k].q, eid) === was, '취소하면 버림');
    await page.type('#mForm [name=e]', '저장할 해설'); await page.click('#mForm button[type=submit]'); await sleep(120); await go('#/mine/edit/' + eid); await again();
    ok(/저장할 해설/.test(await v('#mForm [name=e]')) && !/저장하지 않은/.test(await text('#toast')), '저장한 뒤에는 되살리지 않음'); await go('#/mine'); await page.click('#mtab-text');
    // 로그인해 쓰던 글은 로그아웃한 화면에 보이지 않는다
    await page.type('#mText', '남의 글'); await page.evaluate(() => { document.activeElement.blur(); const k = 'mine-draft-' + EXAM.id; if (sessionStorage.getItem(k)) { const d = JSON.parse(sessionStorage.getItem(k)); d.owner = 'uidA'; sessionStorage.setItem(k, JSON.stringify(d)); } }); await again();
    ok(await v('#mText') === '', '다른 계정으로 쓰던 글은 보이지 않음');
  }

  // 읽어 온 뒤에 적은 회차 이름과 기본 과목도 저장되고, 직접 고른 세부항목과 오답노트 표시는 그대로
  await page.goto(fileUrl() + '#/', { waitUntil: 'load' }); await page.evaluate(k => { localStorage.removeItem(k); sessionStorage.clear(); }, KEY); await page.reload({ waitUntil: 'load' }); await sleep(200); await go('#/mine');
  await page.click('#mtab-text');
  await page.$eval('#mText', e => { e.value = '1. 정규화의 목적으로 알맞은 것은?\n① 중복 제거\n② 암호화\n정답: ①\n2. 이상 현상이 아닌 것은?\n① 삽입 이상\n② 조회 이상\n정답: ②\n1과목\n3. UML의 정적 다이어그램은?\n① 클래스\n② 시퀀스\n정답: ①'; });
  await page.click('#mParseText'); await sleep(150);
  await page.select('#mPreview .mine-pg[data-i="1"]', 's1-1-1'); await page.click('#mToWrong');
  await page.type('#mSet', '늦게 적은 회차'); ok(/회차: 늦게 적은 회차/.test(await text('#mPreview')), '읽어 온 뒤에 적은 회차 이름이 미리 보기에 바로 나옴');
  await page.select('#mSubj', 's3'); await sleep(100);
  ok(!(await page.$eval('#mToWrong', e => e.checked)) && (await page.$eval('#mPreview .mine-pg[data-i="1"]', e => e.value)) === 's1-1-1', '과목을 바꿔도 고른 세부항목과 오답노트 표시는 그대로');
  await page.click('#mAdd'); await sleep(150);
  const late = Object.values((await st()).custom).sort((a, b) => a.q < b.q ? 1 : -1);
  const by = w => late.find(c => c.q.includes(w));
  ok(late.length === 3 && late.every(c => c.set === '늦게 적은 회차') && by('정규화').sub === 's3' && /^(s3-|$)/.test(by('정규화').pg || '') && by('이상 현상').sub === 's3' && by('이상 현상').pg === 's1-1-1' && by('UML').sub === 's1', '늦게 적은 회차·과목으로 저장, 글에 적힌 과목은 그대로 ' + JSON.stringify(late.map(c => [c.sub, c.pg])));
  // 300문제가 넘는 전체 백업도 한 번에
  await page.evaluate(() => {
    document.querySelector('#mtab-json').click();
    document.querySelector('#mJson').value = JSON.stringify({ title: '', items: Array.from({ length: 450 }, (_, i) => ({ exam: 'ipe', set: '백업 ' + i % 3, q: '백업 문제 ' + i, o: ['가', '나'], a: 1 })) });
    document.querySelector('#mParseJson').click();
  });
  ok(/450문제를 읽었습니다/.test(await text('#mPreview')) && /회차: 백업 0 외 2개/.test(await text('#mPreview')), '전체 백업 450문제와 회차 수');
  await page.evaluate(() => document.querySelector('#mAdd').click()); await sleep(200);
  ok(Object.keys((await st()).custom).length === 453, '450문제를 모두 추가');
  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close();
  fs.rmSync(dl, { recursive: true, force: true });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
