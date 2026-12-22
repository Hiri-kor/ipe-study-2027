// 데이터 파일들이 공통으로 쓰는 등록소.
// 본문/코드는 String.raw(R``)로 작성해 역슬래시(\n 등)가 그대로 보존되게 한다.
// [[code]] ... [[/code]] 사이의 내용은 app.js가 HTML 이스케이프해서 코드 블록으로 만든다.
// 시험별 저장 키와 짧은 이름. 로그아웃하거나 기록을 지울 때 모든 시험의 기록을 함께 다루려고 여기에 모은다(assets/sync.js).
// 각 시험 설정의 keys.study와 같아야 한다(tests/check.js가 확인).
var EXAM_KEYS = { ipe: 'ipe2027-study-v1', bigdata: 'bigdata2027-study-v1' };
var EXAM_NAMES = { ipe: '정처기', bigdata: '빅분기' };
var ALL_EXAMS = Object.keys(EXAM_NAMES).map(function (k) { return EXAM_NAMES[k]; }).join('·');   // '정처기·빅분기'
var R = String.raw;
var IPE = {
  subjects: [],
  add: function (subject) { this.subjects.push(subject); }
};
