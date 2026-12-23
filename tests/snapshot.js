// 화면 비교 도구: 고치기 전후의 화면이 글자 그대로 같은지 확인한다(코드를 옮기거나 나눌 때 쓴다. npm test에는 없음).
// 사용: node tests/snapshot.js save     지금 화면을 임시 폴더에 저장
//       node tests/snapshot.js compare  저장해 둔 화면과 비교(다르면 실패)
// 시각과 무작위를 고정하고, 기록이 없을 때와 있을 때 모든 화면의 body를 비교한다. <script> 태그는 화면이 아니므로 뺀다.
const fs = require('fs'), os = require('os'), path = require('path');
const { loadIPE, allQuestions, launch, fileUrl } = require('./lib');
const FILE = path.join(os.tmpdir(), 'ipe-snapshot.json');
const mode = process.argv[2];
if (!['save', 'compare'].includes(mode)) { console.log('사용: node tests/snapshot.js save|compare'); process.exit(1); }

const NOW = new Date(2027, 1, 10, 9, 30).getTime(), DAY = 86400000;
const IPE = loadIPE(), Q = allQuestions(IPE);
const pageIds = [...new Set(IPE.subjects.flatMap(s => s.majors.flatMap(m => m.subs.map(u => `${s.id}-${m.no}-${u.no}`))))];

// 기록이 있는 상태: 페이지마다 첫 문제와 마지막 문제를 틀렸고, 모의고사 기록·시험일·올린 문제가 있다
function used(kind) {
  const s = { done: {}, wrong: {}, stats: {}, mocks: [], pmocks: [], del: {}, custom: {}, prefs: { examDate: { v: '2027-03-06', kind, t: NOW } }, drafts: {} };
  pageIds.forEach((id, i) => {
    if (i % 3 === 0) s.done[id] = NOW - i * 1000;
    const qs = Q.filter(q => q.pid === id);
    [qs[0], qs[qs.length - 1]].filter(Boolean).forEach((q, k) => {
      const t = NOW - (i % 9) * DAY - i * 60000 - k;
      s.wrong[q.id] = { t }; s.stats[q.id] = { c: i % 4, w: 1 + i % 3, s: i % 2, t };
    });
  });
  for (let i = 0; i < 7; i++) {
    s.mocks.push({ t: NOW - (9 - i) * DAY, avg: 50 + i * 4, pass: i > 3, s: [35 + i * 5, 60, 55 + i, 70], used: 5000 + i });
    s.pmocks.push({ t: NOW - (9 - i) * DAY + 5, score: 40 + i * 5, pass: i > 3, right: 8 + i, n: 20, used: 7000 + i, pend: i === 6 ? 1 : 0, u: NOW - DAY });
  }
  ['s1', 's2', 's3', 's4', 'p', ''].forEach((sub, i) => {
    const c = i % 2 ? { type: 'short', q: `단답 ${i}`, ans: ['가', '나'], myText: '다' } : { type: 'mc', q: `객관식 ${i} ERD`, o: ['가', '나', '다', '라'], a: 2, my: 1 };
    s.custom['m' + i] = Object.assign(c, { t: NOW - DAY, set: i < 3 ? '1회' : '2회', sub, e: '해설 ' + i, code: i ? '' : 'int a = 1;' });
    if (i < 4) { s.wrong['c:m' + i] = { t: NOW - 5 * DAY }; s.stats['c:m' + i] = { c: 0, w: 3, s: 0, t: NOW - 5 * DAY }; }
  });
  return s;
}
const ROUTES = ['', ...pageIds.map(id => 'p/' + id), 'mock', 'pmock', 'practice', 'practice/s2', 'practice/weak',
  ...['all', 'code', 'c', 'java', 'py', 'sql', 'key', 'essay'].map(a => 'drill/' + a),
  'wrong', 'wrong/due', 'wrong/mine', ...IPE.subjects.map(s => 'wrong/' + s.id), 'wrong/print', 'mine', 'mine/edit/m0', 'mine/solve/1%ED%9A%8C',
  'changes', 'privacy', 'search/ERD', 'search/' + encodeURIComponent('없는말')];

const setup = `(() => {
  const NOW = ${NOW}, RealDate = Date;
  class FixedDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(NOW); } static now() { return NOW; } }
  window.Date = FixedDate;
  let seed = 20270101;
  Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
})();`;

