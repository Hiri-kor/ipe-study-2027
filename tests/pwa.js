// PWA(오프라인 사용) 테스트: 로컬 웹 서버로 띄운 뒤 서비스 워커 등록 → 오프라인 전환 → 새로고침해도 열리는지
// 사용: node tests/pwa.js
const { serve, launch, reporter, sleep } = require('./lib');
const T = reporter('pwa'), ok = T.ok;

(async () => {
  const srv = await serve();
  const browser = await launch();
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(srv.url, { waitUntil: 'load' });
  const reg = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(r => !!r.active), new Promise(r => setTimeout(() => r(false), 8000))]));
  ok(reg, '서비스 워커 등록·활성화');
  await sleep(500);
  const cached = await page.evaluate(async () => { const keys = await caches.keys(); const c = await caches.open(keys[0]); return (await c.keys()).map(r => new URL(r.url).pathname); });
  ok(['/index.html', '/assets/app.js', '/data/practical.js', '/icons/icon-192.png'].every(p => cached.includes(p)), `사이트 파일 저장 (${cached.length}개)`);
  const man = await page.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); if (!l) return null; return (await fetch(l.href)).json(); });
  ok(man && man.name && man.icons.length >= 3 && man.start_url, '웹에서는 앱 설치 정보(manifest) 연결');

  // 오프라인으로 바꾸고 새로고침
  await page.reload({ waitUntil: 'load' }); await sleep(300);   // 서비스 워커가 페이지를 제어하도록 한 번 더 연다
  await page.setOfflineMode(true);
  await page.reload({ waitUntil: 'load' }); await sleep(500);
  ok(await page.evaluate(() => !!document.querySelector('.hero h1')), '오프라인에서 새로고침해도 처음 화면 표시');
  await page.evaluate(() => { location.hash = '#/p/p-3-1'; }); await sleep(200);
  ok(await page.evaluate(() => document.querySelectorAll('.quiz .q').length > 0), '오프라인에서 다른 페이지·문제 표시');
  await page.setOfflineMode(false);
  ok(!errs.length, 'JS 오류 없음 ' + JSON.stringify(errs));
  await browser.close(); await srv.close();

  // 새로 게시하면 "새 버전" 안내: 사이트를 임시 폴더에 복사해 띄운 뒤 app.js를 바꿔 본다
  const fs = require('fs'), os = require('os'), path = require('path');
  const { ROOT } = require('./lib');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ipe-pwa-'));
  for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'assets', 'data', 'icons']) fs.cpSync(path.join(ROOT, f), path.join(tmp, f), { recursive: true });
  const srv2 = await serve(tmp);
  const b2 = await launch(); const p2 = await b2.newPage();
  // 다른 시험(빅분기)의 저장본과 예전 정처기 저장본을 미리 만들어 둔다
  fs.mkdirSync(path.join(tmp, 'bigdata'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'bigdata', 'probe.html'), '<!DOCTYPE html><title>probe</title>');
  await p2.goto(srv2.url + 'manifest.webmanifest', { waitUntil: 'load' });
  await p2.evaluate(async () => { for (const n of ['bigdata2027-v1', 'ipe2027-v1']) await (await caches.open(n)).put('/x', new Response(n)); });
  await p2.goto(srv2.url, { waitUntil: 'load' });
  await p2.evaluate(() => navigator.serviceWorker.ready); await sleep(500);
  const names = await p2.evaluate(() => caches.keys());
  ok(names.includes('bigdata2027-v1'), '다른 시험의 오프라인 저장본은 지우지 않음 ' + JSON.stringify(names));
  ok(!names.includes('ipe2027-v1') && names.filter(n => n.startsWith('ipe2027-')).length === 1, '예전 정처기 저장본은 지움');
  await p2.reload({ waitUntil: 'load' }); await sleep(800);
  const probe = await p2.evaluate(async () => {
    await fetch('/bigdata/probe.html'); await new Promise(r => setTimeout(r, 200));
    const hit = []; for (const n of await caches.keys()) if (await (await caches.open(n)).match('/bigdata/probe.html')) hit.push(n);
    return { controlled: !!navigator.serviceWorker.controller, hit };
  });
  ok(probe.controlled && !probe.hit.length, '정처기 서비스 워커는 /bigdata/ 요청을 저장하지 않음 ' + JSON.stringify(probe));
  ok(!(await p2.$('#toast.show')), '바뀐 게 없으면 새 버전 안내 없음');
  fs.appendFileSync(path.join(tmp, 'assets', 'app.js'), '\n// 새 버전\n');
  // 안내는 새 파일을 모두 받아 저장본을 바꾼 뒤에(화면이 열리고 1초 넘게 지나서) 뜬다
  const told = () => p2.waitForSelector('#toast.show .toast-btn', { timeout: 10000 }).catch(() => {});
  await p2.reload({ waitUntil: 'load' }); await told();
  const upd = await p2.$eval('#toast', e => e.classList.contains('show') && e.textContent).catch(() => '');
  ok(/새 버전이 게시되었습니다/.test(upd) && !!(await p2.$('#toast .toast-btn')), '새로 게시하면 새로고침 안내');
  await p2.click('#toast .toast-btn'); await sleep(800);
  const fresh = await p2.evaluate(async () => (await (await fetch('assets/app.js')).text()).includes('// 새 버전'));
  ok(fresh && !(await p2.$('#toast.show')), '새로고침하면 새 버전 적용');
  // 새 버전의 파일 하나를 받지 못하면 아무것도 바꾸지 않는다(옛 파일과 새 파일이 섞이지 않게). 받을 수 있게 되면 한꺼번에
  const s3 = path.join(tmp, 'data', 's3.js'), s3txt = fs.readFileSync(s3);
  for (const f of ['app.js', 'core.js']) fs.appendFileSync(path.join(tmp, 'assets', f), '\n// 다음 버전\n');
  fs.rmSync(s3);
  const have = () => p2.evaluate(async () => { const o = []; for (const f of ['app.js', 'core.js']) o.push((await (await fetch('assets/' + f)).text()).includes('// 다음 버전')); return o.join(); });
  await p2.reload({ waitUntil: 'load' }); await sleep(2000);
  const part = [await have(), !!(await p2.$('#toast.show')), await p2.evaluate(() => !!document.querySelector('.hero h1'))];
  fs.writeFileSync(s3, s3txt);
  await p2.reload({ waitUntil: 'load' }); await told(); const all = await have();
  ok(part.join() === 'false,false,false,true' && all === 'true,true', '새 버전은 모두 받은 뒤 한꺼번에 바뀜 ' + JSON.stringify([part, all]));
  await b2.close(); await srv2.close(); fs.rmSync(tmp, { recursive: true, force: true });

  // 느린 연결의 첫 방문: 스크립트가 늦게 와도 화면이 크게 밀리지 않아야 한다(빈 바닥글이 위에 그려졌다가 내려가던 문제)
  const srv3 = await serve(), b3 = await launch();
  for (const dir of ['', 'bigdata/']) {
    const ctx = await b3.createBrowserContext(), p3 = await ctx.newPage();
    await p3.setViewport({ width: 390, height: 844, isMobile: true });
    await p3.setRequestInterception(true);
    p3.on('request', r => { if (r.url().startsWith(srv3.url)) setTimeout(() => r.continue().catch(() => {}), r.resourceType() === 'script' ? 600 : 0); else r.abort().catch(() => {}); });
    await p3.evaluateOnNewDocument(() => { window.SHIFT = []; new PerformanceObserver(l => l.getEntries().forEach(e => SHIFT.push([+e.value.toFixed(3)].concat(e.sources.map(s => s.node && (s.node.id || s.node.className || s.node.nodeName)))))).observe({ type: 'layout-shift', buffered: true }); });
    await p3.goto(srv3.url + dir, { waitUntil: 'load' }); await p3.waitForSelector('.hero h1'); await sleep(500);
    const shift = await p3.evaluate(() => SHIFT), sum = shift.reduce((n, x) => n + x[0], 0);
    ok(sum < 0.1, `첫 화면 밀림이 0.1 미만 /${dir} ` + sum.toFixed(3) + ' ' + JSON.stringify(shift));
    ok(await p3.$eval('#siteFoot', f => f.offsetHeight > 0), `바닥글은 불러온 뒤 보임 /${dir}`);
    await ctx.close();
  }
  await b3.close(); await srv3.close();
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
