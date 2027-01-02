// 답 채점과 숫자 보기 순서. 화면과 상관없는 계산만 둔다. 테스트: tests/grade.js
// part(): 실기 작업형(빅분기 제1·3유형)의 소문항
//   숫자(kind: 'num')는 부호와 크기까지 비교하고 표기 차이(쉼표·공백·앞뒤의 0)만 허용한다. tol이 있으면 그 오차까지 맞음.
//   용어(kind: 'term', 정처기 실기의 여러 칸 문제)는 단답(short)과 같게 비교하고, 문제에 보기(ul.bank)가 있으면 기호('ㄱ')로 써도 된다.
//   글자(kind: 'text')는 norm()으로 비교한다(대소문자·띄어쓰기·일부 기호 무시). 가설검정 결론은 문장으로 써도 된다('기각한다', '기각할 수 없다').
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
  // it: 소문항이 들어 있는 문제. kind가 'term'일 때 보기를 읽는 데 쓴다
  function part(p, input, it) {
    var ans = p.ans || [];
    if (p.kind === 'term') return term({ q: '', ans: ans }, bank(it), input);
    if (p.kind === 'num') {
      // Colab에 찍힌 그대로 옮긴 값('np.float64(0.85)')과 전각 숫자도 읽는다
      var x = num(plain(input).replace(/^(?:np|numpy)\.(?:float|int)\d*\(([^()]+)\)$/, '$1')), tol = Math.abs(+p.tol || 0);
      if (isNaN(x)) return false;
      return ans.some(function (a) { var y = num(a); return !isNaN(y) && Math.abs(x - y) <= tol + 1e-9; });
    }
    var m = norm(input), v = ans.length && verdict(ans[0]);
    return !!m && (ans.some(function (a) { return norm(a) === m; }) || (!!v && verdict(input) === v));
  }
  // 문제 글의 보기(<ul class="bank"><li>ㄱ. 이름</li>…) → { 'ㄱ': '이름' }. 없으면 null
  function bank(it) {
    var m = /<ul class="bank">([\s\S]*?)<\/ul>/.exec((it && it.q) || ''), out = {};
    if (!m) return null;
    m[1].replace(/<li>([ㄱ-ㅎ])\. ([\s\S]*?)<\/li>/g, function (_, k, v) { out[k] = v.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); });
    return out;
  }
  // 'ㄱ', '(ㄱ)', 'ㄱ. 이름', '이름'. 기호와 이름을 함께 썼으면 둘 다 맞아야 한다
  function term(q, names, input) {
    var m = names && /^[(\[]?\s*([ㄱ-ㅎ])\s*[)\]]?\s*[.:]?\s*([\s\S]*)$/.exec(String(input == null ? '' : input).trim());
    return m ? !!names[m[1]] && short(q, names[m[1]]) && (!m[2] || short(q, m[2])) : short(q, input);
  }
  // 화면에 보여 줄 소문항의 정답: 보기가 있으면 기호를 붙인다('ㄴ. 회귀 테스트')
  function answer(p, it) {
    var names = p.kind === 'term' && bank(it), k = names && Object.keys(names).filter(function (x) { return names[x] === p.ans[0]; })[0];
    return (k ? k + '. ' : '') + p.ans[0];
  }
  // 가설검정의 결론: 'r' 귀무가설 기각, 'a' 채택(기각하지 않음), 결론으로 읽을 수 없으면 ''
  var DO = '((하|되)였다|(했|됐|하였|되었)(다|습니다|음)|한다|합니다|함|된다|됩니다|됨|임|이다|입니다|할수있(다|습니다|음))?$', REJECT = new RegExp('^(기각|reject)' + DO), ACCEPT = new RegExp('^(채택|accept)' + DO),
    NOT_REJECT = /^기각([하되]지(않|못)(는다|한다|습니다|합니다|음|함|(았|했|하였)(다|습니다|음))|할수없(었)?(다|습니다|음)|(안|못)(함|한다|했다|됨|된다|됐다)|불가)$/;
  // 가설의 이름과 기호('귀무가설', 'H0', '귀무가설(H0)', 'H0(귀무가설)'). 이름과 기호가 어긋나면('귀무가설(H1)') 읽지 않는다
  var NULL_H = /^((귀무|영)가설(h0)?|h0((귀무|영)가설)?)/, ALT_H = /^((대립|연구)가설(h[1a])?|h[1a]((대립|연구)가설)?)/;
  // 두 가설을 함께 적은 답('귀무가설을 기각하고 대립가설을 채택한다'). 둘의 뜻이 같아야 한다
  var BOTH = /^(.*?(?:기각|채택))(?:[하되](?:고|며|므로)|함)?((?:귀무|영|대립|연구|h[01a]).*)$/;
  function verdict(s) {
    var pair = PAIR.exec(basic(s));
    if (pair) { var out = verdict(pair[1]); return out && out === verdict(pair[2]) ? out : ''; }   // '기각(reject)'
    var t = norm(basic(s)), both = BOTH.exec(t);
    if (both) { var one = verdict(both[1]); return one && one === verdict(both[2]) ? one : ''; }
    var alt = ALT_H.test(t), act = t.replace(alt ? ALT_H : NULL_H, '').replace(/^[을를은는이가]/, '');
    if (alt) return ACCEPT.test(act) ? 'r' : '';
    return REJECT.test(act) ? 'r' : ACCEPT.test(act) || NOT_REJECT.test(act) ? 'a' : '';
  }

  // ---------- 단답 ----------
  // 전각 글자와 여러 가지 빼기 기호를 하나로 맞춘다
  function plain(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFKC');
    return s.replace(/[‐‑‒–—−]/g, '-').trim();
  }
  function basic(s) { return plain(s).toLowerCase(); }
  // 코드 출력: 대소문자·띄어쓰기·소수점·빼기 기호까지 같아야 한다. 따옴표·괄호·쉼표의 차이만 봐준다
  function outKey(s) {
    return plain(s).replace(/['"`·]/g, '').replace(/[\s,()\[\]{}\/;:→]+/g, ' ').replace(/\.(?!\d)/g, '').trim();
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
  // 용어 뒤에 붙여 쓴 갈래 이름('싱글톤 패턴', 'LAND 공격', '오류 예측 테스트'). 입력에서만 떼어 본다. 떼고 남은 말도 fix로 맞춘다('비교 검사 기법')
  var KIND = /(패턴|pattern|공격|attack|어택|기법|기술|방식|모델|model|테스트|test|프로토콜|protocol|알고리즘|algorithm|원칙|principle|명령어|함수)$/;
  // 책마다 섞어 쓰는 말을 한쪽으로 맞춘다. 정답과 입력에 똑같이 하고, 코드가 있는 문제에는 쓰지 않는다(코드 속 이름이 바뀌므로)
  // 외래어의 흔한 다른 표기(왼쪽 → 오른쪽). 발음만 비슷한 다른 말이나 오타는 넣지 않는다
  var LOAN = {
    '메서드': '메소드', '락킹': '로킹', '윈도우': '윈도', '오버플로우': '오버플로', '셸': '쉘', '메세지': '메시지', '데이타': '데이터', '해쉬': '해시', '캐쉬': '캐시', '라이센스': '라이선스',
    '블럭': '블록', '프로시져': '프로시저', '섀도우': '섀도', '쉐도우': '섀도', '콘텍스트': '컨텍스트', '스레싱': '스래싱', '쓰레싱': '스래싱', '쓰레드': '스레드', '네트웍': '네트워크', '디지탈': '디지털',
    '콤포넌트': '컴포넌트', '매쉬업': '매시업', '메시업': '매시업', '아답터': '어댑터', '아답타': '어댑터', '싱글턴': '싱글톤', '옵서버': '옵저버', '브릿지': '브리지', '파사드': '퍼사드', '데커레이터': '데코레이터',
    '디렉토리': '디렉터리', '컨텐츠': '콘텐츠', '어플리케이션': '애플리케이션', '엑세스': '액세스', '리팩터링': '리팩토링', '케르베로스': '커버로스', '커베로스': '커버로스'
  };
  var SAME = [[new RegExp(Object.keys(LOAN).join('|'), 'g'), function (w) { return LOAN[w]; }], [/모형/g, '모델'], [/테스팅/g, '테스트'], [/testing/g, 'test'], [/검사$/, '테스트'], [/검증기준$/, '커버리지']];
  function sameWord(k) { return SAME.reduce(function (t, r) { return t.replace(r[0], r[1]); }, k); }
  // 교재처럼 함께 쓴 '회귀 테스트(Regression Test)'
  var PAIR = /^([^()]+)\(([^()]+)\)$/;
  // 코드의 출력 결과를 쓰는 문제인지
  function isOutput(it) { return !!it.code && /출력/.test(it.q || ''); }
  // 빈칸 번호를 뺀 답('① SET' → 'SET', '1. GROUP BY 2. HAVING'). 뺄 것이 없으면 ''
  // 번호가 1부터 차례이고 개수가 문제의 빈칸(①②…) 수와 같을 때만 뺀다. 문제에 ①이 없으면 ①② 모양의 번호만 본다
  var CIRC = '①②③④⑤⑥⑦⑧⑨⑩';
  function unmark(it, s) {
    s = String(s == null ? '' : s);
    var blanks = (String(it.q || '').match(/[①-⑩]/g) || []).filter(function (c, i, a) { return a.indexOf(c) === i; }).length;
    var circled = /[①-⑩]/.test(s), n = 0, inOrder = true;
    if (!circled && !blanks) return '';
    var out = s.replace(circled ? /()([①-⑩])/g : /(^|[\s,])\(?(\d)[.)](?!\d)/g, function (_, pre, no) {
      n++;
      if ((circled ? CIRC.indexOf(no) + 1 : +no) !== n) inOrder = false;
      return pre + ' ';
    });
    return n && inOrder && (!blanks || n === blanks) && norm(out) ? out : '';
  }
  // it: { q, code, ans[] }
  function short(it, input) {
    if (whole(it, input)) return true;
    var bare = unmark(it, input), ans = (it.ans || []).map(function (a) { return unmark(it, a); }).filter(Boolean);
    return !!(bare || ans.length) && whole({ q: it.q, code: it.code, ans: (it.ans || []).concat(ans) }, bare || input);
  }
  function whole(it, input) {
    var raw = basic(input), pair = isOutput(it) ? null : PAIR.exec(raw);
    if (match(it, input)) return true;
    // 괄호 안팎이 모두 인정 답이어야 한다. 한쪽만 맞으면(예: 'REDO(UNDO)') 오답
    return !!pair && match(it, pair[1]) && match(it, pair[2]);
  }
  function match(it, input) {
    var ans = it.ans || [], raw = basic(input);
    if (!raw) return false;
    var fix = it.code ? function (k) { return k; } : sameWord, keys;
    if (isOutput(it)) keys = [outKey];
    else keys = [function (s) { return fix(termKey(s, false)); }, function (s) { return fix(termKey(s, true)); }];
    var mine = [], right = [];
    keys.forEach(function (k) { mine.push(k(input)); ans.forEach(function (a) { right.push(k(a)); }); });
    if (keys.length > 1) mine.slice().forEach(function (m) { var c = m.replace(KIND, ''); if (c !== m && c.length >= 2) mine.push(c, fix(c)); });
    if (mine.some(function (m) { return m && right.indexOf(m) >= 0; })) return true;
    var same = isOutput(it) ? plain : basic;
    return ans.some(function (a) { return same(a) === same(input); });   // 기호만 있는 답
  }

  // 코드 출력 문제에서 대소문자만 달라 틀린 답인지(화면에서 틀린 이유를 알려 준다)
  function caseOnly(it, input) {
    if (!isOutput(it) || short(it, input)) return false;
    return short({ q: it.q, code: it.code, ans: (it.ans || []).map(basic) }, basic(input));
  }

  // 약술형: 답안에 핵심 키워드가 있는지. '|'는 같은 뜻의 다른 표기
  function hasKey(key, text) {
    var t = norm(text), t2 = sameWord(t);
    return !!t && key.split('|').some(function (k) { k = norm(k); return t.indexOf(k) >= 0 || t2.indexOf(sameWord(k)) >= 0; });
  }

  // ---------- 숫자 보기 순서 ----------
  // 숫자 보기는 섞지 않고 값이 작은 것부터 보여 준다. 숫자 보기가 아니면 null, 단위가 서로 다르면 적은 순서 그대로
  // '모두 고른 것은?'의 보기(ㄱ, ㄴ)도 섞지 않고 글자 수가 적은 것부터, 같으면 가나다순으로 보여 준다
  var OPT = /^\s*(-?\d[\d,.]*)\s*([%a-zA-Z가-힣]{0,3})\s*$/;
  var PICKS = /^\s*[ㄱ-ㅎ](\s*,\s*[ㄱ-ㅎ])*\s*$/;
  function order(o) {
    if (o.every(function (t) { return PICKS.test(String(t)); })) {
      var ks = o.map(function (t) { return String(t).replace(/[\s,]/g, ''); });
      return o.map(function (_, i) { return i; }).sort(function (a, b) { return ks[a].length - ks[b].length || (ks[a] < ks[b] ? -1 : ks[a] > ks[b] ? 1 : a - b); });
    }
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
  // ---------- 제2유형 예측 파일 채점 ----------
  // 내 예측 파일(result.csv, pred 열)을 정답 파일(id, 정답 두 열)과 비교한다. 점수는 scikit-learn과 같게 계산한다(tests/grade.js)
  // CSV 글 → { head, rows }. 예측 파일은 한두 열이라 따옴표 안의 쉼표는 다루지 않는다
  function csv(text) {
    var lines = String(text == null ? '' : text).replace(/^\uFEFF/, '').split(/\r?\n/).filter(function (l) { return l.trim() !== ''; });
    var rows = lines.map(function (l) {
      return l.split(',').map(function (c) { c = c.trim(); return /^"[\s\S]*"$/.test(c) ? c.slice(1, -1).replace(/""/g, '"').trim() : c; });
    });
    return { head: rows[0] || [], rows: rows.slice(1) };
  }
  // 분류 값 비교용: '1'과 '1.0'은 같은 값, 글자는 앞뒤 공백만 무시
  function label(v) { var x = num(v); return isNaN(x) ? String(v).trim() : String(x); }
  function auc(y, p) {
    var idx = p.map(function (_, i) { return i; }).sort(function (a, b) { return p[a] - p[b]; });
    var rank = [], i = 0, n1 = 0, s = 0;
    while (i < idx.length) {   // 같은 값은 순위의 평균을 준다
      var j = i;
      while (j + 1 < idx.length && p[idx[j + 1]] === p[idx[i]]) j++;
      for (var k = i; k <= j; k++) rank[idx[k]] = (i + j) / 2 + 1;
      i = j + 1;
    }
    y.forEach(function (v, i) { if (v === '1') { n1++; s += rank[i]; } });
    var n0 = y.length - n1;
    return n1 && n0 ? (s - n1 * (n1 + 1) / 2) / (n1 * n0) : NaN;
  }
  function f1(y, p, pos) {
    var tp = 0, fp = 0, fn = 0;
    y.forEach(function (v, i) { if (p[i] === pos && v === pos) tp++; else if (p[i] === pos) fp++; else if (v === pos) fn++; });
    return 2 * tp + fp + fn ? 2 * tp / (2 * tp + fp + fn) : 0;
  }
  function mean(a) { return a.reduce(function (n, v) { return n + v; }, 0) / a.length; }
  // name: roc_auc, f1(양성 1), f1_macro, accuracy, rmse, mae, r2. y·p는 글자 배열
  function metric(name, y, p) {
    if (name === 'f1' || name === 'f1_macro' || name === 'accuracy') {
      var yl = y.map(label), pl = p.map(label);
      if (name === 'accuracy') return mean(yl.map(function (v, i) { return v === pl[i] ? 1 : 0; }));
      if (name === 'f1') return f1(yl, pl, '1');
      var labels = yl.concat(pl).filter(function (v, i, a) { return a.indexOf(v) === i; });
      return mean(labels.map(function (l) { return f1(yl, pl, l); }));
    }
    var yn = y.map(num), pn = p.map(num);
    if (name === 'roc_auc') return auc(y.map(label), pn);
    var err = yn.map(function (v, i) { return v - pn[i]; });
    if (name === 'rmse') return Math.sqrt(mean(err.map(function (e) { return e * e; })));
    if (name === 'mae') return mean(err.map(Math.abs));
    if (name === 'r2') {
      var m = mean(yn), tot = yn.reduce(function (n, v) { return n + (v - m) * (v - m); }, 0);
      return tot ? 1 - err.reduce(function (n, e) { return n + e * e; }, 0) / tot : NaN;
    }
    return NaN;
  }
  var METRIC = { roc_auc: 'ROC-AUC', f1: 'F1', f1_macro: 'macro F1', accuracy: '정확도', rmse: 'RMSE', mae: 'MAE', r2: 'R²' };
  // goal: { metric, min | max }. 돌려주는 것: { name, score(못 구하면 NaN), format(형식이 모두 맞음), pass(기준을 넘음), problems: [형식 문제] }
  function scoreFile(goal, answerText, resultText) {
    var A = csv(answerText), R = csv(resultText), out = { name: METRIC[goal.metric] || goal.metric, score: NaN, format: false, pass: false, problems: [] };
    var say = function (m) { out.problems.push(m); };
    var col = R.head.indexOf('pred');
    if (col < 0) { say('pred 열이 없습니다. 머리줄(첫 줄)이 pred여야 합니다' + (R.head.length ? '(지금: ' + R.head.join(', ') + ')' : '')); return out; }
    if (R.head.length > 1) say(col > 0 && /^(|Unnamed: 0)$/.test(R.head[0]) ? '인덱스 열까지 저장되었습니다. to_csv(\'result.csv\', index=False)로 저장하세요' : 'pred 말고 다른 열(' + R.head.filter(function (h, i) { return i !== col; }).join(', ') + ')도 있습니다. pred 열 하나만 두세요');
    if (R.rows.length !== A.rows.length) { say('행이 ' + R.rows.length + '개입니다. 평가 데이터와 같은 ' + A.rows.length + '행이어야 합니다'); return out; }
    var p = R.rows.map(function (r) { return r[col] == null ? '' : r[col]; }), y = A.rows.map(function (r) { return r[1]; });
    var blank = p.filter(function (v) { return v === ''; }).length;
    if (blank) { say('비어 있는 예측값이 ' + blank + '개 있습니다'); return out; }
    if (/^(roc_auc|rmse|mae|r2)$/.test(goal.metric)) {
      var bad = p.filter(function (v) { return isNaN(num(v)); });
      if (bad.length) { say('숫자가 아닌 예측값이 있습니다(예: ' + bad[0] + ')'); return out; }
      if (goal.metric === 'roc_auc') {
        var pn = p.map(num);
        if (pn.some(function (v) { return v < 0 || v > 1; })) say('ROC-AUC는 0~1의 확률을 내야 합니다');
        else if (pn.every(function (v) { return v === 0 || v === 1; })) say('0·1 클래스만 냈습니다. predict_proba(X)[:, 1]로 1일 확률을 내세요');
      }
    } else {
      var known = y.map(label), odd = p.map(label).filter(function (v, i, a) { return known.indexOf(v) < 0 && a.indexOf(v) === i; });
      if (odd.length) say('정답에 없는 값이 있습니다: ' + odd.slice(0, 3).join(', ') + (goal.metric === 'f1_macro' ? '' : '(0 또는 1로 내세요)'));
    }
    out.score = metric(goal.metric, y, p);
    out.format = !out.problems.length;
    out.pass = !isNaN(out.score) && (goal.min == null || out.score >= goal.min) && (goal.max == null || out.score <= goal.max);
    return out;
  }
  root.IPEGrade = { part: part, bank: bank, answer: answer, num: num, norm: norm, short: short, caseOnly: caseOnly, hasKey: hasKey, isOutput: isOutput, order: order, csv: csv, metric: metric, scoreFile: scoreFile };
})(typeof window !== 'undefined' ? window : this);
