// 오프라인 사용을 위한 서비스 워커 공통 코드. 시험마다 있는 sw.js가 importScripts로 불러 startSW를 부른다
// (웹에 게시했을 때만 app.js가 등록한다).
// - 처음 방문할 때 사이트 파일(core)을 모두 저장해 두고, 이후에는 저장본을 먼저 보여 준다.
// - 화면을 열 때마다 뒤에서 core를 다시 받아 견준다. 달라진 것이 있으면 모두 받은 뒤에 한꺼번에 바꾸고 화면에 "새로고침" 안내를 띄운다.
//   하나라도 받지 못하면 아무것도 바꾸지 않는다(파일마다 따로 바꾸면 옛 파일과 새 파일이 섞여 열린다). 다음에 열 때 다시 한다.
// - 그 밖의 파일(실기 CSV 등)과 글꼴 CDN(cdn.jsdelivr.net)은 쓴 만큼 저장한다. 다른 외부 요청(로그인·DB 등)은 건드리지 않는다.
// prefix  : 저장본 이름 앞부분. 이 이름으로 시작하는 예전 저장본만 지운다(다른 시험의 저장본은 그대로 둔다)
// version : 저장본 번호. 파일을 추가하거나 빼거나 이 파일을 고치면 올린다
// core    : 미리 저장할 파일. index.html이 불러오는 파일과 같아야 한다(tests/check.js가 확인)
// skip    : 처리하지 않을 경로(정규식, 없어도 됨)
function startSW(opts) {
  var CACHE = opts.prefix + opts.version, QUIET = 1000;
  var CORE = {};
  opts.core.forEach(function (u) { CORE[new URL(u, self.location.href).pathname] = 1; });
  var lastUse = 0;                    // core를 마지막으로 내준 때. 화면이 열리는 도중에는 저장본을 바꾸지 않는다
  var swapped = Promise.resolve();    // 저장본을 바꾸는 중이면 끝난 뒤에 내준다
  var refreshing = null;

  function tell(cs) { cs.forEach(function (c) { c.postMessage({ type: 'updated' }); }); }

  self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(opts.core); }).then(function () { return self.skipWaiting(); }));
  });

  self.addEventListener('activate', function (e) {
    // 예전 저장본으로 열려 있던 화면에는 새 버전을 알린다
    e.waitUntil(Promise.all([caches.keys(), self.clients.matchAll({ type: 'window' })]).then(function (r) {
      var olds = r[0].filter(function (k) { return k.indexOf(opts.prefix) === 0 && k !== CACHE; });
      return Promise.all(olds.map(function (k) { return caches.delete(k); })).then(function () { return self.clients.claim(); }).then(function () { if (olds.length) tell(r[1]); });
    }));
  });

  function whenQuiet() {
    var left = lastUse + QUIET - Date.now();
    return left <= 0 ? Promise.resolve() : new Promise(function (r) { setTimeout(r, left); }).then(whenQuiet);
  }
  function refresh() {
    if (!refreshing) refreshing = caches.open(CACHE).then(function (c) {
      return Promise.all(opts.core.map(function (u) {
        return Promise.all([fetch(u, { cache: 'no-cache' }), c.match(u)]).then(function (r) {
          if (!r[0].ok) throw new Error(u + ' ' + r[0].status);
          return Promise.all([r[0].clone().text(), r[1] ? r[1].text() : null]).then(function (t) { return t[0] === t[1] ? null : { u: u, res: r[0] }; });
        });
      })).then(function (list) {
        list = list.filter(Boolean);
        if (!list.length) return;
        return whenQuiet().then(function () {
          // 저장 공간이 모자라 일부만 바뀌면 섞이므로 저장본을 버린다(다음에는 모두 새로 받음)
          swapped = Promise.all(list.map(function (x) { return c.put(x.u, x.res); })).catch(function () { return caches.delete(CACHE); });
          return swapped;
        }).then(function () { return self.clients.matchAll({ type: 'window' }); }).then(tell);
      });
    }).catch(function () {}).then(function () { refreshing = null; });
    return refreshing;
  }

  self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    var url = new URL(req.url);
    var same = url.origin === self.location.origin;
    if (!same && url.hostname !== 'cdn.jsdelivr.net') return;   // 그 밖의 외부 요청은 그대로 통과
    if (same && url.pathname.indexOf('/__/') === 0) return;      // Firebase 예약 경로(로그인 처리 등)는 저장하지 않음
    if (same && opts.skip && opts.skip.test(url.pathname)) return;
    var core = same && CORE[url.pathname] === 1;
    if (core) lastUse = Date.now();
    e.respondWith(swapped.then(function () { return caches.open(CACHE); }).then(function (c) {
      return c.match(req, { ignoreSearch: same }).then(function (hit) {
        if (hit && core) return hit;
        var net = fetch(req).then(function (res) {
          if (res && res.ok) c.put(req, res.clone()).catch(function () {});
          return res;
        }).catch(function () { return hit || (req.mode === 'navigate' ? c.match('index.html') : Response.error()); });
        if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
        return net;
      });
    }));
    if (core && req.mode === 'navigate') e.waitUntil(refresh());
  });
}
