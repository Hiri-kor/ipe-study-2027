// 답 채점과 숫자 보기 순서. 화면과 상관없는 계산만 둔다. 테스트: tests/grade.js
// part(): 실기 작업형(빅분기 제1·3유형)의 소문항
//   숫자(kind: 'num')는 부호와 크기까지 비교하고 표기 차이(쉼표·공백·앞뒤의 0)만 허용한다. tol이 있으면 그 오차까지 맞음.
//   글자(kind: 'text')는 norm()으로 비교한다(대소문자·띄어쓰기·일부 기호 무시).
// short(): 단답(정처기 필기·실기, 내가 올린 단답). 아래 설명 참고
(function (root) {
  'use strict';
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

  // ---------- 단답 ----------
  // 전각 글자와 여러 가지 빼기 기호를 하나로 맞춘다
  function basic(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFKC');
    return s.toLowerCase().replace(/[‐‑‒–—−]/g, '-').trim();
  }
  // 코드 출력: 띄어쓰기·소수점·빼기 기호까지 같아야 한다. 따옴표·괄호·쉼표의 차이와 대소문자만 봐준다
  function outKey(s) {
    return basic(s).replace(/['"`·]/g, '').replace(/[\s,()\[\]{}\/;:→]+/g, ' ').replace(/\.(?!\d)/g, '').trim();
  }
  // 그 밖의 단답: 띄어쓰기와 기호는 무시하되, 숫자는 하나씩 떼어 값으로 비교한다('4.5'와 '45', '-3'과 '3', '21 40'과 '2140'은 다름)
  // comma: '1,234'의 쉼표를 자릿수 쉼표로 볼지('1234'), 구분하는 쉼표로 볼지('1 234')
  function termKey(s, comma) {
    s = basic(s);
    if (comma) s = s.replace(/(^|[^\d,.])(\d{1,3}(?:,\d{3})+)(?![\d,])/g, function (_, pre, n) { return pre + n.replace(/,/g, ''); });
    s = s.replace(/(^|[\s(=,-])\.(?=\d)/g, function (_, pre) { return pre + '0.'; });
    // 숫자를 \u0001…\u0001로 감싸 기호를 지워도 경계·부호(\u0002)·소수점(\u0003)이 남게 한다
    s = s.replace(/(-)?(\d+(?:\.\d+)*)/g, function (_, minus, n, at, all) {
      var sign = minus && (at === 0 || /[\s(\[{,=<>*+]/.test(all.charAt(at - 1))) ? '\u0002' : '';
      var ds = n.split('.');
      if (ds.length === 2) n = ds[0] + (/[^0]/.test(ds[1]) ? '\u0003' + ds[1].replace(/0+$/, '') : '');
      else n = ds.join('\u0001\u0001');   // IP 주소·날짜
      return '\u0001' + sign + n + '\u0001';
    });
    return norm(s);
  }
  // 용어 뒤에 붙여 쓴 갈래 이름('싱글톤 패턴', 'LAND 공격'). 입력에서만 떼어 본다
  var KIND = /(패턴|pattern|공격|attack|어택|기법|기술|프로토콜|protocol|알고리즘|algorithm)$/;
  // 코드의 출력 결과를 쓰는 문제인지
  function isOutput(it) { return !!it.code && /출력/.test(it.q || ''); }
  // it: { q, code, ans[] }
  function short(it, input) {
    var ans = it.ans || [], raw = basic(input);
    if (!raw) return false;
    var keys;
    if (isOutput(it)) keys = [outKey];
    else keys = [function (s) { return termKey(s, false); }, function (s) { return termKey(s, true); }];
    var mine = [], right = [];
    keys.forEach(function (k) { mine.push(k(input)); ans.forEach(function (a) { right.push(k(a)); }); });
    if (keys.length > 1) mine.slice().forEach(function (m) { var c = m.replace(KIND, ''); if (c !== m && c.length >= 2) mine.push(c); });
    if (mine.some(function (m) { return m && right.indexOf(m) >= 0; })) return true;
    return ans.some(function (a) { return basic(a) === raw; });   // 기호만 있는 답
  }

  // ---------- 숫자 보기 순서 ----------
  // 숫자 보기는 섞지 않고 값이 작은 것부터 보여 준다. 숫자 보기가 아니면 null, 단위가 서로 다르면 적은 순서 그대로
  var OPT = /^\s*(-?\d[\d,.]*)\s*([%a-zA-Z가-힣]{0,3})\s*$/;
  function order(o) {
    var ms = o.map(function (t) { return OPT.exec(String(t).replace(/<[^>]+>/g, '')); });
    if (!ms.every(Boolean)) return null;
    var idx = o.map(function (_, i) { return i; });
    if (ms.some(function (m) { return m[2] !== ms[0][2]; })) return idx;
    var vals = ms.map(function (m) { var t = m[1].replace(/,/g, ''); return (t.match(/\./g) || []).length > 1 ? t.split('.').map(Number) : [Number(t)]; });
    if (vals.some(function (v) { return v.some(isNaN); })) return idx;
    return idx.sort(function (a, b) {
      for (var i = 0; i < Math.max(vals[a].length, vals[b].length); i++) { var d = (vals[a][i] || 0) - (vals[b][i] || 0); if (d) return d; }
      return a - b;
    });
  }
  root.IPEGrade = { part: part, num: num, norm: norm, short: short, isOutput: isOutput, order: order };
})(typeof window !== 'undefined' ? window : this);
