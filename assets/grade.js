// 실기 작업형 채점(빅분기 제1·3유형의 소문항).
// 숫자(kind: 'num')는 부호와 크기까지 비교하고 표기 차이(쉼표·공백·앞뒤의 0)만 허용한다. tol이 있으면 그 오차까지 맞음.
// 글자(kind: 'text')는 단답 채점과 같은 규칙(대소문자·띄어쓰기·일부 기호 무시)으로 비교한다.
// 정처기 단답 채점(app.js의 norm)은 바꾸지 않는다. 테스트: tests/grade.js
(function (root) {
  'use strict';
  // app.js의 norm()과 같은 규칙
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\s.,·()\[\]{}'"`\-_/;:→]/g, ''); }
  // 숫자로 읽을 수 있는 글자만 숫자로 바꾼다('약 0.85', '85%', 빈칸은 NaN)
  var NUM = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
  function num(s) {
    var t = String(s == null ? '' : s).replace(/[\s,]/g, '');
    return NUM.test(t) ? Number(t) : NaN;
  }
  function part(p, input) {
    var ans = p.ans || [];
    if (p.kind === 'num') {
      var x = num(input), tol = Math.abs(+p.tol || 0);
      if (isNaN(x)) return false;
      return ans.some(function (a) { var y = num(a); return !isNaN(y) && Math.abs(x - y) <= tol + 1e-9; });
    }
    var m = norm(input);
    return !!m && ans.some(function (a) { return norm(a) === m; });
  }
  root.IPEGrade = { part: part, num: num, norm: norm };
})(typeof window !== 'undefined' ? window : this);
