// 데이터 파일들이 공통으로 쓰는 등록소.
// 본문/코드는 String.raw(R``)로 작성해 역슬래시(\n 등)가 그대로 보존되게 한다.
// [[code]] ... [[/code]] 사이의 내용은 app.js가 HTML 이스케이프해서 코드 블록으로 만든다.
var R = String.raw;
var IPE = {
  subjects: [],
  add: function (subject) { this.subjects.push(subject); }
};
