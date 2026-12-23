// 글꼴 CDN이 안 될 때 테스트: (1) 인터넷 끊김 (2) CDN 무응답 — 두 경우 모두 바로 화면이 나오고, 대체 글꼴로 320px에서도 넘치지 않는지
// 사용: node tests/fonts.js
const { launch, reporter, sleep, fileUrl } = require('./lib');
const T = reporter('fonts'), ok = T.ok;

async function run(browser, mode) {
  const page = await browser.newPage();
  page.on('dialog', d => d.accept());   // 모의고사에서 나갈 때 확인 창
  await page.setRequestInterception(true);
  page.on('request', r => {
    if (r.url().startsWith('file:') || r.url().startsWith('data:')) return r.continue();
    if (mode === 'abort') return r.abort('internetdisconnected');
    /* hang: 응답하지 않음 */
  });
  await page.setViewport({ width: 1280, height: 900 });
  const t0 = Date.now();
  page.goto(fileUrl()).catch(() => {});
  let ready = -1;
  for (let i = 0; i < 50; i++) {
    await sleep(100);
    if (await page.evaluate(() => !!document.querySelector('.hero h1')).catch(() => false)) { ready = Date.now() - t0; break; }
  }
  ok(ready >= 0 && ready < 3000, `${mode === 'abort' ? '인터넷 끊김' : 'CDN 무응답'}: ${ready}ms 만에 화면 표시`);
  if (ready < 0) { await page.close(); return; }
  const ids = await page.$$eval('.sidebar a[href^="#/p/"]', as => as.map(a => a.getAttribute('href')));
  const bad = [];
  for (const w of [1280, 390, 320]) {
    await page.setViewport({ width: w, height: 800 });
    for (const h of ['#/', '#/mock', '#/wrong', '#/drill', '#/practice', ...ids]) {
      await page.evaluate(h => { location.hash = h; }, h); await sleep(30);
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) bad.push(w + ' ' + h);
    }
  }
  ok(!bad.length, `${mode}: 대체 글꼴로 모든 화면(${ids.length + 4}개 × 3가지 폭) 가로 넘침 없음 ` + JSON.stringify(bad.slice(0, 5)));
  await page.close();
}

(async () => {
  const browser = await launch();
  await run(browser, 'abort');
  await run(browser, 'hang');
  await browser.close();
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