(async () => {
  const browser = await launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND'] });   // 글꼴 CDN 등 외부 요청은 바로 실패
  const out = {};
  const grab = page => page.evaluate(() => {
    const b = document.body.cloneNode(true);
    b.querySelectorAll('script').forEach(s => s.remove());
    return document.title + '\n' + b.innerHTML.replace(/\n\s*\n+/g, '\n');
  });
  let seq = 0;
  for (const [name, state, routes] of [['기록 없음', null, ROUTES], ['기록 있음', used('필기'), ROUTES], ['실기 시험일', used('실기'), ['']]]) {
    const page = await browser.newPage();
    page.on('dialog', d => d.accept());
    page.on('pageerror', e => { console.log('JS 오류', e.message); process.exitCode = 1; });
    await page.evaluateOnNewDocument(setup);
    await page.evaluateOnNewDocument(s => { try { localStorage.clear(); if (s) localStorage.setItem('ipe2027-study-v1', s); } catch (e) {} }, state && JSON.stringify(state));
    const open = r => page.goto(`${fileUrl()}?n=${++seq}#/${r}`, { waitUntil: 'load' });
    for (const r of routes) { await open(r); out[`${name} #/${r}`] = await grab(page); }
    if (routes.length > 1) {
      // 채점 결과 화면: 몇 문제만 답하고 제출
      await open('mock');
      await page.evaluate(() => { document.querySelectorAll('.q').forEach((q, i) => { if (i % 2) q.querySelectorAll('.opts button')[i % 4].click(); }); document.querySelector('#submitMock').click(); });
      out[`${name} 필기 채점`] = await grab(page);
      await open('pmock');
      await page.evaluate(() => {
        document.querySelectorAll('.q').forEach((q, i) => { const f = q.querySelector('input, textarea'), it = IPE.subjects.find(s => s.id === 'p').majors.flatMap(m => m.subs.map(u => ({ id: `p-${m.no}-${u.no}`, u }))).find(x => x.id === q.dataset.qid.split('#')[0]).u.quiz[+q.dataset.qid.split('#')[1]]; f.value = i % 3 ? (it.ans ? it.ans[0] : it.model) : '틀린 답'; f.dispatchEvent(new Event('input')); });
        document.querySelector('#submitMock').click();
      });
      out[`${name} 실기 채점`] = await grab(page);
      await page.evaluate(() => { document.querySelectorAll('.verdict.pend').forEach(v => v.closest('.explain').querySelector('[data-self="1"]').click()); });
      out[`${name} 실기 직접 채점`] = await grab(page);
      out[`${name} 저장된 기록`] = await page.evaluate(() => localStorage.getItem('ipe2027-study-v1'));
      // 내 문제 올리기: 양식·요청 문구와 미리 보기, 내보내기
      await open('mine');
      out[`${name} 올리기 문구`] = await page.evaluate(() => JSON.stringify([IPEImport.TEMPLATE, IPEImport.PROMPT, IPEImport.SUBJ_NAMES]));
      await page.evaluate(() => { document.querySelector('[data-tab=json]').click(); document.querySelector('#mJson').value = IPEImport.TEMPLATE; document.querySelector('#mParseJson').click(); });
      out[`${name} 올리기 미리 보기`] = await grab(page);
      out[`${name} 내보내기`] = await page.evaluate(async () => {
        const b = document.querySelector('#mExportAll'); if (!b) return '';
        let got; const real = URL.createObjectURL; URL.createObjectURL = x => { got = x; return real.call(URL, x); };
        b.click(); return got ? got.text() : '내려받기 없음';
      });
    }
    await page.close();
  }
  await browser.close();
  const n = Object.keys(out).length;
  if (mode === 'save') { fs.writeFileSync(FILE, JSON.stringify(out)); console.log(`[snapshot] ${n}개 화면 저장: ${FILE}`); return; }
  const old = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  let diffs = 0;
  for (const k of new Set([...Object.keys(old), ...Object.keys(out)])) {
    const a = old[k], b = out[k];
    if (a === b) continue;
    if (++diffs > 10) continue;
    if (a == null || b == null) { console.log('다름', k, a == null ? '(새 화면)' : '(없어진 화면)'); continue; }
    let i = 0; while (a[i] === b[i]) i++;
    console.log(`다름 ${k}\n  전: ${JSON.stringify(a.slice(Math.max(0, i - 40), i + 80))}\n  후: ${JSON.stringify(b.slice(Math.max(0, i - 40), i + 80))}`);
  }
  console.log(diffs ? `[snapshot] ${n}개 중 ${diffs}개 다름` : `[snapshot] ${n}개 화면 모두 같음`);
  if (diffs) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
