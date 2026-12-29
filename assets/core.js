// 데이터 파일들이 공통으로 쓰는 등록소.
// 본문/코드는 String.raw(R``)로 작성해 역슬래시(\n 등)가 그대로 보존되게 한다.
// [[code]] ... [[/code]] 사이의 내용은 app.js가 HTML 이스케이프해서 코드 블록으로 만든다.
// 시험별 저장 키와 짧은 이름. 로그아웃하거나 기록을 지울 때 모든 시험의 기록을 함께 다루려고 여기에 모은다(assets/sync.js).
// 각 시험 설정의 keys.study와 같아야 한다(tests/check.js가 확인).
var EXAM_KEYS = { ipe: 'ipe2027-study-v1', bigdata: 'bigdata2027-study-v1' };
var BROKEN = ':broken';   // 읽지 못한 기록의 원본을 따로 두는 키 = 저장 키 + 이것(assets/app.js의 keepBroken)
var EXAM_NAMES = { ipe: '정처기', bigdata: '빅분기' };
var ALL_EXAMS = Object.keys(EXAM_NAMES).map(function (k) { return EXAM_NAMES[k]; }).join('·');   // '정처기·빅분기'
// 사이트 주소. 옛 주소(old)에서 열면 새 주소(home)로 자동 이동하고, 옮길 기록이 있으면 기록 옮기기를 보여 준다(assets/move.js).
// tests/move-e2e.js는 이 줄을 로컬 서버 주소로 바꿔 보내 시험한다(줄 모양을 바꾸면 그 테스트도 고친다).
var SITE = { home: 'https://gisa-note.web.app', old: ['https://ipe-study-2027.web.app', 'https://ipe-study-2027.firebaseapp.com'] };
var MOVED_KEY = 'ipe2027-moved';   // 옛 주소에서 기록을 옮겼거나 옮기지 않기로 한 표시
// 옛 주소 → 새 주소의 같은 화면으로 자동 이동. 첫 스크립트에서 해야 옛 화면이 보이지 않는다.
// 로그인하지 않고 쓴 기록은 이 주소에만 있어서, 아직 옮기지 않았으면 이동하지 않고 옮기기 화면(#/move)을 연다.
// 서버 설정(firebase.json redirects)으로 하지 않는 이유: 이 기록을 볼 수 없고, 옛 주소에 설치된 서비스 워커가 갱신되지 않는다.
(function () {
  if (typeof location === 'undefined' || SITE.old.indexOf(location.origin) < 0 || location.hash === '#/move') return;
  var left = false;
  try {
    left = !localStorage.getItem(MOVED_KEY) && Object.keys(EXAM_KEYS).some(function (id) {
      var s = JSON.parse(localStorage.getItem(EXAM_KEYS[id]) || 'null');
      return s && !s.owner && ['done', 'wrong', 'stats', 'mocks', 'pmocks', 'custom', 'drafts', 'prefs'].some(function (k) { return s[k] && Object.keys(s[k]).length; });
    });
  } catch (e) {}
  if (left) history.replaceState(null, '', '#/move');
  else if (navigator.onLine !== false) location.replace(SITE.home + location.pathname + location.search + location.hash);   // 오프라인이면 새 주소가 열리지 않을 수 있어 그대로 둔다
})();
var R = String.raw;
var IPE = {
  subjects: [],
  easy: {},   // 쉬운 설명 { 페이지 id: html }(data/easy.js)
  add: function (subject) { this.subjects.push(subject); }
};
