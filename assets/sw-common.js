// 오프라인 사용을 위한 서비스 워커 공통 코드. 시험마다 있는 sw.js가 importScripts로 불러 startSW를 부른다
// (웹에 게시했을 때만 app.js가 등록한다).
// - 처음 방문할 때 사이트 파일을 모두 저장해 두고, 이후에는 저장본을 먼저 보여 준 뒤 뒤에서 새 버전을 받아 둔다
//   (stale-while-revalidate). 수정본을 게시하면 뒤에서 받은 파일이 달라진 것을 알아채 화면에 "새로고침" 안내를 띄운다.
// - 글꼴 CDN(cdn.jsdelivr.net)도 받아 둔 만큼 저장한다. 그 밖의 외부 요청(로그인·DB 등)은 건드리지 않는다.
// prefix  : 저장본 이름 앞부분. 이 이름으로 시작하는 예전 저장본만 지운다(다른 시험의 저장본은 그대로 둔다)
// version : 저장본 번호. 파일을 추가하거나 빼면 올린다
// core    : 미리 저장할 파일. index.html이 불러오는 파일과 같아야 한다(tests/check.js가 확인)
// skip    : 처리하지 않을 경로(정규식, 없어도 됨)
function startSW(opts) {
  var CACHE = opts.prefix + opts.version;

  self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(opts.core); }).then(function () { return self.skipWaiting(); }));
  });

  self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf(opts.prefix) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
  });

  var notified = 0;
  function notify() {
    if (Date.now() - notified < 5000) return;   // 파일 여러 개가 바뀌어도 한 번만
    notified = Date.now();
    self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ type: 'updated' }); }); });
  }

  self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    var url = new URL(req.url);
    var same = url.origin === self.location.origin;
    if (!same && url.hostname !== 'cdn.jsdelivr.net') return;   // 그 밖의 외부 요청은 그대로 통과
    if (same && url.pathname.indexOf('/__/') === 0) return;      // Firebase 예약 경로(로그인 처리 등)는 저장하지 않음
    if (same && opts.skip && opts.skip.test(url.pathname)) return;
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req, { ignoreSearch: same }).then(function (hit) {
        var old = hit && same && /\.(js|css|html)$|\/$/.test(url.pathname) ? hit.clone() : null;
        var net = fetch(req).then(function (res) {
          if (res && res.ok) {
            // 저장본과 내용이 다르면(새로 게시됨) 화면에 알려 새로고침을 권한다
            if (old) Promise.all([old.text(), res.clone().text()]).then(function (t) { if (t[0] !== t[1]) notify(); });
            c.put(req, res.clone());
          }
          return res;
        }).catch(function () { return hit || (req.mode === 'navigate' ? c.match('index.html') : Response.error()); });
        if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
        return net;
      });
    }));
  });
}
