// 정처기 서비스 워커. 동작은 assets/sw-common.js에 있다.
// 파일을 추가하거나 빼면 core를 고치고 version을 올린다(tests/check.js가 index.html과 같은지 확인).
importScripts('assets/sw-common.js');
startSW({
  prefix: 'ipe2027-',
  version: 'v11',
  skip: /^\/bigdata(\/|$)/,   // 빅분기는 자기 서비스 워커(bigdata/sw.js)가 맡는다
  core: [
    './',
    'index.html',
    'manifest.webmanifest',
    'assets/style.css',
    'assets/core.js',
    'assets/exam-ipe.js',
    'assets/mock.js',
    'assets/mine.js',
    'assets/app.js',
    'assets/firebase-config.js',
    'assets/import.js',
    'assets/grade.js',
    'assets/changelog.js',
    'assets/sync.js',
    'assets/sync-firebase.js',
    'assets/move.js',
    'data/s1.js',
    'data/s1b.js',
    'data/s2.js',
    'data/s2b.js',
    'data/s3.js',
    'data/s3b.js',
    'data/s4.js',
    'data/s4b.js',
    'data/practical.js',
    'data/easy.js',
    'icons/icon.svg',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/icon-maskable-512.png',
    'icons/apple-touch-icon.png'
  ]
});
