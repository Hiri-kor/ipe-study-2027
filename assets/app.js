(function () {
  'use strict';
  if (window.IPE_MISSING) return;   // 받지 못한 파일이 있음: index.html이 안내를 보인다

  // ---------- 저장소 ----------
  // state.done   : { 페이지id: 완료 시각 }
  // state.wrong  : { 문제id: { t: 마지막으로 틀린 시각 } }  — 오답노트
  // state.stats  : { 문제id: { c: 맞힌 횟수, w: 틀린 횟수, s: 연속 정답, t: 마지막 풀이 시각 } }
  // state.mocks  : [ { t, avg, pass, s: [과목별 점수], used: 걸린 초 } ]  — 모의고사 기록(최근 50회)
  // state.del    : { '종류:키': 지운 시각 } — 지운 기록(기기 간 동기화 때 다른 기기에서 되살아나지 않게). 'mocks'는 그 시각 이전 모의고사 기록 전체 삭제
  // state.custom : { 내문제id: { t, set, sub, pg, type:'mc'|'short', q, o[], a, also[](정답이 여러 개일 때 나머지), my, ans[], myText, e, code } } (pg: 연결한 세부항목 페이지 id, 없을 수 있음) — 다른 CBT에서 틀려 직접 올린 문제(#/mine).
  //                 오답노트·통계에서는 문제id 'c:내문제id'로 쓴다.
  // state.prefs  : { 설정이름: { v: 값, t: 바꾼 시각 } } — 시험일(examDate) 등. 전체 지우기에서도 남긴다.
  // state.pmocks : [ { t, score, pass, right, n, used, pend: 채점 안 한 약술형 수, u: 고친 시각 } ] — 실기 모의고사 기록(최근 50회)
  // state.drafts : { mock: 풀던 필기 모의고사, pmock: 풀던 실기 모의고사 } — 각각 u(마지막 저장 시각)가 있고, 로그인하면 기기 간에도 이어 푼다.
  //                 다 풀거나 버리면 지운 기록('drafts:mock')을 남겨 다른 기기에서도 사라지게 한다.
  // state.owner  : 이 기기의 기록이 누구의 것인지(로그인한 계정 uid, 로그인 전 기록이면 없음) — assets/sync.js가 관리
  var EXAM = window.EXAM;   // 시험별 설정(assets/exam-ipe.js, bigdata/exam.js)
  var KEY = EXAM.keys.study, DRAFT_KEY = EXAM.keys.legacyDraft, SEEN_KEY = EXAM.keys.seen, THEME_KEY = 'ipe2027-theme';   // 화면 테마는 두 시험이 함께 쓴다
  var REVIEW_STEPS = [1, 3, 7], REVIEW_MAX = 20;   // 오답을 며칠 뒤에 다시 풀지(연속 정답 0번·1번·2번일 때), 한 번에 몇 문제까지
  var STREAK_OUT = REVIEW_STEPS.length;   // 오답노트 문제를 서로 다른 날에 연속 몇 번 맞히면 자동으로 뺄지
  var brokenNow = false, saveBad = false;   // 방금 읽지 못한 기록이 있었는지 · 마지막 저장이 실패했는지
  var state = load();
  function load() {
    var raw = null, s;
    try { raw = localStorage.getItem(KEY); } catch (e) { return emptyState(); }
    try {
      s = JSON.parse(raw);
      if (s !== null && !shapeOk(s)) throw new Error('shape');
      s = normalize(s);
    } catch (e) { keepBroken(raw); return emptyState(); }
    try {
      // 예전 버전은 풀던 모의고사를 기기에만 따로 저장했다 → 기록 안으로 옮긴다
      var old = DRAFT_KEY && localStorage.getItem(DRAFT_KEY);
      if (old) {
        try { old = JSON.parse(old); } catch (e) { old = null; }
        if (old && old.sets && !s.drafts.mock) { old.u = Date.now(); s.drafts.mock = old; }
        localStorage.setItem(KEY, JSON.stringify(s));
        localStorage.removeItem(DRAFT_KEY);
      }
    } catch (e) {}
    return s;
  }
  function shapeOk(s) {
    var plain = function (v) { return !!v && typeof v === 'object' && !Array.isArray(v); };
    return plain(s) && ['done', 'wrong', 'stats', 'del', 'custom', 'prefs', 'drafts'].every(function (k) { return s[k] == null || plain(s[k]); }) &&
      ['mocks', 'pmocks'].every(function (k) { return s[k] == null || Array.isArray(s[k]); });
  }
  // 읽지 못한 기록은 다음 저장 때 덮어쓰지 않게 KEY:broken으로 옮겨 둔다(#/backup에서 파일로 받거나 지운다).
  // 복사해 둘 공간이 없으면 원래 것을 먼저 비운다. 이미 보관한 것이 더 크면 그것을 남긴다.
  function keepBroken(raw) {
    var B = KEY + BROKEN;
    try {
      if ((localStorage.getItem(B) || '').length < raw.length) {
        try { localStorage.setItem(B, raw); }
        catch (e) {
          localStorage.removeItem(KEY);
          try { localStorage.setItem(B, raw); } catch (e2) { localStorage.setItem(KEY, raw); return; }
        }
      }
      localStorage.removeItem(KEY);
      brokenNow = true;
    } catch (e) {}
  }
  // 따로 보관한 원본 지우기(모든 시험). 로그아웃하거나 다른 계정으로 바뀔 때 앞 사람의 기록이 남지 않게
  function dropBroken() { Object.keys(EXAM_KEYS).forEach(function (id) { try { localStorage.removeItem(EXAM_KEYS[id] + BROKEN); } catch (e) {} }); }
  function warnBroken() {
    if (!brokenNow) return;
    brokenNow = false;
    toast('이 기기에 저장된 기록을 읽지 못해 새로 시작합니다. 원본은 지우지 않고 따로 보관했습니다.', 0, { label: '자세히', fn: function () { location.hash = '#/backup'; } });
  }
  function warnSave() {
    toast('이 기기에 기록을 저장하지 못했습니다(저장 공간 부족 또는 브라우저 설정). ' + (state.owner ? '계정에는 따로 저장합니다.' : '창을 닫으면 지금 푼 기록이 사라집니다.'), 0, { label: '기록 백업', fn: function () { location.hash = '#/backup'; } });
  }
  function dropLegacyDraft() { if (DRAFT_KEY) try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} }
  function emptyState() { return { done: {}, wrong: {}, stats: {}, mocks: [], pmocks: [], del: {}, custom: {}, prefs: {}, drafts: {} }; }
  function normalize(s) {
    s = s || {};
    s.done = s.done || {}; s.wrong = s.wrong || {}; s.stats = s.stats || {}; s.mocks = s.mocks || []; s.pmocks = s.pmocks || []; s.del = s.del || {}; s.custom = s.custom || {}; s.prefs = s.prefs || {}; s.drafts = s.drafts || {};
    return s;
  }
  var listeners = [];
  // 저장하지 못하면 한 번만 알린다(다시 저장되면 다음 실패 때 또 알림)
  function saveLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); saveBad = false; }
    catch (e) { if (!saveBad) { saveBad = true; setTimeout(warnSave, 0); } }
  }
  function save() { saveLocal(); listeners.forEach(function (fn) { try { fn(); } catch (e) {} }); }
  // 값을 넣을 때는 지운 기록을 없애고, 지울 때는 지운 시각을 남긴다.
  function setItem(map, key, val) { state[map][key] = val; delete state.del[map + ':' + key]; }
  function unsetItem(map, key) { if (state[map][key] === undefined) return; delete state[map][key]; state.del[map + ':' + key] = Date.now(); }

  // ---------- 유틸 ----------
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function prep(html) {
    return String(html || '').replace(/\[\[code\]\]\n?([\s\S]*?)\n?\[\[\/code\]\]/g, function (_, body) {
      return '<pre class="code"><code>' + esc(body) + '</code></pre>';
    }).replace(/<table>([\s\S]*?)<\/table>/g, '<div class="table-wrap"><table>$1</table></div>');
  }
  // 개념 본문의 표에서, 띄어쓰기 없이 길게 이어진 말(SELECT·INSERT·UPDATE)은 기호 자리에서 줄을 바꿀 수 있게 한다.
  // 좁은 화면에서 표가 옆으로 넘치지 않게 하는 것이라 화면에 그릴 때만 쓴다(검색에 쓰는 글에는 넣지 않는다)
  function soft(html) {
    return html.replace(/<table>[\s\S]*?<\/table>/g, function (t) {
      return t.replace(/>[^<]+/g, function (s) {
        return s.replace(/[^\s>]{12,}/g, function (w) {
          return w.replace(/[·\/,_=](?=.)|\.(?=[a-z])|[^(](?=\((?!\)))/g, '$&<wbr>').replace(/[A-Za-z]{14,}/g, function (x) { return x.replace(/[a-z](?=[A-Z])/g, '$&<wbr>'); });
        });
      });
    });
  }
  function trimCode(code) { return code.replace(/^\n/, '').replace(/\n\s*$/, ''); }
  function codeBlock(code) { return code ? '<pre class="code"><code>' + esc(trimCode(code)) + '</code></pre>' : ''; }
  // 실기 작업형(type 'task'·'project')의 데이터 파일. 받기 링크와, 공개 주소에서 읽는 Colab용 코드(EXAM.files)
  function filesHTML(it) {
    if (!it.files || !it.files.length) return '';
    return '<div class="files"><span class="muted">데이터</span> ' + it.files.map(function (f) { return '<a href="files/' + esc(f) + '" download>' + esc(f) + '</a>'; }).join(' ') +
      (EXAM.files ? ' <button class="btn colab" type="button">Colab용 코드 복사</button>' : '') + '</div>';
  }
  function colabCode(files) {
    return 'import pandas as pd\n' + files.map(function (f) {
      var v = files.length === 1 ? 'df' : f.replace(/\.[^.]+$/, '').replace(/\W+/g, '_');
      return (/^\d/.test(v) ? 'df_' : '') + v + " = pd.read_csv('" + EXAM.files + f + "')";
    }).join('\n') + '\n';
  }
  // 제2유형 체크리스트: 점수 합과 맞힌 문제로 기록할 기준(60%)
  function projTotal(it) { return it.checks.reduce(function (n, c) { return n + c.pts; }, 0); }
  function projPass(it) { return Math.ceil(projTotal(it) * 0.6); }
  function modelHTML(it) { return it.model ? '<div class="model"><b>모범 코드</b> <button class="btn copy-model" type="button">코드 복사</button>' + codeBlock(it.model) + '</div>' : ''; }
  // 체크리스트와 점수 기록 버튼(연습·오답노트·실기 모의고사). bindChecks는 기록을 누르면 onRecord(점수)를 부른다
  // 내 예측 파일(result.csv)을 고르면 정답 파일과 비교해 점수를 매기고(IPEGrade.scoreFile), 체크리스트의 형식·점수 항목을 그 결과로 고른다
  var FILE_CHECK = /^result\.csv/, SCORE_CHECK = /^정답 파일과 비교한/;
  function projFileHTML(it) {
    return it.goal && it.answer ? '<div class="proj-file"><label>내 예측 파일(result.csv)로 채점 <input type="file" accept=".csv,text/csv"></label><div class="proj-file-out" role="status"></div></div>' : '';
  }
  var answers = {};
  function answerText(name) {
    return answers[name] || (answers[name] = fetch('files/' + name).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .catch(function (e) { delete answers[name]; throw e; }));
  }
  function scoreHTML(it, r) {
    var fmt = function (v) { return Math.abs(v) >= 100 ? v.toFixed(2) : v.toFixed(4); };
    var goal = it.goal.min != null ? it.goal.min + ' 이상' : it.goal.max + ' 이하';
    return '<p>' + (isNaN(r.score) ? '점수를 구하지 못했습니다' : '<b>' + esc(r.name) + ' ' + fmt(r.score) + '</b> · 기준 ' + goal + ' <span class="verdict ' + (r.pass ? 'ok">통과' : 'bad">미달') + '</span>') + '</p>' +
      (r.problems.length ? '<ul class="proj-probs">' + r.problems.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '<p class="muted">형식(pred 열 하나, 행 수, 값)도 맞습니다.</p>');
  }
  function checksHTML(it) {
    return projFileHTML(it) + '<fieldset class="checks"><legend>체크리스트 · 내 코드가 해낸 것을 고르세요</legend>' + it.checks.map(function (c) {
        return '<label class="chk-item"><input type="checkbox" data-pts="' + c.pts + '"> <span>' + c.t + '</span> <span class="pts">' + c.pts + '점</span></label>';
      }).join('') + '</fieldset>' +
      '<p class="muted">실제 시험은 제출한 파일의 평가지표로 채점합니다. 이 체크리스트는 연습용 기준입니다.</p>' +
      '<div class="self"><b class="proj-score">0 / ' + projTotal(it) + '점</b> <button type="button" class="btn primary proj-rec">점수 기록</button></div><div class="proj-note"></div>';
  }
  function bindChecks(root, it, onRecord) {
    var boxes = root.querySelectorAll('.checks input');
    var sum = function () { return Array.prototype.reduce.call(boxes, function (n, b) { return n + (b.checked ? +b.getAttribute('data-pts') : 0); }, 0); };
    var show = function () { root.querySelector('.proj-score').textContent = sum() + ' / ' + projTotal(it) + '점'; };
    boxes.forEach(function (b) { b.onchange = show; });
    root.querySelector('.proj-rec').onclick = function () { onRecord(sum()); };
    var file = root.querySelector('.proj-file input'), out = root.querySelector('.proj-file-out');
    if (!file) return;
    file.onchange = function () {
      var f = file.files && file.files[0];
      if (!f) return;
      if (f.size > 5e6) { out.innerHTML = '<p>5MB가 넘는 파일은 읽지 않습니다. 예측 파일이 맞는지 확인하세요.</p>'; return; }
      out.textContent = '채점하는 중…';
      var rd = new FileReader();
      rd.onerror = function () { out.innerHTML = '<p>파일을 읽지 못했습니다. 다시 골라 주세요.</p>'; };
      rd.onload = function () {
        answerText(it.answer).then(function (ans) {
          var r = IPEGrade.scoreFile(it.goal, ans, rd.result), set = [];
          it.checks.forEach(function (c, i) {
            var on = FILE_CHECK.test(c.t) ? r.format : SCORE_CHECK.test(c.t) ? r.pass : null;
            if (on !== null) { boxes[i].checked = on; set.push(c.pts + '점'); }
          });
          show();
          out.innerHTML = scoreHTML(it, r) + (set.length ? '<p class="muted">체크리스트의 제출 형식·점수 항목(' + set.join('·') + ')을 이 결과로 골랐습니다. 나머지 항목은 직접 고르세요.</p>' : '');
        }, function () { out.innerHTML = '<p>정답 파일을 받지 못했습니다. 인터넷 연결을 확인하고 파일을 다시 골라 주세요.</p>'; });
      };
      rd.readAsText(f);
      file.value = '';   // 같은 파일을 고쳐서 다시 골라도 다시 채점
    };
  }
  function bindColab(root, it) {
    var b = root.querySelector('.colab');
    if (b) b.onclick = function () { copyText(colabCode(it.files), '복사했습니다. Colab의 코드 칸에 붙여 넣고 실행하세요.'); };
  }
  function partHint(p, it) { return p.kind === 'num' ? '숫자로 입력' : IPEGrade.bank(it) ? '기호나 이름으로 입력' : '답을 입력하세요'; }   // 여러 칸 문제(task)의 답칸
  function shortHint(it) { return IPEGrade.isOutput(it) ? '출력된 그대로, 대소문자·띄어쓰기까지 입력' : '답을 입력하세요'; }
  // 코드 출력을 대소문자만 다르게 써서 틀렸을 때의 안내
  function caseNote(it, input) { return IPEGrade.caseOnly(it, input) ? '<div class="note">대소문자가 다릅니다. 출력 결과는 대소문자까지 같아야 정답입니다.</div>' : ''; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // 보기를 보여 줄 순서. 숫자 보기는 크기순(assets/grade.js), 나머지는 섞는다. 내가 올린 문제의 숫자 보기는 적은 순서 그대로(it.mine)
  // 내가 올린 문제가 보기를 번호나 자리로 가리키면(it.keep) 섞으면 엉뚱해지므로 적은 순서 그대로
  function fixedOrder(it) {
    if (it.keep) return it.o.map(function (_, i) { return i; });
    var od = IPEGrade.order(it.o);
    return od && it.mine ? it.o.map(function (_, i) { return i; }) : od;
  }
  function optionOrder(it) { return fixedOrder(it) || shuffle(it.o.map(function (_, i) { return i; })); }
  var norm = IPEGrade.norm;   // 약술형 키워드 비교용. 단답 채점은 IPEGrade.short
  function strip(html) { return prep(html).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' '); }
  function hourText(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + '시간' : '') + (h && m ? ' ' : '') + (m ? m + '분' : ''); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(ms) { var m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000); return pad2(m) + ':' + pad2(s); }
  function dateStr(t) { var d = new Date(t); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  // ---------- 데이터 평탄화 ----------
  var pages = [];      // 학습 페이지 순서대로
  // 공식 세부항목 하나를 여러 페이지로 나눈 경우(of = 공식 번호, part = 나눈 순서) 번호를 '3.1.1 ①'처럼 보인다. 페이지 id는 no를 쓴다
  function partMark(sub, gap) { return sub.part ? gap + '①②③④⑤⑥⑦⑧⑨'[sub.part - 1] : ''; }
  // 주소·저장된 글로 찾는 표는 Object.create(null): 'constructor' 같은 이름이 객체 기본 속성으로 잡히지 않게
  var pageById = Object.create(null);
  var qById = Object.create(null);      // qid -> {page, item, index}
  IPE.subjects.forEach(function (s) {
    s.majors.forEach(function (m) {
      m.subs.forEach(function (sub) {
        var id = s.id + '-' + m.no + '-' + sub.no;
        var code = s.kind === 'written' ? (s.no + '.' + m.no + '.' + (sub.of || sub.no) + partMark(sub, ' ')) : ('실기 ' + m.no + '.' + sub.no);
        var p = { id: id, code: code, subject: s, major: m, sub: sub };
        pages.push(p); pageById[id] = p;
        (sub.quiz || []).forEach(function (item, i) {
          qById[id + '#' + i] = { page: p, item: item, index: i };
        });
      });
    });
  });
  pages.forEach(function (p) { p.text = (p.sub.title + ' ' + (p.sub.topics || []).join(' ') + ' ' + strip(p.sub.html)); });
  var writtenSubjects = IPE.subjects.filter(function (s) { return s.kind === 'written'; });
  var subjectById = Object.create(null);
  IPE.subjects.forEach(function (s) { subjectById[s.id] = s; });

  // ---------- 내가 올린 문제(다른 CBT 오답) ----------
  // 저장된 글은 화면에 넣기 전에 모두 이스케이프한다(사이트 문제 데이터와 달리 HTML로 믿지 않음).
  var ETC = { id: 'etc', kind: 'etc', no: 0, title: '과목 없음' };
  var minePages = {};
  function minePage(c) {
    var key = (c.sub || 'etc') + '|' + (c.set || '');
    return minePages[key] || (minePages[key] = { id: 'mine', code: '내 문제', subject: subjectById[c.sub] || ETC, sub: { title: c.set || '이름 없는 회차' }, mine: true });
  }
  function brText(t) { return esc(t || '').replace(/\n/g, '<br>'); }
  // CBT에서 옮긴 글이 보기를 번호나 자리로 가리키는지: "②번은", "정답 3", "①, ② 모두", "위의 것 모두" 등
  // (옛 Safari가 읽지 못해 app.js 전체가 멈추므로 뒤쪽 확인 (?<!) 은 쓰지 않는다)
  var POINTS = /[①-⑩]|(^|[^\d.])[1-5]\s*번(?![지호째])|위의?\s*(것|보기|내용)|보기\s*모두|모두\s*(옳|맞|틀|정답|해당)|정답\s*[:：은는]?\s*[1-5]($|[^\d.])/;
  // 해설에서만 보는 것: '1) … 2) …', 'A. …', '(2)는', '보기 B', '정답 B'처럼 보기의 표시로 설명한 글(문제에서는 '가. 나.' 조건일 수 있어 보지 않는다)
  var LABELS = /(^|\s)\(?([1-5]|[A-E]|[가나다라마])[.)](\s|$|[은는이가의])|(보기|정답)\s*[:：은는]?\s*[A-E](?![A-Za-z])/;
  function pointsAt(c) { return LABELS.test(String(c.e || '')) || [c.q, c.e].concat(c.o).some(function (t) { return POINTS.test(String(t || '')); }); }
  // 고른 보기가 정답인지. 올린 문제는 정답이 여러 개일 수 있고(also) 어느 것을 골라도 맞음
  function isRight(it, i) { return i === it.a || !!it.also && it.also.indexOf(i) >= 0; }
  function mineItem(c) {
    if (c.type === 'short') {
      return { type: 'short', q: brText(c.q), ans: c.ans, code: c.code,
        e: (c.myText ? '<p class="muted">CBT에서 쓴 답: ' + esc(c.myText) + '</p>' : '') + brText(c.e) };
    }
    return { mine: true, keep: pointsAt(c), q: brText(c.q), o: c.o.map(esc), a: c.a - 1, also: Array.isArray(c.also) ? c.also.map(function (n) { return n - 1; }) : null, code: c.code,
      e: (c.my ? '<p class="muted">CBT에서 고른 답: ' + esc(c.o[c.my - 1]) + '</p>' : '') + brText(c.e) };
  }
  function rebuildMine() {
    Object.keys(qById).forEach(function (k) { if (k.indexOf('c:') === 0) delete qById[k]; });
    Object.keys(state.custom).forEach(function (id) {
      var c = state.custom[id];
      if (c && c.q) qById['c:' + id] = { page: minePage(c), item: mineItem(c), index: c.t || 0, mine: id, pg: pageOf(c.pg) ? c.pg : '' };
    });
  }
  function pageOf(id) { return (id && pageById[id]) || null; }
  rebuildMine();

  function subjectPages(s) { return pages.filter(function (p) { return p.subject === s; }); }
  function subjectName(s) { return s.kind === 'written' ? s.no + '과목' : s.kind === 'etc' ? '과목 없음' : '실기'; }
  function pct(list) {
    if (!list.length) return 0;
    var d = list.filter(function (p) { return state.done[p.id]; }).length;
    return Math.round(d / list.length * 100);
  }

  // ---------- 풀이 기록 ----------
  // 모든 문제 유형(객관식·단답·약술·모의고사)이 같은 규칙을 쓴다.
  // 틀리면 오답노트에 넣고 연속 정답을 0으로, 맞히면 연속 정답 +1. 오답노트 문제는 연속 STREAK_OUT번 맞히면 자동으로 뺀다.
  // 같은 날 다시 맞힌 것은 방금 본 답을 기억한 것일 수 있어 연속 정답으로 세지 않는다(맞힌 횟수에는 넣음).
  // 돌려주는 값: 'out' 오답노트에서 뺌 · 'same' 오늘 이미 푼 문제라 연속 정답에 안 넣음 · '' 그 밖
  // quiet: 저장하지 않는다. 모의고사처럼 여러 문제를 한꺼번에 기록할 때 쓰고, 끝난 뒤 save()와 updateWrongCount()를 한 번 부른다
  function record(qid, ok, quiet) {
    keepTyped(qid, null);
    if (!state.stats[qid]) setItem('stats', qid, { c: 0, w: 0, s: 0 });
    var st = state.stats[qid], same = !!st.t && dayNo(st.t) === dayNo(Date.now()), how = '';
    st.t = Date.now();
    if (ok) {
      st.c++;
      if (same) how = 'same'; else st.s++;
      if (state.wrong[qid] && st.s >= STREAK_OUT) { unsetItem('wrong', qid); how = 'out'; }
    } else {
      st.w++; st.s = 0;
      setItem('wrong', qid, { t: st.t });
    }
    if (!quiet) { save(); updateWrongCount(); }
    return how;
  }
  // 자동 채점 결과를 사용자가 고칠 때, 채점 직전 상태로 되돌린 뒤 다시 기록한다.
  function snapshot(qid) { return { st: state.stats[qid] ? JSON.parse(JSON.stringify(state.stats[qid])) : null, w: state.wrong[qid] || null }; }
  function restore(qid, sn) {
    // 복사해서 되돌린다: record()가 이 값을 고치므로, 그대로 쓰면 직접 채점을 여러 번 바꿀 때 횟수가 쌓인다
    if (sn.st) setItem('stats', qid, JSON.parse(JSON.stringify(sn.st))); else unsetItem('stats', qid);
    if (sn.w) setItem('wrong', qid, sn.w); else unsetItem('wrong', qid);
  }
  // 기록 후 문제 아래에 보여 줄 오답노트 안내
  function wrongNote(qid, ok, how) {
    return wrongNoteText(qid, ok, how) + (ok ? guessHTML(qid) : '') + conceptHTML(qid);
  }
  // 채점한 문제의 개념 페이지로 가는 링크(채점 전에는 힌트가 되므로 넣지 않는다). 내가 올린 문제는 세부항목을 정해 둔 것만.
  // 그 페이지 안과, 이미 "개념 다시 보기"가 있는 오답노트에서는 넣지 않는다
  function conceptHTML(qid) {
    var x = qById[qid], p = x.mine ? pageOf(x.pg) : x.page;
    return !p || location.hash === '#/p/' + p.id || /^#\/?wrong/.test(location.hash) ? '' : '<div class="concept-row"><a class="concept" href="#/p/' + p.id + '">개념 보기 · ' + esc(p.code + ' ' + p.sub.title) + '</a></div>';
  }
  function wrongNoteText(qid, ok, how) {
    if (how === 'out') return '<div class="note ok">서로 다른 날에 ' + STREAK_OUT + '번 연속 맞혀서 오답노트에서 뺐습니다.</div>';
    if (!ok) return '<div class="note">오답노트에 넣었습니다. ' + dayWord(REVIEW_STEPS[0]) + '부터 다시 풀어 서로 다른 날에 연속 ' + STREAK_OUT + '번 맞히면 자동으로 빠집니다.</div>';
    if (state.wrong[qid]) return '<div class="note">오답노트 문제 · ' + (how === 'same' ? '오늘 이미 푼 문제라 연속 정답에는 넣지 않았습니다 · ' : '') + streakText(qid) + '</div>';
    return '';
  }
  // "헷갈렸어요": 찍어서 맞힌 문제도 오답노트에 넣어 내일부터 다시 푼다. 연속 정답만 0으로 하고 맞힌·틀린 횟수(정답률)는 그대로 둔다
  function guessHTML(qid) {
    return '<div class="guess"><button class="btn" type="button">헷갈렸어요 · ' + (state.wrong[qid] ? '연속 정답 다시 세기' : '오답노트에 넣기') + '</button></div>';
  }
  var guessBefore = Object.create(null);   // 문제id → 누르기 전 상태(취소용)
  function toggleGuess(box, qid) {
    // 바로 앞의 안내("오답노트에서 뺐습니다", "연속 정답 2/3")는 누르면 맞지 않는 말이 되므로 취소할 때까지 숨긴다
    var before = box.previousElementSibling;
    if (before && before.classList.contains('note')) before.hidden = !box.hasAttribute('data-on');
    if (box.hasAttribute('data-on')) {
      restore(qid, guessBefore[qid]);
      state.stats[qid].t = Date.now();   // 다른 기기에 먼저 간 표시보다 늦은 기록으로
      box.outerHTML = guessHTML(qid);
    } else {
      guessBefore[qid] = snapshot(qid);
      var st = state.stats[qid];
      st.s = 0; st.t = Date.now();
      setItem('wrong', qid, { t: st.t });
      box.setAttribute('data-on', '');
      box.innerHTML = '<span class="note">오답노트에 넣었습니다. ' + dayWord(REVIEW_STEPS[0]) + '부터 다시 풀어 서로 다른 날에 연속 ' + STREAK_OUT + '번 맞히면 빠집니다.</span> <button class="btn" type="button">취소</button>';
    }
    save(); updateWrongCount();
  }
  // 오답노트에 보일 틀린 횟수. 틀린 적 없이 들어온 문제는 "헷갈림 표시"(내가 올린 문제는 다른 CBT에서 이미 틀린 것)
  function wrongTimes(qid) {
    var st = state.stats[qid] || { w: 1 };
    return st.w || qById[qid].mine ? '틀린 횟수 ' + Math.max(1, st.w) : '헷갈림 표시';
  }
  function streakText(qid) { return '연속 정답 ' + ((state.stats[qid] || {}).s || 0) + '/' + STREAK_OUT + ' · 다음 복습 ' + dayWord(reviewIn(qid)); }
  // 날짜 번호(이 기기의 달력 날짜). 복습 간격은 시각이 아니라 날짜로 센다
  function dayNo(t) { var d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000; }
  function dayWord(n) { return n <= 0 ? '오늘' : n === 1 ? '내일' : n + '일 뒤'; }
  // 이 오답을 며칠 뒤에 다시 풀면 되는지(0 이하면 오늘)
  function reviewIn(qid) {
    var s = (state.stats[qid] || {}).s || 0;
    return REVIEW_STEPS[Math.min(s, REVIEW_STEPS.length - 1)] - (dayNo(Date.now()) - dayNo(lastTouch(qid)));
  }

  // ---------- 사이드바 ----------
  var sidebar = $('#sidebar'), backdrop = $('#backdrop'), menuBtn = $('#menuBtn');

  // ---------- 앱으로 설치해 열었을 때(주소창·뒤로 버튼·새로고침이 없음) ----------
  // 위 막대에 뒤로 버튼, 바닥글에 주소 공유·새로고침을 두고, 아이콘으로 다시 열면 마지막으로 보던 화면을 이어 볼 수 있게 한다
  var APP = (function () {
    try { if (navigator.standalone === true) return true; } catch (e) {}   // iPhone·iPad 홈 화면
    return !!(window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: minimal-ui)').matches || matchMedia('(display-mode: window-controls-overlay)').matches));
  })();
  if (APP) document.documentElement.classList.add('app-mode');
  var backBtn = null, popped = false, resumeY = null, resumeVer = '', LAST_KEY = KEY + '-last';
  // 같은 사이트의 다른 문서(정처기 ↔ 빅분기)에서 넘어왔으면 그 화면으로 돌아갈 수 있다
  function fromSite() { try { return history.length > 1 && !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { return false; } }
  if (APP) {
    backBtn = document.createElement('button');
    backBtn.type = 'button'; backBtn.className = 'back-btn'; backBtn.hidden = true;
    backBtn.setAttribute('aria-label', '뒤로'); backBtn.title = '뒤로';
    backBtn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
    menuBtn.parentNode.insertBefore(backBtn, menuBtn);
    backBtn.onclick = function () {
      if (sidebar.classList.contains('open')) { setSidebar(false); return; }
      if (navDepth <= 0) { location.hash = '#/'; return; }
      // 돌아갈 기록이 없으면(다른 곳에서 바로 연 화면) 0.5초 안에 아무 일도 없으므로 처음 화면으로 간다
      var was = location.href; popped = false; history.back();
      setTimeout(function () { if (!popped && location.href === was && document.visibilityState === 'visible') location.hash = '#/'; }, 500);
    };
  }
  function saveLast() {
    if (!APP) return;
    var h = location.hash;
    if (!/^#\/./.test(h) || /^#\/(move|backup|search\/)/.test(h)) h = '';   // 처음 화면·옮기기·검색은 이어 볼 것이 없음
    try { if (h) localStorage.setItem(LAST_KEY, JSON.stringify({ h: h, t: document.title.split(' · ')[0], y: /^#\/(practice|drill)/.test(h) ? 0 : spotY, v: shownVer })); else localStorage.removeItem(LAST_KEY); } catch (e) {}
  }
  // 앱 아이콘으로 열면 늘 처음 화면부터라(브라우저 탭과 다름) 마지막으로 보던 화면을 이어 볼지 묻는다
  function offerResume() {
    if (!APP || /^#\/./.test(location.hash)) return;
    var last = null; try { last = JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); } catch (e) {}
    if (!last || !last.h || last.t === EXAM.title) return;
    toast('마지막으로 보던 화면: ' + last.t, 10000, { label: '이어 보기', fn: function () { resumeY = last.y || 0; resumeVer = last.v === 'easy' || last.v === 'full' ? last.v : ''; location.hash = last.h; } });
  }
  function reloadApp() {
    if (mock.kind() && !confirm('풀던 모의고사는 저장되어 이어서 풀 수 있습니다. 새로고침할까요?')) return false;
    if (mock.ungraded() && !confirm(mock.ungraded())) return false;
    mock.save(false); mock.leave(); location.reload(); return true;
  }
  function shareHere() {
    var url = location.href, title = document.title;
    if (navigator.share) navigator.share({ title: title, url: url }).catch(function () {});
    else copyText(url, '이 화면의 주소를 복사했습니다.');
  }
  // 목차를 열면 방문 기록에 한 칸을 넣어 둔다. 휴대폰의 뒤로 버튼·뒤로 제스처가 앞 화면으로 가지 않고 목차만 닫게(앱으로 설치하면 특히).
  // 그 칸(menuMarked)은 목차를 닫을 때 지우고, 목차의 링크를 누르면 그 칸을 새 화면으로 바꾼다(아래 click). 그래서 뒤로 가기가 헛돌지 않는다
  var menuMarked = false;
  function setSidebar(open) {
    sidebar.classList.toggle('open', open);
    backdrop.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && !menuMarked) {
      menuMarked = true;
      try { var hs = history.state || {}; history.pushState({ y: spotY, d: navDepth, menu: 1, set: hs.set, done: hs.done, a: hs.a, v: hs.v }, ''); } catch (e) { menuMarked = false; }
    } else if (!open && menuMarked) { menuMarked = false; history.back(); }
  }
  // 다른 시험으로 가는 버튼(EXAM.other). 넓은 화면은 상단바, 좁은 화면은 목차 맨 위에 보인다(style.css)
  function switchHTML() {
    var o = EXAM.other; if (!o) return '';
    var file = !/^https?:$/.test(location.protocol);   // 파일로 열면 폴더 주소가 목록으로 열리므로 index.html까지 적는다
    var links = Object.keys(EXAM_NAMES).map(function (id) {
      return id === EXAM.id ? '<span aria-current="true">' + esc(EXAM_NAMES[id]) + '</span>' : '<a href="' + esc(o.path + (file ? 'index.html' : '')) + '">' + esc(o.name) + '</a>';
    });
    return '<nav class="exam-switch" aria-label="시험 바꾸기">' + links.join('') + '</nav>';
  }
  $('.brand').insertAdjacentHTML('afterend', switchHTML());
  function renderSidebar(activeId) {
    var groups = [['written', EXAM.groups.written], ['practical', EXAM.groups.practical]];
    var html = switchHTML();
    groups.forEach(function (g) {
      var subs = IPE.subjects.filter(function (s) { return s.kind === g[0]; });
      if (!subs.length) return;
      html += '<section class="tree-group"><h2>' + g[1] + '</h2>';
      subs.forEach(function (s) {
        var open = activeId && activeId.indexOf(s.id + '-') === 0;
        html += '<details class="tree-subject"' + (open ? ' open' : '') + '><summary><span>' +
          (s.kind === 'written' ? s.no + '과목 ' : '') + esc(s.title) + '</span><span class="pct">' + pct(subjectPages(s)) + '%</span></summary>';
        s.majors.forEach(function (m) {
          var mOpen = activeId && activeId.indexOf(s.id + '-' + m.no + '-') === 0;
          html += '<details class="tree-major"' + (mOpen ? ' open' : '') + '><summary><span class="code">' +
            (s.kind === 'written' ? s.no + '.' + m.no : m.no) + '</span>' + esc(m.title) + '</summary><ul>';
          m.subs.forEach(function (sub) {
            var id = s.id + '-' + m.no + '-' + sub.no;
            html += '<li><a href="#/p/' + id + '"' + (id === activeId ? ' class="active" aria-current="page"' : '') + '><span class="chk">' +
              (state.done[id] ? '✓' : '') + '</span><span>' + esc(sub.title) + partMark(sub, ' ') + (sub.part ? '<small>' + esc(sub.topics.join(' · ')) + '</small>' : '') + '</span></a></li>';
          });
          html += '</ul></details>';
        });
        html += '</details>';
      });
      html += '</section>';
    });
    html += '<section class="tree-group"><h2>도구</h2><details class="tree-subject" open><summary><span>문제 풀기</span></summary>' +
      '<div class="tree-major"><ul><li><a href="#/mock">필기 모의고사 (' + writtenSubjects.length * EXAM.mock.per + '문항)</a></li><li><a href="#/practice">필기 랜덤 ' + PRACTICE_N + '문제</a></li>' +
      (EXAM.pmock ? '<li><a href="#/pmock">실기 모의고사 (' + mock.pmockCount + '문제)</a></li><li><a href="#/drill">실기 랜덤 20문제</a></li>' : '') + '<li><a href="#/memo">시험 직전 요약</a></li><li><a href="#/wrong">오답노트</a></li><li><a href="#/wrong/print">오답노트 인쇄·PDF</a></li><li><a href="#/mine">내 문제 올리기 (CBT 오답)</a></li><li><a href="#/backup">기록 백업·불러오기</a></li><li><a href="#/">처음 화면 · 진도·통계</a></li><li><a href="#/changes">변경 내역</a></li></ul></div></details></section>';
    sidebar.innerHTML = html;
    var act = sidebar.querySelector('a.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
  }
  function updateWrongCount() { var n = allWrong().length, b = $('#wrongCount'); b.textContent = n; b.className = n ? '' : 'zero'; if (pageMarks) pageMarks(); }
  var pageMarks = null;   // 개념 페이지를 보고 있으면 연습문제의 풀이 상태(배지·개수)를 다시 그리는 함수

  // ---------- 문제 렌더링 ----------
  // opts.instant: 즉시 채점(학습용). false면 모의고사(선택만).
  // opts.orders: { qid: [보기 순서] } — 모의고사 이어 풀기처럼 보기 순서를 고정해야 할 때
  var KBD_HINT = '<span class="kbd-hint">키보드: 1~4 보기 선택 · Enter 또는 J 다음 문제 · K 이전 문제</span>';
  var ENTER_HINT = '<span class="kbd-hint">채점한 뒤 답칸에서 Enter를 한 번 더 누르면 다음 문제로 갑니다.</span>';
  // 객관식 문제의 글. "아닌 것은?"처럼 묻는 부정어에 밑줄을 그어 잘못 읽지 않게 한다(실제 시험지도 같다).
  // 바로 뒤에 "것은?"이 오는 말만 찾으므로 설명에 들어간 부정어에는 긋지 않는다
  var NEG_ASK = /((?:거리가|관계가) (?:가장 )?먼|아닌|않은|않는|없는|틀린|잘못된|못하는)(?=\s*(?:것|경우|설명|보기|문장)[은는]?\s*\?)/g;
  function stemHTML(it) { return it.o ? it.q.replace(NEG_ASK, '<em class="neg">$1</em>') : it.q; }
  // opts.from: 앞에 이미 보여 준 문제 수(번호를 이어서 매긴다)
  function quizHTML(entries, opts) {
    return entries.map(function (en, k) {
      var it = en.item;
      var tag = opts.showSource ? '<span class="tag">' + esc(en.page.code + ' ' + en.page.sub.title) + '</span>' : '';
      var head = '<div class="q-head"><span class="n">' + ((opts.from || 0) + k + 1) + '.</span><div>' + stemHTML(it) + '</div>' + tag + '</div>' + codeBlock(it.code);
      var body, order = '';
      if (it.type === 'short') {
        body = '<form class="short"><input type="text" aria-label="답 입력" placeholder="' + shortHint(it) + '" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn primary" type="submit">채점</button><button class="btn reveal" type="button">정답 보기</button></form>';
      } else if (it.type === 'essay') {
        body = '<form class="essay"><textarea rows="4" aria-label="답안 입력" placeholder="2~3문장으로 핵심 키워드를 넣어 써 보세요"></textarea>' +
          '<div><button class="btn primary" type="submit">모범 답안과 비교</button></div></form>';
      } else if (it.type === 'task') {
        // 빅분기 제1·3유형(코드를 실행해 얻은 값)과 정처기 실기의 여러 칸 문제: 소문항마다 답을 적는다(assets/grade.js로 채점)
        body = filesHTML(it) + '<form class="task">' + it.parts.map(function (p, j) {
          return '<label class="part"><span class="part-q"><b>(' + (j + 1) + ')</b> ' + p.q + '</span><input type="text" data-j="' + j + '" aria-label="(' + (j + 1) + ') 답" placeholder="' + partHint(p, it) + '" autocomplete="off" autocapitalize="off" spellcheck="false"></label>';
        }).join('') + '<div class="task-btns"><button class="btn primary" type="submit">채점</button><button class="btn reveal" type="button">정답 보기</button></div></form>';
      } else if (it.type === 'project') {
        // 제2유형: 모형을 만들어 예측 파일을 내는 문제. 모범 코드와 체크리스트로 직접 채점한다
        body = filesHTML(it) + '<form class="project"><p class="muted">정답 파일 <a href="files/' + esc(it.answer) + '" download>' + esc(it.answer) + '</a>: 예측 파일을 만든 뒤 채점을 누르고 내 result.csv를 고르면 이 파일과 비교해 점수를 계산합니다. 체크리스트 ' + projTotal(it) + '점 중 ' + projPass(it) + '점 이상이면 맞힌 문제로 기록합니다.</p>' +
          '<div><button class="btn primary" type="submit">모범 코드·체크리스트로 채점</button></div></form>';
      } else {
        // 데이터의 정답 위치가 한쪽에 몰리지 않도록 보기 순서를 화면에서 섞는다.
        // data-i는 원래 인덱스(채점용), 번호(①②…)는 화면 위치. 숫자만 있는 보기는 섞지 않고 크기순으로 둔다.
        var idx = (opts.orders && opts.orders[en.qid]) || optionOrder(it);
        order = ' data-order="' + idx.join(',') + '"';
        body = '<ul class="opts">' + idx.map(function (i, pos) {
          return '<li><button type="button" data-i="' + i + '"><span class="on">' + '①②③④⑤'[pos] + '</span><span>' + it.o[i] + '</span></button></li>';
        }).join('') + '</ul>';
      }
      return '<div class="q" tabindex="-1" data-qid="' + en.qid + '"' + order + '>' + head + body + '<div class="explain" hidden></div></div>';
    }).join('');
  }
  // 채점한 답을 그대로 두고 답칸에서 Enter를 한 번 더 누르면 다음 문제로 간다. done: 지금 쓴 답을 이미 채점했는지
  function enterNext(qEl, input, done) {
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.isComposing || e.repeat || !done()) return;
      e.preventDefault(); goNext(qEl);
    });
  }
  // 쓰던 답: 채점하기 전에 개념을 보러 다녀오거나 새로고침해도 남게 이 탭(sessionStorage)에 둔다. 채점하면 지운다(record).
  // 기록(동기화·백업)에는 넣지 않고, 로그아웃하면 지운다(mine.js의 clearNotes)
  var TYPED = 'typed-' + EXAM.id;
  function readTyped() {
    var d = null;
    try { d = JSON.parse(sessionStorage.getItem(TYPED) || 'null'); } catch (e) {}
    return d && d.v && d.owner === (state.owner || '') ? d.v : {};
  }
  function keepTyped(qid, vals) {
    var v = readTyped();
    if (vals && vals.join('').trim()) v[qid] = vals; else if (v[qid]) delete v[qid]; else return;
    try { sessionStorage.setItem(TYPED, JSON.stringify({ owner: state.owner || '', v: v })); } catch (e) {}
  }
  // opts.marks: 이미 채점한 문제 { id: 고른 보기 또는 1·0 }. 기록하지 않고 결과만 다시 보인다. opts.onMark(id, 값): 채점할 때마다 부른다
  function bindQuiz(root, opts) {
    var typed = readTyped();
    root.querySelectorAll('.q').forEach(function (qEl) {
      var qid = qEl.getAttribute('data-qid');
      var it = qById[qid].item;
      var ex = qEl.querySelector('.explain');
      bindColab(qEl, it);
      // 스스로 채점 버튼: 이번에 이미 기록했으면(자동 채점이나 앞의 직접 채점) 되돌리고 다시 기록한다.
      // last: 이번 기록을 하기 전의 상태. '정답 보기'를 눌러도 남겨 두어 한 번 푼 것이 두 번 기록되지 않게 한다
      var last = null, was = opts.marks && opts.marks[qid], again = was !== undefined && was !== null;
      var mark = function (v, how) { if (opts.onMark) opts.onMark(qid, typeof v === 'number' ? v : v ? 1 : 0, how); };
      var oldNote = function (ok) { return wrongNote(qid, ok, (opts.hows || {})[qid] || ''); };
      var noSelf = function () { var s = ex.querySelector('.self'); if (s) s.innerHTML = (was ? '맞힌' : '틀린') + ' 문제로 기록했습니다.' + (it.type === 'essay' ? oldNote(!!was) : ''); };
      // 풀기 전에 정답을 보고 그대로 쓴 답은 맞힌 것으로 기록하지 않는다(오답노트의 연속 정답이 올라가지 않게). 직접 고르게 한다
      var peeked = again, copied = function () { return peeked && !last; };
      // 정답을 본 뒤에 쓴 글은 남기지 않는다. 다녀오면 정답을 본 것을 잊어 맞힌 것으로 기록되기 때문
      var fields = Array.prototype.slice.call(qEl.querySelectorAll('form input[type="text"], form textarea'));
      var peek = function () { peeked = true; keepTyped(qid, null); };
      fields.forEach(function (f, j) {
        if (typed[qid] && typed[qid][j]) f.value = typed[qid][j];
        f.addEventListener('input', function () { if (!peeked) keepTyped(qid, fields.map(function (x) { return x.value; })); });
      });
      var selfText = function (verdict) {
        return verdict === null ? '내 답과 비교해 직접 채점하세요.' : verdict && copied() ? '정답을 본 뒤에 쓴 답이라 기록하지 않았습니다. 스스로 풀 수 있었는지 직접 고르세요.' : '채점 결과가 실제와 다르면 직접 고르세요.';
      };
      var selfButtons = function () {
        ex.querySelectorAll('[data-self]').forEach(function (b) {
          b.onclick = function () {
            var self = b.getAttribute('data-self') === '1';
            if (last) restore(qid, last); else last = snapshot(qid);
            var how = record(qid, self); mark(self, how);
            var link = ex.querySelector('.concept-row'); if (link) link.outerHTML = '';   // 바로 아래에서 다시 넣는다
            b.parentNode.innerHTML = (self ? '맞힌 문제로 기록했습니다.' : '틀린 문제로 기록했습니다.') + wrongNote(qid, self, how);
          };
        });
      };
      if (it.type === 'short') {
        var form = qEl.querySelector('form'), input = form.querySelector('input');
        var show = function (verdict, note) {
          ex.hidden = false;
          ex.innerHTML = (verdict === null ? '' : '<span class="verdict ' + (verdict ? 'ok">정답' : 'bad">오답') + '</span>') +
            (verdict === false ? caseNote(it, input.value) : '') +
            '<b>정답:</b> ' + esc(it.ans[0]) + (it.ans.length > 1 ? ' <span class="muted">(인정: ' + esc(it.ans.slice(1).join(', ')) + ')</span>' : '') +
            (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + (note || '') +
            (verdict === true && !copied() ? '' : '<div class="self">' + selfText(verdict) +
              ' <button type="button" class="btn" data-self="1">맞혔음</button><button type="button" class="btn" data-self="0">틀렸음</button></div>');
        };
        var graded = null;   // 마지막으로 채점한 답
        enterNext(qEl, input, function () { return graded !== null && input.value === graded; });
        form.onsubmit = function (e) {
          e.preventDefault();
          if (!input.value.trim()) { input.focus(); return; }
          var ok = IPEGrade.short(it, input.value);
          if (input.value === graded) { if (!ex.querySelector('.verdict')) { show(ok); selfButtons(); } return; }   // 이미 채점한 답: 다시 기록하지 않는다
          graded = input.value;
          input.className = ok ? 'correct' : 'wrong';
          if (ok && copied()) { show(ok); selfButtons(); return; }
          last = snapshot(qid);
          var how = record(qid, ok); mark(ok, how);
          show(ok, wrongNote(qid, ok, how));
          selfButtons();
        };
        form.querySelector('.reveal').onclick = function () { peek(); show(null); selfButtons(); };
        if (again) { show(!!was, oldNote(!!was)); noSelf(); }
      } else if (it.type === 'essay') {
        // 약술형: 자동 채점은 하지 않고, 핵심 키워드 포함 여부를 보여준 뒤 스스로 채점한다.
        // keys 항목의 '|'는 같은 뜻의 다른 표기(예: '원자성|Atomicity').
        var eform = qEl.querySelector('form'), ta = eform.querySelector('textarea'), compared = null;
        eform.onsubmit = function (e) {
          e.preventDefault();
          var mine = norm(ta.value), hit = 0;
          var keys = (it.keys || []).map(function (k) {
            var ok = IPEGrade.hasKey(k, ta.value);
            if (ok) hit++;
            return '<li class="' + (ok ? 'hit' : 'miss') + '">' + (ok ? '✓ ' : '· ') + esc(k.split('|')[0]) + '</li>';
          });
          ex.hidden = false;
          ex.innerHTML = (keys.length ? '<div><b>핵심 키워드</b> ' + (mine ? hit + ' / ' + keys.length + '개 포함' : '') + '</div><ul class="keys">' + keys.join('') + '</ul>' : '') +
            '<div class="model"><b>모범 답안</b><p>' + prep(it.model) + '</p></div>' +
            (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') +
            '<div class="self">키워드와 문장을 비교해 직접 채점하세요. <button type="button" class="btn" data-self="1">맞혔음</button><button type="button" class="btn" data-self="0">틀렸음</button></div>';
          if (ta.value !== compared) last = null;   // 답안을 고쳐 다시 비교하면 새로 푼 것으로, 같은 답안이면 채점을 고치는 것으로 본다
          compared = ta.value; selfButtons();
        };
        if (again) { eform.onsubmit({ preventDefault: function () {} }); noSelf(); }
      } else if (it.type === 'task') {
        // 소문항을 모두 맞혀야 맞힌 문제로 기록한다. 답칸에서 Enter를 누르면 다음 답칸으로, 마지막 칸이면 채점한다.
        var tform = qEl.querySelector('form'), ins = tform.querySelectorAll('input');
        ins.forEach(function (inp, j) {
          inp.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter' || e.isComposing || j === ins.length - 1) return;
            e.preventDefault(); ins[j + 1].focus();
          });
        });
        var tshow = function (results, verdict, note) {
          ex.hidden = false;
          ex.innerHTML = (verdict === null ? '' : '<span class="verdict ' + (verdict ? 'ok">정답' : 'bad">오답') + '</span>') +
            '<ul class="part-ans">' + it.parts.map(function (p, j) {
              var r = results ? results[j] : null, mine = ins[j].value.trim();
              return '<li class="' + (r === true ? 'hit' : r === false ? 'miss' : '') + '"><b>(' + (j + 1) + ')</b> 정답 ' + esc(IPEGrade.answer(p, it)) +
                (p.ans.length > 1 ? ' <span class="muted">(인정: ' + esc(p.ans.slice(1).join(', ')) + ')</span>' : '') +
                (p.tol ? ' <span class="muted">(±' + p.tol + '까지 인정)</span>' : '') +
                (r === true ? ' · 맞음' : r === false ? ' · 내 답 ' + (mine ? esc(mine) : '(빈칸)') : '') + '</li>';
            }).join('') + '</ul>' +
            modelHTML(it) +
            (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + (note || '') +
            (verdict === true && !copied() ? '' : '<div class="self">' + selfText(verdict) +
              ' <button type="button" class="btn" data-self="1">맞혔음</button><button type="button" class="btn" data-self="0">틀렸음</button></div>');
        };
        var tgraded = null, written = function () { return JSON.stringify(Array.prototype.map.call(ins, function (inp) { return inp.value; })); };
        enterNext(qEl, ins[ins.length - 1], function () { return written() === tgraded; });
        tform.onsubmit = function (e) {
          e.preventDefault();
          var filled = Array.prototype.filter.call(ins, function (inp) { return inp.value.trim(); });
          if (!filled.length) { ins[0].focus(); return; }
          var results = it.parts.map(function (p, j) { return IPEGrade.part(p, ins[j].value, it); });
          var ok = results.every(Boolean);
          if (written() === tgraded) { if (!ex.querySelector('.verdict')) { tshow(results, ok); selfButtons(); } return; }
          tgraded = written();
          ins.forEach(function (inp, j) { inp.className = results[j] ? 'correct' : 'wrong'; });
          if (ok && copied()) { tshow(results, ok); selfButtons(); return; }
          last = snapshot(qid);
          var how = record(qid, ok); mark(ok, how);
          tshow(results, ok, wrongNote(qid, ok, how));
          selfButtons();
        };
        tform.querySelector('.reveal').onclick = function () { peek(); tshow(null, null); selfButtons(); };
        if (again) { tshow(null, !!was, oldNote(!!was)); noSelf(); }
      } else if (it.type === 'project') {
        // 체크리스트에서 내 코드가 해낸 것을 골라 점수를 매긴다. 점수 기록을 다시 누르면 앞의 기록을 되돌리고 새로 기록한다.
        var pform = qEl.querySelector('form'), pbefore = null, pass = projPass(it);
        pform.onsubmit = function (e) {
          e.preventDefault();
          if (!ex.hidden) return;
          ex.hidden = false;
          ex.innerHTML = modelHTML(it) + (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + checksHTML(it);
          bindChecks(ex, it, function (got) {
            var ok = got >= pass;
            if (pbefore) restore(qid, pbefore); else pbefore = snapshot(qid);
            var how = record(qid, ok); mark(ok, how);
            ex.querySelector('.proj-note').innerHTML = '<p>' + got + '점으로 ' + (ok ? '맞힌' : '틀린') + ' 문제로 기록했습니다(' + pass + '점 이상이면 맞힘).</p>' + wrongNote(qid, ok, how);
          });
        };
        if (again) { pform.onsubmit({ preventDefault: function () {} }); ex.querySelector('.proj-note').innerHTML = '<p>' + (was ? '맞힌' : '틀린') + ' 문제로 기록했습니다.</p>' + oldNote(!!was); }
      } else {
        var btns = qEl.querySelectorAll('.opts button');
        btns.forEach(function (b) {
          b.onclick = function () {
            var pick = +b.getAttribute('data-i');
            if (!opts.instant) {
              btns.forEach(function (x) { x.classList.remove('picked'); });
              b.classList.add('picked'); qEl.setAttribute('data-pick', pick);
              if (opts.onPick) opts.onPick(qEl, pick);
              return;
            }
            var ok = isRight(it, pick);
            var how = record(qid, ok); mark(pick, how);
            reveal(qEl, it, pick, wrongNote(qid, ok, how));
          };
        });
        if (again) reveal(qEl, it, was, oldNote(isRight(it, was)));
      }
    });
  }
  function reveal(qEl, it, pick, note) {
    var btns = qEl.querySelectorAll('.opts button');
    btns.forEach(function (x) {
      var i = +x.getAttribute('data-i');   // 원래 보기 인덱스(화면 위치와 다를 수 있음)
      x.disabled = true; x.classList.remove('picked');
      if (isRight(it, i)) x.classList.add('correct');
      else if (i === pick) x.classList.add('wrong');
    });
    var ex = qEl.querySelector('.explain');
    ex.hidden = false;
    var ok = isRight(it, pick), nos = (qEl.getAttribute('data-order') || '').split(',').map(function (i, pos) { return isRight(it, +i) ? '①②③④⑤'[pos] : ''; }).filter(Boolean);
    ex.innerHTML = '<span class="verdict ' + (ok ? 'ok">정답' : 'bad">' + (pick == null ? '미응답' : '오답')) + '</span>정답은 ' + nos.join(', ') +
      (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + (note || '');
  }
  // 연습문제 안내: 페이지에 있는 문제 유형에 맞는 채점 방법만 적는다(실기 페이지에 "선택하면 채점"이 나오지 않게)
  function howTo(entries) {
    var t = {};
    entries.forEach(function (e) { t[e.item.type === 'task' && !e.item.files ? 'multi' : e.item.type || 'mc'] = 1; });
    if (Object.keys(t).length === 1 && t.mc) return '선택하면 바로 채점되고 틀린 문제는 오답노트에 모입니다. ' + KBD_HINT;
    var how = [];
    if (t.mc) how.push('객관식은 보기를 고르면');
    if (t.short) how.push('단답은 답을 쓰고 채점을 누르면');
    if (t.multi) how.push('칸이 여럿인 문제는 칸마다 답을 쓰고 채점을 누르면');
    if (t.task) how.push('작업형은 소문항 답을 쓰고 채점을 누르면');
    var tail = how.length ? how.join(', ') + ' 바로 채점됩니다. ' : '';
    if (t.essay) tail += '약술형은 모범 답안·핵심 키워드와 비교해 스스로 채점합니다. ';
    if (t.project) tail += '제2유형은 내 예측 파일과 체크리스트로 채점합니다. ';
    return tail + '틀린 문제는 오답노트에 모입니다.' + (t.mc ? ' ' + KBD_HINT : '') + (t.short || t.task || t.multi ? ' ' + ENTER_HINT : '');
  }
  function entriesOf(page) { return (page.sub.quiz || []).map(function (item, i) { return { qid: page.id + '#' + i, item: item, page: page }; }); }

  // 문항 필터(모의고사 #mockFilter, 개념 페이지 #qFilter). box: 칩을 넣을 곳, empty: 해당하는 문항이 없을 때 보일 안내
  // 모의고사는 채점 전에는 안 푼 문제·다시 볼 문제, 채점 뒤에는 틀린 문제·직접 채점 남은 문제만 볼 수 있다.
  // kinds는 [id, 이름, 해당하는지(문제 id)]의 목록. 고른 뒤 답을 쓰거나 채점해도 보던 문항은 그대로 두고 개수만 바꾼다(다시 누르면 새로 거른다)
  function mockFilter(box, empty) {
    var on = 'all', kinds = [], qs = Array.prototype.slice.call(main.querySelectorAll('.q'));
    var hits = function (k) { return k[2] ? qs.filter(function (q) { return k[2](q.getAttribute('data-qid')); }) : qs; };
    function count() {
      kinds.forEach(function (k) {
        var b = box.querySelector('[data-f="' + k[0] + '"]'), n = hits(k).length;
        b.querySelector('.n').textContent = n;
        b.setAttribute('aria-pressed', k[0] === on ? 'true' : 'false');
        b.hidden = k[0] === 'pend' && !n;
      });
    }
    function show(id) {
      on = id;
      var list = hits(kinds.filter(function (k) { return k[0] === id; })[0]);
      qs.forEach(function (q) { q.hidden = list.indexOf(q) < 0; });
      main.querySelectorAll('section.quiz').forEach(function (s) { s.hidden = !s.contains(box) && !s.querySelector('.q:not([hidden])'); });
      empty.hidden = list.length > 0;
      count();
    }
    return {
      count: count,
      set: function (list) {
        kinds = [['all', '전체']].concat(list);
        box.innerHTML = kinds.map(function (k) { return '<button type="button" data-f="' + k[0] + '">' + k[1] + ' <span class="n"></span></button>'; }).join('');
        show('all');
      },
      // 숨은 문항으로 갈 때는 전체로 되돌린다
      reveal: function (q) { if (q.hidden) show('all'); },
      bind: function () {
        box.onclick = function (e) {
          var b = e.target.closest('[data-f]'); if (!b) return;
          show(b.getAttribute('data-f'));
          setCur(null);
          // 아래쪽을 보다가 걸러서 화면이 짧아지면 첫 문항으로 올라간다
          var q = main.querySelector('.q:not([hidden])'), y = q ? q.getBoundingClientRect().top + window.pageYOffset - headBottom() - 60 : 0;
          if (window.pageYOffset > y) window.scrollTo(0, Math.max(0, y));
        };
      }
    };
  }

  // ---------- 화면들 ----------
  var main = $('#main');
  var PRACTICE_N = 20, WEAK_MAX = 5;   // 필기 랜덤 문제 수 · 약한 세부항목을 몇 개까지 볼지

  // 약한 세부항목: 3번 이상 풀어 본 페이지(와 내 문제 회차) 중 정답률 80% 미만, 낮은 순
  function weakList() {
    var mineBySet = {}, mineByPage = {};   // 내 문제: 세부항목에 연결한 문제는 그 페이지로, 아니면 회차로 묶는다
    Object.keys(qById).forEach(function (k) {
      var x = qById[k], st = x.mine && state.stats[k]; if (!st) return;
      var by = x.pg ? mineByPage : mineBySet, id = x.pg || x.page.sub.title, g = by[id] || (by[id] = { c: 0, w: 0 });
      g.c += st.c; g.w += st.w;
    });
    return pages.map(function (p) {
      var mp = mineByPage[p.id] || { c: 0, w: 0 }, c = mp.c, w = mp.w;
      entriesOf(p).forEach(function (en) { var st = state.stats[en.qid]; if (st) { c += st.c; w += st.w; } });
      return { p: p, n: c + w, acc: c + w ? c / (c + w) : 1 };
    }).concat(Object.keys(mineBySet).map(function (set) {
      var g = mineBySet[set];
      return { mine: set, n: g.c + g.w, acc: g.c + g.w ? g.c / (g.c + g.w) : 1 };
    })).filter(function (x) { return x.n >= 3 && x.acc < 0.8; })
      .sort(function (a, b) { return a.acc - b.acc || b.n - a.n; });
  }
  function weakWritten() { return weakList().filter(function (x) { return x.p && x.p.subject.kind === 'written'; }).slice(0, WEAK_MAX).map(function (x) { return x.p; }); }

  // 최근 모의고사 점수 추이(2회 이상일 때). 자세한 값은 아래 표에 있고, 점에 마우스를 올리면 날짜와 점수가 나온다
  function trendHTML(list, name) {
    list = list.slice(-10);
    if (list.length < 2) return '';
    var W = 340, L = 30, R = 306, y = function (v) { return 126 - Math.max(0, Math.min(100, +v || 0)); };
    var x = function (i) { return Math.round(L + 8 + i * (R - L - 16) / (list.length - 1)); }, last = list.length - 1;
    // 숫자가 합격선과 겹치지 않게 60점 미만은 점 아래에 쓴다(아주 낮으면 날짜와 겹치므로 위에)
    var label = function (i) { return '<text x="' + x(i) + '" y="' + (y(list[i].v) + (list[i].v >= 20 && list[i].v < 60 ? 17 : -8)) + '" text-anchor="middle">' + Math.round(+list[i].v || 0) + '</text>'; };
    return '<svg class="fig trend" viewBox="0 0 ' + W + ' 146" width="' + W + '" role="img" aria-label="' + name + ' 최근 ' + list.length + '회 점수: ' + list.map(function (m) { return Math.round(+m.v || 0) + '점'; }).join(', ') + '. 합격선 60점">' +
      '<path class="x" d="M' + L + ' 126H' + R + '"/><path class="x d" d="M' + L + ' 66H' + R + '"/><text x="' + (L - 6) + '" y="130" text-anchor="end">0</text><text x="' + (L - 6) + '" y="70" text-anchor="end">60</text><text x="' + (R + 2) + '" y="70">합격</text>' +
      '<polyline class="a" points="' + list.map(function (m, i) { return x(i) + ',' + y(m.v); }).join(' ') + '"/>' +
      list.map(function (m, i) { return '<circle class="f" cx="' + x(i) + '" cy="' + y(m.v) + '" r="4"><title>' + dateStr(m.t) + ' · ' + Math.round(+m.v || 0) + '점</title></circle>'; }).join('') + label(0) + label(last) +
      '<text x="' + x(0) + '" y="142" text-anchor="middle">' + dateStr(list[0].t).slice(5, 10) + '</text><text x="' + x(last) + '" y="142" text-anchor="middle">' + dateStr(list[last].t).slice(5, 10) + '</text></svg>';
  }
  function usedText(m) { return m.used ? Math.round(m.used / 60) + '분' : '<span class="muted">-</span>'; }
  function statsHTML() {
    // 과목별 정답률
    var rows = '', any = false;
    var tally = function (list) {
      var r = { total: list.length, tried: 0, c: 0, w: 0 };
      list.forEach(function (en) { var st = state.stats[en.qid]; if (st) { r.tried++; r.c += st.c; r.w += st.w; } });
      return r;
    };
    var cells = function (r) {
      var acc = r.c + r.w ? Math.round(r.c / (r.c + r.w) * 100) : null;
      return '<td>' + r.tried + ' / ' + r.total + '</td><td>' + (acc === null ? '<span class="muted">-</span>' : '<span class="acc"><i style="width:' + acc + '%"></i></span> ' + acc + '%') + '</td></tr>';
    };
    IPE.subjects.forEach(function (s) {
      var r = tally(subjectPages(s).reduce(function (a, p) { return a.concat(entriesOf(p)); }, []));
      if (r.tried) any = true;
      rows += '<tr><td>' + subjectName(s) + ' ' + esc(s.title) + '</td>' + cells(r);
      // 실기는 한 과목에 문제가 모두 들어 있으므로, 풀기 시작하면 영역(실기 랜덤과 같은 구분)마다 나눠 보여 준다
      if (s.kind === 'practical' && r.tried && EXAM.pmock) mock.areas().forEach(function (a) {
        rows += '<tr class="area"><td><a href="#/drill/' + a.id + '">' + esc(a.name) + '</a></td>' + cells(tally(a.pool));
      });
    });
    // 내가 올린 문제: 따로 한 줄(사이트 문제 수와 섞지 않음)
    var mineSt = tally(Object.keys(qById).filter(function (k) { return qById[k].mine; }).map(function (k) { return { qid: k }; }));
    if (mineSt.tried) any = true;
    if (mineSt.total) rows += '<tr><td><a href="#/mine">내가 올린 문제</a></td>' + cells(mineSt);
    var weak = weakList().slice(0, WEAK_MAX);
    var html = '<section class="home-sec content stats"><h2>학습 통계</h2>';
    if (!any && state.pmocks.length) any = true;
    if (!any) html += '<p class="muted">아직 푼 문제가 없습니다. 페이지 끝 연습문제나 모의고사를 풀면 과목별 정답률과 약한 부분이 여기에 나옵니다.</p>';
    else {
      html += '<div class="table-wrap"><table><thead><tr><th>과목</th><th>푼 문제</th><th>정답률</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      html += '<h3>약한 세부항목</h3>' + (weak.length ? '<ul class="weak">' + weak.map(function (x) {
        return '<li>' + (x.mine != null ? '<a href="#/mine/solve/' + encodeURIComponent(x.mine) + '">내 문제 · ' + esc(x.mine || '이름 없는 회차') + '</a>' : '<a href="#/p/' + x.p.id + '">' + esc(x.p.code + ' ' + x.p.sub.title) + '</a>') + ' <span class="muted">정답률 ' + Math.round(x.acc * 100) + '% · ' + x.n + '회 풀이</span></li>';
      }).join('') + '</ul>' + (weakWritten().length ? '<p class="tools"><a class="btn" href="#/practice/weak">약한 세부항목(필기) 문제 풀기</a></p>' : '') : '<p class="muted">정답률 80% 미만인 세부항목이 없습니다(3번 이상 푼 항목 기준).</p>');
    }
    if (state.mocks.length) {
      var recent = state.mocks.slice(-10).reverse();
      var best = Math.max.apply(null, state.mocks.map(function (m) { return m.avg; }));
      html += '<h3>모의고사 기록</h3><p class="muted">총 ' + state.mocks.length + '회 · 최고 ' + best + '점 · 최근 10회</p>' + trendHTML(state.mocks.map(function (m) { return { t: m.t, v: m.avg }; }), '필기 모의고사') +
        '<div class="table-wrap"><table><thead><tr><th>날짜</th><th>평균</th>' + writtenSubjects.map(function (s) { return '<th>' + s.no + '과목</th>'; }).join('') + '<th>걸린 시간</th><th>결과</th></tr></thead><tbody>' +
        recent.map(function (m) {
          return '<tr><td>' + dateStr(m.t) + '</td><td><b>' + esc(m.avg) + '</b></td>' + m.s.map(function (x) { return '<td' + (x < 40 ? ' class="fail"' : '') + '>' + esc(x) + '</td>'; }).join('') +
            '<td>' + usedText(m) + '</td><td>' + (m.pass ? '<span class="pass">합격</span>' : '<span class="fail">불합격</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (state.pmocks.length) {
      var precent = state.pmocks.slice(-10).reverse();
      var pbest = Math.max.apply(null, state.pmocks.map(function (m) { return m.score; }));
      html += '<h3>실기 모의고사 기록</h3><p class="muted">총 ' + state.pmocks.length + '회 · 최고 ' + pbest + '점 · 최근 10회</p>' + trendHTML(state.pmocks.map(function (m) { return { t: m.t, v: m.score }; }), '실기 모의고사') +
        '<div class="table-wrap"><table><thead><tr><th>날짜</th><th>점수</th><th>맞힌 문제</th><th>걸린 시간</th><th>결과</th></tr></thead><tbody>' +
        precent.map(function (m) {
          return '<tr><td>' + dateStr(m.t) + '</td><td><b>' + esc(m.score) + '</b></td><td>' + esc(m.right + ' / ' + m.n) + (m.pend ? ' <span class="muted">(채점 남음 ' + esc(m.pend) + ')</span>' : '') + '</td>' +
            '<td>' + usedText(m) + '</td><td>' + (m.pass ? '<span class="pass">합격</span>' : '<span class="fail">불합격</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    return html + '</section>';
  }

  // ---------- 오늘 복습할 오답 ----------
  // 맞힐수록 간격을 늘린다(REVIEW_STEPS): 틀리면 1일 뒤, 1번 맞히면 3일 뒤, 2번 맞히면 7일 뒤. 마지막으로 푼 날부터 세고, 오래된 것부터 REVIEW_MAX개씩 푼다.
  function lastTouch(k) { var st = state.stats[k]; return (st && st.t) || (state.wrong[k] && state.wrong[k].t) || 0; }
  function dueWrong() {
    return Object.keys(state.wrong).filter(function (k) { return qById[k] && reviewIn(k) <= 0; })
      .sort(function (a, b) { return lastTouch(a) - lastTouch(b); });
  }
  // 오늘 복습할 것이 없을 때: 가장 가까운 복습 날과 그날의 문제 수
  function nextReviewText(ids) {
    var ins = ids.map(reviewIn), min = Math.min.apply(null, ins);
    return '다음 복습은 ' + dayWord(min) + ' ' + ins.filter(function (n) { return n === min; }).length + '문제입니다(오답노트 ' + ids.length + '문제).';
  }
  function reviewHTML() {
    var all = Object.keys(state.wrong).filter(function (k) { return qById[k]; });
    if (!all.length) return '';
    var due = dueWrong(), html = '<section class="review" id="review">';
    if (due.length) {
      var days = dayNo(Date.now()) - dayNo(lastTouch(due[0]));
      html += '<div class="review-main"><b class="review-n">' + due.length + '</b><span>오늘 복습할 오답 · 맞힐수록 ' + REVIEW_STEPS.join('일 → ') + '일로 간격이 늘어납니다' + (days >= 1 ? ' (가장 오래된 것 ' + days + '일 전)' : '') + '</span></div>' +
        '<a class="btn primary" href="#/wrong/due">' + (due.length > REVIEW_MAX ? '오래된 ' + REVIEW_MAX + '문제 바로 풀기' : '바로 풀기') + '</a>';
    } else {
      html += '<div class="review-main"><span>오늘 복습할 오답이 없습니다. ' + nextReviewText(all) + '</span></div><a class="btn" href="#/wrong">오답노트</a>';
    }
    return html + '</section>';
  }

  // ---------- 시험일 D-day ----------
  // 공식 일정은 시행 기관 공고로 확인해 직접 넣는다(state.prefs.examDate = { v: 'YYYY-MM-DD', kind: '필기'|'실기', t }).
  function dayDiff(ymd) {
    var p = ymd.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), now = new Date();
    now = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((d - now) / 86400000);
  }
  // EXAM.schedules: 공고된 회차 { name, kind, v: 시험일(기간이면 첫날), end: 기간의 마지막 날 }. 끝나지 않은 것만 버튼으로 보여 준다
  var SCHEDULES = EXAM.schedules || [];
  function dayText(ymd) { var p = ymd.split('-'); return +p[1] + '.' + +p[2] + '(' + '일월화수목금토'[new Date(+p[0], +p[1] - 1, +p[2]).getDay()] + ')'; }
  function roundsHTML() {
    var list = SCHEDULES.filter(function (s) { return dayDiff(s.end || s.v) >= 0; });
    return list.length ? '<div class="rounds" role="group" aria-label="공고된 시험 회차">' + list.map(function (s) {
      return '<button class="btn" type="button" data-round="' + SCHEDULES.indexOf(s) + '"><b>' + esc(s.name) + '</b> ' + dayText(s.v) + (s.end ? '~' + dayText(s.end) : '') + '</button>';
    }).join('') + '</div><span class="muted rounds-or">회차를 고르거나 날짜를 직접 넣으세요. 일정은 바뀔 수 있습니다.</span>' : '';
  }
  function ddayHTML() {
    var ex = state.prefs.examDate, v = ex && ex.v, html = '<section class="dday" id="dday">';
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      var n = dayDiff(v), wd = '일월화수목금토'[new Date(v + 'T00:00:00').getDay()];
      // 필기처럼 기간 동안 치르는 회차의 첫날로 정했으면 기간임을 알려 준다
      var term = SCHEDULES.filter(function (s) { return s.end && s.v === v && s.kind === (ex.kind || '필기'); })[0];
      var now = !!term && n <= 0 && dayDiff(term.end) >= 0;   // 첫날이 지나도 기간이 끝날 때까지는 지난 시험이 아니다
      html += '<div class="dday-main"><b class="dday-n">' + (n > 0 ? 'D-' + n : now ? '기간 중' : n === 0 ? 'D-DAY' : '지남') + '</b><span>' + esc(ex.kind || '필기') + ' 시험 ' + (now ? dayText(term.v) + '~' + dayText(term.end) : v.replace(/-/g, '.') + ' (' + wd + ')') +
        (now ? ' · 지금 ' + esc(term.name) + ' 기간입니다' + (n === 0 ? '. 오늘 시험이면 잘 보세요!' : '') : n < 0 ? ' · 다음 시험일을 정해 주세요' : n === 0 ? ' · 오늘 시험입니다. 잘 보세요!' : '') + '</span></div>' +
        (now ? '<div class="dday-sub">시험 볼 날을 정했으면 바꿔 주세요. 시험을 마쳤으면 다음 시험일로 바꾸면 됩니다.</div>' :
          term && n > 0 ? '<div class="dday-sub">' + esc(term.name) + ' 기간(' + dayText(term.v) + '~' + dayText(term.end) + ')의 첫날입니다. 시험 볼 날을 정했으면 바꿔 주세요.</div>' : '');
      // 실기 시험이면 실기 모의고사, 필기면 필기 모의고사 추이를 보여 준다
      var pr = ex.kind === '실기', ms = (pr ? state.pmocks : state.mocks).map(function (m) { return pr ? m.score : m.avg; });
      var mean = function (a) { return Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length); };
      if (ms.length) {
        var last3 = ms.slice(-3), avg = mean(last3);
        var prev = ms.slice(-6, -3), pavg = prev.length ? mean(prev) : null;
        // 필기는 평균이 60점을 넘어도 한 과목이라도 40점 미만이면 불합격이다
        var low = {}, lowN = 0;
        if (!pr) state.mocks.slice(-3).forEach(function (m) {
          var bad = (m.s || []).map(function (x, i) { return x < 40 ? i : -1; }).filter(function (i) { return i >= 0 && writtenSubjects[i]; });
          if (bad.length) lowN++;
          bad.forEach(function (i) { low[writtenSubjects[i].no + '과목'] = 1; });
        });
        html += '<div class="dday-sub">최근 ' + (pr ? '실기 ' : '') + '모의고사 ' + last3.length + '회 평균 <b>' + avg + '점</b>' + (pavg !== null ? ' (그 전 ' + prev.length + '회 ' + pavg + '점, ' + (avg - pavg >= 0 ? '+' : '') + (avg - pavg) + ')' : '') +
          (avg >= 60 ? (lowN ? ' · 평균은 합격선 위지만 과락(40점 미만)이 ' + lowN + '회 있었습니다: ' + Object.keys(low).sort().join(', ') : ' · 합격선 위') : ' · 합격선(60점)까지 ' + (60 - avg) + '점') + '</div>';
      } else if (!pr || EXAM.pmock) html += '<div class="dday-sub">아직 ' + (pr ? '실기 ' : '') + '모의고사 기록이 없습니다. <a href="#/' + (pr ? 'pmock' : 'mock') + '">' + (pr ? '실기 ' : '') + '모의고사 풀기</a></div>';
      if (now || (n >= 0 && n <= 14)) html += '<div class="dday-sub"><a href="#/memo">시험 직전 요약</a>에서 외울 것과 헷갈리는 점만 모아 볼 수 있습니다.</div>';
    } else {
      html += '<div class="dday-main"><span>시험 날짜를 정하면 남은 날과 모의고사 추이를 여기서 보여 줍니다. 날짜는 ' + esc(EXAM.source) + ' 공고에서 확인하세요.</span></div>';
    }
    html += '<form class="dday-form" id="ddayForm" hidden>' + roundsHTML() + '<select name="kind" aria-label="시험 종류"><option>필기</option><option' + (ex && ex.kind === '실기' ? ' selected' : '') + '>실기</option></select>' +
      '<input type="date" name="date" aria-label="시험 날짜" value="' + (v ? esc(v) : '') + '" min="2026-01-01" max="2030-12-31"><button class="btn primary" type="submit">저장</button>' +
      (v ? '<button class="btn" type="button" id="ddayClear">지우기</button>' : '') + '</form>' +
      '<button class="btn" type="button" id="ddayEdit">' + (v ? '바꾸기' : '시험 날짜 정하기') + '</button></section>';
    return html;
  }
  function bindDday() {
    var f = $('#ddayForm'), b = $('#ddayEdit');
    if (!f) return;
    b.onclick = function () { f.hidden = false; b.hidden = true; f.date.focus(); };
    var put = function (v, kind) { setItem('prefs', 'examDate', { v: v, kind: kind, t: Date.now() }); save(); renderHome(); };
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date.value)) { f.date.focus(); return; }
      put(f.date.value, f.kind.value);
    };
    f.querySelectorAll('[data-round]').forEach(function (r) {
      r.onclick = function () { var s = SCHEDULES[+r.getAttribute('data-round')]; put(s.v, s.kind); $('#ddayEdit').focus({ preventScroll: true }); };
    });
    var c = $('#ddayClear');
    if (c) c.onclick = function () { unsetItem('prefs', 'examDate'); save(); renderHome(); };
  }

  // ---------- 처음 화면 바로가기 ----------
  // 저장된 모의고사를 이어 풀 수 있는지: 문제가 바뀌어(문항 삭제 등) 찾을 수 없는 문항이 있으면 새로 만들어야 한다
  function draftOk(kind, d) {
    var has = function (key) { return function (k) { return !!qById[k] && !!qById[k].item[key]; }; };
    if (kind === 'mock') return !!d && (d.sets || []).every(function (x) { return x.qids.every(has('o')); });
    return !!d && (d.qids || []).every(has('type'));
  }
  // 실기 모의고사에서 답한 문제인지: 작업형은 소문항을 모두 썼을 때. 이어 풀기 카드와 모의고사 화면이 함께 쓴다
  function filled(v) { return !!String(v || '').trim(); }
  function pmockAnswered(d, qid) {
    var v = (d.ans || {})[qid], it = qById[qid].item;
    return it.type === 'task' ? it.parts.every(function (p, j) { return filled(v && v[j]); }) : filled(v);
  }
  function resumeHTML() {
    return [['mock', '필기'], ['pmock', '실기']].map(function (x) {
      var kind = x[0], d = state.drafts[kind], n, total;
      if (!d || (kind === 'pmock' && !EXAM.pmock) || !draftOk(kind, d)) return '';
      if (kind === 'mock') { n = Object.keys(d.picks || {}).length; total = (d.sets || []).reduce(function (a, s) { return a + s.qids.length; }, 0); }
      else { n = (d.qids || []).filter(function (k) { return pmockAnswered(d, k); }).length; total = (d.qids || []).length; }
      if (!total) return '';
      return '<section class="resume-card"><span><b>풀던 ' + x[1] + ' 모의고사</b> ' + n + ' / ' + total + ' 답함 · 남은 시간 ' + (hourText(Math.ceil(d.left / 60000)) || '없음') + '</span><a class="btn primary" href="#/' + kind + '">이어 풀기</a></section>';
    }).join('');
  }
  function quickHTML() {
    var list = [['mock', '필기 모의고사', writtenSubjects.length * EXAM.mock.per + '문항 · ' + hourText(EXAM.mock.minutes)], ['practice', '필기 랜덤', PRACTICE_N + '문제씩 바로 채점']]
      .concat(EXAM.pmock ? [['pmock', '실기 모의고사', mock.pmockCount + '문제 · ' + hourText(EXAM.pmock.minutes)], ['drill', '실기 랜덤', '20문제씩 바로 채점']] : []);
    return '<nav class="quick" id="quick" aria-label="문제 풀기">' + list.map(function (x) { return '<a href="#/' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></a>'; }).join('') + '</nav>';
  }

  // 오늘 푼 문제 수(이 기기의 달력 날짜). 다른 CBT의 오답을 올리기만 한 것은 푼 것으로 세지 않는다
  function todayHTML() {
    var today = dayNo(Date.now()), n = Object.keys(state.stats).filter(function (k) {
      var st = state.stats[k], x = qById[k];
      return x && st.t && dayNo(st.t) === today && !(x.mine && st.t === state.custom[x.mine].t);
    }).length;
    return n ? '<p class="today" id="today">오늘 푼 문제 <b>' + n + '개</b></p>' : '';
  }

  function renderHome() {
    var practical = IPE.subjects.filter(function (s) { return s.kind === 'practical'; });
    var qCount = Object.keys(qById).filter(function (k) { return !qById[k].mine; }).length;
    var html = '<div class="hero"><h1>' + EXAM.home.h1 + '</h1>' +
      '<p>' + EXAM.home.lead + '</p></div>' +
      resumeHTML() + ddayHTML() + reviewHTML() + todayHTML() + quickHTML() +
      '<dl class="facts">' + EXAM.home.facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="subject-list">';
    writtenSubjects.concat(practical).forEach(function (s) {
      // 아직 완료하지 않은 첫 페이지로 간다(모두 완료했으면 첫 페이지)
      var list = subjectPages(s), p = pct(list), next = list.filter(function (x) { return !state.done[x.id]; })[0];
      html += '<a class="subject-row" href="#/p/' + (next || list[0]).id + '"><span class="no">' + (s.kind === 'written' ? s.no : '실') + '</span><div><h2>' + esc(s.title) + '</h2><p>' + esc(s.desc || '') + '</p></div>' +
        '<div><div class="meter" role="img" aria-label="진도 ' + p + '%"><i style="width:' + p + '%"></i></div><div class="meter-label">' + list.filter(function (x) { return state.done[x.id]; }).length + ' / ' + list.length + ' 페이지 완료</div>' +
        (next && next !== list[0] ? '<div class="meter-label next">다음: ' + esc(next.code + ' ' + next.sub.title) + '</div>' : '') + '</div></a>';
    });
    html += '</div>' + statsHTML() + '<section class="home-sec content">' + EXAM.home.changes +
      '<p class="muted" style="font-size:14px">수록 문제 ' + qCount + '개. ' + EXAM.home.note + '</p>' +
      '<p class="tools"><a class="btn" href="#/backup">기록 백업·불러오기</a><button class="btn" id="resetBtn" type="button">진도·오답·통계 기록 모두 지우기</button></p></section>';
    main.innerHTML = html;
    bindDday();
    $('#resetBtn').onclick = function () {
      if (confirm('완료 표시, 오답노트, 풀이 통계, 모의고사 기록(필기·실기, 풀던 모의고사 포함), 내가 올린 문제를 모두 지울까요? 되돌릴 수 없습니다.')) {
        // 다른 기기와 동기화해도 되살아나지 않도록 지금 있는 기록을 모두 '지움'으로 남긴다.
        var now = Date.now(), del = {};
        ['done', 'wrong', 'stats', 'custom', 'drafts'].forEach(function (m) { Object.keys(state[m]).forEach(function (k) { del[m + ':' + k] = now; }); });
        del.mocks = now; del.pmocks = now;
        state = Object.assign(emptyState(), { del: del, owner: state.owner, prefs: state.prefs });
        dropLegacyDraft();
        save();
        history.replaceState(null, ''); updateWrongCount(); route();   // 기록을 지우면 맨 위부터
      }
    };
    renderSidebar(null);
  }

  // 연습문제의 풀이 상태: 푼 문제 수, 필터, 문제마다 작은 배지. 정답·해설은 드러내지 않는다
  function bindPageFilter(entries) {
    var tried = function (k) { return !!state.stats[k]; }, noted = function (k) { return !!state.wrong[k]; };
    var filter = mockFilter($('#qFilter .chips'), $('#qEmpty'));
    pageMarks = function () {
      $('#qDone').textContent = '푼 문제 ' + entries.filter(function (en) { return tried(en.qid); }).length + ' / ' + entries.length;
      main.querySelectorAll('.quiz .q').forEach(function (q) {
        var k = q.getAttribute('data-qid'), b = q.querySelector('.q-state'), t = noted(k) ? '오답노트' : tried(k) ? '풀이함' : '';
        if (!b) { b = document.createElement('span'); q.querySelector('.q-head').appendChild(b); }
        b.className = 'q-state' + (noted(k) ? ' noted' : ''); b.hidden = !t; b.textContent = t;
      });
      filter.count();
    };
    filter.bind(); filter.set([['todo', '안 푼 문제', function (k) { return !tried(k); }], ['wrong', '오답노트', noted]]);
    pageMarks();
  }

  // 쉬운 설명(IPE.easy)이 있는 페이지는 자세한 설명과 바꿔 볼 수 있다. 고른 쪽은 이 기기에 기억해 다음 페이지에도 쓴다.
  // shownVer: 지금 보이는 쪽('easy'·'full', 고를 것이 없는 화면은 ''). 검색에서 왔거나 세세항목을 누르면 고른 쪽과 달리 자세한 설명이 열리므로
  // 방문 기록(history.state.v)에도 적어, 다녀오거나 새로고침하면 보던 쪽이 그대로 보이게 한다(높이가 달라 읽던 자리도 어긋난다)
  var EASY_KEY = KEY + '-easy', shownVer = '', easyPref = false;
  try { easyPref = localStorage.getItem(EASY_KEY) === '1'; } catch (e) {}
  function showVer(v) {
    var on = v === 'easy', box = $('.content.easy', main); if (!box) return;
    shownVer = v; box.hidden = !on; $('.content:not(.easy)', main).hidden = on;
    main.querySelectorAll('[data-ver]').forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-ver') === 'easy') === on ? 'true' : 'false'); });
    focusWide();
  }
  function setVer(easy) {
    easyPref = easy;
    try { if (easy) localStorage.setItem(EASY_KEY, '1'); else localStorage.removeItem(EASY_KEY); } catch (e) {}
    showVer(easy ? 'easy' : 'full'); keepSpot();
  }
  function openFull() { if (shownVer === 'easy') { showVer('full'); keepSpot(); } }
  function renderPage(id) {
    var p = pageById[id];
    if (!p) { main.innerHTML = '<div class="empty">없는 페이지입니다. <a href="#/">처음 화면으로</a></div>'; renderSidebar(null); return; }
    var idx = pages.indexOf(p), prev = pages[idx - 1], next = pages[idx + 1];
    var s = p.subject, entries = entriesOf(p);
    var crumb = (s.kind === 'written' ? s.no + '과목 ' : '') + esc(s.title) + ' › ' + esc(p.major.title);
    var html = '<article class="page"><div class="crumb"><span class="code">' + esc(p.code) + '</span>' + crumb + '</div>' +
      '<h1>' + esc(p.sub.title) + '</h1>' + (p.sub.lead ? '<p class="lead">' + p.sub.lead + '</p>' : '') +
      ((p.sub.topics || []).length ? '<ul class="topics" aria-label="세세항목">' + p.sub.topics.map(function (t, i) { return '<li><a href="#" data-t="' + i + '">' + esc(t) + '</a></li>'; }).join('') + '</ul>' : '') +
      (IPE.easy[id] ? '<div class="ver" role="group" aria-label="설명 고르기"><button type="button" class="btn" data-ver="full">자세한 설명</button><button type="button" class="btn" data-ver="easy">쉬운 설명</button></div>' : '') +
      '<div class="content">' + soft(prep(p.sub.html)) + '</div>' +
      (IPE.easy[id] ? '<div class="content easy" hidden>' + soft(prep(IPE.easy[id])) + '<p><button type="button" class="btn" id="toFull">자세한 설명으로 이어서 보기</button></p></div>' : '');
    if (entries.length) {
      html += '<section class="quiz"><h2>연습문제</h2><p>' + entries.length + '문제. ' + howTo(entries) + '</p>' +
        '<div class="q-filter" id="qFilter"><span id="qDone"></span><div class="chips" role="group" aria-label="보여 줄 문제"></div></div><div class="empty" id="qEmpty" hidden>해당하는 문제가 없습니다.</div>' +
        quizHTML(entries, { instant: true }) + '</section>';
    }
    html += '<div class="done-bar"><span>' + (state.done[id] ? '이 페이지를 다 봤다고 표시했습니다.' : '다 읽었으면 완료로 표시하세요.') + '</span><button class="btn ' + (state.done[id] ? '' : 'primary') + '" id="doneBtn" type="button">' + (state.done[id] ? '완료 취소' : '학습 완료') + '</button></div>' +
      '<nav class="pager" aria-label="이전·다음 페이지">' + (prev ? '<a href="#/p/' + prev.id + '"><small>이전</small>' + esc(prev.code + ' ' + prev.sub.title) + '</a>' : '<span></span>') +
      (next ? '<a href="#/p/' + next.id + '" style="text-align:right"><small>다음</small>' + esc(next.code + ' ' + next.sub.title) + '</a>' : '') + '</nav></article>';
    main.innerHTML = html;
    var heads = main.querySelectorAll('.content:not(.easy) > h2');
    main.querySelectorAll('[data-ver]').forEach(function (b) { b.onclick = function () { setVer(b.getAttribute('data-ver') === 'easy'); }; });
    if ($('#toFull')) $('#toFull').onclick = function () { setVer(false); var b = $('[data-ver="full"]', main); window.scrollTo(0, Math.max(0, Math.round(b.getBoundingClientRect().top + window.pageYOffset - headBottom() - 12))); b.focus({ preventScroll: true }); };
    showVer(resumeVer || (history.state || {}).v || (easyPref ? 'easy' : 'full'));
    main.querySelectorAll('.topics a').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); var h = heads[+a.getAttribute('data-t')]; openFull(); if (h) h.scrollIntoView({ behavior: 'smooth' }); };
    });
    $('#doneBtn').onclick = function () {
      if (state.done[id]) unsetItem('done', id); else setItem('done', id, Date.now());
      save();
      if (state.done[id] && next) { location.hash = '#/p/' + next.id; } else { renderPage(id); }
    };
    var q = $('.quiz', main); if (q) { bindQuiz(q, { instant: true }); bindPageFilter(entries); }
    renderSidebar(id);
  }

  var WRONG_PAGE = 20;     // 오답노트에서 한 번에 보여 주는 문제 수(많으면 휴대폰에서 여는 데 몇 초 걸린다)
  var wrongSort = 'std';   // 오답노트 정렬: std 출제기준 · old 오래 안 푼 · many 많이 틀린 · recent 최근 틀린 · shuffle 섞기
  // 오답노트 문제 id(출제기준 순서). filter: 과목 id · 'mine' 내가 올린 문제 · 'due' 오늘 복습할 오답(오래된 REVIEW_MAX개)
  function wrongIds(filter) {
    var subj = IPE.subjects.filter(function (s) { return s.id === filter; })[0] || null;
    var order = function (k) { var x = qById[k]; var si = IPE.subjects.indexOf(x.page.subject); return x.mine ? 10000 + (si < 0 ? 99 : si) : pages.indexOf(x.page); };
    var base = filter === 'due' ? dueWrong().slice(0, REVIEW_MAX) : Object.keys(state.wrong).filter(function (k) { return qById[k]; });
    return base.filter(function (k) { return !subj || qById[k].page.subject === subj; })
      .filter(function (k) { return filter !== 'mine' || qById[k].mine; })
      .sort(function (a, b) { return order(a) - order(b) || qById[a].index - qById[b].index; });
  }
  // 고른 정렬(wrongSort)대로 늘어놓은 문제 id. again: 섞어서일 때 새로 섞는다(인쇄 화면은 방금 섞은 순서를 그대로 쓴다)
  var shuffled = [];
  function sortedWrong(filter, again) {
    var ids = wrongIds(filter), stOf = function (k) { return state.stats[k] || { c: 0, w: 1, s: 0, t: 0 }; };
    if (filter === 'due' && wrongSort === 'std') ids.sort(function (a, b) { return lastTouch(a) - lastTouch(b); });   // 복습은 기본으로 오래된 것부터
    else if (wrongSort === 'shuffle') {
      if (again || ids.some(function (k) { return shuffled.indexOf(k) < 0; })) shuffled = shuffle(ids);
      ids.sort(function (a, b) { return shuffled.indexOf(a) - shuffled.indexOf(b); });
    }
    else if (wrongSort === 'old') ids.sort(function (a, b) { return (stOf(a).t || 0) - (stOf(b).t || 0); });
    else if (wrongSort === 'many') ids.sort(function (a, b) { var x = stOf(a), y = stOf(b); return y.w - x.w || (x.c / (x.c + x.w)) - (y.c / (y.c + y.w)); });
    else if (wrongSort === 'recent') ids.sort(function (a, b) { return (state.wrong[b].t || 0) - (state.wrong[a].t || 0); });
    return ids;
  }
  function sortHTML(id, filter) {
    var SORTS = [['std', '출제기준 순서'], ['old', '오래 안 푼 문제 먼저'], ['many', '많이 틀린 문제 먼저'], ['recent', '최근 틀린 문제 먼저'], ['shuffle', '섞어서']];
    if (filter === 'due') { SORTS.shift(); if (wrongSort === 'std') SORTS[0][0] = 'std'; }   // 복습 목록의 기본은 오래 안 푼 순서
    return '<label class="sort-label">정렬 <select id="' + id + '">' + SORTS.map(function (o) { return '<option value="' + o[0] + '"' + (wrongSort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
  }
  function wrongTitle(filter) {
    var subj = IPE.subjects.filter(function (s) { return s.id === filter; })[0];
    return subj ? subjectName(subj) : filter === 'mine' ? '내가 올린 문제' : filter === 'due' ? '오늘 복습할 오답' : '';
  }
  function allWrong() { return Object.keys(state.wrong).filter(function (k) { return qById[k]; }); }
  // 과목 칩(문제를 빼면 이것만 다시 그려 숫자를 맞춘다)
  function wrongChips(filter) {
    var all = allWrong(), dueN = dueWrong().length;
    var chip = function (id, name, n) { return '<li><a href="#/wrong' + (id ? '/' + id : '') + '"' + ((filter || '') === id ? ' class="on" aria-current="true"' : '') + '>' + name + ' <span class="n">' + n + '</span></a></li>'; };
    return '<nav aria-label="과목 선택"><ul class="topics drill-areas">' + chip('', '전체', all.length) +
      (dueN || filter === 'due' ? chip('due', '오늘 복습', Math.min(dueN, REVIEW_MAX)) : '') +
      IPE.subjects.map(function (s) {
        var n = all.filter(function (k) { return qById[k].page.subject === s; }).length;
        return n || filter === s.id ? chip(s.id, subjectName(s), n) : '';
      }).join('') + (function () {
        var n = all.filter(function (k) { return qById[k].mine; }).length;
        return n || filter === 'mine' ? chip('mine', '내가 올린 문제', n) : '';
      })() + '</ul></nav>';
  }
  // anew: 돌아온 화면이라도 지금 오답으로 새로 늘어놓는다(정렬을 바꿨을 때 등)
  function renderWrong(filter, anew) {
    var all = allWrong(), old = anew ? null : savedSet(true), set = old || newSet();   // 다녀온 화면이면 펴 둔 문제(set.q)를 그대로, 나머지는 그 뒤에
    if (old) {
      if (old.s) wrongSort = old.s;
      old.q = old.q.filter(function (k) { return state.wrong[k] || k in old.m; });   // 그 사이 오답노트에서 빠진 문제는 여기서 채점한 것만 남긴다
    }
    set.s = wrongSort;
    var ids = sortedWrong(filter, true), due = filter === 'due';
    if (old) ids = old.q.concat(ids.filter(function (k) { return old.q.indexOf(k) < 0; }));
    var dueN = dueWrong().length;
    var html = '<article class="page"><h1>오답노트' + (wrongTitle(filter) ? ' · ' + wrongTitle(filter) : '') + '</h1>' +
      (due ? '<p class="note resume">복습할 날이 된 오답을 오래된 순서로 최대 ' + REVIEW_MAX + '문제 보여 줍니다' + (dueN > REVIEW_MAX ? ' (남은 문제 ' + dueN + '개)' : '') + '. 틀린 문제는 다음 날, 맞힌 문제는 ' + REVIEW_STEPS.slice(1).join('일, ') + '일 뒤로 간격을 늘려 다시 나옵니다. 풀면 목록에서 빠지고, 다음에 들어오면 다음 문제가 나옵니다.</p>' : '') +
      '<p class="lead">틀린 문제가 모입니다. 다시 풀어서 <b>서로 다른 날에 연속 ' + STREAK_OUT + '번 맞히면 자동으로 빠지고</b>, 확실히 알게 된 문제는 "오답노트에서 빼기"로 바로 뺄 수 있습니다. ' + KBD_HINT + '</p>';
    if (!all.length && !ids.length) { main.innerHTML = html + '<div class="empty">아직 틀린 문제가 없습니다. 페이지 끝의 연습문제나 모의고사를 풀면 여기에 쌓입니다. 다른 CBT에서 틀린 문제는 <a href="#/mine">내 문제 올리기</a>로 넣을 수 있습니다.</div></article>'; renderSidebar(null); return; }
    html += wrongChips(filter) + '<p class="tools">' + sortHTML('wrongSort', filter) +
      (wrongSort === 'shuffle' ? '<button class="btn" type="button" id="wrongReshuffle">다시 섞기</button>' : '') + '<a class="btn" href="#/wrong/print' + (filter ? '/' + filter : '') + '">인쇄·PDF</a><a class="btn" href="#/mine">CBT 오답 올리기</a></p>';
    if (!ids.length) { main.innerHTML = html + '<div class="empty">' + (due ? '오늘 복습할 오답이 없습니다. ' + nextReviewText(all) : '이 과목에는 틀린 문제가 없습니다.') + '</div></article>'; }
    else {
      var entries = ids.map(function (k) { var x = qById[k]; return { qid: k, item: x.item, page: x.page }; });
      main.innerHTML = html + '<section class="quiz" style="margin-top:0"></section></article>';
      showWrong(entries, 0, filter, set);
    }
    $('#wrongSort').onchange = function () { wrongSort = this.value; renderWrong(filter, true); };
    if ($('#wrongReshuffle')) $('#wrongReshuffle').onclick = function () { renderWrong(filter, true); };
    renderSidebar(null);
  }
  // entries의 from번째부터 WRONG_PAGE문제를 목록 끝에 붙인다. 앞에서 푼 문제는 다시 그리지 않아 채점 결과가 남는다
  function showWrong(entries, from, filter, set) {
    var box = document.createElement('div'), to = Math.min(from + Math.max(WRONG_PAGE, from ? 0 : set.q.length), entries.length), opts = setOpts(set, true);
    entries.slice(from, to).forEach(function (en) { addToSet(set, en); });
    keepSet(set);
    opts.from = from;
    box.innerHTML = quizHTML(entries.slice(from, to), opts);
    box.querySelectorAll('.q').forEach(function (qEl) {
      var qid = qEl.getAttribute('data-qid'), x = qById[qid], page = x.page, st = state.stats[qid] || { w: 1, s: 0 };
      var bar = document.createElement('div');
      bar.className = 'wrong-bar';
      bar.innerHTML = '<span class="muted">' + wrongTimes(qid).replace(/\d$/, '$&회') + ' · ' + streakText(qid) + '</span><button class="btn ok" type="button">오답노트에서 빼기</button>' + (x.mine ? '<a class="btn" href="#/mine/edit/' + x.mine + '">문제 고치기</a>' + (x.pg ? '<a class="btn" href="#/p/' + x.pg + '">개념 다시 보기</a>' : '') : '<a class="btn" href="#/p/' + page.id + '">개념 다시 보기</a>');
      bar.querySelector('.btn.ok').onclick = function () {
        var was = state.wrong[qid], list = qEl.parentNode, after = qEl.nextSibling, at = set.q.indexOf(qid);
        unsetItem('wrong', qid); save(); updateWrongCount(); qEl.remove();
        if (at >= 0) { set.q.splice(at, 1); keepSet(set); }
        // 보이던 문제를 다 뺐으면 남은 문제나 빈 안내를 다시 그린다
        if (!main.querySelector('.q')) { renderWrong(filter, true); main.focus({ preventScroll: true }); }
        else $('.drill-areas', main).parentNode.outerHTML = wrongChips(filter);
        toast('오답노트에서 뺐습니다.', 6000, { label: '되돌리기', fn: function () {
          if (!was || state.wrong[qid] || !qById[qid]) return;
          // 뺀 표시가 이미 다른 기기에 갔을 수 있으므로 그보다 늦은 시각으로 넣는다. 복습 날은 풀이 기록(stats)으로 세므로 바뀌지 않는다
          setItem('wrong', qid, Object.assign({}, was, { t: Math.max(Date.now(), (state.del['wrong:' + qid] || 0) + 1) }));
          save(); updateWrongCount();
          if (document.contains(list)) {   // 보던 목록이면 제자리에
            list.insertBefore(qEl, after && after.parentNode === list ? after : $('#moreWrong', list));
            var nx = qEl.nextElementSibling, j = nx ? set.q.indexOf(nx.getAttribute('data-qid')) : -1;
            set.q.splice(j < 0 ? at : j, 0, qid); keepSet(set);
            $('.drill-areas', main).parentNode.outerHTML = wrongChips(filter);
            qEl.focus({ preventScroll: true });
          } else if (/^#\/?wrong(?!\/print)/.test(location.hash)) { keepSet(null); route(); }
        } });
      };
      qEl.appendChild(bar);
    });
    bindQuiz(box, opts);
    if (to < entries.length) {
      var more = document.createElement('button');
      more.type = 'button'; more.id = 'moreWrong'; more.className = 'btn';
      more.textContent = '더 보기 (남은 ' + (entries.length - to) + '문제)';
      more.onclick = function () { more.remove(); var q = showWrong(entries, to, filter, set); setCur(q); q.focus({ preventScroll: true }); };   // 답칸이 아니라 문제에 초점을 둔다(휴대폰 자판이 올라오지 않게)
      box.appendChild(more);
    }
    $('.quiz', main).appendChild(box);
    return box.querySelector('.q');
  }

  // ---------- 오답노트 인쇄·PDF (#/wrong/print[/필터]) ----------
  // 정답·해설을 펼친 인쇄용 화면. "정답은 맨 뒤에"를 고르면 문제지처럼 문제만 보이고 정답표가 끝에 붙는다.
  // PDF는 브라우저 인쇄 창에서 "PDF로 저장"을 고른다. 보기 순서는 섞지 않고 원래 순서(①②③④)대로 둔다.
  var printSep = false;
  function renderWrongPrint(filter) {
    var ids = sortedWrong(filter), title = '오답노트' + (wrongTitle(filter) ? ' · ' + wrongTitle(filter) : '');
    var printOrder = function (it) { return fixedOrder(it) || it.o.map(function (_, i) { return i; }); };   // 화면의 숫자 보기와 번호가 같게
    var ansOf = function (it) {
      if (it.type === 'short') return esc(it.ans[0]) + (it.ans.length > 1 ? ' <span class="muted">(인정: ' + esc(it.ans.slice(1).join(', ')) + ')</span>' : '');
      if (it.type === 'essay') return '<span class="muted">모범 답안</span> ' + prep(it.model);
      if (it.type === 'task') return it.parts.map(function (p, j) { return '(' + (j + 1) + ') ' + esc(IPEGrade.answer(p, it)) + (p.tol ? ' <span class="muted">(±' + p.tol + ')</span>' : ''); }).join(' · ');
      if (it.type === 'project') return '<span class="muted">체크리스트</span> ' + projTotal(it) + '점 중 ' + projPass(it) + '점 이상';
      return printOrder(it).map(function (i, pos) { return isRight(it, i) ? '①②③④⑤'[pos] + ' ' + it.o[i] : ''; }).filter(Boolean).join(' / ');
    };
    var items = ids.map(function (k, n) {
      var x = qById[k], it = x.item, st = state.stats[k] || { w: 1 };
      var body = it.o ? '<ol class="ps-opts">' + printOrder(it).map(function (i, pos) { return '<li' + (isRight(it, i) ? ' class="ps-correct"' : '') + '><span class="on">' + '①②③④⑤'[pos] + '</span> ' + it.o[i] + '</li>'; }).join('') + '</ol>'
        : it.type === 'task' ? it.parts.map(function (p, j) { return '<div class="ps-blank">(' + (j + 1) + ') ' + p.q + '<br>답:</div>'; }).join('')
        : '<div class="ps-blank">' + (it.type === 'essay' ? '답안:' : it.type === 'project' ? '답안 코드:' : '답:') + '</div>';
      var files = it.files && it.files.length ? '<p class="ps-src">데이터: ' + esc(it.files.join(', ')) + (it.answer ? ' · 정답 파일: ' + esc(it.answer) : '') + '</p>' : '';
      var more = (it.type === 'project' ? '<ul class="ps-checks">' + it.checks.map(function (c) { return '<li>' + c.t + ' (' + c.pts + '점)</li>'; }).join('') + '</ul>' : '') +
        ((it.type === 'task' || it.type === 'project') && it.model ? '<div class="ps-ex"><b>모범 코드</b>' + codeBlock(it.model) + '</div>' : '');
      return '<li class="ps-item"><div class="ps-head"><b>' + (n + 1) + '.</b> <span class="ps-src">' + esc(x.page.code + ' ' + x.page.sub.title) + ' · ' + wrongTimes(k) + '</span></div>' +
        '<div class="ps-q">' + stemHTML(it) + '</div>' + files + codeBlock(it.code) + body +
        '<div class="ps-ans"><b>정답</b> ' + ansOf(it) + more + (it.e ? '<div class="ps-ex">' + prep(it.e) + '</div>' : '') + '</div></li>';
    }).join('');
    var key = ids.map(function (k, n) { return '<li><b>' + (n + 1) + '.</b> ' + ansOf(qById[k].item) + '</li>'; }).join('');
    main.innerHTML = '<article class="page print-sheet' + (printSep ? ' ps-sep' : '') + '" id="printSheet">' +
      '<div class="print-tools"><a class="btn" href="#/wrong' + (filter ? '/' + filter : '') + '">← 오답노트로</a>' + sortHTML('printSort', filter) +
      '<label class="check"><input type="checkbox" id="printSep"' + (printSep ? ' checked' : '') + '> 정답·해설은 맨 뒤에 모아서(문제지처럼)</label>' +
      '<button class="btn primary" type="button" id="printBtn"' + (ids.length ? '' : ' disabled') + '>인쇄 / PDF로 저장</button>' +
      '<p class="muted">PDF로 저장하려면 인쇄 창의 대상(프린터)에서 "PDF로 저장"을 고르세요. 화면이 어두운 모드여도 흰 바탕으로 인쇄됩니다.</p></div>' +
      '<h1>' + esc(title) + '</h1><p class="ps-meta">' + ids.length + '문제 · ' + dateStr(Date.now()).slice(0, 10) + ' · ' + esc(EXAM.title) + '</p>' +
      (ids.length ? '<ol class="ps-list">' + items + '</ol><section class="ps-key"><h2>정답</h2><ol>' + key + '</ol></section>' : '<div class="empty">인쇄할 오답이 없습니다.</div>') + '</article>';
    $('#printSort').onchange = function () { wrongSort = this.value; shuffled = []; renderWrongPrint(filter); $('#printSort').focus(); };
    $('#printSep').onchange = function () { printSep = this.checked; $('#printSheet').classList.toggle('ps-sep', printSep); };
    $('#printBtn').onclick = function () { window.print(); };
    renderSidebar(null);
  }

  // ---------- 시험 직전 요약 (#/memo[/과목]) ----------
  // 본문의 "외우기"(memo)와 "헷갈리는 점"(trap) 상자를 페이지 순서대로 모은다. 공부 내용이 아닌 안내 상자(class에 info)는 뺀다
  var memoKind = '';   // '' 모두 · 'memo' 외우기 · 'trap' 헷갈리는 점
  function memoBoxes(p) {
    if (!p.boxes) {
      var t = document.createElement('template');
      t.innerHTML = prep(p.sub.html);
      p.boxes = Array.prototype.map.call(t.content.querySelectorAll('.memo:not(.info), .trap'), function (b) { return { kind: b.classList.contains('trap') ? 'trap' : 'memo', html: b.outerHTML }; });
    }
    return p.boxes.filter(function (b) { return !memoKind || b.kind === memoKind; });
  }
  function renderMemo(filter) {
    var subj = IPE.subjects.filter(function (s) { return s.id === filter; })[0] || null;
    var count = function (s) { return subjectPages(s).reduce(function (n, p) { return n + memoBoxes(p).length; }, 0); };
    var shown = IPE.subjects.filter(function (s) { return (!subj || s === subj) && count(s); });
    var chip = function (href, name, n, on) { return '<li><a href="' + href + '"' + (on ? ' class="on" aria-current="true"' : '') + '>' + name + ' <span class="n">' + n + '</span></a></li>'; };
    main.innerHTML = '<article class="page print-sheet"><h1>시험 직전 요약' + (subj ? ' · ' + subjectName(subj) : '') + '</h1>' +
      '<div class="print-tools"><nav aria-label="과목 선택"><ul class="topics drill-areas">' +
      chip('#/memo', '전체', IPE.subjects.reduce(function (n, s) { return n + count(s); }, 0), !subj) +
      IPE.subjects.map(function (s) { return count(s) || s === subj ? chip('#/memo/' + s.id, subjectName(s), count(s), s === subj) : ''; }).join('') + '</ul></nav>' +
      '<label class="sort-label">종류 <select id="memoKind">' + [['', '모두'], ['memo', '외우기만'], ['trap', '헷갈리는 점만']].map(function (o) { return '<option value="' + o[0] + '"' + (memoKind === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn primary" type="button" id="printBtn">인쇄 / PDF로 저장</button>' +
      '<p class="muted">본문의 외울 내용과 헷갈리는 점(함정)만 모았습니다. 제목을 누르면 그 페이지로 갑니다.</p></div>' +
      '<div class="content memo-list">' + (shown.map(function (s) {
        return '<h2>' + subjectName(s) + ' ' + esc(s.title) + '</h2>' + subjectPages(s).map(function (p) {
          var b = memoBoxes(p);
          return b.length ? '<section><h3><a href="#/p/' + p.id + '">' + esc(p.code + ' ' + p.sub.title) + '</a></h3>' + b.map(function (x) { return x.html; }).join('') + '</section>' : '';
        }).join('');
      }).join('') || '<div class="empty">이 과목에는 모은 내용이 없습니다.</div>') + '</div></article>';
    $('#memoKind').onchange = function () { memoKind = this.value; renderMemo(filter); $('#memoKind').focus(); };
    $('#printBtn').onclick = function () { window.print(); };
    renderSidebar(null);
  }

  // ---------- 나눠 둔 화면(assets/mock.js, assets/mine.js) ----------
  // A: 두 파일이 함께 쓰는 공통 함수와 값. state는 통째로 바뀌므로(swapState) 읽을 때마다 지금 것을 돌려준다
  var A = {
    EXAM: EXAM, setItem: setItem, save: save, saveLocal: saveLocal, unsetItem: unsetItem, dropLegacyDraft: dropLegacyDraft, $: $, mmss: mmss,
    shuffle: shuffle, writtenSubjects: writtenSubjects, subjectPages: subjectPages, entriesOf: entriesOf, optionOrder: optionOrder, draftOk: draftOk,
    qById: qById, hourText: hourText, KBD_HINT: KBD_HINT, ENTER_HINT: ENTER_HINT, esc: esc, quizHTML: quizHTML, main: main, mockFilter: mockFilter, bindQuiz: bindQuiz,
    scrollToQ: scrollToQ, record: record, reveal: reveal, guessHTML: guessHTML, conceptHTML: conceptHTML, updateWrongCount: updateWrongCount, renderSidebar: renderSidebar,
    weakWritten: weakWritten, subjectName: subjectName, PRACTICE_N: PRACTICE_N, shortHint: shortHint, partHint: partHint, caseNote: caseNote, codeBlock: codeBlock, filesHTML: filesHTML,
    pmockAnswered: pmockAnswered, bindColab: bindColab, prep: prep, restore: restore, filled: filled, modelHTML: modelHTML,
    checksHTML: checksHTML, bindChecks: bindChecks, projPass: projPass, projTotal: projTotal, snapshot: snapshot, rebuildMine: rebuildMine, pages: pages,
    pageOf: pageOf, newSet: newSet, addToSet: addToSet, setOpts: setOpts, savedSet: savedSet, keepSet: keepSet, savedDone: savedDone, keepDone: keepDone, STREAK_OUT: STREAK_OUT, toast: toast, copyText: copyText
  };
  Object.defineProperty(A, 'state', { get: function () { return state; } });
  var mock = window.IPEParts.mock(A), mineView = window.IPEParts.mine(A);

  // ---------- 검색 ----------
  // 띄어쓰기와 -·을 뺀 글로 비교한다. at[i]는 뺀 글의 i번째 글자가 원래 글의 어디인지(강조 표시용)
  function squash(t) {
    var s = '', at = [];
    for (var i = 0; i < t.length; i++) { var c = t.charAt(i); if (/[\s\-‐–·]/.test(c)) continue; s += c.toLowerCase().charAt(0); at.push(i); }
    return { t: t, s: s, at: at };
  }
  // 같은 뜻의 다른 말(EXAM.synonyms, 예: 결측치 = 결측값). 낱말 안에 들어 있어도 바꿔 본다
  var synonyms = (EXAM.synonyms || []).map(function (g) { return g.map(function (w) { return squash(w).s; }); });
  function sameWords(w) {
    var out = [w];
    synonyms.forEach(function (g) {
      g.forEach(function (m) { if (w.indexOf(m) >= 0) g.forEach(function (o) { var x = w.replace(m, o); if (out.indexOf(x) < 0) out.push(x); }); });
    });
    return out;
  }
  // 띄어쓰기를 빼고 찾으므로 RPO·IP 같은 짧은 영문 검색어가 영어 낱말 안쪽(Wrapper Object, relationship)에도 걸린다.
  // 4자 이하 영문·숫자 약어는 원문에서 앞뒤 글자가 영문자가 아닐 때만 찾은 것으로 본다(IP주소·RPO(…)·C언어는 그대로 찾음).
  // 직접 친 말이든 같은 뜻으로 바꾼 말(침입탐지 → IDS)이든 같은 기준이라 두 검색 결과가 같다. 5자 이상(smurf → Smurfing)은 낱말 안쪽도 찾는다
  function strictWord(w) { return w.length <= 4 && /^[a-z0-9]+$/.test(w) && /[a-z]/.test(w); }
  function okAt(sq, i, w) {
    if (!strictWord(w)) return true;
    return !/[A-Za-z]/.test(sq.t.charAt(sq.at[i] - 1)) && !/[A-Za-z]/.test(sq.t.charAt(sq.at[i + w.length - 1] + 1));
  }
  function anyIn(sq, list) {
    return list.some(function (w) {
      for (var i = sq.s.indexOf(w); i >= 0; i = sq.s.indexOf(w, i + 1)) if (okAt(sq, i, w)) return true;
      return false;
    });
  }
  // 2 전체가 붙어서 나옴 · 1 낱말이 모두 나옴 · 0 없음
  function matchOf(sq, f) { return anyIn(sq, f.whole) ? 2 : f.words.every(function (w) { return anyIn(sq, w); }) ? 1 : 0; }
  // 찾은 말이 원래 글의 어디인지: { 글자 번호: true }, first는 맨 앞(없으면 -1)
  function hitsIn(sq, f) {
    var terms = anyIn(sq, f.whole) ? f.whole : [].concat.apply([], f.words), first = -1, on = {};
    terms.forEach(function (w) {
      for (var i = sq.s.indexOf(w); i >= 0; i = sq.s.indexOf(w, i + w.length)) {
        if (!okAt(sq, i, w)) continue;
        if (first < 0 || sq.at[i] < first) first = sq.at[i];
        for (var k = sq.at[i]; k <= sq.at[i + w.length - 1]; k++) on[k] = true;
      }
    });
    return { on: on, first: first };
  }
  // 찾은 말을 <mark>로 감싼 앞뒤 글
  function snippet(sq, f) {
    var x = hitsIn(sq, f), on = x.on, from = Math.max(0, Math.max(0, x.first) - 50), to = Math.min(sq.t.length, from + 140), html = '', open = false;
    for (var j = from; j < to; j++) {
      if (!!on[j] !== open) { html += open ? '</mark>' : '<mark class="hl">'; open = !open; }
      html += esc(sq.t.charAt(j));
    }
    return (from ? '…' : '') + html + (open ? '</mark>' : '') + (to < sq.t.length ? '…' : '');
  }
  // 페이지마다 제목·세세항목·본문·문제를 찾기 좋게 바꿔 둔다(처음 검색할 때 한 번)
  function searchIndex(p) {
    if (!p.idx) p.idx = {
      title: squash(p.sub.title), topics: squash((p.sub.topics || []).join(' ')), body: squash(p.text),
      quiz: (p.sub.quiz || []).map(function (it) {
        var q = strip(it.q);
        return { q: squash(q), all: squash([q, it.code || '', strip([].concat(it.o || [], (it.parts || []).map(function (x) { return x.q; }), it.e || '').join(' ')), (it.ans || []).join(' '), (it.keys || []).join(' '), it.type === 'essay' ? strip(it.model) : it.model || ''].join(' ')) };
      })
    };
    return p.idx;
  }
  function queryOf(words) { return { words: words.map(sameWords), whole: sameWords(words.join('')) }; }
  // f로 찾은 페이지(제목 → 세세항목 → 본문 → 문제, 같으면 출제기준 순서)
  function pagesWith(f) {
    var hits = [];
    pages.forEach(function (p, i) {
      var x = searchIndex(p), body = matchOf(x.body, f), qs = x.quiz.filter(function (z) { return matchOf(z.all, f); });
      if (!body && !qs.length) return;
      hits.push({ p: p, i: i, f: f, body: body, qs: qs, score: matchOf(x.title, f) * 100 + matchOf(x.topics, f) * 10 + body * 2 + (qs.length ? 1 : 0) });
    });
    return hits.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
  }
  function mineWith(f) {
    return Object.keys(state.custom).filter(function (id) {
      var c = state.custom[id];
      return c && c.q && matchOf(squash([c.q, c.code, c.e].concat(c.o || [], c.ans || []).join(' ')), f);
    });
  }
  // 그대로는 하나도 없을 때만: '정규화란?'·'응집도와 결합도'·'다형성이란 무엇인가'처럼 말투가 붙은 검색어에서 조사와 묻는 말을 뗀다
  var ASKING = /^(이란|란|뜻|의미|정의|개념|설명|정리|종류|유형|차이|차이점|비교|특징|특성|장점|단점|장단점|이유|방법|예시|예제|뭐|뭐야|뭔가요|뭔지|무엇|무엇인가|무엇인가요|왜|어떻게|및|와|과|대해|대한|대하여|관한|하는|쓰는)$/;
  function plainWords(q, shown) {   // shown에는 친 글자 그대로(화면에 보일 말)
    var out = [];
    q.replace(/[?!.,~:;'"‘’“”「」()\[\]]/g, ' ').trim().split(/\s+/).forEach(function (raw) {
      var sq = squash(raw), w = sq.s, cut = function (re) { var x = w.replace(re, ''); return x.length > 1 ? x : w; };
      if (!w || ASKING.test(w)) return;
      w = cut(/(이|가)?(뭐야|뭐임|뭐지|뭔가요|무엇인가요?)$/);
      w = cut(/(이란|란|은|는|이|가|을|를|의|와|과)$/);
      var known = function (x) { var f = queryOf([x]); return pagesWith(f).length + mineWith(f).length; };
      if (!known(w)) { var y = cut(/(에서|으로|이나|하고|이랑|랑|에|로|도|나)$/); if (y !== w && known(y)) w = y; }
      if (out.indexOf(w) < 0) { out.push(w); shown.push(raw.slice(0, sq.at[w.length - 1] + 1)); }
    });
    return out;
  }
  // 낱말이 함께 나오는 곳이 없으면 가장 많은 낱말이 나오는 페이지. 하나씩만 나오면 앞말('과적합 해결'의 과적합)이 주제이므로 그것이 나오는 페이지
  function pagesWithSome(words) {
    var by = {};
    words.forEach(function (w, k) {
      pagesWith(queryOf([w])).forEach(function (h) {
        var o = by[h.i] || (by[h.i] = { i: h.i, words: [], first: k, score: 0 }); o.words.push(w); o.score += h.score;
      });
    });
    var list = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.words.length - a.words.length || a.first - b.first || b.score - a.score || a.i - b.i; }), top = list[0];
    return list.filter(function (o) { return o.words.length === top.words.length && (top.words.length > 1 || o.first === top.first); }).map(function (o) {
      return pagesWith(queryOf(o.words)).filter(function (h) { return h.i === o.i; })[0];
    }).filter(Boolean);
  }
  // 한/영 키를 잘못 두고 친 말을 바꾼다(두벌식): wjdrbghk → 정규화, ㅅ체 → tcp. 바꿀 수 없으면 ''
  var CHO = 'rRseEfaqQtTdwWczxvg', JUNG = 'k o i O j p u P h hk ho hl y n nj np nl b m ml l'.split(' '),
    JONG = ' r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g'.split(' '),
    JAMO = 'r R rt s sw sg e E f fr fa fq ft fx fv fg a q Q qt t T d w W c z x v g'.split(' ').concat(JUNG);   // ㄱ(U+3131)부터 차례로
  function swapKeys(q) {
    if (/[ㄱ-ㅣ가-힣]/.test(q)) return q.replace(/[ㄱ-ㅣ]/g, function (c) { return JAMO[c.charCodeAt(0) - 0x3131]; }).replace(/[가-힣]/g, function (c) {
      var n = c.charCodeAt(0) - 0xAC00;
      return CHO.charAt(Math.floor(n / 588)) + JUNG[Math.floor(n % 588 / 28)] + JONG[n % 28];
    });
    var t = (/[a-z]/.test(q) ? q : q.toLowerCase()).replace(/[A-Z]/g, function (c) { return /[RETQWOP]/.test(c) ? c : c.toLowerCase(); })
      .replace(/([rRseEfaqQtTdwWczxvg])(hk|ho|hl|nj|np|nl|ml|[koiOjpuPhynbml])((?:rt|sw|sg|fr|fa|fq|ft|fx|fv|fg|qt|[rRsefaqtTdwczxvg])(?![koiOjpuPhynbml]))?/g, function (m, a, b, c) {
        return String.fromCharCode(0xAC00 + CHO.indexOf(a) * 588 + JUNG.indexOf(b) * 28 + JONG.indexOf(c || ''));
      });
    return /[가-힣]/.test(t) && !/[a-z]/i.test(t) ? t : '';
  }
  // 두 말의 자판 글자(자모) 차이 수. max를 넘으면 max + 1
  function gapOf(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var row = [], i, j;
    for (j = 0; j <= b.length; j++) row[j] = j;
    for (i = 1; i <= a.length; i++) {
      var diag = row[0], low = row[0] = i;
      for (j = 1; j <= b.length; j++) {
        var up = row[j];
        row[j] = Math.min(up + 1, row[j - 1] + 1, diag + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); diag = up;
        if (row[j] < low) low = row[j];
      }
      if (low > max) return max + 1;
    }
    return row[b.length];
  }
  // 본문에 있는 가장 비슷한 한글 낱말(스케쥴링·메세지 같은 다른 표기와 오타). 없으면 ''. 처음 쓸 때 본문의 낱말을 모은다.
  // 두 글자는 한 획만 달라도 다른 말이라(과락·과학) 바꾸지 않는다
  var vocab = null;
  function nearWord(w) {
    if (!/^[가-힣]{3,}$/.test(w)) return '';
    var k = swapKeys(w), max = k.length < 12 ? 1 : 2, best = '', gap = max + 1;
    if (!vocab) {
      var n = {};
      pages.forEach(function (p) { ((p.sub.title + ' ' + (p.sub.topics || []).join(' ') + ' ' + p.text).match(/[가-힣]{2,}/g) || []).forEach(function (x) { n[x] = (n[x] || 0) + 1; }); });
      vocab = Object.keys(n).filter(function (x) { return !(/[은는이가을를의에도로와과]$/.test(x) && n[x.slice(0, -1)]); }).map(function (x) { return { w: x, k: swapKeys(x), n: n[x] }; }).sort(function (a, b) { return b.n - a.n; });   // 차이가 같으면 자주 나오는 말
    }
    vocab.forEach(function (v) { var g = gap > 0 ? gapOf(k, v.k, gap - 1) : 1; if (g < gap) { gap = g; best = v.w; } });
    return best;
  }
  // 찾기: { hits: 페이지, mine: 내가 올린 문제 id, how: 그대로는 없어 바꿔 찾았으면 그 설명, some: 일부 낱말만 맞거나 비슷한 말로 찾음 }
  function lookup(q) {
    var words = q.trim().split(/\s+/).map(function (w) { return squash(w).s; }).filter(Boolean);
    var f = queryOf(words), hits = words.length ? pagesWith(f) : [], mineHits = words.length ? mineWith(f) : [], how = '';
    if (!hits.length && !mineHits.length && words.length) {
      var shown = [], plain = plainWords(q, shown);
      if (plain.length && plain.join(' ') !== words.join(' ')) {
        f = queryOf(plain); hits = pagesWith(f); mineHits = mineWith(f);
        if (hits.length || mineHits.length) how = '그대로 나오는 곳이 없어 줄여서 찾았습니다: <b>' + esc(shown.join(' ')) + '</b>. ';
      }
      if (!how) {
        // 어디에도 없는 낱말만 비슷한 말로 바꿔 본다
        var near = plain.map(function (w) { var g = queryOf([w]); return pagesWith(g).length || mineWith(g).length ? w : nearWord(w) || w; });
        if (near.join(' ') !== plain.join(' ')) {
          f = queryOf(near); hits = pagesWith(f);
          if (hits.length) return { hits: hits, mine: [], how: '비슷한 말로 찾았습니다: <b>' + esc(near.map(function (w, i) { return w === plain[i] ? shown[i] : w; }).join(' ')) + '</b>. ', some: true };
        }
      }
      if (!how && plain.length > 1) {
        hits = pagesWithSome(plain);
        if (hits.length) return { hits: hits, mine: [], how: '모두 나오는 곳이 없어 일부 낱말로 찾았습니다. ', some: true };
      }
    }
    return { hits: hits, mine: mineHits, how: how };
  }
  function renderSearch(q) {
    $('#searchInput').value = q;   // 새로고침하거나 뒤로 가도 지금 검색어가 보이게
    var r = lookup(q), other = r.hits.length || r.mine.length ? '' : swapKeys(q);
    if (other) {
      var r2 = lookup(other);
      if (!r2.some && (r2.hits.length || r2.mine.length)) { r = r2; r.how = '한/영 키가 바뀐 것으로 보고 찾았습니다: <b>' + esc(other) + '</b>. '; }
    }
    var hits = r.hits, mineHits = r.mine, how = r.how;
    var html = '<article class="page"><h1>검색: ' + esc(q) + '</h1><p class="lead">' + how + hits.length + '개 페이지' + (mineHits.length ? ', 내가 올린 문제 ' + mineHits.length + '개' : '') + '에서 찾았습니다.</p>';
    if (!hits.length && !mineHits.length) html += '<div class="empty">찾는 용어가 없습니다. 더 짧게, 또는 영문 약어(' + EXAM.searchHint + ')로 찾아보세요.</div>';
    hits.forEach(function (h) {
      // 문제에만 나오면 문제 글을 보여 준다. 정답이 드러나지 않게 보기·해설은 보여 주지 않는다
      var p = h.p, inQ = h.qs.filter(function (z) { return matchOf(z.q, h.f); })[0];
      html += '<a class="search-hit" href="#/p/' + p.id + '"><small>' + esc(p.code + ' · ' + p.subject.title + ' › ' + p.major.title) + '</small><b>' + esc(p.sub.title) + '</b>' +
        '<p>' + (h.body ? snippet(p.idx.body, h.f) : '연습문제 ' + h.qs.length + '개에 나옵니다' + (inQ ? ': ' + snippet(inQ.q, h.f) : '(보기·해설·모범 답안)')) + '</p></a>';
    });
    if (mineHits.length) html += '<h2 class="search-sub">내가 올린 문제</h2>';
    mineHits.slice(0, 50).forEach(function (id) {
      var c = state.custom[id];
      html += '<a class="search-hit" href="#/mine/edit/' + esc(id) + '"><small>내 문제 · ' + esc(c.set || '이름 없는 회차') + '</small><b>' + esc(c.q.split('\n')[0].slice(0, 80)) + '</b>' +
        (c.e ? '<p>' + esc(c.e.slice(0, 120)) + '</p>' : '') + '</a>';
    });
    main.innerHTML = html + '</article>';
    main.querySelectorAll('.search-hit[href^="#/p/"]').forEach(function (a, i) {
      a.addEventListener('click', function (e) { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) seek = { hash: a.getAttribute('href'), hit: hits[i], f: hits[i].f }; });
    });
    renderSidebar(null);
  }
  // 검색 결과를 눌러 연 페이지는 찾은 말이 있는 자리로 가고, 본문의 찾은 말을 표시한다(route가 화면을 그린 뒤 부른다)
  var seek = null;
  function goFound(s) {
    var p = s.hit.p, f = s.f, box = $('.content:not(.easy)', main), quiz = $('.quiz', main), to = null, gap = 12;
    if (!box) return;
    openFull();   // 찾은 자리는 자세한 설명에 있다
    var marks = markFound(box, f), full = function (el) { return !!el && matchOf(squash(el.textContent), f) > 0; };
    if (matchOf(p.idx.title, f)) return;   // 페이지 전체가 찾던 내용: 맨 위부터
    // 찾은 말이 든 제목 → 낱말이 한 문단에 모두 나오는 곳 → 처음 나오는 곳
    to = marks.map(function (m) { return m.closest('h2, h3, h4'); }).filter(full)[0];
    if (!to && marks.length) { to = marks.filter(function (m) { return full(m.closest('p, li, tr, pre, h2, h3, h4, figure')); })[0] || marks[0]; gap = 90; }
    if (!to && s.hit.qs.length && quiz) {
      // 연습문제에만 있는 말. 보기·해설에만 있으면 어느 문제의 답인지 드러나지 않게 연습문제 맨 위로
      var z = s.hit.qs.filter(function (x) { return matchOf(x.q, f); })[0];
      to = z ? quiz.querySelector('.q[data-qid="' + p.id + '#' + p.idx.quiz.indexOf(z) + '"]') : quiz;
    }
    if (!to) return;
    var wrap = to.closest('.table-wrap, pre'), r = to.getBoundingClientRect(), w = wrap && wrap.getBoundingClientRect();
    if (w && r.right > w.right) wrap.scrollLeft += r.right - w.right + 24;   // 옆으로 넘치는 표·코드 속이면 그만큼 민다
    window.scrollTo(0, Math.max(0, Math.round(r.top + window.pageYOffset - headBottom() - gap)));
  }
  // 본문의 찾은 말을 <mark class="found">로 감싼다. 굵은 글씨 등으로 글이 나뉘어 있어도 이어서 찾는다(그림 속 글은 빼고)
  function markFound(box, f) {
    var tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null, false), list = [], t = '', n, out = [];
    while ((n = tw.nextNode())) if (!n.parentNode.closest('svg')) { list.push({ n: n, from: t.length }); t += n.data + ' '; }
    var on = hitsIn(squash(t), f).on;
    list.forEach(function (x) {
      var node = x.n, len = node.data.length, j = 0, k;
      while (j < len) {
        if (!on[x.from + j]) { j++; continue; }
        for (k = j; k < len && on[x.from + k]; k++);
        var hit = j ? node.splitText(j) : node, m = document.createElement('mark');
        node = hit.data.length > k - j ? hit.splitText(k - j) : null;
        m.className = 'found'; hit.parentNode.insertBefore(m, hit); m.appendChild(hit); out.push(m);
        x.from += k; len -= k; j = 0;
        if (!node) break;
      }
    });
    return out;
  }

  // ---------- 키보드로 풀기 ----------
  // 1~5: 현재 문제의 보기 선택 · Enter/J: 다음 문제 · K: 이전 문제 · Esc: 목차 닫기/입력칸 빠져나오기
  function headBottom() {
    var h = $('.topbar').getBoundingClientRect().bottom, mh = $('#mockHead');
    if (mh) h = Math.max(h, mh.getBoundingClientRect().bottom);
    return h;
  }
  function scrollToQ(qEl) {
    if (!qEl) return;
    var y = qEl.getBoundingClientRect().top + window.pageYOffset - headBottom() - 12;
    window.scrollTo(0, Math.max(0, y));
    setCur(qEl);
    var field = qEl.querySelector('input, textarea');
    if (field && !field.disabled) field.focus({ preventScroll: true }); else qEl.focus({ preventScroll: true });
  }
  function setCur(qEl) {
    main.querySelectorAll('.q.cur').forEach(function (x) { if (x !== qEl) x.classList.remove('cur'); });
    if (qEl) qEl.classList.add('cur');
  }
  // 필터로 숨긴 문제는 키보드로도 건너뛴다
  function shownQs() { return Array.prototype.slice.call(main.querySelectorAll('.q:not([hidden])')); }
  // 다음 문제로. 마지막 문제면 그대로 두고, 오답노트에 "더 보기"가 남아 있으면 펼친다
  function goNext(q) {
    var list = shownQs(), i = q ? list.indexOf(q) : list.length - 1;   // 없으면 마지막 문제보다 아래에 있는 것
    if (i === list.length - 1 && $('#moreWrong')) { $('#moreWrong').click(); list = shownQs(); }
    scrollToQ(list[Math.min(list.length - 1, i + 1)]);
  }
  function currentQ() {
    var cur = main.querySelector('.q.cur');
    if (cur) {
      var r = cur.getBoundingClientRect();
      if (r.bottom > headBottom() && r.top < window.innerHeight) return cur;   // 화면에 보일 때만 유지
    }
    var top = headBottom(), qs = shownQs();
    for (var i = 0; i < qs.length; i++) { if (qs[i].getBoundingClientRect().bottom > top + 40) return qs[i]; }
    return null;
  }
  // 그 문제까지 내려왔는지(풀 자리가 화면에 보이는지). 본문을 읽는 중에 숫자 키를 잘못 눌러 저 아래 보이지 않는 문제가 채점되지 않게 한다
  function reached(q) {
    var h = window.innerHeight, c = q.querySelector('.opts button, input, textarea, select');
    if (q.getBoundingClientRect().top >= h) return false;
    return q.classList.contains('cur') || !c || c.getBoundingClientRect().top < h;
  }
  main.addEventListener('click', function (e) { var q = e.target.closest && e.target.closest('.q'); if (q) setCur(q); });
  main.addEventListener('focusin', function (e) { var q = e.target.closest && e.target.closest('.q'); if (q) setCur(q); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    var t = e.target, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
    if (e.key === 'Escape') {
      if (sidebar.classList.contains('open')) { setSidebar(false); menuBtn.focus(); }
      else if (typing) t.blur();
      return;
    }
    if (typing) return;
    var list = shownQs(); if (!list.length) return;
    var cur = currentQ(), i = cur ? list.indexOf(cur) : list.length, here = !cur || reached(cur);
    if (/^[1-5]$/.test(e.key) && cur && here) {
      var b = cur.querySelectorAll('.opts button')[+e.key - 1];
      if (b && !b.disabled) { e.preventDefault(); setCur(cur); b.click(); }
    } else if (/^[jJㅓ]$/.test(e.key) || (e.key === 'Enter' && (t === document.body || t === main || t.classList.contains('q')))) {
      e.preventDefault();
      if (here) goNext(cur); else scrollToQ(cur);   // 아직 첫 문제보다 위에 있으면 건너뛰지 않고 그 문제로
    } else if (/^[kKㅏ]$/.test(e.key)) {   // Mac은 한글 자판이면 J·K가 'ㅓ'·'ㅏ'로 들어온다
      e.preventDefault(); scrollToQ(list[Math.max(0, i - 1)]);
    }
  });

  // ---------- 다크 모드 ----------
  // 저장된 선택이 없으면 기기 설정을 따른다. index.html의 첫 스크립트가 깜빡임 없이 먼저 적용한다.
  var themeMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function savedTheme() { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } }
  function applyTheme() {
    var t = savedTheme() || (themeMq && themeMq.matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', t);
    var b = $('#themeBtn');
    b.setAttribute('aria-label', t === 'dark' ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기');
    b.title = b.getAttribute('aria-label');
    b.textContent = t === 'dark' ? '☀' : '☾';
    // 앱으로 열면 기기의 상태 표시줄·창 제목 막대가 이 색이 된다. 어두운 화면에서 밝은 파랑 막대가 튀지 않게
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#171b23' : themeBase);
  }
  var themeMeta = document.querySelector('meta[name="theme-color"]'), themeBase = themeMeta && themeMeta.getAttribute('content');
  $('#themeBtn').onclick = function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    applyTheme();
  };
  if (themeMq && themeMq.addEventListener) themeMq.addEventListener('change', function () { if (!savedTheme()) applyTheme(); });
  applyTheme();

  // ---------- 개인정보 안내 ----------
  // 로그인(기기 간 동기화)을 켰을 때 무엇을 저장하는지 알린다. 운영자·문의처는 assets/firebase-config.js에서 정한다.
  function renderPrivacy() {
    var cfg = window.IPE_FIREBASE || null;
    var op = cfg && cfg.operator ? esc(cfg.operator) : '사이트 운영자';
    var html = '<article class="page"><h1>개인정보 안내</h1><p class="lead">이 사이트는 로그인 없이도 쓸 수 있습니다. 로그인하지 않으면 학습 기록은 이 기기의 브라우저에만 저장되고 어디에도 전송되지 않습니다.</p>' +
      '<div class="content">' +
      '<h2>로그인하면 저장되는 정보</h2><ul>' +
      '<li><b>Google 계정 정보</b>: 이메일 주소, 이름(표시 이름), 계정 고유 번호 — 로그인 처리를 위해 Firebase 인증에 저장됩니다. 비밀번호는 이 사이트에 전달되지 않습니다.</li>' +
      '<li><b>학습 기록</b>: 완료한 페이지, 오답노트, 문제별 맞힘·틀림 횟수, 필기·실기 모의고사 점수와 날짜, 풀던 모의고사(고른 답·쓴 답·남은 시간), 내가 올린 문제(내 문제 올리기), 시험 날짜</li></ul>' +
      '<h2>쓰는 목적</h2><p>여러 기기에서 같은 학습 기록을 이어서 쓰기 위해서만 씁니다. 광고, 분석, 제3자 제공에 쓰지 않습니다.</p>' +
      '<h2>볼 수 있는 사람</h2><p>' + op + '은(는) 관리 화면(Firebase 콘솔)에서 위 정보를 볼 수 있습니다. 다른 사용자는 서로의 기록을 볼 수 없습니다.</p>' +
      '<h2>보관과 삭제</h2><p>직접 삭제할 때까지 보관합니다. 로그인한 뒤 오른쪽 위 계정 메뉴의 <b>내 기록 삭제</b>를 누르면 계정에 저장된 학습 기록과 로그인 정보가 지워집니다. 로그아웃하면 이 기기에 남은 기록도 지워집니다. 삭제와 로그아웃은 ' + ALL_EXAMS + ' 기록 모두에 적용됩니다.</p>' +
      '<h2>저장 위치</h2><p>Google Firebase(Google 클라우드)에 저장됩니다.</p>' +
      (cfg && cfg.contact ? '<h2>문의</h2><p>' + esc(cfg.contact) + '</p>' : '') +
      '</div></article>';
    main.innerHTML = html;
    renderSidebar(null);
  }

  // ---------- 버전·변경 내역 ----------
  // 버전은 assets/changelog.js의 맨 위 항목. 새 버전으로 처음 열면 한 번 알린다(처음 방문이면 조용히 기억만).
  var CHANGES = window.IPE_CHANGES || [], VERSION = CHANGES.length ? CHANGES[0].v : '';
  function renderChanges() {
    main.innerHTML = '<article class="page"><h1>변경 내역</h1><p class="lead">지금 보고 있는 버전은 <b>' + esc(VERSION) + '</b>입니다. 새 버전이 게시되면 화면 아래에 "새 버전 · 새로고침" 안내가 나옵니다.</p>' +
      '<div class="content changes">' + CHANGES.map(function (c) {
        return '<h2>' + esc(c.v) + '</h2><ul>' + c.items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
      }).join('') + '</div></article>';
    renderSidebar(null);
  }
  function renderFoot() {
    var f = $('#siteFoot'); if (!f) return;
    f.innerHTML = '<span>' + esc(EXAM.title) + (VERSION ? ' · 버전 ' + esc(VERSION) : '') + '</span><a href="#/changes">변경 내역</a><a href="#/privacy">개인정보 안내</a>' +
      '<span class="muted">시험 일정·출제기준은 ' + esc(EXAM.source) + ' 공고로 확인하세요.</span>' +
      '<span class="muted">학습 내용 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ko" target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a> · 코드 MIT · 글꼴 Pretendard(OFL)</span>' +
      (APP ? '<span class="app-tools"><button type="button" class="foot-btn" id="shareHere">이 화면 주소 ' + (navigator.share ? '공유' : '복사') + '</button><button type="button" class="foot-btn" id="reloadApp">새로고침</button></span>' : '');
    if (APP) { $('#shareHere').onclick = shareHere; $('#reloadApp').onclick = reloadApp; }
  }
  function announceVersion() {
    if (!VERSION) return;
    var seen = null; try { seen = localStorage.getItem(SEEN_KEY); localStorage.setItem(SEEN_KEY, VERSION); } catch (e) {}
    // 이 기능이 생기기 전부터 쓰던 기기(기록은 있는데 본 버전이 없음)에도 알린다
    var used = Object.keys(state.stats).length + Object.keys(state.done).length + state.mocks.length > 0;
    if (seen ? seen !== VERSION : used) toast('새 버전(' + VERSION + ')으로 바뀌었습니다.', 8000, { label: '바뀐 내용', fn: function () { location.hash = '#/changes'; } });
  }

  // ---------- 알림 ----------
  var toastTimer = null;
  // action: { label, fn } — 안내 옆에 버튼을 붙인다(예: 새 버전 새로고침). 버튼이 있으면 ms가 없을 때 닫지 않는다.
  function toast(msg, ms, action) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); t.classList.toggle('has-action', !!action);
    if (action) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'toast-btn'; b.textContent = action.label;
      b.onclick = function () { t.classList.remove('show'); action.fn(); };
      var x = document.createElement('button'); x.type = 'button'; x.className = 'toast-x'; x.setAttribute('aria-label', '닫기'); x.textContent = '×';
      x.onclick = function () { t.classList.remove('show'); };
      t.appendChild(b); t.appendChild(x);
    }
    clearTimeout(toastTimer);
    if (!action || ms) toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 4000);
  }

  function copyText(text, msg) {
    var done = function () { toast(msg || '복사했습니다. AI 대화창에 붙여 넣고 문제를 이어 붙이세요.'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  }

  // ---------- 기기 간 동기화용 연결부(assets/sync.js가 사용) ----------
  // 기록을 통째로 바꾼다(동기화·로그아웃, 다른 탭에서 바뀐 기록).
  // 주인이 바뀌면(로그아웃, 계정 전환, 이 기기 기록 버리기) 풀던 모의고사와 채점 결과 화면도 끝낸다. 그대로 두면 이전 계정의 답과 점수가 다시 저장된다.
  // 앞 계정의 기록이 보이는 화면과 쓰던 글은 softRefresh가 비운다(다른 탭에서 로그아웃했을 때도 이 길을 지난다)
  var ownerGone = false;
  function swapState(next) {
    var was = state.owner, stop = next.owner !== was &&
      (mock.kind() ? !next.drafts[mock.kind()] && (was || !mock.untouched()) : was && /^#\/p?mock$/.test(location.hash));
    if (was && next.owner !== was) ownerGone = true;
    state = next;
    if (stop) { mock.leave(); history.replaceState(null, '', '#/'); }
  }
  window.IPEStore = {
    get: function () { return state; },
    emptyState: emptyState,
    // 동기화로 받은 기록으로 바꾼다(다시 보내지 않도록 listeners는 부르지 않음).
    replace: function (s, owner) {
      s = normalize(s); if (owner) s.owner = owner; else delete s.owner;
      swapState(s); saveLocal(); softRefresh();
    },
    onChange: function (fn) { listeners.push(fn); },
    clearDraft: function () { mock.clearDraft(); dropBroken(); wipeView(); },   // 기록을 버릴 때(로그아웃, 계정이 바뀜, 이 기기 기록 버리기) 부른다
    dropBroken: dropBroken,
    toast: toast,
    isBusy: function () { return !!mock.kind(); }
  };

  // ---------- 읽던 자리 ----------
  // 스크롤 위치를 방문 기록마다 history.state.y에 적어 두었다가, 뒤로·앞으로 가거나 새로고침하면 그 자리로 돌아간다.
  // 뒤로·앞으로는 브라우저도 되돌리지만 화면을 다시 그리기 전이라 자리가 어긋난다. 새로고침은 브라우저가 되돌린 자리를 그대로 쓴다.
  var shownDay = 0;   // 화면을 그린 날(dayNo)
  var shownHash = null, spotTimer = null, spotY = 0, spotAt = 0;
  function keepSpot() {
    clearTimeout(spotTimer);
    if (location.hash !== shownHash) return;   // 주소만 바뀌고 화면은 아직 앞의 것
    spotY = Math.round(window.pageYOffset);
    var st = history.state || {};
    if ((st.y || 0) !== spotY || st.d !== navDepth || (st.v || '') !== shownVer) putState({ y: spotY, d: navDepth, menu: st.menu, set: st.set, done: st.done, a: st.set || st.done ? topQ() : null, v: shownVer });
  }
  function putState(st) { try { history.replaceState(st, ''); } catch (e) {} }   // 너무 자주 부르면 Safari가 오류를 낸다
  // 랜덤 풀기에서 뽑은 문제도 방문 기록에 적어, 개념을 보러 다녀오거나 새로고침하면 풀던 그대로 보여 준다(링크로 새로 들어오면 새로 뽑음).
  // { q: 문제 id들, o: { id: 보기 순서 }, m: { id: 고른 보기, 객관식이 아니면 맞혔는지 1·0 }, h: { id: record가 돌려준 값 }, w: 푼 계정 }.
  // history.state.a: 보던 문제와 화면에서의 높이 [id, px]. 쓴 글은 적지 않는다(로그아웃해도 지울 수 없어서)
  // 오답노트와 회차 풀기도 같은 방식으로 되살린다. 목록이 묵지 않게 그날(d) 안에서만(today)
  function newSet() { return { q: [], o: {}, m: {}, h: {}, w: state.owner || '', d: dayNo(Date.now()) }; }
  function addToSet(set, en) { if (set.q.indexOf(en.qid) < 0) set.q.push(en.qid); if (en.item.o && !set.o[en.qid]) set.o[en.qid] = optionOrder(en.item); }
  function setOpts(set, showSource) {
    return { instant: true, showSource: showSource, orders: set.o, marks: set.m, hows: set.h, onMark: function (qid, v, how) { set.m[qid] = v; if (how) set.h[qid] = how; else delete set.h[qid]; keepSet(set); } };
  }
  function savedSet(today) {
    var s = (history.state || {}).set;
    return s && s.q.length && (!today || s.d === dayNo(Date.now())) && s.w === (state.owner || '') && s.q.every(function (k) {
      var x = qById[k]; return x && (!x.item.o || (s.o[k] || []).length === x.item.o.length);
    }) ? s : null;
  }
  // 채점한 문제의 해설은 되살리면 높이가 조금 달라질 수 있어, 스크롤 값 대신 보던 문제를 같은 높이에 놓는다.
  // 끝자락(60px)만 보이는 문제는 보던 문제로 치지 않는다: 그 문제가 짧아지면 정작 보던 다음 문제가 밀린다
  function topQ() {
    if (window.pageYOffset < 1) return null;
    var head = headBottom() + 60, q = Array.prototype.filter.call(main.querySelectorAll('.q'), function (x) { return x.getBoundingClientRect().bottom > head; })[0];
    return q ? [q.getAttribute('data-qid'), Math.round(q.getBoundingClientRect().top)] : null;
  }
  function spotOf(st) {
    var a = st.a, q = a && main.querySelector('.q[data-qid="' + a[0] + '"]');
    return q ? Math.round(q.getBoundingClientRect().top + window.pageYOffset - a[1]) : st.y || 0;
  }
  function keepSet(set, fresh) { var st = history.state || {}; putState({ y: fresh ? 0 : st.y, d: st.d, menu: st.menu, set: set, a: fresh ? null : st.a }); }
  // 채점한 모의고사도 뒤로 가기·새로고침으로 돌아오면 결과를 다시 보인다. 답안과 채점은 이 탭(sessionStorage, 로그아웃하면 clearNotes가 지움)에 두고
  // 방문 기록에는 어느 결과인지(history.state.done = 채점한 시각)만 적는다. 종류마다 마지막 하나
  function doneKey(kind) { return 'typed-done-' + EXAM.id + '-' + kind; }
  function savedDone(kind) {
    var t = (history.state || {}).done, r = null;
    if (t) try { r = JSON.parse(sessionStorage.getItem(doneKey(kind)) || 'null'); } catch (e) {}
    return r && r.t === t && r.owner === (state.owner || '') && r.d && draftOk(kind, r.d) ? r : null;
  }
  function keepDone(kind, r) {   // r이 없으면 이 화면을 새 모의고사로 쓴다
    var st = history.state || {};
    if (r) { r.owner = state.owner || ''; try { sessionStorage.setItem(doneKey(kind), JSON.stringify(r)); } catch (e) { return; } }
    else if (!st.done) return;
    putState({ y: st.y, d: st.d, menu: st.menu, done: r ? r.t : 0, a: r ? st.a : null });
  }
  // 스크롤하는 동안에도 0.2초마다 적는다. 멈추자마자 브라우저의 뒤로 버튼을 눌러도(클릭이 없어도) 자리가 크게 어긋나지 않게.
  // 나가기를 취소하면 돌아갈 자리(spotY)는 바로 바꾼다
  window.addEventListener('scroll', function () {
    if (location.hash === shownHash) spotY = Math.round(window.pageYOffset);
    clearTimeout(spotTimer);
    spotTimer = setTimeout(function () { spotAt = Date.now(); keepSpot(); markAnchor(); }, Math.max(0, 200 - (Date.now() - spotAt)));
  }, { passive: true });
  // 뒤로 가다가 취소했을 때: 브라우저가 이미 옮긴 자리를 되돌린다
  function backToSpot() { window.scrollTo(0, spotY); keepSpot(); }
  document.addEventListener('click', keepSpot, true);   // 스크롤하자마자 링크를 눌러도 적히게
  // 폴더블을 접고 펴거나 화면을 돌리면 글의 높이가 달라져 읽던 곳이 밀려난다. 스크롤할 때마다 고정 머리 바로 아래의 글을 기억해 두었다가,
  // 폭이 바뀌면 그 글을 다시 그 자리에 놓는다. { el, top: 머리 아래에서 떨어진 거리(px), part: 위로 지나간 부분의 비율 }
  var anchor = null, wideWas = document.documentElement.clientWidth;
  function markAnchor() {
    if (document.documentElement.clientWidth !== wideWas) return;   // 폭이 바뀐 뒤의 자리는 아래에서 되돌린 다음에 기억한다
    anchor = null;
    if (window.pageYOffset < 1) return;
    var head = headBottom(), x = main.getBoundingClientRect(), i, el, r;
    for (i = 8; i < 160; i += 16) {
      el = document.elementFromPoint(x.left + x.width / 2, head + i);
      if (!el || el === main || !main.contains(el) || el.closest('#mockHead')) continue;
      r = el.getBoundingClientRect();
      if (anchor && r.height >= anchor.h) continue;   // 여러 글을 담은 상자보다 글 하나가 정확하다
      anchor = { el: el, h: r.height, top: Math.max(0, r.top - head), part: r.top < head ? (head - r.top) / r.height : 0 };
    }
  }
  window.addEventListener('resize', function () {
    var w = document.documentElement.clientWidth;
    if (w === wideWas) return;   // 주소 막대나 키보드로 높이만 바뀐 것
    wideWas = w;
    var r = anchor && document.contains(anchor.el) && anchor.el.getBoundingClientRect();
    if (r && r.height) window.scrollTo(0, Math.max(0, Math.round(r.top + r.height * anchor.part + window.pageYOffset - headBottom() - anchor.top)));
  });
  window.addEventListener('pagehide', keepSpot);

  // ---------- 라우팅 ----------
  // navDepth: 이 사이트 안에서 몇 번 화면을 옮겨 왔는지(방문 기록마다 history.state.d에 적음). 앱으로 설치하면 브라우저의 뒤로 버튼이 없어
  // 위 막대에 뒤로 버튼을 두는데, 0이면 돌아갈 화면이 없으므로 처음 화면으로 간다
  var navDepth = 0;
  function route(e) {
    var h = location.hash.replace(/^#\/?/, ''), st = history.state || {};
    if (typeof st.d === 'number') navDepth = st.d;
    else if (shownHash === null) navDepth = fromSite() ? 1 : 0;
    else if (e && e.isTrusted) navDepth++;   // 링크를 눌러 새로 연 화면(바꿔 쓰기만 한 주소는 그대로)
    // 채점 전 모의고사에서 나갈 때 확인(답과 남은 시간은 저장되어 있어 이어 풀 수 있다)
    if (mock.ungraded()) {
      if (h !== 'pmock' && !confirm(mock.ungraded())) { history.replaceState(null, '', '#/pmock'); backToSpot(); return; }
      if (h === 'pmock') return;
    }
    if (mock.kind() && h !== mock.kind() && !mock.untouched()) {
      if (!confirm('모의고사를 풀고 있습니다. 지금까지 쓴 답과 남은 시간은 저장되어, 다시 모의고사에 들어오면 이어서 풀 수 있습니다.\n\n다른 화면으로 이동할까요?')) {
        history.replaceState(null, '', '#/' + mock.kind()); backToSpot();
        return;
      }
      mock.save(true);
    }
    mock.leave();
    menuMarked = false;   // 목차를 연 채 다른 방법(검색 등)으로 옮겼으면 그 칸은 popstate가 건너뛴다
    setSidebar(false);
    var first = shownHash === null;
    render(h);
    if (backBtn) backBtn.hidden = h === '' && navDepth === 0;
    // 처음 열거나 새로고침한 화면은 0으로 둔다. 새로고침이면 브라우저가 페이지를 다 불러온 뒤 적어 둔 자리로 되돌린다.
    // 링크로 새로 연 화면은 적어 둔 자리가 없어 맨 위. 랜덤 풀기에서 새로 뽑았을 때도 맨 위(keepSet). 앱에서 "이어 보기"는 보던 자리로
    var goY = resumeY, inSet = !!((history.state || {}).set || (history.state || {}).done); resumeY = null; resumeVer = '';
    if (history.scrollRestoration) history.scrollRestoration = inSet ? 'manual' : 'auto';   // 랜덤 풀기와 모의고사 결과는 새로고침해도 브라우저 대신 spotOf가 자리를 찾는다(방문 기록마다 따로 정해짐)
    window.scrollTo(0, goY !== null ? goY : first && !inSet ? 0 : spotOf(history.state || {}));
    if (seek && seek.hash === location.hash) goFound(seek);
    seek = null;
    main.focus({ preventScroll: true });
    if (!first) keepSpot();
  }
  function render(h) {
    shownHash = location.hash; shownDay = dayNo(Date.now()); shownVer = '';
    // 검색 결과가 아닌 화면으로 옮기면 지난 검색어를 지운다(휴대폰에서는 검색칸이 눌려 있어 다른 화면에서도 남은 검색어가 보였다). 쓰는 중이면 그대로
    var si = $('#searchInput');
    if (si && h.indexOf('search/') !== 0 && document.activeElement !== si) si.value = '';
    pageMarks = null;
    rebuildMine();
    if (h.indexOf('p/') === 0) renderPage(h.slice(2));
    else if (h === 'privacy') renderPrivacy();
    else if (h === 'changes') renderChanges();
    else if (h === 'move' && window.IPEMove) { IPEMove.render(main); renderSidebar(null); }
    else if (h === 'backup' && window.IPEMove) { IPEMove.backup(main); renderSidebar(null); }
    else if (h === 'mine' || h.indexOf('mine/') === 0) mineView.renderMine(h.slice(5));
    else if (h === 'wrong/print' || h.indexOf('wrong/print/') === 0) renderWrongPrint(h.slice(12));
    else if (h === 'wrong' || h.indexOf('wrong/') === 0) renderWrong(h.slice(6));
    else if (h === 'memo' || h.indexOf('memo/') === 0) renderMemo(h.slice(5));
    else if (h === 'mock') mock.renderMock(false);
    else if (h === 'practice' || h.indexOf('practice/') === 0) mock.renderPractice(h.slice(9));
    else if (h === 'pmock' && EXAM.pmock) mock.renderPMock(false);
    else if (EXAM.pmock && (h === 'drill' || h.indexOf('drill/') === 0)) mock.renderDrill(h.slice(6) || 'all');
    else if (h.indexOf('search/') === 0) { var q; try { q = decodeURIComponent(h.slice(7)); } catch (e) { q = h.slice(7); } renderSearch(q); }
    else renderHome();
    // 화면마다 다른 탭 제목(방문 기록·즐겨찾기에서 구분). 페이지는 번호까지
    var h1 = h === '' ? null : $('h1', main), pg = h.indexOf('p/') === 0 && pageById[h.slice(2)];
    document.title = (h1 && !$('.hero', main) ? (pg ? pg.code + ' ' : '') + h1.textContent + ' · ' : '') + EXAM.title;
    focusWide();
  }
  // 옆으로 넘치는 코드 상자와 표는 키보드(←/→)로도 밀 수 있게 초점을 받는다
  function focusWide() {
    main.querySelectorAll('pre.code, .table-wrap').forEach(function (p) {
      if (p.scrollWidth > p.clientWidth) { p.tabIndex = 0; p.setAttribute('role', 'group'); p.setAttribute('aria-label', (p.tagName === 'PRE' ? '코드' : '표') + '(옆으로 밀어 보기)'); }
      else { p.removeAttribute('tabindex'); p.removeAttribute('role'); p.removeAttribute('aria-label'); }
    });
  }
  main.addEventListener('click', function (e) {
    var c = e.target.closest('.copy-model');
    if (c) { copyText(trimCode(qById[c.closest('.q').getAttribute('data-qid')].item.model), '모범 코드를 복사했습니다.'); return; }
    var b = e.target.closest('.guess button'), q = b && b.closest('.q');
    if (!q) return;
    toggleGuess(b.parentNode, q.getAttribute('data-qid'));
    q.focus({ preventScroll: true });   // 누른 버튼이 사라지므로 문제로 초점을 옮긴다(Enter는 다음 문제)
  });
  ['click', 'submit'].forEach(function (t) { main.addEventListener(t, function () { setTimeout(focusWide, 0); }); });   // 해설 속 코드
  window.addEventListener('resize', function () { clearTimeout(wideTimer); wideTimer = setTimeout(focusWide, 200); });
  var wideTimer = null;
  // 앞사람이 쓰던 글을 지우고 화면을 지금 기록으로 다시 그린다(고른 답, 오답, 올린 문제가 남아 보이지 않게)
  function wipeView() {
    mineView.clearNotes();
    if (mock.kind()) return;
    var y = window.pageYOffset;
    render(location.hash.replace(/^#\/?/, '')); window.scrollTo(0, y);
  }
  // 다른 기기의 기록을 받아 왔을 때: 문제를 풀던 화면은 그대로 두고, 목록 화면만 다시 그린다.
  function softRefresh() {
    rebuildMine();
    updateWrongCount();
    if (ownerGone) { ownerGone = false; wipeView(); return; }
    if (mock.kind()) {
      // 아직 손대지 않은 새 모의고사를 보고 있는데 다른 기기에서 풀던 것이 도착하면 그것을 이어서 푼다
      if (mock.untouched() && state.drafts[mock.kind()]) { if (mock.kind() === 'mock') mock.renderMock(false); else mock.renderPMock(false); toast('다른 기기에서 풀던 모의고사를 불러왔습니다.'); }
      return;
    }
    var h = location.hash.replace(/^#\/?/, '');
    // 오답노트·문제 화면은 푸는 중일 수 있어 다시 그리지 않는다(오답 수 배지만 바뀜, 다음에 들어올 때 반영)
    if (h === '' || h === 'privacy') { var y = window.pageYOffset; render(h); window.scrollTo(0, y); }
  }
  // 같은 브라우저의 다른 탭에서 기록이 바뀌면 이 탭도 따라간다(안 그러면 이 탭이 저장할 때 덮어씀)
  window.addEventListener('storage', function (e) { if (e.key === KEY) { swapState(load()); softRefresh(); warnBroken(); } });
  // 멈춰 있던 화면(뒤로 가기로 되살아남, 뒤에 있던 탭)은 그 알림을 못 받았을 수 있어, 돌아오면 저장된 기록과 견주어 다르면 다시 읽는다
  function reread() {
    if (saveBad) return;   // 저장하지 못한 기록은 이 탭에만 있다
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw || JSON.stringify(normalize(JSON.parse(raw))) === JSON.stringify(state)) return;
    } catch (e) { return; }
    swapState(load()); softRefresh();
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) reread(); });
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', function (e) {
    popped = true;
    var st = e.state || {};
    if (sidebar.classList.contains('open')) { if (!st.menu) { menuMarked = false; setSidebar(false); } }
    else if (st.menu) history.back();   // 목차를 연 채 다른 화면으로 옮겨 남은 칸: 건너뛴다
  });
  // 목차를 연 채 링크를 누르면 목차 칸을 그 화면으로 바꾼다(새 칸을 쌓지 않음)
  document.addEventListener('click', function (e) {
    if (!menuMarked || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    e.preventDefault(); menuMarked = false;
    if (href.charAt(0) === '#') { history.replaceState({ d: navDepth + 1 }, '', href); route(); }
    else location.replace(a.href);
  });
  window.addEventListener('beforeunload', function (e) { if ((mock.kind() && !mock.untouched()) || mock.ungraded()) { mock.save(false); e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('pagehide', function () { mock.save(false); saveLast(); });
  // 다른 앱으로 가거나 화면을 끄면 풀던 모의고사를 저장한다(로그인했으면 assets/sync.js가 곧바로 계정에 보냄 — 이 리스너가 먼저 등록되어 먼저 실행됨)
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { mock.save(true); saveLast(); }   // 앱은 숨긴 뒤 그대로 닫히기도 한다
    else {
      reread();
      mock.tick();   // 돌아오면 바로 남은 시간을 고치고, 떠난 사이 끝났으면 제출한다
      // 켜 둔 처음 화면으로 다음 날 돌아오면 D-day와 오늘 복습을 다시 센다(시험 날짜를 고르는 중이면 그대로)
      if (shownDay !== dayNo(Date.now()) && location.hash.replace(/^#\/?/, '') === '' && $('#ddayForm', main) && $('#ddayForm', main).hidden) softRefresh();
    }
  });
  $('#searchForm').onsubmit = function (e) {
    e.preventDefault();
    var v = $('#searchInput').value.trim();
    if (v) location.hash = '#/search/' + encodeURIComponent(v);
  };
  menuBtn.onclick = function () { setSidebar(!sidebar.classList.contains('open')); };
  backdrop.onclick = function () { setSidebar(false); };

  // ---------- 오프라인 사용(PWA) ----------
  // 웹에 게시된 경우(http/https)에만 서비스 워커를 등록한다. 파일로 열면 건너뛴다.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    // 서비스 워커가 뒤에서 받은 파일이 지금 화면과 다르면(새로 게시됨) 새로고침을 권한다.
    var updateShown = false;
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (!e.data || e.data.type !== 'updated' || updateShown) return;
      updateShown = true;
      toast('새 버전이 게시되었습니다.', 0, { label: '새로고침', fn: function () { if (!reloadApp()) updateShown = false; } });
    });
  }

  updateWrongCount();
  renderFoot();
  route();
  offerResume();
  announceVersion();
  warnBroken();
})();
