// 내 문제 올리기(다른 CBT에서 틀린 문제를 오답노트로) — 형식 해석기
// - parseJSON: 정해진 JSON 형식(시험 설정의 importer.template)
// - parseText: CBT 결과 화면을 복사해 붙여 넣은 글(이기적 CBT 등). 번호·보기·정답·내 답·해설을 찾아낸다.
// - check: 직접 입력·JSON·글 모두 같은 규칙으로 검사해 저장용 문제로 만든다.
// - pageIndex·suggestPage: 문제 글과 세부항목 페이지의 낱말을 맞춰 연결할 페이지를 추천한다.
// 화면은 assets/app.js의 #/mine, 시험은 tests/import.js.
(function (root) {
  'use strict';
  var CIRC = '①②③④⑤';
  var LIMIT = { q: 4000, o: 600, e: 6000, code: 4000, set: 60, items: 300, json: 3000 };   // items·json: 글·JSON에서 한 번에 읽는 문제 수. JSON은 300문제가 넘는 전체 백업도 한 번에 읽는다

  // 과목: 2027 기준 s1~s4(필기), p(실기), ''(기타)
  // 이름으로 찾고, 숫자만 있으면 2027 기준 1~4과목으로 본다(예전 5과목 시험은 이름으로 구분).
  // 과목 단어·이름·양식·요청 문구는 시험마다 달라 setup()으로 받는다(window.EXAM.importer).
  var SUBJ_WORDS = [], OLD5 = false, EXAM_ID = '';
  function subjectOf(v) {
    if (v == null || v === '') return '';
    if (typeof v === 'number') return v >= 1 && v <= 4 ? 's' + v : '';
    v = String(v).trim();
    if (/^(s[1-4]|p)$/.test(v)) return v;
    for (var i = 0; i < SUBJ_WORDS.length; i++) if (SUBJ_WORDS[i][1].test(v)) return SUBJ_WORDS[i][0];
    var m = v.match(/^([1-4])\s*(과목)?$/);
    return m ? 's' + m[1] : '';
  }
  // '③', '3', 3, '3번' → 3
  function numOf(v) {
    if (typeof v === 'number') return v;
    v = String(v == null ? '' : v).trim();
    if (!v) return NaN;   // 빈 글은 indexOf가 0을 돌려주어 ①로 읽힌다
    var c = CIRC.indexOf(v.charAt(0));
    if (c >= 0) return c + 1;
    var m = v.match(/^(\d)\s*번?$/);
    return m ? +m[1] : NaN;
  }
  function str(v) { return v == null ? '' : String(v).replace(/\r\n?/g, '\n').trim(); }

  // JSON의 보기: 배열이나 { A: '가', B: '나' }. 모든 보기 앞에 차례대로 붙은 번호('① 가', 'A. 가')는 뗀다
  var OPT_MARK = [/^([①②③④⑤])\s*(?=\S)/, /^\(?([1-5])\)\s*(?=\S)/, /^\(?([A-E])[.)]\s+(?=\S)/];
  function optList(opts) {
    if (opts && typeof opts === 'object' && !Array.isArray(opts)) opts = Object.keys(opts).map(function (k) { return opts[k]; });
    if (!Array.isArray(opts)) return [];
    opts = opts.map(str);
    OPT_MARK.some(function (re, k) {
      var hit = opts.length > 1 && opts.every(function (t, i) { var m = t.match(re); return m && m[1] === [CIRC, '12345', ALPHA][k].charAt(i); });
      if (hit) opts = opts.map(function (t) { return t.replace(re, ''); });
      return hit;
    });
    return opts;
  }
  // JSON의 정답 → 번호(1부터). 보기 글이나 A~E로 적은 것도 찾고, 여러 개면 '①, ③', 못 찾으면 NaN
  function pick(v, opts, keys) {
    if (Array.isArray(v)) {
      var nos = v.map(function (x) { return pick(x, opts, keys); });
      if (nos.length > 1 && nos.every(function (n) { return n >= 1; })) return circles(nos) || nos[0];
      return nos.length === 1 ? nos[0] : NaN;
    }
    if (typeof v === 'number') return v;
    v = str(v);
    var at = keys.indexOf(v) >= 0 ? keys.indexOf(v) : opts.indexOf(v), letter = v.match(/^\(?([A-E])[.)]?$/i);
    var many = at < 0 && (manyOf(v, opts) || manyOf(v, opts, true));
    if (many) return many;
    if (at < 0 && withText(v, opts)) return withText(v, opts);
    if (keys.indexOf(v) < 0 && !isNaN(numOf(v)) && !(at >= 0 && numOf(v) > opts.length)) return numOf(v);   // '3'은 보기 글이 숫자여도 번호로 본다(그런 번호의 보기가 없으면 보기 글)
    if (at >= 0) return keys.indexOf(v) >= 0 || opts.lastIndexOf(v) === at ? at + 1 : NaN;
    return letter ? ALPHA.indexOf(letter[1].toUpperCase()) + 1 : NaN;
  }

  // 문제 하나 검사 → { item, errors[] }
  //   저장용 item: { type:'mc'|'short', set, sub, q, o[], a(1부터), also[](정답이 여러 개일 때 a 말고 나머지), my(1부터, 없으면 0), ans[], e, code }
  function check(raw, defaults) {
    defaults = defaults || {};
    var errs = [], it = {};
    raw = raw || {};
    it.set = str(raw.set || defaults.set).slice(0, LIMIT.set);
    // 과목 번호와 페이지 id는 시험마다 뜻이 다르다. 다른 시험에서 내보낸 문제(raw.exam)면 쓰지 않는다.
    // 시험 표시가 없는 예전 파일은 글이 다른 시험 문제로 보일 때(defaults.foreign) 페이지 id만 쓰지 않는다
    var other = !!(raw.exam && EXAM_ID && raw.exam !== EXAM_ID);
    it.sub = other ? subjectOf(defaults.subject) : subjectOf(raw.subject != null && raw.subject !== '' ? raw.subject : (raw.sub != null ? raw.sub : defaults.subject));
    it.q = str(raw.q || raw.question);
    it.e = str(raw.e || raw.explain || raw.explanation || raw.memo);
    it.code = str(raw.code);
    var pg = str(raw.page || raw.pg);   // 연결한 세부항목 페이지 id(있을 때만 저장). 실제 있는 페이지인지는 화면에서 확인
    if (!other && (raw.exam || !defaults.foreign) && /^[a-z0-9][a-z0-9-]{0,29}$/.test(pg)) it.pg = pg;
    if (!it.q) errs.push('문제가 비어 있음');
    if (it.q.length > LIMIT.q) errs.push('문제가 너무 김(' + LIMIT.q + '자까지)');
    if (it.e.length > LIMIT.e) errs.push('해설이 너무 김(' + LIMIT.e + '자까지)');
    if (it.code.length > LIMIT.code) errs.push('코드가 너무 김(' + LIMIT.code + '자까지)');
    var opts = raw.o || raw.options || raw.choices;
    var isShort = raw.type === 'short' || (!opts && (raw.ans != null || raw.answer != null && isNaN(numOf(raw.answer))));
    if (isShort) {
      it.type = 'short';
      var ans = raw.ans != null ? raw.ans : raw.answer;
      if (!Array.isArray(ans)) ans = str(ans) ? str(ans).split(/\s*\|\s*/) : [];
      it.ans = ans.map(str).filter(Boolean);
      if (!it.ans.length) errs.push('정답이 비어 있음');
      var myS = str(raw.my);
      if (myS) it.myText = myS.slice(0, LIMIT.o);
    } else {
      it.type = 'mc';
      var keys = opts && typeof opts === 'object' && !Array.isArray(opts) ? Object.keys(opts) : [];
      it.o = optList(opts);
      if (it.o.length < 2 || it.o.length > 5) errs.push('보기는 2~5개여야 함(지금 ' + it.o.length + '개)');
      else if (it.o.some(function (x) { return !x; })) errs.push('빈 보기가 있음');
      if (it.o.some(function (x) { return x.length > LIMIT.o; })) errs.push('보기가 너무 김');
      var a = raw.many || pick(raw.a != null ? raw.a : raw.answer, it.o, keys);
      var right = typeof a === 'string' ? a.split(', ').map(numOf) : [a];   // '①, ③' → [1, 3]: 어느 것을 골라도 정답
      if (!right.every(function (n) { return n >= 1 && n <= it.o.length; })) { errs.push('정답 번호를 찾지 못함'); right = [0]; }
      it.a = right[0];
      if (right.length > 1) it.also = right.slice(1);
      var my = pick(raw.my, it.o, keys);
      it.my = my >= 1 && my <= it.o.length ? my : 0;
    }
    return { item: it, errors: errs };
  }

  function finish(list, defaults, max) {
    var items = [], errors = [];
    if (list.length > max) { errors.push({ n: 0, msg: '한 번에 ' + max + '문제까지 올릴 수 있습니다(' + list.length + '문제).' }); list = list.slice(0, max); }
    list.forEach(function (raw, i) {
      var r = check(raw, defaults);
      var n = raw && raw.n ? raw.n : i + 1;
      if (r.errors.length) errors.push({ n: n, msg: r.errors.join(', '), q: r.item.q.slice(0, 40) });
      else items.push(r.item);
    });
    return { set: str(defaults.set), items: items, errors: errors };
  }

  // AI가 준 답을 그대로 붙인 글도 읽는다: 앞뒤의 설명과 코드 블록 표시, 닫는 괄호 앞의 쉼표. 덩어리가 둘이거나 끊긴 글은 처음 오류를 그대로 알린다
  function readJSON(text) {
    text = String(text).replace(/^\uFEFF/, '');
    try { return JSON.parse(text); }
    catch (e) {
      var starts = [text.indexOf('{'), text.indexOf('[')].filter(function (i) { return i >= 0; }).sort(function (a, b) { return a - b; });
      for (var i = 0; i < starts.length; i++) {
        var body = text.slice(starts[i], text.lastIndexOf(text.charAt(starts[i]) === '{' ? '}' : ']') + 1);
        // 따옴표 안의 글은 그대로 두고 남는 쉼표만 지운다
        body = body.replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, function (_, s) { return s || ''; });
        try {
          var data = JSON.parse(body);
          if (!Array.isArray(data) || data.every(function (x) { return x && typeof x === 'object' && !Array.isArray(x); })) return data;
        } catch (e2) {}
      }
      throw e;
    }
  }

  // opts.foreign: 글이 다른 시험 문제로 보임(화면에서 판단)
  function parseJSON(text, opts) {
    var data;
    try { data = readJSON(text); }
    catch (e) { return { set: '', items: [], errors: [{ n: 0, msg: 'JSON 형식이 아닙니다: ' + e.message }] }; }
    var list = Array.isArray(data) ? data : (data && (data.items || data.questions || ((data.q || data.question) && [data])));
    if (!Array.isArray(list)) return { set: '', items: [], errors: [{ n: 0, msg: 'items 배열을 찾지 못했습니다.' }] };
    return finish(list, { set: data.title || data.set || '', subject: data.subject, foreign: !!(opts && opts.foreign) }, LIMIT.json);
  }

  // ---------- 붙여 넣은 글 해석 ----------
  var RE = {
    subject: /^\s*(?:제\s*)?([1-5])\s*과목\s*[:：.\-]?\s*(.*)$/,
    q: /^\s*(?:문제\s*)?(\d{1,3})\s*(?:\.|번\.?|번\s*문제\.?)\s*(.*)$/,
    optCirc: /^\s*([①②③④⑤])\s*(.*)$/,
    optParen: /^\s*\(?([1-5])\)\s*(.*)$/,
    optNum: /^\s*([1-5])\s*\.\s*(.*)$/,
    optAlpha: /^\s*\(?([A-Ea-e])[.)]\s+(.*)$/,
    optKor: /^\s*([가나다라마])\s*[.)]\s*(.*)$/,
    // '정답 ③', '정답: ③', '[정답] ③', '답 : ③' (그냥 '답'으로 시작하는 문장은 제외하려고 '답'에는 구분 기호를 요구)
    ans: /^\s*(?:[\[【(]\s*(?:정\s*답|답)(?:\s*번호)?\s*[\]】)]\s*[:：=]?|(?:정\s*답|답)(?:\s*번호)?\s*[:：=]|정\s*답\s+(?=[①②③④⑤1-5]))\s*(.+?)\s*$/,
    my: /^\s*[\[【(]?\s*(?:내\s*답|나의\s*답|내가\s*(?:고른|선택한)\s*답|선택(?:한)?\s*답|제출(?:한)?\s*답|응답|마킹)\s*[\]】)]?\s*[:：=]\s*(.+?)\s*$/,
    explain: /^\s*[\[【(]?\s*(?:해\s*설|풀\s*이|설\s*명|메\s*모)\s*[\]】)]?\s*(?:[:：]\s*(.*))?$/,
    mark: /\s*(?:\((?:정답|정답\s*표시)\)|\[정답\]|[✔✓☑])\s*$/,
    markHead: /^\s*[✔✓☑●]\s*/
  };
  var KOR = '가나다라마', ALPHA = 'ABCDE';
  // 여러 CBT의 적는 법을 해석기가 읽는 모양으로 맞춘다: '▶ 정답', '정답은 ②번입니다', '[문제 1]', 'Q1.', '정답'·'①'만 있는 줄(다음 줄과 잇기), 정답과 해설이 한 줄
  var TIDY = {
    bullet: /^\s*[▶▷►■□◆◇●○◎※•★☞]+\s*(?=[\[【(]?\s*(?:정\s*답|답|해\s*설|풀\s*이|내\s*답|나의\s*답)(?:은|[\s\]】):：=]|$))/,
    head: /^\s*[\[【(<]?\s*(?:(?:문제|문항|문)\s*\.?\s*(\d{1,3})\s*번?\s*[\]】)>.:：]+|Q\s*\.?\s*(\d{1,3})\s*[\]】)>.:：]+(?=\s|$))\s*/,
    rate: /^\s*[\[(]?\s*(?:정답률|오답률)\s*[:：]?\s*[\d.]+\s*%\s*[\])]?\s*$/,
    says: /^\s*정\s*답은\s*([①②③④⑤]|[1-5](?=\s*번))\s*번?\s*(?:입니다|이다|임)?\s*\.?\s*$/,
    saysMany: /^\s*정\s*답은\s*([①②③④⑤1-5][①②③④⑤1-5번,，·\/\s및와과또는]*)(?:입니다|이다|임)\s*\.?\s*$/,
    alone: /^\s*[\[【(<]?\s*정\s*답\s*(표|및\s*해\s*설)?\s*[\]】)>]?\s*[:：]?\s*$/,
    both: /\s+(?=[\[【(]\s*해\s*설\s*[\]】)]|해\s*설\s*[:：])/,
    table: /^\s*(?:\d{1,3}\s*(?:[.):번]\s*)?[①②③④⑤](?:[,·]?\s?[①②③④⑤])*\s*(?:[,\/|]\s*)?)+$/
  };
  function tidy(lines) {
    var out = [];
    var next = function (i) { while (++i < lines.length) if (lines[i].trim()) return i; return -1; };
    for (var i = 0; i < lines.length; i++) {
      var s = lines[i].replace(TIDY.bullet, ''), m, k;
      if (TIDY.rate.test(s)) continue;
      if ((m = s.match(TIDY.says)) || (m = s.match(TIDY.saysMany)) && manyOf(m[1])) s = '정답: ' + m[1];
      else if ((m = s.match(TIDY.head))) s = (m[1] || m[2]) + '. ' + s.slice(m[0].length);
      else if ((m = s.match(TIDY.alone)) && (k = next(i)) > 0) {
        if (m[1] || TIDY.table.test(lines[k]) || RE.explain.test(lines[k])) continue;
        s = '정답: ' + lines[k].trim(); i = k;
      } else if (/^\s*[①②③④⑤]\s*$/.test(s) && (k = next(i)) > 0 && !/^\s*[①②③④⑤]/.test(lines[k]) && !RE.ans.test(lines[k]) && !TIDY.alone.test(lines[k])) {
        s = s.trim() + ' ' + lines[k].trim(); i = k;
      }
      if (RE.ans.test(s) && (k = s.search(TIDY.both)) > 0) {
        out.push(s.slice(0, k)); s = s.slice(k).replace(/^(\s*)[\[【(]\s*해\s*설\s*[\]】)]\s*[:：]?/, '해설: ');
      }
      out.push(s);
    }
    return out;
  }
  // 한쪽은 한글, 다른 쪽은 영문인 두 표기('결합도'와 'Coupling')
  function twoNames(a, b) {
    var ko = /[가-힣]/, en = /[A-Za-z]/;
    return ko.test(a) !== ko.test(b) && en.test(a) !== en.test(b) && ko.test(a) !== en.test(a);
  }
  // 단답의 정답 글 → 인정할 답들. '|'·'또는'·띄어 쓴 '/'로 나누고, 쉼표와 괄호는 한글·영문 이름을 나란히 쓴 것일 때만 나눈다
  // ('TCP/IP', '3, 5, 7', 'UNDO, REDO'는 하나의 답)
  function answers(text) {
    var out = [];
    text.split(/\s*\|\s*|\s+(?:또는|\/)\s+/).forEach(function (s) {
      var c = s.match(/^([^,]+),\s*([^,]+)$/), p = s.match(/^([^()]+?)\s*\(([^()]+)\)$/), names = c || p;
      if (!names || /[①②③④⑤]/.test(s) || !twoNames(names[1], names[2])) out.push(s);
      else out = out.concat(c ? [] : [s], [names[1], names[2]]);
    });
    return out;
  }
  // '② 나', '2번 나', 'B. 나'처럼 번호 뒤에 바로 그 보기의 글을 적은 것 → 2. 아니면 0
  function withText(t, opts) {
    var flat = function (x) { return String(x).replace(/[()\[\]【】\s]+/g, ' ').trim(); };
    var m = flat(t).match(/^([①②③④⑤1-5A-E])\s?(?:번|[.)])?\s?(.+)$/i), n = m && (/[A-E]/i.test(m[1]) ? ALPHA.indexOf(m[1].toUpperCase()) + 1 : numOf(m[1]));
    return n && opts[n - 1] != null && flat(opts[n - 1]) === m[2].trim() ? n : 0;
  }
  // 정답을 여러 개로 적은 글('①, ③', '1번 또는 3번', '①③ 복수 정답', '전항 정답') → '①, ③'. 하나뿐이면 ''
  // alpha: A~E로 적은 보기. opts: 보기 글('② 1, 3'처럼 번호 뒤에 그 보기의 글을 함께 적은 것은 정답 하나)
  var EVERY = /^(?:전항|전원|모두|전부|전체|모든\s*보기)\s*(?:정답|인정)(?:\s*(?:처리|인정))?$/;
  var MANY_WORDS = /복수|중복|[둘셋]\s*다|모두|전부|정답|인정|처리/g;
  var MANY_NUM = /^(?:[①②③④⑤](?:\s*번)?(?:(?:[\s,，·\/&+]|및|와|과|또는|혹은|or|and)*(?=[①②③④⑤]|$))){2,}$/i;
  var MANY_DIGIT = /^[1-5](?:\s*번)?(?:(?:[\s,，·\/&+]|및|와|과|또는|혹은|or|and)+[1-5](?:\s*번)?)+$/i;
  var MANY_ALPHA = /^[A-E](?:(?:[\s,，·\/&+]|및|와|과|또는|혹은|or|and)+[A-E])+$/i;
  function manyOf(t, opts, alpha) {
    t = String(t || '').replace(/[()\[\]【】]/g, ' ').replace(/\s+/g, ' ').trim();
    opts = opts || [];
    if (EVERY.test(t)) return circles(opts.map(function (_, i) { return i + 1; }));
    if (withText(t, opts)) return '';
    t = t.replace(MANY_WORDS, ' ').trim();
    if (alpha) return MANY_ALPHA.test(t) ? circles(t.replace(/or|and/gi, ' ').toUpperCase().match(/[A-E]/g).map(function (c) { return ALPHA.indexOf(c) + 1; })) : '';
    return MANY_NUM.test(t) || MANY_DIGIT.test(t) ? circles(t.match(/[①②③④⑤1-5]/g).map(numOf)) : '';
  }
  function circles(nos) {
    nos = nos.filter(function (n, i) { return nos.indexOf(n) === i; });
    return nos.length > 1 ? nos.map(function (n) { return CIRC.charAt(n - 1); }).join(', ') : '';
  }
  function parseText(text, defaults) {
    defaults = defaults || {};
    text = String(text || '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ');
    if (!/[①②③④⑤]/.test(text)) text = text.replace(/[❶❷❸❹❺]/g, function (c) { return CIRC.charAt('❶❷❸❹❺'.indexOf(c)); });
    var lines = tidy(text.split('\n'));
    // 예전 5과목 시험이면 번호만 있는 과목 머리글을 예전 체계로 바꾼다
    var old5 = OLD5 && /(^|\n)\s*(?:제\s*)?5\s*과목/.test(lines.join('\n'));
    var OLD = { 1: 's1', 2: 's1', 3: 's2', 4: 's3', 5: 's4' };
    var list = [], cur = null, subj = defaults.subject || '', mode = 'q', lastNo = 0;

    function push() {
      if (!cur) return;
      // 'A. B.'로 적은 줄이 있는데 정답이 그 글자가 아니면 보기가 아니라 단답 문제의 조건이다
      if (cur.kind === 'alpha' && cur.ansText && !cur.a && !optOf(cur.ansText) && !many(cur.ansText)) toStem('');
      var raw = { n: cur.no, subject: cur.subject, q: cur.q.join('\n'), e: cur.e.join('\n') };
      if (cur.o.length) { raw.many = optOf(cur.ansText) ? '' : cur.ansText ? many(cur.ansText) : circles(cur.marks); raw.o = cur.o; raw.a = optOf(cur.ansText) || cur.a || withText(cur.ansText || '', cur.o); raw.my = optOf(cur.myText) || cur.my; }
      else if (cur.ansText) { raw.type = 'short'; raw.ans = answers(cur.ansText); raw.my = cur.myText; }
      else { raw.o = []; raw.a = 0; }
      list.push(raw);
      cur = null;
    }
    // 정답을 번호가 아니라 보기 글로 적은 경우('정답: 3.5') 그 보기의 번호. 숫자 하나(A. B. 보기면 글자 하나)는 번호로 본다
    function optOf(t) {
      return !t || /^[1-5]$/.test(t) && +t <= cur.o.length || cur.kind === 'alpha' && /^[A-E]$/i.test(t) ? 0 : cur.o.map(function (o) { return o.replace(/\s+/g, ' '); }).indexOf(t.replace(/\s+/g, ' ')) + 1;
    }
    // 보기 없는 문제의 정답·내 답은 적힌 그대로 둔다('3.5', 'TCP/IP'). '③'·'5번'처럼 번호뿐이면 숫자만, 짝 없는 닫는 괄호는 뺀다
    function plain(v) {
      var s = String(v).trim(), m;
      if (/[\])】]$/.test(s) && !/[\[(【]/.test(s)) s = s.slice(0, -1).trim();
      if (s.length === 1 && CIRC.indexOf(s) >= 0) return String(CIRC.indexOf(s) + 1);
      return (m = s.match(/^(\d+)\s*번$/)) ? m[1] : s;
    }
    function many(t) { return manyOf(t, cur.o, cur.kind === 'alpha'); }
    function choice(v) {   // 정답·내 답 값이 번호면 숫자, 아니면 0
      var s = String(v).replace(/^[\[(【]\s*(?=[①②③④⑤1-5A-Ea-e가나다라마]\s*[\])】])/, '').replace(/[\])】]/g, '').trim();
      if (cur.kind === 'alpha' && /^[A-E](?:$|[.\s](?!\s*[,，·/]))/i.test(s) && !many(v)) return ALPHA.indexOf(s.charAt(0).toUpperCase()) + 1;
      if (!s) return 0;
      var c = CIRC.indexOf(s.charAt(0));
      if (c >= 0) return c + 1;
      var m = s.match(/^([1-5])\s*번?(?:\s|$|[.)])/);
      if (m) return +m[1];
      var k = KOR.indexOf(s.charAt(0));
      if (k >= 0 && (s.length === 1 || /^.[.)\s]/.test(s))) return k + 1;
      return 0;
    }
    // kind: 보기 표기('circ' ①, 'paren' 1), 'kor' 가., 'num' 1.), line: 원래 줄
    function addOpt(t, kind, line) {
      if (RE.mark.test(t) || RE.markHead.test(t)) { t = t.replace(RE.mark, '').replace(RE.markHead, ''); cur.a = cur.o.length + 1; cur.marks.push(cur.a); }
      cur.o.push(t.trim()); cur.kind = kind; cur.lines.push(line);
      mode = 'o';
    }
    // '가. 나. 다.'나 '1) 2) 3)' 뒤에 다른 표기의 보기가 처음부터 다시 나오면, 앞의 것은 보기가 아니라 문제의 조건이다("모두 고른 것은?")
    function toStem(kind) {
      if (!cur.o.length || cur.kind === kind || cur.kind === 'circ' || cur.marks.length) return false;
      cur.q = cur.q.concat(cur.lines); cur.o = []; cur.lines = [];
      return true;
    }
    // 해설 중에 나온 다음 번호가 새 문제인지: 그다음 번호가 나오기 전에 보기나 정답이 있어야 한다. 없으면 해설 속 번호 목록이다.
    // 아직 이 문제의 정답을 못 찾았으면(해설이 정답보다 먼저) 뒤의 정답은 이 문제의 것일 수 있어 보기만 본다
    function startsQuestion(i) {
      for (var j = i + 1; j < lines.length; j++) {
        var s = lines[j].trim(), m = s.match(RE.q);
        if (RE.optCirc.test(s) || RE.optParen.test(s) || RE.optKor.test(s) || RE.optAlpha.test(s)) return true;
        if (RE.ans.test(s)) return !!(cur.a || cur.ansText);
        if (m) return +m[1] === 1;   // '1. 2. 3.'으로 적은 보기
        if (RE.subject.test(s) && s.length < 50) return false;
      }
      return false;
    }
    // 해설 중에 바로 다음이 아닌 번호가 나왔을 때(틀린 문제만 골라 붙여 넣은 글) 새 문제인지: 뒤에 보기가 이어지거나, 앞 번호보다 큰 번호에 정답이 따라온다
    function jumpsTo(i, m) {
      var no = +m[1], opts = 0, num = 0, later = no > lastNo && no !== 1 && no !== cur.listNo + 1;
      if (/^\d/.test(m[2]) && /^\s*\d+\.\d/.test(lines[i])) return false;   // '7.5초'
      for (var j = i + 1; j < lines.length; j++) {
        var s = lines[j].trim(), q = s.match(RE.q);
        if (RE.optCirc.test(s)) opts += s.match(/[①②③④⑤]/g).length;
        else if (RE.optParen.test(s) || RE.optKor.test(s) || RE.optAlpha.test(s)) opts++;
        else if (RE.ans.test(s)) return opts > 1 || later && !!(cur.a || cur.ansText);
        else if (RE.explain.test(s)) return opts > 1;
        else if (q && +q[1] === num + 1) { num++; opts++; }   // '1. 2. 3.'으로 적은 보기
        else if (q || RE.subject.test(s) && s.length < 50) break;
      }
      return opts > 1 && later;
    }
    // '1. ② 2. ①'처럼 끝에 모아 적은 정답표: 정답이 없는 같은 번호의 문제에 앞에서부터 채운다
    function answerTable(t) {
      if (!TIDY.table.test(t)) return false;
      var pairs = t.match(/\d{1,3}\s*[.):번]?\s*[①②③④⑤](?:[,·]?\s?[①②③④⑤])*/g).map(function (p) { var nos = p.match(/[①②③④⑤]/g).map(numOf); return { n: parseInt(p, 10), a: nos[0], many: circles(nos) }; });
      var open = function (n) { return list.filter(function (r) { return r.n === n && r.o && r.o.length && !r.a && !r.many; })[0]; };
      var mine = cur && cur.o.length && !cur.a && !cur.ansText && pairs.some(function (p) { return p.n === cur.no; });
      if (!mine && !pairs.some(function (p) { return open(p.n); })) return false;
      push();
      pairs.forEach(function (p) { var r = open(p.n); if (r) { r.a = p.a; r.many = p.many; } });
      return true;
    }
    function addExplain(t) {
      var m = t.match(RE.q);
      if (m && (+m[1] === 1 || +m[1] === cur.listNo + 1)) cur.listNo = +m[1];
      cur.e.push(t);
    }

    lines.forEach(function (line, at) {
      var t = line.trim(), m;
      if (!t) return;
      // 과목 머리글
      if ((m = t.match(RE.subject)) && t.length < 50) {
        push();
        var byName = subjectOf(m[2]);
        subj = byName || (old5 ? OLD[m[1]] : (+m[1] <= 4 ? 's' + m[1] : ''));
        mode = 'q';
        return;
      }
      if (answerTable(t)) return;
      if (cur) {
        if ((m = t.match(RE.my))) { cur.my = choice(m[1]); cur.myText = plain(m[1]); mode = 'x'; return; }
        if ((m = t.match(RE.ans)) && (mode !== 'e' || !(cur.a || cur.ansText))) { cur.a = choice(m[1]) || cur.a; cur.ansText = plain(m[1]); mode = 'x'; return; }
        if ((m = t.match(RE.explain))) { if (m[1]) addExplain(m[1]); mode = 'e'; return; }
        if (mode === 'e') {
          // 해설 중에도 다음 문제 번호가 나오면 새 문제. 해설 속 번호 목록이 이어지는 중이면 뒤를 보고 정한다
          if ((m = t.match(RE.q)) && +m[1] === lastNo + 1 && (cur.listNo !== lastNo || startsQuestion(at)) || m && jumpsTo(at, m)) mode = 'x';   // 앞 문제의 보기로 읽지 않고 아래에서 새 문제로
          else { addExplain(t); return; }
        }
        // 한 줄에 보기가 여러 개(① a ② b ③ c ④ d)
        if (mode !== 'x' && (t.match(/[①②③④⑤]/g) || []).length >= 2 && RE.optCirc.test(t)) {
          if (t.charAt(0) === '①') toStem('circ');
          t.split(/(?=[①②③④⑤])/).forEach(function (part) { var mm = part.match(RE.optCirc); if (mm) addOpt(mm[2], 'circ', part.trim()); });
          return;
        }
        if (mode !== 'x' && (m = t.match(RE.optCirc))) { if (m[1] === '①') toStem('circ'); addOpt(m[2], 'circ', t); return; }
        if (mode === 'o' && (m = t.match(RE.optParen)) && m[1] === '1' && toStem('paren')) { addOpt(m[2], 'paren', t); return; }
        if (mode === 'o' && (m = t.match(RE.optKor)) && m[1] === '가' && toStem('kor')) { addOpt(m[2], 'kor', t); return; }
        if (mode === 'o' && (m = t.match(RE.optAlpha)) && /a/i.test(m[1]) && toStem('alpha')) { addOpt(m[2], 'alpha', t); return; }
        var n = cur.o.length + 1;
        if (mode !== 'x' && (m = t.match(RE.optParen)) && +m[1] === n) { addOpt(m[2], 'paren', t); return; }
        if (mode !== 'x' && (m = t.match(RE.optKor)) && KOR.indexOf(m[1]) === n - 1) { addOpt(m[2], 'kor', t); return; }
        if (mode !== 'x' && (m = t.match(RE.optAlpha)) && ALPHA.indexOf(m[1].toUpperCase()) === n - 1 && (n === 1 || cur.kind === 'alpha')) { addOpt(m[2], 'alpha', t); return; }
        if (mode !== 'x' && (m = t.match(RE.optNum)) && +m[1] === n && !(cur.o.length >= 4 && +m[1] === lastNo + 1) && cur.q.length) { addOpt(m[2], 'num', t); return; }
      }
      if ((m = t.match(RE.q))) {
        push();
        lastNo = +m[1];
        cur = { no: lastNo, subject: subj, q: m[2] ? [m[2]] : [], o: [], a: 0, my: 0, e: [], kind: '', lines: [], marks: [], listNo: 0 };
        mode = 'q';
        return;
      }
      if (!cur) return;   // 첫 문제 전의 머리말은 버림
      if (mode === 'q') cur.q.push(line.replace(/\s+$/, ''));
      else if (mode === 'o' && cur.o.length) { cur.o[cur.o.length - 1] += ' ' + t; cur.lines.push(t); }   // 보기가 두 줄로 나뉜 경우
    });
    push();
    if (!list.length) return { set: str(defaults.set), items: [], errors: [{ n: 0, msg: '문제를 찾지 못했습니다. "1. 문제", "① 보기", "정답: ③" 같은 줄이 있는지 확인하세요.' }] };
    return finish(list, defaults, LIMIT.items);
  }

  // ---------- 세부항목 추천 ----------
  // 낱말: 한글 덩어리(끝의 조사·어미 하나를 뗌)와 영문 단어(소문자). 두 글자 이상만.
  var TAIL = /(으로써|으로서|에서는|에서|에게|으로|이다|하는|한다|하여|하고|하면|된다|되는|되어|이며|이고|입니다|은|는|이|가|을|를|의|에|와|과|도|로|만)$/;
  // 시험 문제마다 붙는 말(어느 페이지와도 상관없음). 이것만 겹쳐서 엉뚱한 페이지를 추천하지 않게 뺀다
  var STOP = Object.create(null);
  ('다음 옳은 옳지 않은 아닌 대한 관한 설명 해당 용어 무엇 무엇인가 쓰시오 고르시오 답하시오 보기 아래 그림 가장 적절 적절한 같은 다른 여러 ' +
    '있는 않는 위해 서로 내용 경우 것은 것을 것이 것으로').split(' ').forEach(function (w) { STOP[w] = 1; });
  // 낱말 → 나온 횟수. 'constructor' 같은 낱말이 객체 기본 속성과 겹치지 않게 Object.create(null)
  function words(t) {
    var out = Object.create(null), re = /[가-힣]+|[A-Za-z][A-Za-z0-9]*/g, m;
    t = String(t || '').replace(/거리가\s*(가장\s*)?먼/g, ' ');   // '거리가 먼 것은'은 시험 문구. '거리' 자체는 군집분석 등의 용어라 남긴다
    while ((m = re.exec(t))) {
      var w = m[0];
      if (/^[A-Za-z]/.test(w)) w = w.toLowerCase();
      else if (w.length > 2) w = w.replace(TAIL, '') || w;
      if (w.length >= 2 && !STOP[w]) out[w] = (out[w] || 0) + 1;
    }
    return out;
  }
  // pages: [{ id, sub(과목 id), head(제목·세세항목), body(본문 글) }] → 추천에 쓰는 색인
  function pageIndex(pages) {
    var df = Object.create(null), total = 0, list = pages.map(function (p) {
      var head = words(p.head), body = words(p.head + ' ' + p.body), len = 0;
      Object.keys(body).forEach(function (w) { df[w] = (df[w] || 0) + 1; len += body[w]; });
      total += len;
      return { id: p.id, sub: p.sub, head: head, body: body, len: len };
    });
    return { pages: list, df: df, n: list.length, avg: list.length ? total / list.length : 0 };
  }
  // 문제 하나에 대해 페이지마다 점수(높은 순). 과목이 정해져 있으면 그 과목 페이지만.
  // 점수: 문제의 낱말마다 드문 정도(log(전체 페이지 / 그 낱말이 있는 페이지)) × 그 페이지에 나온 정도(BM25: 많이 나올수록 크되 긴 페이지는 덜),
  // 제목·세세항목에 있으면 3배. 사이트 문제로 재면 나온 횟수를 보지 않을 때보다 정처기 정확도가 약 2.5%p 높다.
  var K1 = 1.2, B = 0.75;
  function rankPages(index, item) {
    if (!index || !index.n) return [];
    var ws = Object.keys(words([item.q, item.code, (item.o || []).join(' '), (item.ans || []).join(' '), item.e].join(' ')));
    var out = [];
    index.pages.forEach(function (p) {
      if (item.sub && p.sub !== item.sub) return;
      var sc = 0, norm = K1 * (1 - B + B * p.len / (index.avg || 1));
      ws.forEach(function (w) {
        var f = p.body[w];
        if (!f) return;
        var idf = Math.log(index.n / index.df[w]);
        sc += (p.head[w] ? 3 : 1) * idf * f * (K1 + 1) / (f + norm);
      });
      if (sc > 0) out.push({ id: p.id, score: sc });
    });
    return out.sort(function (a, b) { return b.score - a.score; });
  }
  // 가장 잘 맞는 페이지 id. 근거가 약하면 ''.
  var SUGGEST_MIN = 4;
  function suggestPage(index, item, ranked) {   // ranked: 이미 매긴 순서가 있으면 다시 계산하지 않는다
    var r = ranked || rankPages(index, item);
    return r.length && r[0].score >= SUGGEST_MIN ? r[0].id : '';
  }

  var api = { setup: setup, parseJSON: parseJSON, parseText: parseText, check: check, subjectOf: subjectOf, pageIndex: pageIndex, suggestPage: suggestPage, rankPages: rankPages, SUBJ_NAMES: { '': '과목 없음' }, TEMPLATE: '', PROMPT: '', LIMIT: LIMIT };
  // cfg: { words: [[과목 id, 찾을 단어]], old5: 예전 5과목 시험을 바꿔 읽을지, template: JSON 양식, prompt: AI 요청 문구 }, subjects: [{ id, name }]
  // examId: 지금 시험. 내보낸 파일의 exam과 비교한다
  function setup(cfg, subjects, examId) {
    SUBJ_WORDS = cfg.words; OLD5 = !!cfg.old5; EXAM_ID = examId || '';
    api.SUBJ_NAMES = {};
    subjects.forEach(function (s) { api.SUBJ_NAMES[s.id] = s.name; });
    api.SUBJ_NAMES[''] = '과목 없음';
    api.TEMPLATE = JSON.stringify(cfg.template, null, 2);
    api.PROMPT = cfg.prompt + '\n\n형식:\n' + api.TEMPLATE + '\n\n문제:\n';
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.IPEImport = api;
})(typeof window !== 'undefined' ? window : null);
