// 오프라인 사용을 위한 서비스 워커 (웹에 게시했을 때만 app.js가 등록한다).
// - 처음 방문할 때 사이트 파일을 모두 저장해 두고, 이후에는 저장본을 먼저 보여 준 뒤 뒤에서 새 버전을 받아 둔다
//   (stale-while-revalidate). 수정본을 게시하면 뒤에서 받은 파일이 달라진 것을 알아채 화면에 "새로고침" 안내를 띄운다.
// - 글꼴 CDN(cdn.jsdelivr.net)도 받아 둔 만큼 저장한다. 그 밖의 외부 요청(로그인·DB 등)은 건드리지 않는다.
// - CORE 목록은 index.html이 불러오는 파일과 같아야 한다(tests/check.js가 확인).
var CACHE = 'ipe2027-v6';
var CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/style.css',
  'assets/core.js',
  'assets/exam-ipe.js',
  'assets/app.js',
  'assets/firebase-config.js',
  'assets/import.js',
  'assets/changelog.js',
  'assets/sync.js',
  'assets/sync-firebase.js',
  'data/s1.js',
  'data/s1b.js',
  'data/s2.js',
  'data/s2b.js',
  'data/s3.js',
  'data/s3b.js',
  'data/s4.js',
  'data/s4b.js',
  'data/practical.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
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
