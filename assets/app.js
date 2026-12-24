(function () {
  'use strict';

  // ---------- 저장소 ----------
  // state.done   : { 페이지id: 완료 시각 }
  // state.wrong  : { 문제id: { t: 마지막으로 틀린 시각 } }  — 오답노트
  // state.stats  : { 문제id: { c: 맞힌 횟수, w: 틀린 횟수, s: 연속 정답, t: 마지막 풀이 시각 } }
  // state.mocks  : [ { t, avg, pass, s: [과목별 점수], used: 걸린 초 } ]  — 모의고사 기록(최근 50회)
  // state.del    : { '종류:키': 지운 시각 } — 지운 기록(기기 간 동기화 때 다른 기기에서 되살아나지 않게). 'mocks'는 그 시각 이전 모의고사 기록 전체 삭제
  // state.custom : { 내문제id: { t, set, sub, pg, type:'mc'|'short', q, o[], a, my, ans[], myText, e, code } } (pg: 연결한 세부항목 페이지 id, 없을 수 있음) — 다른 CBT에서 틀려 직접 올린 문제(#/mine).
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
  function checksHTML(it) {
    return '<fieldset class="checks"><legend>체크리스트 · 내 코드가 해낸 것을 고르세요</legend>' + it.checks.map(function (c) {
        return '<label class="chk-item"><input type="checkbox" data-pts="' + c.pts + '"> <span>' + c.t + '</span> <span class="pts">' + c.pts + '점</span></label>';
      }).join('') + '</fieldset>' +
      '<p class="muted">실제 시험은 제출한 파일의 평가지표로 채점합니다. 이 체크리스트는 연습용 기준입니다.</p>' +
      '<div class="self"><b class="proj-score">0 / ' + projTotal(it) + '점</b> <button type="button" class="btn primary proj-rec">점수 기록</button></div><div class="proj-note"></div>';
  }
  function bindChecks(root, it, onRecord) {
    var boxes = root.querySelectorAll('.checks input');
    var sum = function () { return Array.prototype.reduce.call(boxes, function (n, b) { return n + (b.checked ? +b.getAttribute('data-pts') : 0); }, 0); };
    boxes.forEach(function (b) { b.onchange = function () { root.querySelector('.proj-score').textContent = sum() + ' / ' + projTotal(it) + '점'; }; });
    root.querySelector('.proj-rec').onclick = function () { onRecord(sum()); };
  }
  function bindColab(root, it) {
    var b = root.querySelector('.colab');
    if (b) b.onclick = function () { copyText(colabCode(it.files), '복사했습니다. Colab의 코드 칸에 붙여 넣고 실행하세요.'); };
  }
  function shortHint(it) { return IPEGrade.isOutput(it) ? '출력된 그대로, 띄어쓰기까지 입력' : '답을 입력하세요'; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // 보기를 보여 줄 순서. 숫자 보기는 크기순(assets/grade.js), 나머지는 섞는다. 내가 올린 문제의 숫자 보기는 적은 순서 그대로(it.mine)
  function fixedOrder(it) {
    var od = IPEGrade.order(it.o);
    return od && it.mine ? it.o.map(function (_, i) { return i; }) : od;
  }
  function optionOrder(it) { return fixedOrder(it) || shuffle(it.o.map(function (_, i) { return i; })); }
  var norm = IPEGrade.norm;   // 약술형 키워드 비교용. 단답 채점은 IPEGrade.short
  function strip(html) { return prep(html).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' '); }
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
  function mineItem(c) {
    if (c.type === 'short') {
      return { type: 'short', q: brText(c.q), ans: c.ans, code: c.code,
        e: (c.myText ? '<p class="muted">CBT에서 쓴 답: ' + esc(c.myText) + '</p>' : '') + brText(c.e) };
    }
    return { mine: true, q: brText(c.q), o: c.o.map(esc), a: c.a - 1, code: c.code,
      e: (c.my ? '<p class="muted">CBT에서 고른 답: ' + esc(c.o[c.my - 1]) + '</p>' : '') + brText(c.e) };
  }
  function rebuildMine() {
    Object.keys(qById).forEach(function (k) { if (k.indexOf('c:') === 0) delete qById[k]; });
    Object.keys(state.custom).forEach(function (id) {
      var c = state.custom[id];
      if (c && c.q) qById['c:' + id] = { page: minePage(c), item: mineItem(c), index: c.t || 0, mine: id, pg: pageOf(c.pg) ? c.pg : '' };
    });
  }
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
    return wrongNoteText(qid, ok, how) + (ok ? guessHTML(qid) : '');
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
  function setSidebar(open) {
    sidebar.classList.toggle('open', open);
    backdrop.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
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
      (EXAM.pmock ? '<li><a href="#/pmock">실기 모의고사 (' + PMOCK_N + '문제)</a></li><li><a href="#/drill">실기 랜덤 20문제</a></li>' : '') + '<li><a href="#/memo">시험 직전 요약</a></li><li><a href="#/wrong">오답노트</a></li><li><a href="#/wrong/print">오답노트 인쇄·PDF</a></li><li><a href="#/mine">내 문제 올리기 (CBT 오답)</a></li><li><a href="#/backup">기록 백업·불러오기</a></li><li><a href="#/">처음 화면 · 진도·통계</a></li><li><a href="#/changes">변경 내역</a></li></ul></div></details></section>';
    sidebar.innerHTML = html;
    var act = sidebar.querySelector('a.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
  }
  function updateWrongCount() { $('#wrongCount').textContent = allWrong().length; if (pageMarks) pageMarks(); }
  var pageMarks = null;   // 개념 페이지를 보고 있으면 연습문제의 풀이 상태(배지·개수)를 다시 그리는 함수

  // ---------- 문제 렌더링 ----------
  // opts.instant: 즉시 채점(학습용). false면 모의고사(선택만).
  // opts.orders: { qid: [보기 순서] } — 모의고사 이어 풀기처럼 보기 순서를 고정해야 할 때
  var KBD_HINT = '<span class="kbd-hint">키보드: 1~4 보기 선택 · Enter 또는 J 다음 문제 · K 이전 문제</span>';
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
        // 제1·3유형: 코드를 실행해 얻은 값을 소문항마다 적는다(assets/grade.js로 채점)
        body = filesHTML(it) + '<form class="task">' + it.parts.map(function (p, j) {
          return '<label class="part"><span class="part-q"><b>(' + (j + 1) + ')</b> ' + p.q + '</span><input type="text" data-j="' + j + '" aria-label="(' + (j + 1) + ') 답" placeholder="' + (p.kind === 'num' ? '숫자로 입력' : '답을 입력하세요') + '" autocomplete="off" autocapitalize="off" spellcheck="false"></label>';
        }).join('') + '<div class="task-btns"><button class="btn primary" type="submit">채점</button><button class="btn reveal" type="button">정답 보기</button></div></form>';
      } else if (it.type === 'project') {
        // 제2유형: 모형을 만들어 예측 파일을 내는 문제. 모범 코드와 체크리스트로 직접 채점한다
        body = filesHTML(it) + '<form class="project"><p class="muted">정답 파일 <a href="files/' + esc(it.answer) + '" download>' + esc(it.answer) + '</a>: 예측 파일을 만든 뒤 이 파일과 비교해 평가지표를 계산해 보세요. 체크리스트 ' + projTotal(it) + '점 중 ' + projPass(it) + '점 이상이면 맞힌 문제로 기록합니다.</p>' +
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
  function bindQuiz(root, opts) {
    root.querySelectorAll('.q').forEach(function (qEl) {
      var qid = qEl.getAttribute('data-qid');
      var it = qById[qid].item;
      var ex = qEl.querySelector('.explain');
      bindColab(qEl, it);
      // 스스로 채점 버튼: 이번에 이미 기록했으면(자동 채점이나 앞의 직접 채점) 되돌리고 다시 기록한다.
      // last: 이번 기록을 하기 전의 상태. '정답 보기'를 눌러도 남겨 두어 한 번 푼 것이 두 번 기록되지 않게 한다
      var last = null;
      var selfButtons = function () {
        ex.querySelectorAll('[data-self]').forEach(function (b) {
          b.onclick = function () {
            var self = b.getAttribute('data-self') === '1';
            if (last) restore(qid, last); else last = snapshot(qid);
            var how = record(qid, self);
            b.parentNode.innerHTML = (self ? '맞힌 문제로 기록했습니다.' : '틀린 문제로 기록했습니다.') + wrongNote(qid, self, how);
          };
        });
      };
      if (it.type === 'short') {
        var form = qEl.querySelector('form'), input = form.querySelector('input');
        var show = function (verdict, note) {
          ex.hidden = false;
          ex.innerHTML = (verdict === null ? '' : '<span class="verdict ' + (verdict ? 'ok">정답' : 'bad">오답') + '</span>') +
            '<b>정답:</b> ' + esc(it.ans[0]) + (it.ans.length > 1 ? ' <span class="muted">(인정: ' + esc(it.ans.slice(1).join(', ')) + ')</span>' : '') +
            (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + (note || '') +
            (verdict === true ? '' : '<div class="self">' + (verdict === null ? '내 답과 비교해 직접 채점하세요.' : '채점 결과가 실제와 다르면 직접 고르세요.') +
              ' <button type="button" class="btn" data-self="1">맞혔음</button><button type="button" class="btn" data-self="0">틀렸음</button></div>');
        };
        form.onsubmit = function (e) {
          e.preventDefault();
          if (!input.value.trim()) { input.focus(); return; }
          var ok = IPEGrade.short(it, input.value);
          input.className = ok ? 'correct' : 'wrong';
          last = snapshot(qid);
          var how = record(qid, ok);
          show(ok, wrongNote(qid, ok, how));
          selfButtons();
        };
        form.querySelector('.reveal').onclick = function () { show(null); selfButtons(); };
      } else if (it.type === 'essay') {
        // 약술형: 자동 채점은 하지 않고, 핵심 키워드 포함 여부를 보여준 뒤 스스로 채점한다.
        // keys 항목의 '|'는 같은 뜻의 다른 표기(예: '원자성|Atomicity').
        var eform = qEl.querySelector('form'), ta = eform.querySelector('textarea');
        eform.onsubmit = function (e) {
          e.preventDefault();
          var mine = norm(ta.value), hit = 0;
          var keys = (it.keys || []).map(function (k) {
            var ok = mine && k.split('|').some(function (alt) { return mine.indexOf(norm(alt)) >= 0; });
            if (ok) hit++;
            return '<li class="' + (ok ? 'hit' : 'miss') + '">' + (ok ? '✓ ' : '· ') + esc(k.split('|')[0]) + '</li>';
          });
          ex.hidden = false;
          ex.innerHTML = (keys.length ? '<div><b>핵심 키워드</b> ' + (mine ? hit + ' / ' + keys.length + '개 포함' : '') + '</div><ul class="keys">' + keys.join('') + '</ul>' : '') +
            '<div class="model"><b>모범 답안</b><p>' + prep(it.model) + '</p></div>' +
            (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') +
            '<div class="self">키워드와 문장을 비교해 직접 채점하세요. <button type="button" class="btn" data-self="1">맞혔음</button><button type="button" class="btn" data-self="0">틀렸음</button></div>';
          last = null; selfButtons();   // 답안을 다시 비교하면 새로 푼 것으로 본다
        };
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
              return '<li class="' + (r === true ? 'hit' : r === false ? 'miss' : '') + '"><b>(' + (j + 1) + ')</b> 정답 ' + esc(p.ans[0]) +
                (p.ans.length > 1 ? ' <span class="muted">(인정: ' + esc(p.ans.slice(1).join(', ')) + ')</span>' : '') +
                (p.tol ? ' <span class="muted">(±' + p.tol + '까지 인정)</span>' : '') +
                (r === true ? ' · 맞음' : r === false ? ' · 내 답 ' + (mine ? esc(mine) : '(빈칸)') : '') + '</li>';
            }).join('') + '</ul>' +
            modelHTML(it) +
            (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + (note || '') +
            (verdict === true ? '' : '<div class="self">' + (verdict === null ? '내 답과 비교해 직접 채점하세요.' : '채점 결과가 실제와 다르면 직접 고르세요.') +
              ' <button type="button" class="btn" data-self="1">맞혔음</button><button type="button" class="btn" data-self="0">틀렸음</button></div>');
        };
        tform.onsubmit = function (e) {
          e.preventDefault();
          var filled = Array.prototype.filter.call(ins, function (inp) { return inp.value.trim(); });
          if (!filled.length) { ins[0].focus(); return; }
          var results = it.parts.map(function (p, j) { return IPEGrade.part(p, ins[j].value); });
          ins.forEach(function (inp, j) { inp.className = results[j] ? 'correct' : 'wrong'; });
          var ok = results.every(Boolean);
          last = snapshot(qid);
          var how = record(qid, ok);
          tshow(results, ok, wrongNote(qid, ok, how));
          selfButtons();
        };
        tform.querySelector('.reveal').onclick = function () { tshow(null, null); selfButtons(); };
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
            var how = record(qid, ok);
            ex.querySelector('.proj-note').innerHTML = '<p>' + got + '점으로 ' + (ok ? '맞힌' : '틀린') + ' 문제로 기록했습니다(' + pass + '점 이상이면 맞힘).</p>' + wrongNote(qid, ok, how);
          });
        };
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
            var ok = pick === it.a;
            var how = record(qid, ok);
            reveal(qEl, it, pick, wrongNote(qid, ok, how));
          };
        });
      }
    });
  }
  function reveal(qEl, it, pick, note) {
    var btns = qEl.querySelectorAll('.opts button');
    btns.forEach(function (x) {
      var i = +x.getAttribute('data-i');   // 원래 보기 인덱스(화면 위치와 다를 수 있음)
      x.disabled = true; x.classList.remove('picked');
      if (i === it.a) x.classList.add('correct');
      else if (i === pick) x.classList.add('wrong');
    });
    var ex = qEl.querySelector('.explain');
    ex.hidden = false;
    var ok = pick === it.a;
    ex.innerHTML = '<span class="verdict ' + (ok ? 'ok">정답' : 'bad">' + (pick == null ? '미응답' : '오답')) + '</span>정답은 ' + '①②③④⑤'[(qEl.getAttribute('data-order') || '').split(',').indexOf(String(it.a))] +
      (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + (note || '');
  }
  function entriesOf(page) { return (page.sub.quiz || []).map(function (item, i) { return { qid: page.id + '#' + i, item: item, page: page }; }); }

  // ---------- 화면들 ----------
  var main = $('#main');
  var timerId = null;
  var PRACTICE_N = 20, WEAK_MAX = 5;   // 필기 랜덤 문제 수 · 약한 세부항목을 몇 개까지 볼지
  var mockLive = false;   // 채점 전 모의고사 화면에 있으면 그 경로('mock' 필기 · 'pmock' 실기)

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
    IPE.subjects.forEach(function (s) {
      var total = 0, tried = 0, c = 0, w = 0;
      subjectPages(s).forEach(function (p) {
        entriesOf(p).forEach(function (en) {
          total++;
          var st = state.stats[en.qid];
          if (st) { tried++; c += st.c; w += st.w; }
        });
      });
      if (tried) any = true;
      var acc = c + w ? Math.round(c / (c + w) * 100) : null;
      rows += '<tr><td>' + subjectName(s) + ' ' + esc(s.title) + '</td><td>' + tried + ' / ' + total + '</td><td>' +
        (acc === null ? '<span class="muted">-</span>' : '<span class="acc"><i style="width:' + acc + '%"></i></span> ' + acc + '%') + '</td></tr>';
    });
    // 내가 올린 문제: 따로 한 줄(사이트 문제 수와 섞지 않음)
    var mineSt = { total: 0, tried: 0, c: 0, w: 0 };
    Object.keys(qById).forEach(function (k) {
      var x = qById[k]; if (!x.mine) return;
      mineSt.total++;
      var st = state.stats[k];
      if (!st) return;
      mineSt.tried++; mineSt.c += st.c; mineSt.w += st.w; any = true;
    });
    if (mineSt.total) {
      var macc = mineSt.c + mineSt.w ? Math.round(mineSt.c / (mineSt.c + mineSt.w) * 100) : null;
      rows += '<tr><td><a href="#/mine">내가 올린 문제</a></td><td>' + mineSt.tried + ' / ' + mineSt.total + '</td><td>' +
        (macc === null ? '<span class="muted">-</span>' : '<span class="acc"><i style="width:' + macc + '%"></i></span> ' + macc + '%') + '</td></tr>';
    }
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
  // EXAM.schedules: 공고된 회차 { name, kind, v: 시험일(기간이면 첫날), end: 기간의 마지막 날 }. 오늘 이후 것만 버튼으로 보여 준다
  var SCHEDULES = EXAM.schedules || [];
  function dayText(ymd) { var p = ymd.split('-'); return +p[1] + '.' + +p[2] + '(' + '일월화수목금토'[new Date(+p[0], +p[1] - 1, +p[2]).getDay()] + ')'; }
  function roundsHTML() {
    var list = SCHEDULES.filter(function (s) { return dayDiff(s.v) >= 0; });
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
      html += '<div class="dday-main"><b class="dday-n">' + (n > 0 ? 'D-' + n : n === 0 ? 'D-DAY' : '지남') + '</b><span>' + esc(ex.kind || '필기') + ' 시험 ' + v.replace(/-/g, '.') + ' (' + wd + ')' +
        (n < 0 ? ' · 다음 시험일을 정해 주세요' : n === 0 ? ' · 오늘 시험입니다. 잘 보세요!' : '') + '</span></div>' +
        (term ? '<div class="dday-sub">' + esc(term.name) + ' 기간(' + dayText(term.v) + '~' + dayText(term.end) + ')의 첫날입니다. 시험 볼 날을 정했으면 바꿔 주세요.</div>' : '');
      // 실기 시험이면 실기 모의고사, 필기면 필기 모의고사 추이를 보여 준다
      var pr = ex.kind === '실기', ms = (pr ? state.pmocks : state.mocks).map(function (m) { return pr ? m.score : m.avg; });
      var mean = function (a) { return Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length); };
      if (ms.length) {
        var last3 = ms.slice(-3), avg = mean(last3);
        var prev = ms.slice(-6, -3), pavg = prev.length ? mean(prev) : null;
        html += '<div class="dday-sub">최근 ' + (pr ? '실기 ' : '') + '모의고사 ' + last3.length + '회 평균 <b>' + avg + '점</b>' + (pavg !== null ? ' (그 전 ' + prev.length + '회 ' + pavg + '점, ' + (avg - pavg >= 0 ? '+' : '') + (avg - pavg) + ')' : '') +
          (avg >= 60 ? ' · 합격선 위' : ' · 합격선(60점)까지 ' + (60 - avg) + '점') + '</div>';
      } else if (!pr || EXAM.pmock) html += '<div class="dday-sub">아직 ' + (pr ? '실기 ' : '') + '모의고사 기록이 없습니다. <a href="#/' + (pr ? 'pmock' : 'mock') + '">' + (pr ? '실기 ' : '') + '모의고사 풀기</a></div>';
      if (n >= 0 && n <= 14) html += '<div class="dday-sub"><a href="#/memo">시험 직전 요약</a>에서 외울 것과 헷갈리는 점만 모아 볼 수 있습니다.</div>';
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
      .concat(EXAM.pmock ? [['pmock', '실기 모의고사', PMOCK_N + '문제 · ' + hourText(EXAM.pmock.minutes)], ['drill', '실기 랜덤', '20문제씩 바로 채점']] : []);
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
        updateWrongCount(); route();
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

  function renderPage(id) {
    var p = pageById[id];
    if (!p) { main.innerHTML = '<div class="empty">없는 페이지입니다. <a href="#/">처음 화면으로</a></div>'; renderSidebar(null); return; }
    var idx = pages.indexOf(p), prev = pages[idx - 1], next = pages[idx + 1];
    var s = p.subject, entries = entriesOf(p);
    var crumb = (s.kind === 'written' ? s.no + '과목 ' : '') + esc(s.title) + ' › ' + esc(p.major.title);
    var html = '<article class="page"><div class="crumb"><span class="code">' + esc(p.code) + '</span>' + crumb + '</div>' +
      '<h1>' + esc(p.sub.title) + '</h1>' + (p.sub.lead ? '<p class="lead">' + p.sub.lead + '</p>' : '') +
      ((p.sub.topics || []).length ? '<ul class="topics" aria-label="세세항목">' + p.sub.topics.map(function (t, i) { return '<li><a href="#" data-t="' + i + '">' + esc(t) + '</a></li>'; }).join('') + '</ul>' : '') +
      '<div class="content">' + prep(p.sub.html) + '</div>';
    if (entries.length) {
      html += '<section class="quiz"><h2>연습문제</h2><p>' + entries.length + '문제. 선택하면 바로 채점되고 틀린 문제는 오답노트에 모입니다. ' + KBD_HINT + '</p>' +
        '<div class="q-filter" id="qFilter"><span id="qDone"></span><div class="chips" role="group" aria-label="보여 줄 문제"></div></div><div class="empty" id="qEmpty" hidden>해당하는 문제가 없습니다.</div>' +
        quizHTML(entries, { instant: true }) + '</section>';
    }
    html += '<div class="done-bar"><span>' + (state.done[id] ? '이 페이지를 다 봤다고 표시했습니다.' : '다 읽었으면 완료로 표시하세요.') + '</span><button class="btn ' + (state.done[id] ? '' : 'primary') + '" id="doneBtn" type="button">' + (state.done[id] ? '완료 취소' : '학습 완료') + '</button></div>' +
      '<nav class="pager" aria-label="이전·다음 페이지">' + (prev ? '<a href="#/p/' + prev.id + '"><small>이전</small>' + esc(prev.code + ' ' + prev.sub.title) + '</a>' : '<span></span>') +
      (next ? '<a href="#/p/' + next.id + '" style="text-align:right"><small>다음</small>' + esc(next.code + ' ' + next.sub.title) + '</a>' : '') + '</nav></article>';
    main.innerHTML = html;
    var heads = main.querySelectorAll('.content > h2');
    main.querySelectorAll('.topics a').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); var h = heads[+a.getAttribute('data-t')]; if (h) h.scrollIntoView({ behavior: 'smooth' }); };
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
  function renderWrong(filter) {
    var all = allWrong();
    var ids = sortedWrong(filter, true), due = filter === 'due';
    var dueN = dueWrong().length;
    var html = '<article class="page"><h1>오답노트' + (wrongTitle(filter) ? ' · ' + wrongTitle(filter) : '') + '</h1>' +
      (due ? '<p class="note resume">복습할 날이 된 오답을 오래된 순서로 최대 ' + REVIEW_MAX + '문제 보여 줍니다' + (dueN > REVIEW_MAX ? ' (남은 문제 ' + dueN + '개)' : '') + '. 틀린 문제는 다음 날, 맞힌 문제는 ' + REVIEW_STEPS.slice(1).join('일, ') + '일 뒤로 간격을 늘려 다시 나옵니다. 풀면 목록에서 빠지고, 다음에 들어오면 다음 문제가 나옵니다.</p>' : '') +
      '<p class="lead">틀린 문제가 모입니다. 다시 풀어서 <b>서로 다른 날에 연속 ' + STREAK_OUT + '번 맞히면 자동으로 빠지고</b>, 확실히 알게 된 문제는 "오답노트에서 빼기"로 바로 뺄 수 있습니다. ' + KBD_HINT + '</p>';
    if (!all.length) { main.innerHTML = html + '<div class="empty">아직 틀린 문제가 없습니다. 페이지 끝의 연습문제나 모의고사를 풀면 여기에 쌓입니다. 다른 CBT에서 틀린 문제는 <a href="#/mine">내 문제 올리기</a>로 넣을 수 있습니다.</div></article>'; renderSidebar(null); return; }
    html += wrongChips(filter) + '<p class="tools">' + sortHTML('wrongSort', filter) +
      (wrongSort === 'shuffle' ? '<button class="btn" type="button" id="wrongReshuffle">다시 섞기</button>' : '') + '<a class="btn" href="#/wrong/print' + (filter ? '/' + filter : '') + '">인쇄·PDF</a><a class="btn" href="#/mine">CBT 오답 올리기</a></p>';
    if (!ids.length) { main.innerHTML = html + '<div class="empty">' + (due ? '오늘 복습할 오답이 없습니다. ' + nextReviewText(all) : '이 과목에는 틀린 문제가 없습니다.') + '</div></article>'; }
    else {
      var entries = ids.map(function (k) { var x = qById[k]; return { qid: k, item: x.item, page: x.page }; });
      main.innerHTML = html + '<section class="quiz" style="margin-top:0"></section></article>';
      showWrong(entries, 0, filter);
    }
    $('#wrongSort').onchange = function () { wrongSort = this.value; renderWrong(filter); };
    if ($('#wrongReshuffle')) $('#wrongReshuffle').onclick = function () { renderWrong(filter); };
    renderSidebar(null);
  }
  // entries의 from번째부터 WRONG_PAGE문제를 목록 끝에 붙인다. 앞에서 푼 문제는 다시 그리지 않아 채점 결과가 남는다
  function showWrong(entries, from, filter) {
    var box = document.createElement('div'), to = Math.min(from + WRONG_PAGE, entries.length);
    box.innerHTML = quizHTML(entries.slice(from, to), { instant: true, showSource: true, from: from });
    box.querySelectorAll('.q').forEach(function (qEl) {
      var qid = qEl.getAttribute('data-qid'), x = qById[qid], page = x.page, st = state.stats[qid] || { w: 1, s: 0 };
      var bar = document.createElement('div');
      bar.className = 'wrong-bar';
      bar.innerHTML = '<span class="muted">' + wrongTimes(qid).replace(/\d$/, '$&회') + ' · ' + streakText(qid) + '</span><button class="btn ok" type="button">오답노트에서 빼기</button>' + (x.mine ? '<a class="btn" href="#/mine/edit/' + x.mine + '">문제 고치기</a>' + (x.pg ? '<a class="btn" href="#/p/' + x.pg + '">개념 다시 보기</a>' : '') : '<a class="btn" href="#/p/' + page.id + '">개념 다시 보기</a>');
      bar.querySelector('.btn.ok').onclick = function () {
        unsetItem('wrong', qid); save(); updateWrongCount(); qEl.remove();
        // 보이던 문제를 다 뺐으면 남은 문제나 빈 안내를 다시 그린다
        if (!main.querySelector('.q')) { renderWrong(filter); main.focus({ preventScroll: true }); }
        else $('.drill-areas', main).parentNode.outerHTML = wrongChips(filter);
      };
      qEl.appendChild(bar);
    });
    bindQuiz(box, { instant: true });
    if (to < entries.length) {
      var more = document.createElement('button');
      more.type = 'button'; more.id = 'moreWrong'; more.className = 'btn';
      more.textContent = '더 보기 (남은 ' + (entries.length - to) + '문제)';
      more.onclick = function () { more.remove(); var q = showWrong(entries, to, filter); setCur(q); q.focus({ preventScroll: true }); };   // 답칸이 아니라 문제에 초점을 둔다(휴대폰 자판이 올라오지 않게)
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
      if (it.type === 'task') return it.parts.map(function (p, j) { return '(' + (j + 1) + ') ' + esc(p.ans[0]) + (p.tol ? ' <span class="muted">(±' + p.tol + ')</span>' : ''); }).join(' · ');
      if (it.type === 'project') return '<span class="muted">체크리스트</span> ' + projTotal(it) + '점 중 ' + projPass(it) + '점 이상';
      return '①②③④⑤'[printOrder(it).indexOf(it.a)] + ' ' + it.o[it.a];
    };
    var items = ids.map(function (k, n) {
      var x = qById[k], it = x.item, st = state.stats[k] || { w: 1 };
      var body = it.o ? '<ol class="ps-opts">' + printOrder(it).map(function (i, pos) { return '<li' + (i === it.a ? ' class="ps-correct"' : '') + '><span class="on">' + '①②③④⑤'[pos] + '</span> ' + it.o[i] + '</li>'; }).join('') + '</ol>'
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

  // ---------- 모의고사 ----------
  // 풀던 모의고사는 state.drafts에 저장해 두고(문항·보기 순서·선택·표시·남은 시간), 다시 들어오면 이어서 푼다.
  // 답을 고르거나 쓸 때는 save()로 저장해 로그인한 경우 다른 기기에도 보내고, 남은 시간은 15초마다 이 기기에만 저장한다
  // (매초 보내면 동기화가 끝없이 미뤄지므로). 화면을 떠나거나 창을 닫을 때도 저장한다.
  var MOCK_MS = EXAM.mock.minutes * 60000, PMOCK_MS = EXAM.pmock ? EXAM.pmock.minutes * 60000 : 0;
  var live = null;   // 풀고 있는 모의고사 { kind, d }
  function getDraft(kind) { var d = state.drafts[kind]; return d ? JSON.parse(JSON.stringify(d)) : null; }
  // u는 늘 앞으로만 간다: 시계가 빠른 다른 기기에서 받은 draft라도 이어서 저장하거나 지운 것이 이기도록
  function putDraft(kind, d, push) {
    var cur = state.drafts[kind], del = state.del['drafts:' + kind] || 0;
    d.u = Math.max(Date.now(), (d.u || 0) + 1, ((cur && cur.u) || 0) + 1, del + 1); setItem('drafts', kind, d);
    if (push) save(); else saveLocal();
  }
  // 화면을 열기만 하고 아직 아무것도 고르거나 쓰지 않은 새 모의고사는 저장하지 않는다.
  // 저장하면 다른 기기에서 풀던 모의고사(아직 못 받은 것)를 빈 답안이 덮어쓰기 때문. 그 사이 받으면 softRefresh가 그것으로 바꾼다.
  function untouched() { return !!live && !live.d.u && !live.touched; }
  // 화면이 가려지면 브라우저가 타이머를 늦추거나 멈추므로, 남은 시간은 종료 시각(live.end)으로 다시 계산한다
  function syncLeft() { if (live && live.end) live.d.left = Math.max(0, live.end - Date.now()); }
  function saveLive(push) { if (mockLive && live && !untouched()) { syncLeft(); putDraft(live.kind, live.d, push); } }
  // 저장된 모의고사가 없어 새로 만들었을 때: 직접 '새로 시작'을 눌렀으면 저장, 그냥 열었으면 계정에 풀던 것이 있는지 확인
  function beginDraft(kind, d, fresh) {
    if (fresh) putDraft(kind, d, true);
    else if (window.IPEStore && window.IPEStore.syncNow) window.IPEStore.syncNow();
  }
  function dropDraft(kind) {
    var d = state.drafts[kind]; if (!d) return;
    unsetItem('drafts', kind);
    state.del['drafts:' + kind] = Math.max(state.del['drafts:' + kind], (d.u || 0) + 1);
  }
  function clearDraft() { dropDraft('mock'); dropDraft('pmock'); dropLegacyDraft(); }
  function hourText(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + '시간' : '') + (h && m ? ' ' : '') + (m ? m + '분' : ''); }
  // 남은 시간 타이머(창을 닫으면 그 시점에서 멈춤). 15초마다 이 기기에 저장
  function startTimer(d, onEnd) {
    var n = 0;
    live.end = Date.now() + d.left;
    live.tick = function () {
      var t = $('#timer'); if (!t) { clearInterval(timerId); return; }
      syncLeft();
      t.textContent = mmss(d.left);
      t.classList.toggle('low', d.left < 10 * 60 * 1000);
      if (!d.left) { clearInterval(timerId); onEnd(); }
    };
    clearInterval(timerId);
    timerId = setInterval(function () { if (++n % 15 === 0) saveLive(false); live.tick(); }, 1000);
  }
  // 번호판 칸: 색만으로 구분하지 않도록 화면 읽기 프로그램용 설명을 붙인다
  function gridMark(b, done, flag) {
    b.className = (done ? 'g-done' : '') + (flag ? ' g-flag' : '');
    b.setAttribute('aria-label', b.textContent + '번, ' + (done ? '답함' : '안 푼 문제') + (flag ? ', 다시 볼 문제' : ''));
  }
  // 문항 필터(모의고사 #mockFilter, 개념 페이지 #qFilter). box: 칩을 넣을 곳, empty: 해당하는 문항이 없을 때 보일 안내
  // 모의고사는 채점 전에는 안 푼 문제·다시 볼 문제, 채점 뒤에는 틀린 문제·직접 채점 남은 문제만 볼 수 있다.
  // kinds는 [id, 이름, 해당하는지(문제 id)]의 목록. 고른 뒤 답을 쓰거나 채점해도 보던 문항은 그대로 두고 개수만 바꾼다(다시 누르면 새로 거른다)
  var FILTER_BOX = '<div class="mock-filter" id="mockFilter" role="group" aria-label="보여 줄 문항"></div>';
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
  function gridResult(b, ok) {
    b.className = ok === true ? 'g-ok' : ok === false ? 'g-bad' : 'g-pend';
    b.setAttribute('aria-label', b.textContent + '번, ' + (ok === true ? '맞힘' : ok === false ? '틀림' : '직접 채점 남음'));
  }
  // 안 푼 문제를 먼저(무작위), 그다음 푼 지 오래된 순서로 늘어놓는다.
  // shown: 방금 보여 준 문제 id 배열. 풀지 않고 다시 뽑을 때 같은 문제가 또 나오지 않게 맨 뒤로 보낸다
  function freshFirst(list, shown) {
    var t = function (en) { return (state.stats[en.qid] || {}).t || 0; };
    var late = function (en) { return shown && shown.indexOf(en.qid) >= 0 ? 1 : 0; };
    return shuffle(list).sort(function (a, b) { return late(a) - late(b) || t(a) - t(b); });
  }
  function qidsOf(list) { return list.map(function (en) { return en.qid; }); }
  function unseenOf(list) { return list.filter(function (en) { return !state.stats[en.qid]; }); }
  function majorOf(en) { return en.page.subject.id + '-' + en.page.major.no; }
  // 묶음(주요항목)마다 문제 수에 비례해 고르게 n문제를 뽑는다. 묶음 안에서는 freshFirst 순서.
  // 묶음을 섞어 한 줄로 늘어놓고 같은 간격으로 n번 찍어 몫을 정한다 → 어느 묶음이든 비율에서 1문제 이상 벗어나지 않는다
  function pickSpread(pool, n, groupOf) {
    var groups = {}, out = [], cum = 0, u = Math.random();
    n = Math.min(n, pool.length);
    pool.forEach(function (en) { var g = groupOf(en); (groups[g] || (groups[g] = [])).push(en); });
    shuffle(Object.keys(groups)).forEach(function (g) {
      var from = Math.ceil(cum * n / pool.length - u); cum += groups[g].length;
      out = out.concat(freshFirst(groups[g]).slice(0, Math.ceil(cum * n / pool.length - u) - from));
    });
    return shuffle(out);
  }
  function newDraft() {
    var d = { sets: [], orders: {}, picks: {}, flags: {}, left: MOCK_MS, started: Date.now() };
    writtenSubjects.forEach(function (s) {
      var pool = [];
      subjectPages(s).forEach(function (p) { entriesOf(p).forEach(function (en) { if (en.item.o) pool.push(en); /* 객관식만 */ }); });
      var list = pickSpread(pool, EXAM.mock.per, majorOf);
      list.forEach(function (en) { d.orders[en.qid] = optionOrder(en.item); });
      d.sets.push({ sid: s.id, qids: list.map(function (en) { return en.qid; }) });
    });
    return d;
  }

  function renderMock(fresh) {
    var draft = fresh ? null : getDraft('mock');
    if (!draftOk('mock', draft)) draft = null;
    var resumed = !!draft;
    if (!draft) { draft = newDraft(); beginDraft('mock', draft, fresh); }
    var sets = draft.sets.map(function (x) {
      return { s: IPE.subjects.filter(function (s) { return s.id === x.sid; })[0], list: x.qids.map(function (k) { var o = qById[k]; return { qid: k, item: o.item, page: o.page }; }) };
    });
    var all = []; sets.forEach(function (x) { all = all.concat(x.list); });
    var html = '<article class="page mock" style="max-width:860px"><h1>필기 모의고사</h1><p class="lead">과목마다 문제은행에서 ' + EXAM.mock.per + '문항씩, 주요항목마다 고르게 뽑고 아직 안 푼 문제부터 냅니다(총 ' + all.length + '문항). 제한시간 ' + hourText(EXAM.mock.minutes) + '이고, 제출하면 과목별 점수와 합격 여부, 해설을 보여줍니다. ' +
      '풀던 답과 남은 시간은 자동 저장되어 다른 화면에 다녀오거나 창을 닫아도 이어서 풀 수 있습니다. ' + KBD_HINT + '</p>' +
      (resumed ? '<div class="note resume">이전에 풀던 모의고사를 이어서 풉니다. <button class="btn" type="button" id="restartMock">새 모의고사로 다시 시작</button></div>' : '') +
      '<div class="mock-head" id="mockHead"><span class="timer" id="timer">' + mmss(draft.left) + '</span><span id="answered"></span>' +
      '<button class="btn" type="button" id="gridBtn" aria-expanded="false" aria-controls="mockGrid">문항 번호판</button>' +
      '<button class="btn primary" id="submitMock" type="button">제출하고 채점</button>' + FILTER_BOX +
      '<div class="mock-grid" id="mockGrid" hidden></div></div><div id="mockResult"></div><div class="empty" id="mockEmpty" hidden>해당하는 문항이 없습니다.</div>';
    var n = 0, grid = '';
    sets.forEach(function (x) {
      html += '<section class="quiz" style="margin-top:28px"><h2>' + x.s.no + '과목 ' + esc(x.s.title) + '</h2>' +
        quizHTML(x.list, { instant: false, orders: draft.orders }).replace(/<span class="n">(\d+)\./g, function (_, d) { return '<span class="n">' + (n + (+d)) + '.'; }) + '</section>';
      grid += '<div class="grid-row"><span>' + x.s.no + '과목</span><div>' + x.list.map(function (en, k) { return '<button type="button" data-go="' + en.qid + '">' + (n + k + 1) + '</button>'; }).join('') + '</div></div>';
      n += x.list.length;
    });
    html += '</article>';
    main.innerHTML = html;
    $('#mockGrid').innerHTML = grid + '<p class="grid-legend"><i class="g-done"></i>답함 <i class="g-flag"></i>다시 볼 문제 <i class="g-none"></i>안 푼 문제</p>';

    // 문항마다 "다시 볼 문제" 표시 버튼
    main.querySelectorAll('.q').forEach(function (qEl) {
      var qid = qEl.getAttribute('data-qid');
      var f = document.createElement('button');
      f.type = 'button'; f.className = 'flag';
      var paint = function () { var on = !!draft.flags[qid]; f.setAttribute('aria-pressed', on ? 'true' : 'false'); f.textContent = on ? '★ 다시 볼 문제' : '☆ 다시 볼 문제로 표시'; qEl.classList.toggle('flagged', on); };
      f.onclick = function () { if (graded) return; if (draft.flags[qid]) delete draft.flags[qid]; else draft.flags[qid] = 1; putDraft('mock', draft, true); paint(); refresh(); };
      paint();
      qEl.insertBefore(f, qEl.querySelector('.explain'));
      // 저장된 선택 복원
      if (draft.picks[qid] != null) {
        var b = qEl.querySelector('.opts button[data-i="' + draft.picks[qid] + '"]');
        if (b) { b.classList.add('picked'); qEl.setAttribute('data-pick', draft.picks[qid]); }
      }
    });
    var graded = false, wrongIds = {}, filter = mockFilter($('#mockFilter'), $('#mockEmpty')), flagged = ['flag', '다시 볼 문제', function (k) { return !!draft.flags[k]; }];
    filter.bind(); filter.set([['todo', '안 푼 문제', function (k) { return draft.picks[k] == null; }], flagged]);
    function refresh() {
      filter.count();
      var done = main.querySelectorAll('.q[data-pick]').length;
      $('#answered').textContent = done + ' / ' + all.length + ' 답함';
      $('#mockGrid').querySelectorAll('[data-go]').forEach(function (b) {
        var qEl = main.querySelector('.q[data-qid="' + b.getAttribute('data-go') + '"]');
        if (!graded) gridMark(b, qEl.hasAttribute('data-pick'), draft.flags[b.getAttribute('data-go')]);
      });
    }
    bindQuiz(main, { instant: false, onPick: function (qEl, pick) { draft.picks[qEl.getAttribute('data-qid')] = pick; putDraft('mock', draft, true); refresh(); } });
    refresh();
    mockLive = 'mock'; live = { kind: 'mock', d: draft };

    $('#gridBtn').onclick = function () {
      var g = $('#mockGrid'); g.hidden = !g.hidden; this.setAttribute('aria-expanded', g.hidden ? 'false' : 'true');
    };
    $('#mockGrid').onclick = function (e) {
      var b = e.target.closest('[data-go]'); if (!b) return;
      var qEl = main.querySelector('.q[data-qid="' + b.getAttribute('data-go') + '"]');
      filter.reveal(qEl); scrollToQ(qEl);
      if (window.innerWidth < 900) { $('#mockGrid').hidden = true; $('#gridBtn').setAttribute('aria-expanded', 'false'); }
    };
    if ($('#restartMock')) $('#restartMock').onclick = function () {
      if (confirm('풀던 모의고사를 버리고 새로 시작할까요?')) { mockLive = false; live = null; renderMock(true); window.scrollTo(0, 0); }
    };

    startTimer(draft, function () { grade(true); });
    if (draft.left <= 0) grade(true);

    $('#submitMock').onclick = function () {
      var un = all.length - main.querySelectorAll('.q[data-pick]').length;
      var fl = Object.keys(draft.flags).length;
      if ((un || fl) && !confirm((un ? '아직 ' + un + '문항을 풀지 않았습니다. ' : '') + (fl ? '다시 볼 문제로 표시한 문항이 ' + fl + '개 있습니다. ' : '') + '그래도 제출할까요?')) return;
      grade(false);
    };
    function grade(timeUp) {
      if (graded) return; syncLeft(); graded = true; mockLive = false; live = null; clearInterval(timerId);
      var rows = '', total = 0, cnt = 0, allPass = true, scores = [];
      sets.forEach(function (x) {
        var right = 0;
        x.list.forEach(function (en) {
          var qEl = main.querySelector('.q[data-qid="' + en.qid + '"]');
          var pick = qEl.hasAttribute('data-pick') ? +qEl.getAttribute('data-pick') : null;
          var ok = pick === en.item.a;
          if (ok) right++; else wrongIds[en.qid] = true;
          record(en.qid, ok, true);
          reveal(qEl, en.item, pick, ok ? guessHTML(en.qid) : '');
          var g = $('#mockGrid [data-go="' + en.qid + '"]'); if (g) gridResult(g, ok);
        });
        var score = x.list.length ? Math.round(right / x.list.length * 100) : 0;
        if (score < 40) allPass = false;
        total += score; cnt++; scores.push(score);
        rows += '<tr><td>' + x.s.no + '과목 ' + esc(x.s.title) + '</td><td>' + right + ' / ' + x.list.length + '</td><td>' + score + '점</td><td>' + (score < 40 ? '<span class="fail">과락</span>' : '통과') + '</td></tr>';
      });
      var avg = cnt ? Math.round(total / cnt) : 0, pass = allPass && avg >= 60;
      var used = Math.round((MOCK_MS - draft.left) / 1000);
      state.mocks.push({ t: Date.now(), avg: avg, pass: pass, s: scores, used: used });
      if (state.mocks.length > 50) state.mocks = state.mocks.slice(-50);
      dropDraft('mock'); save(); updateWrongCount();
      var prev = state.mocks.length > 1 ? state.mocks[state.mocks.length - 2] : null;
      $('#mockResult').innerHTML = '<div class="result">' + (timeUp ? '<p class="fail" style="margin:0 0 6px">시간이 끝나 자동으로 제출했습니다.</p>' : '') +
        '<div style="font-size:20px">평균 <b>' + avg + '점</b> · <span class="' + (pass ? 'pass">합격' : 'fail">불합격') + '</span></div>' +
        '<p class="muted" style="margin:4px 0 0;font-size:14px">걸린 시간 ' + Math.floor(used / 60) + '분 ' + (used % 60) + '초' + (prev ? ' · 지난번 평균 ' + prev.avg + '점 (' + (avg - prev.avg >= 0 ? '+' : '') + (avg - prev.avg) + ')' : '') + '</p>' +
        '<table><thead><tr><th>과목</th><th>맞힌 수</th><th>점수</th><th>과락</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p style="margin:10px 0 0" class="muted">틀린 문제는 오답노트에 넣었습니다. 번호판에서 맞힌 문제는 초록, 틀린 문제는 빨강으로 표시됩니다. 지난 기록은 처음 화면의 학습 통계에 있습니다.</p><p style="margin-top:10px"><button class="btn" type="button" id="newMock">새 모의고사 보기</button></p></div>';
      $('#newMock').onclick = function () { renderMock(true); window.scrollTo(0, 0); };
      $('#submitMock').disabled = true;
      main.querySelectorAll('.flag').forEach(function (f) { f.disabled = true; });
      filter.set([['bad', '틀린 문제', function (k) { return !!wrongIds[k]; }], flagged]);
      $('#mockResult').scrollIntoView({ behavior: 'smooth' });
    }
    renderSidebar(null);
  }

  // 실기 영역(페이지 id로 나눔)
  var DRILL_AREAS = EXAM.drillAreas;
  function drillHit(area, pid) { return area.pre.some(function (x) { return x.slice(-1) === '-' ? pid.indexOf(x) === 0 : pid === x; }); }
  function drillPool(area) {
    var pool = [];
    IPE.subjects.filter(function (s) { return s.kind === 'practical'; }).forEach(function (s) {
      subjectPages(s).forEach(function (p) { if (drillHit(area, p.id)) pool = pool.concat(entriesOf(p)); });
    });
    return pool;
  }
  function areaById(id) { return DRILL_AREAS.filter(function (a) { return a.id === id; })[0]; }
  // 문제가 속한 가장 좁은 영역(다른 영역을 묶은 group은 빼고)
  function areaOf(qid) {
    var pid = qid.split('#')[0];
    return DRILL_AREAS.filter(function (a) { return !a.group && drillHit(a, pid); })[0] || DRILL_AREAS[0];
  }

  // shown: "다른 문제 뽑기"를 눌렀을 때 화면에 있던 문제 id
  // 실제 시험과 형식이 다른 문제가 섞여 있으면 알려 준다(필기 랜덤의 단답형, 실기 랜덤의 객관식). 모의고사에는 넣지 않는다
  function mixedText(pool, practical) {
    var n = pool.filter(function (en) { return !!en.item.o === practical; }).length;
    return !n ? '' : (practical ? '객관식도 ' : '단답형도 ') + n + '문제 섞여 있습니다. 실제 ' + (practical ? '실기' : '필기') + '와 형식이 다른 개념 확인용이고, 모의고사에는 나오지 않습니다. ';
  }
  function renderDrill(areaId, shown) {
    var area = DRILL_AREAS.filter(function (a) { return a.id === areaId; })[0] || DRILL_AREAS[0];
    var pool = drillPool(area);
    var list = shuffle(freshFirst(pool, shown).slice(0, 20));
    var chips = '<nav aria-label="실기 영역 선택"><ul class="topics drill-areas">' + DRILL_AREAS.map(function (a) {
      var on = a.id === area.id;
      return '<li><a href="#/drill/' + a.id + '"' + (on ? ' class="on" aria-current="true"' : '') + '>' + a.name + ' <span class="n">' + drillPool(a).length + '</span></a></li>';
    }).join('') + '</ul></nav>';
    main.innerHTML = '<article class="page"><h1>실기 랜덤 ' + list.length + '문제' + (area.id === 'all' ? '' : ' · ' + area.name) + '</h1><p class="lead">고른 영역에서 안 푼 문제부터 뽑고, 다 풀었으면 푼 지 오래된 문제부터 나옵니다. 안 푼 문제 ' + unseenOf(pool).length + '개 / 전체 ' + pool.length + '개. ' + mixedText(pool, true) + EXAM.drillLead + '</p>' +
      chips + '<p><button class="btn" type="button" id="again">다른 ' + list.length + '문제 뽑기</button></p><section class="quiz" style="margin-top:12px">' + quizHTML(list, { instant: true, showSource: true }) + '</section></article>';
    bindQuiz(main, { instant: true });
    $('#again').onclick = function () { renderDrill(area.id, qidsOf(list)); window.scrollTo(0, 0); };
    renderSidebar(null);
  }

  // ---------- 필기 랜덤 풀기 (#/practice[/all·과목 id·weak]) ----------
  // 안 푼 문제가 PRACTICE_N개 이상이면 안 푼 문제만 고르게, 모자라면 푼 지 오래된 문제로 채운다. 한 문제씩 바로 채점한다.
  function renderPractice(filter, shown) {
    var entriesIn = function (ps) { return ps.reduce(function (a, p) { return a.concat(entriesOf(p)); }, []); };
    var weak = weakWritten();
    var areas = [{ id: 'all', name: '전체', pool: entriesIn(writtenSubjects.reduce(function (a, s) { return a.concat(subjectPages(s)); }, [])) }]
      .concat(writtenSubjects.map(function (s) { return { id: s.id, name: subjectName(s), pool: entriesIn(subjectPages(s)) }; }))
      .concat([{ id: 'weak', name: '약한 세부항목', pool: entriesIn(weak) }]);
    var area = areas.filter(function (a) { return a.id === filter; })[0] || areas[0];
    var unseen = unseenOf(area.pool);
    var list = unseen.length >= PRACTICE_N ? pickSpread(unseen, PRACTICE_N, area.id === 'weak' ? function (en) { return en.page.id; } : majorOf) : shuffle(freshFirst(area.pool, shown).slice(0, PRACTICE_N));
    var html = '<article class="page"><h1>필기 랜덤 ' + (list.length || PRACTICE_N) + '문제' + (area.id === 'all' ? '' : ' · ' + esc(area.name)) + '</h1>' +
      '<p class="lead">고른 범위에서 안 푼 문제부터 고르게 뽑고, 풀면 바로 채점합니다. 안 푼 문제 ' + unseen.length + '개 / 전체 ' + area.pool.length + '개. ' + mixedText(area.pool, false) + KBD_HINT + '</p>' +
      '<nav aria-label="필기 범위 선택"><ul class="topics drill-areas">' + areas.map(function (a) {
        return '<li><a href="#/practice/' + a.id + '"' + (a === area ? ' class="on" aria-current="true"' : '') + '>' + esc(a.name) + ' <span class="n">' + a.pool.length + '</span></a></li>';
      }).join('') + '</ul></nav>';
    if (area.id === 'weak') html += weak.length ? '<p class="muted">정답률이 낮은 순: ' + weak.map(function (p) { return '<a href="#/p/' + p.id + '">' + esc(p.code + ' ' + p.sub.title) + '</a>'; }).join(' · ') + '</p>' :
      '<div class="empty">약한 세부항목이 아직 없습니다. 3번 이상 푼 필기 세부항목 중 정답률이 80% 미만인 것이 여기에 모입니다.</div>';
    if (list.length) html += '<p><button class="btn" type="button" id="again">다른 ' + list.length + '문제 뽑기</button></p><section class="quiz" style="margin-top:12px">' + quizHTML(list, { instant: true, showSource: true }) + '</section>';
    main.innerHTML = html + '</article>';
    if (list.length) {
      bindQuiz(main, { instant: true });
      $('#again').onclick = function () { renderPractice(area.id, qidsOf(list)); window.scrollTo(0, 0); };
    }
    renderSidebar(null);
  }

  // ---------- 실기 모의고사 ----------
  // 문제 수·점수·시간은 EXAM.pmock에서 정하고, 100점 만점에 60점 이상이면 합격이다.
  // 제출하면 단답·코드는 자동 채점(직접 고칠 수 있음), 약술형은 모범 답안과 비교해 직접 채점한다. 고치면 점수와 기록도 바뀐다.
  // 빅분기: 작업형(task)은 소문항마다 채점해 부분 점수를 주고(고치기도 소문항마다), 제2유형(project)은 체크리스트 점수를 직접 매긴다.
  // 쓴 답 draft.ans[qid]: 단답·약술형은 글, task는 소문항 답의 배열, project는 예측 파일을 만들었으면 '1'
  var PMOCK_PLAN = EXAM.pmock ? EXAM.pmock.plan : [];
  var PMOCK_N = PMOCK_PLAN.reduce(function (n, pl) { return n + pl[1]; }, 0);
  // 문제의 배점: 그 문제가 속한 영역의 점수
  function pmPts(qid) { var a = areaOf(qid).id, pl = PMOCK_PLAN.filter(function (x) { return x[0] === a; })[0] || PMOCK_PLAN[0]; return pl[2]; }
  var pmTypeTimer = null, pmPend = 0, pmPendName = '';   // pmPend: 채점 결과 화면에서 아직 직접 채점하지 않은 문제(약술형·제2유형) 수
  function pendMsg() { return pmPendName + ' ' + pmPend + '문제를 아직 직접 채점하지 않았습니다. 이 화면을 떠나면 나중에 채점할 수 없고 0점으로 남습니다.\n\n그래도 떠날까요?'; }
  function pmPool(area) { return drillPool(area).filter(function (en) { return en.item.type; /* 객관식 제외 */ }); }
  function newPDraft() {
    var used = {}, qids = [];
    var take = function (en) { if (qids.length < PMOCK_N && !used[en.qid]) { used[en.qid] = 1; qids.push(en.qid); return true; } return false; };
    PMOCK_PLAN.forEach(function (pl) { var n = 0; freshFirst(pmPool(areaById(pl[0]))).forEach(function (en) { if (n < pl[1] && take(en)) n++; }); });
    freshFirst(pmPool(DRILL_AREAS[0])).forEach(take);   // 어느 영역 문제가 모자라면 나머지 실기 문제로 채운다
    return { qids: qids, ans: {}, flags: {}, left: PMOCK_MS, started: Date.now() };
  }
  function renderPMock(fresh) {
    clearTimeout(pmTypeTimer); pmPend = 0;
    var draft = fresh ? null : getDraft('pmock');
    if (!draftOk('pmock', draft)) draft = null;
    var resumed = !!draft;
    if (!draft) { draft = newPDraft(); beginDraft('pmock', draft, fresh); }
    draft.ans = draft.ans || {}; draft.flags = draft.flags || {};
    var list = draft.qids.map(function (k) { return { qid: k, item: qById[k].item, page: qById[k].page }; });
    var html = '<article class="page mock pmock" style="max-width:860px"><h1>실기 모의고사</h1><p class="lead">' + EXAM.pmock.lead.replace('{n}', list.length) +
      '쓰던 답과 남은 시간은 자동 저장되어 이어서 풀 수 있습니다. 답칸에서 Enter를 누르면 다음 ' + (list.some(function (en) { return en.item.type === 'task'; }) ? '답칸으' : '문제') + '로 갑니다.</p>' +
      (resumed ? '<div class="note resume">이전에 풀던 실기 모의고사를 이어서 풉니다. <button class="btn" type="button" id="restartMock">새 모의고사로 다시 시작</button></div>' : '') +
      '<div class="mock-head" id="mockHead"><span class="timer" id="timer">' + mmss(draft.left) + '</span><span id="answered"></span>' +
      '<button class="btn" type="button" id="gridBtn" aria-expanded="false" aria-controls="mockGrid">문항 번호판</button>' +
      '<button class="btn primary" id="submitMock" type="button">제출하고 채점</button>' + FILTER_BOX +
      '<div class="mock-grid" id="mockGrid" hidden><div class="grid-row"><span>실기</span><div>' +
      list.map(function (en, k) { return '<button type="button" data-go="' + en.qid + '">' + (k + 1) + '</button>'; }).join('') +
      '</div></div><p class="grid-legend"><i class="g-done"></i>답함 <i class="g-flag"></i>다시 볼 문제 <i class="g-none"></i>안 푼 문제</p></div></div><div id="mockResult"></div><div class="empty" id="mockEmpty" hidden>해당하는 문항이 없습니다.</div>' +
      '<section class="quiz" style="margin-top:28px">' + list.map(function (en, k) {
        var it = en.item, val = draft.ans[en.qid] || '', a = areaOf(en.qid);
        var field = it.type === 'task' ? it.parts.map(function (p, j) {
            return '<label class="part"><span class="part-q"><b>(' + (j + 1) + ')</b> ' + p.q + '</span><input type="text" aria-label="' + (k + 1) + '번 (' + (j + 1) + ') 답" placeholder="' + (p.kind === 'num' ? '숫자로 입력' : '답을 입력하세요') + '" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc((val && val[j]) || '') + '"></label>';
          }).join('')
          : it.type === 'project' ? '<label class="pm-done"><input type="checkbox"' + (val ? ' checked' : '') + '> <span>예측 파일을 만들어 저장했습니다(제출한 뒤 정답 파일·체크리스트로 채점)</span></label>'
          : it.type === 'essay'
          ? '<textarea rows="4" aria-label="' + (k + 1) + '번 답안" placeholder="2~3문장으로 핵심 키워드를 넣어 써 보세요">' + esc(val) + '</textarea>'
          : '<input type="text" aria-label="' + (k + 1) + '번 답" placeholder="' + shortHint(it) + '" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(val) + '">';
        return '<div class="q" tabindex="-1" data-qid="' + en.qid + '"><div class="q-head"><span class="n">' + (k + 1) + '.</span><div>' + it.q + '</div><span class="tag">' + esc(a.tag || a.name) + ' · ' + pmPts(en.qid) + '점</span></div>' +
          codeBlock(it.code) + filesHTML(it) + '<div class="pm-field">' + field + '</div><div class="explain" hidden></div></div>';
      }).join('') + '</section></article>';
    main.innerHTML = html;
    var graded = false, res = {}, pts = {}, parts = {}, before = {}, rec = null;   // pts: 얻은 점수, parts: task의 소문항별 맞음·틀림
    var qEl = function (qid) { return main.querySelector('.q[data-qid="' + qid + '"]'); };
    var answered = function (qid) { return pmockAnswered(draft, qid); };
    var filter = mockFilter($('#mockFilter'), $('#mockEmpty')), flagged = ['flag', '다시 볼 문제', function (k) { return !!draft.flags[k]; }];
    filter.bind(); filter.set([['todo', '안 푼 문제', function (k) { return !answered(k); }], flagged]);
    function refresh() {
      if (graded) return;
      filter.count();
      $('#answered').textContent = list.filter(function (en) { return answered(en.qid); }).length + ' / ' + list.length + ' 답함';
      $('#mockGrid').querySelectorAll('[data-go]').forEach(function (b) { var k = b.getAttribute('data-go'); gridMark(b, answered(k), draft.flags[k]); });
    }
    main.querySelectorAll('.q').forEach(function (el) {
      var qid = el.getAttribute('data-qid'), f = document.createElement('button');
      f.type = 'button'; f.className = 'flag';
      var paint = function () { var on = !!draft.flags[qid]; f.setAttribute('aria-pressed', on ? 'true' : 'false'); f.textContent = on ? '★ 다시 볼 문제' : '☆ 다시 볼 문제로 표시'; el.classList.toggle('flagged', on); };
      f.onclick = function () { if (graded) return; if (draft.flags[qid]) delete draft.flags[qid]; else draft.flags[qid] = 1; putDraft('pmock', draft, true); paint(); refresh(); };
      paint();
      el.insertBefore(f, el.querySelector('.explain'));
      bindColab(el, qById[qid].item);
      var type = qById[qid].item.type, ins = el.querySelectorAll('.pm-field input, .pm-field textarea');
      ins.forEach(function (inp, j) {
        inp.addEventListener('input', function () {
          if (graded) return;
          draft.ans[qid] = type === 'task' ? Array.prototype.map.call(ins, function (x) { return x.value; }) : type === 'project' ? (inp.checked ? '1' : '') : inp.value; if (live) live.touched = true; refresh();
          clearTimeout(pmTypeTimer); pmTypeTimer = setTimeout(function () { if (mockLive === 'pmock') putDraft('pmock', draft, true); }, 800);
        });
        if (inp.tagName === 'INPUT') inp.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' || e.isComposing) return;
          e.preventDefault();
          if (ins[j + 1]) { ins[j + 1].focus(); return; }
          var nx = el.nextElementSibling; while (nx && nx.hidden) nx = nx.nextElementSibling; if (nx) scrollToQ(nx);
        });
      });
    });
    refresh();
    mockLive = 'pmock'; live = { kind: 'pmock', d: draft };

    $('#gridBtn').onclick = function () { var g = $('#mockGrid'); g.hidden = !g.hidden; this.setAttribute('aria-expanded', g.hidden ? 'false' : 'true'); };
    $('#mockGrid').onclick = function (e) {
      var b = e.target.closest('[data-go]'); if (!b) return;
      var to = qEl(b.getAttribute('data-go')); filter.reveal(to); scrollToQ(to);
      if (window.innerWidth < 900) { $('#mockGrid').hidden = true; $('#gridBtn').setAttribute('aria-expanded', 'false'); }
    };
    if ($('#restartMock')) $('#restartMock').onclick = function () {
      if (confirm('풀던 실기 모의고사를 버리고 새로 시작할까요?')) { mockLive = false; live = null; renderPMock(true); window.scrollTo(0, 0); }
    };
    startTimer(draft, function () { grade(true); });
    $('#submitMock').onclick = function () {
      var un = list.filter(function (en) { return !answered(en.qid); }).length, fl = Object.keys(draft.flags).length;
      if ((un || fl) && !confirm((un ? '아직 ' + un + '문제를 쓰지 않았습니다. ' : '') + (fl ? '다시 볼 문제로 표시한 문제가 ' + fl + '개 있습니다. ' : '') + '그래도 제출할까요?')) return;
      grade(false);
    };

    // 채점 결과 표시(문제마다). 직접 채점 버튼으로 언제든 바꿀 수 있다.
    function paintQ(en) {
      var el = qEl(en.qid), it = en.item, r = res[en.qid], ex = el.querySelector('.explain');
      gridResult($('#mockGrid [data-go="' + en.qid + '"]'), r);
      if (it.type === 'task') { paintTask(en, el, ex); return; }
      if (it.type === 'project') { paintProject(en, el, ex); return; }
      var mine = String(draft.ans[en.qid] || '').trim(), inp = el.querySelector('input, textarea');
      if (inp.tagName === 'INPUT') inp.className = r === true ? 'correct' : r === false ? 'wrong' : '';
      var h = r === null ? '<span class="verdict pend">직접 채점</span>' : '<span class="verdict ' + (r ? 'ok">정답 · ' + pmPts(en.qid) + '점' : 'bad">' + (mine ? '오답' : '미응답') + ' · 0점') + '</span>';
      if (it.type === 'essay') {
        var m = norm(mine), hit = 0;
        var keys = (it.keys || []).map(function (k) {
          var ok = m && k.split('|').some(function (alt) { return m.indexOf(norm(alt)) >= 0; });
          if (ok) hit++;
          return '<li class="' + (ok ? 'hit' : 'miss') + '">' + (ok ? '✓ ' : '· ') + esc(k.split('|')[0]) + '</li>';
        });
        h += (keys.length ? '<div><b>핵심 키워드</b> ' + hit + ' / ' + keys.length + '개 포함</div><ul class="keys">' + keys.join('') + '</ul>' : '') +
          '<div class="model"><b>모범 답안</b><p>' + prep(it.model) + '</p></div>';
      } else {
        h += '<b>정답:</b> ' + esc(it.ans[0]) + (it.ans.length > 1 ? ' <span class="muted">(인정: ' + esc(it.ans.slice(1).join(', ')) + ')</span>' : '') +
          (mine ? '<div class="muted">내 답: ' + esc(mine) + '</div>' : '');
      }
      h += (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') +
        '<div class="self">' + (r === null ? '모범 답안과 비교해 직접 채점하세요.' : it.type === 'essay' ? '채점을 바꾸려면 고르세요.' : '자동 채점이 실제와 다르면 고르세요.') +
        ' <button type="button" class="btn" data-self="1" aria-pressed="' + (r === true) + '">맞혔음</button><button type="button" class="btn" data-self="0" aria-pressed="' + (r === false) + '">틀렸음</button></div>' + guess(en);
      ex.hidden = false; ex.innerHTML = h;
      ex.querySelectorAll('[data-self]').forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-self') === '1';
          if (res[en.qid] === ok) return;
          setRes(en, ok, ok ? pmPts(en.qid) : 0);
          paintQ(en); score(false);
        };
      });
    }
    function guess(en) { return res[en.qid] === true ? guessHTML(en.qid) : ''; }   // 맞힌 문제에만. 채점을 바꾸면 누른 것도 되돌아간다(setRes)
    // 채점 결과를 정하고 학습 기록에 남긴다. 고칠 때는 앞의 기록을 되돌리고 새로 기록한다. 저장은 뒤이어 부르는 score()가 한 번에 한다
    function setRes(en, ok, p) { restore(en.qid, before[en.qid]); record(en.qid, ok, true); res[en.qid] = ok; pts[en.qid] = p; }
    function setParts(en) {
      var ps = parts[en.qid], n = ps.filter(Boolean).length;
      setRes(en, n === ps.length, pmPts(en.qid) * n / ps.length);
    }
    function paintTask(en, el, ex) {
      var it = en.item, ps = parts[en.qid], v = draft.ans[en.qid] || [], p = pts[en.qid];
      el.querySelectorAll('.pm-field input').forEach(function (x, j) { x.className = ps[j] ? 'correct' : 'wrong'; });
      ex.hidden = false;
      ex.innerHTML = '<span class="verdict ' + (res[en.qid] ? 'ok">정답' : 'bad">' + (p ? '부분 점수' : v.some(filled) ? '오답' : '미응답')) + ' · ' + p + '점</span>' +
        '<ul class="part-ans">' + it.parts.map(function (q, j) {
          return '<li class="' + (ps[j] ? 'hit' : 'miss') + '"><b>(' + (j + 1) + ')</b> 정답 ' + esc(q.ans[0]) + (q.tol ? ' <span class="muted">(±' + q.tol + '까지 인정)</span>' : '') +
            ' · ' + (ps[j] ? '맞음' : '틀림') + ' · 내 답 ' + (filled(v[j]) ? esc(v[j].trim()) : '(빈칸)') +
            ' <button type="button" class="btn fix" data-fix="' + j + '" aria-label="(' + (j + 1) + ') ' + (ps[j] ? '틀림' : '맞음') + '으로 고치기">' + (ps[j] ? '틀림' : '맞음') + '으로 고치기</button></li>';
        }).join('') + '</ul>' + modelHTML(it) + (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + guess(en);
      ex.querySelectorAll('[data-fix]').forEach(function (b) {
        b.onclick = function () {
          var j = +b.getAttribute('data-fix');
          ps[j] = !ps[j]; setParts(en); paintQ(en); score(false);
          ex.querySelector('[data-fix="' + j + '"]').focus({ preventScroll: true });
        };
      });
    }
    // 제2유형: 체크리스트를 고르고 점수를 기록한다. 기록한 뒤에는 고른 것을 그대로 두고 판정만 바꾼다
    function paintProject(en, el, ex) {
      var it = en.item, r = res[en.qid], head = r === null ? '<span class="verdict pend">직접 채점</span>'
        : '<span class="verdict ' + (r ? 'ok">정답' : 'bad">' + (pts[en.qid] ? '부분 점수' : answered(en.qid) ? '오답' : '미응답')) + ' · ' + pts[en.qid] + '점</span>';
      if (!ex.hidden) { ex.querySelector('.proj-head').innerHTML = head; return; }
      ex.hidden = false;
      ex.innerHTML = '<div class="proj-head">' + head + '</div><p>정답 파일 <a href="files/' + esc(it.answer) + '" download>' + esc(it.answer) + '</a>과 내 예측 파일을 비교해 평가지표를 계산한 뒤 체크리스트로 채점하세요.</p>' +
        modelHTML(it) + (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + checksHTML(it);
      bindChecks(ex, it, function (got) {
        setRes(en, got >= projPass(it), Math.round(pmPts(en.qid) * got / projTotal(it)));
        paintQ(en); score(false);
        ex.querySelector('.proj-note').innerHTML = '<p>' + pts[en.qid] + '점으로 기록했습니다. 고른 것을 바꾸고 다시 누르면 점수가 바뀝니다.</p>' + guess(en);
      });
    }
    function score(first) {
      var right = 0, pend = 0, got = 0, total = 0, byArea = [], idx = {};
      pmPendName = '약술형';
      list.forEach(function (en) {
        var a = areaOf(en.qid), g = idx[a.id], full = pmPts(en.qid);
        if (!g) { g = idx[a.id] = { name: a.name, n: 0, r: 0, got: 0, total: 0 }; byArea.push(g); }
        g.n++; g.total += full; total += full; g.got += pts[en.qid]; got += pts[en.qid];
        if (res[en.qid] === true) { right++; g.r++; } else if (res[en.qid] === null) { pend++; if (en.item.type === 'project') pmPendName = '제2유형'; }
      });
      var sc = Math.round(got / total * 100), pass = sc >= 60;
      pmPend = pend;
      filter.count();
      rec.score = sc; rec.pass = pass; rec.right = right; rec.n = list.length; rec.pend = pend; rec.u = Date.now();
      var at = -1;
      state.pmocks.forEach(function (m, i) { if (m.t === rec.t) at = i; });
      if (at < 0) state.pmocks.push(JSON.parse(JSON.stringify(rec))); else state.pmocks[at] = JSON.parse(JSON.stringify(rec));
      if (state.pmocks.length > 50) state.pmocks = state.pmocks.slice(-50);
      save(); updateWrongCount();
      var prev = state.pmocks.filter(function (m) { return m.t < rec.t; }).pop();
      $('#mockResult').innerHTML = '<div class="result" aria-live="polite">' + (rec.timeUp ? '<p class="fail" style="margin:0 0 6px">시간이 끝나 자동으로 제출했습니다.</p>' : '') +
        '<div style="font-size:20px">점수 <b>' + sc + '점</b> · <span class="' + (pass ? 'pass">합격' : 'fail">불합격') + '</span></div>' +
        '<p class="muted" style="margin:4px 0 0;font-size:14px">맞힌 문제 ' + right + ' / ' + list.length + ' · 걸린 시간 ' + Math.floor(rec.used / 60) + '분 ' + (rec.used % 60) + '초' +
        (prev ? ' · 지난번 ' + prev.score + '점 (' + (sc - prev.score >= 0 ? '+' : '') + (sc - prev.score) + ')' : '') + '</p>' +
        (pend ? '<p class="note">' + pmPendName + ' ' + pend + '문제를 아직 채점하지 않았습니다. 문제 아래에서 직접 채점하면 점수에 들어갑니다(채점 전에는 0점).</p>' : '') +
        '<table><thead><tr><th>영역</th><th>맞힌 수</th><th>점수</th></tr></thead><tbody>' + byArea.map(function (g) {
          return '<tr><td>' + esc(g.name) + '</td><td>' + g.r + ' / ' + g.n + '</td><td>' + Math.round(g.got / total * 100) + ' / ' + Math.round(g.total / total * 100) + '점</td></tr>';
        }).join('') + '</tbody></table>' +
        '<p style="margin:10px 0 0" class="muted">틀린 문제는 오답노트에 넣었습니다. 자동 채점이 실제와 다르면 문제 아래에서 고칠 수 있고, 점수와 기록도 함께 바뀝니다. 지난 기록은 처음 화면의 학습 통계에 있습니다.</p>' +
        '<p style="margin-top:10px"><button class="btn" type="button" id="newMock">새 실기 모의고사 보기</button></p></div>';
      $('#newMock').onclick = function () { if (pmPend && !confirm(pendMsg())) return; renderPMock(true); window.scrollTo(0, 0); };
      if (first) $('#mockResult').scrollIntoView({ behavior: 'smooth' });
    }
    function grade(timeUp) {
      if (graded) return; syncLeft(); graded = true; mockLive = false; live = null; clearInterval(timerId); clearTimeout(pmTypeTimer);
      list.forEach(function (en) {
        var it = en.item, self = it.type === 'essay' || it.type === 'project';
        before[en.qid] = snapshot(en.qid);
        qEl(en.qid).querySelectorAll('.pm-field input, .pm-field textarea').forEach(function (x) { if (x.type === 'checkbox') x.disabled = true; else x.readOnly = true; });
        if (it.type === 'task') {
          var v = draft.ans[en.qid] || [];
          parts[en.qid] = it.parts.map(function (p, j) { return IPEGrade.part(p, v[j]); });
          setParts(en);
        } else if (self && answered(en.qid)) { res[en.qid] = null; pts[en.qid] = 0; }   // 직접 채점 대기
        else { var ok = !self && answered(en.qid) && IPEGrade.short(it, draft.ans[en.qid]); setRes(en, ok, ok ? pmPts(en.qid) : 0); }
      });
      rec = { t: Date.now(), used: Math.round((PMOCK_MS - draft.left) / 1000), timeUp: timeUp || undefined };
      dropDraft('pmock');
      list.forEach(paintQ);
      filter.set([['bad', '틀린 문제', function (k) { return res[k] === false; }], ['pend', '직접 채점 남음', function (k) { return res[k] === null; }], flagged]);
      score(true);
      $('#submitMock').disabled = true;
      main.querySelectorAll('.flag').forEach(function (f) { f.disabled = true; });
    }
    if (draft.left <= 0) grade(true);
    renderSidebar(null);
  }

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
  function anyIn(s, list) { return list.some(function (w) { return s.indexOf(w) >= 0; }); }
  // 2 전체가 붙어서 나옴 · 1 낱말이 모두 나옴 · 0 없음
  function matchOf(sq, f) { return anyIn(sq.s, f.whole) ? 2 : f.words.every(function (w) { return anyIn(sq.s, w); }) ? 1 : 0; }
  // 찾은 말을 <mark>로 감싼 앞뒤 글
  function snippet(sq, f) {
    var terms = anyIn(sq.s, f.whole) ? f.whole : [].concat.apply([], f.words), first = -1, on = {};
    terms.forEach(function (w) {
      for (var i = sq.s.indexOf(w); i >= 0; i = sq.s.indexOf(w, i + w.length)) {
        if (first < 0 || i < first) first = i;
        for (var k = sq.at[i]; k <= sq.at[i + w.length - 1]; k++) on[k] = true;
      }
    });
    var from = Math.max(0, (first < 0 ? 0 : sq.at[first]) - 50), to = Math.min(sq.t.length, from + 140), html = '', open = false;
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
  function renderSearch(q) {
    $('#searchInput').value = q;   // 새로고침하거나 뒤로 가도 지금 검색어가 보이게
    var words = q.trim().split(/\s+/).map(function (w) { return squash(w).s; }).filter(Boolean);
    var f = { words: words.map(sameWords), whole: sameWords(squash(q).s) }, hits = [];
    if (words.length) pages.forEach(function (p, i) {
      var x = searchIndex(p), body = matchOf(x.body, f), qs = x.quiz.filter(function (z) { return matchOf(z.all, f); });
      if (!body && !qs.length) return;
      hits.push({ p: p, i: i, body: body, qs: qs, score: matchOf(x.title, f) * 100 + matchOf(x.topics, f) * 10 + body * 2 + (qs.length ? 1 : 0) });
    });
    hits.sort(function (a, b) { return b.score - a.score || a.i - b.i; });   // 제목 → 세세항목 → 본문 → 문제, 같으면 출제기준 순서
    var mineHits = !words.length ? [] : Object.keys(state.custom).filter(function (id) {
      var c = state.custom[id];
      return c && c.q && matchOf(squash([c.q, c.code, c.e].concat(c.o || [], c.ans || []).join(' ')), f);
    });
    var html = '<article class="page"><h1>검색: ' + esc(q) + '</h1><p class="lead">' + hits.length + '개 페이지' + (mineHits.length ? ', 내가 올린 문제 ' + mineHits.length + '개' : '') + '에서 찾았습니다.</p>';
    if (!hits.length && !mineHits.length) html += '<div class="empty">찾는 용어가 없습니다. 더 짧게, 또는 영문 약어(' + EXAM.searchHint + ')로 찾아보세요.</div>';
    hits.forEach(function (h) {
      // 문제에만 나오면 문제 글을 보여 준다. 정답이 드러나지 않게 보기·해설은 보여 주지 않는다
      var p = h.p, inQ = h.qs.filter(function (z) { return matchOf(z.q, f); })[0];
      html += '<a class="search-hit" href="#/p/' + p.id + '"><small>' + esc(p.code + ' · ' + p.subject.title + ' › ' + p.major.title) + '</small><b>' + esc(p.sub.title) + '</b>' +
        '<p>' + (h.body ? snippet(p.idx.body, f) : '연습문제 ' + h.qs.length + '개에 나옵니다' + (inQ ? ': ' + snippet(inQ.q, f) : '(보기·해설·모범 답안)')) + '</p></a>';
    });
    if (mineHits.length) html += '<h2 class="search-sub">내가 올린 문제</h2>';
    mineHits.slice(0, 50).forEach(function (id) {
      var c = state.custom[id];
      html += '<a class="search-hit" href="#/mine/edit/' + id + '"><small>내 문제 · ' + esc(c.set || '이름 없는 회차') + '</small><b>' + esc(c.q.split('\n')[0].slice(0, 80)) + '</b>' +
        (c.e ? '<p>' + esc(c.e.slice(0, 120)) + '</p>' : '') + '</a>';
    });
    main.innerHTML = html + '</article>';
    renderSidebar(null);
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
    var cur = currentQ(), i = cur ? list.indexOf(cur) : -1;
    if (/^[1-5]$/.test(e.key) && cur) {
      var b = cur.querySelectorAll('.opts button')[+e.key - 1];
      if (b && !b.disabled) { e.preventDefault(); setCur(cur); b.click(); }
    } else if (e.key === 'j' || e.key === 'J' || (e.key === 'Enter' && (t === document.body || t === main || t.classList.contains('q')))) {
      e.preventDefault();
      if (i === list.length - 1 && $('#moreWrong')) { $('#moreWrong').click(); list = shownQs(); }
      scrollToQ(list[Math.min(list.length - 1, i + 1)]);
    } else if (e.key === 'k' || e.key === 'K') {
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
  }
  $('#themeBtn').onclick = function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    applyTheme();
  };
  if (themeMq && themeMq.addEventListener) themeMq.addEventListener('change', function () { if (!savedTheme()) applyTheme(); });
  applyTheme();

  // ---------- 내 문제 올리기 (#/mine) ----------
  // 다른 CBT에서 틀린 문제를 붙여넣기(글)·JSON·직접 입력으로 올린다. 해석은 assets/import.js(IPEImport).
  var mineTab = 'text', minePreview = null, mineSeq = 0, mineLast = { set: '', subj: '' };   // 회차·기본 과목은 이어서 올리기 쉽게 기억
  var subjNames = IPE.subjects.map(function (s) { return { id: s.id, name: s.kind === 'written' ? s.no + '과목 ' + s.title : '실기' }; });
  var SUBJ_OPTS = [['', '과목 없음']].concat(subjNames.map(function (s) { return [s.id, s.name]; }));
  if (window.IPEImport) IPEImport.setup(EXAM.importer, subjNames, EXAM.id);
  function subjLabel(id) { for (var i = 0; i < SUBJ_OPTS.length; i++) if (SUBJ_OPTS[i][0] === (id || '')) return SUBJ_OPTS[i][1]; return '과목 없음'; }
  function mineSets() {
    var sets = {};
    Object.keys(state.custom).forEach(function (id) { var c = state.custom[id]; if (c && c.q) (sets[c.set || ''] = sets[c.set || ''] || []).push(id); });
    return Object.keys(sets).sort().map(function (k) { return { name: k, ids: sets[k].sort() }; });
  }
  function newMineId(i) { return Date.now().toString(36) + '-' + ('00' + (mineSeq++ % 1000)).slice(-3) + Math.random().toString(36).slice(2, 5) + (i || ''); }
  function sameKey(c) { return (c.set || '') + '\n' + c.q + '\n' + (c.o || c.ans || []).join('\n'); }
  // 바이트 수(UTF-8). 서버 문서 한도가 약 1MB(바이트)이고 한글은 한 글자가 3바이트라서 글자 수로 재면 안 된다
  function byteLen(v) { return new Blob([JSON.stringify(v)]).size; }
  function stateSize(extra) { return byteLen(state) + (extra ? byteLen(extra) : 0); }
  var SIZE_MAX = 850000;   // 계정 동기화 한 문서(Firestore 약 1,048,000바이트, firestore.rules 900000자) 안에 들어가도록
  function addMine(items, toWrong) {
    var have = {}, now = Date.now(), added = 0, dup = 0;
    Object.keys(state.custom).forEach(function (id) { if (state.custom[id]) have[sameKey(state.custom[id])] = 1; });
    var fresh = items.filter(function (it) { var k = sameKey(it); if (have[k]) { dup++; return false; } have[k] = 1; return true; });
    if (stateSize(fresh) > SIZE_MAX) { alert('저장 공간이 부족합니다. 오래된 회차를 지우거나 JSON으로 내보낸 뒤 지우고 다시 올려 주세요.'); return null; }
    fresh.forEach(function (it, i) {
      var id = newMineId(i), c = JSON.parse(JSON.stringify(it));
      c.t = now;
      setItem('custom', id, c);
      if (toWrong) { setItem('wrong', 'c:' + id, { t: now }); setItem('stats', 'c:' + id, { c: 0, w: 1, s: 0, t: now }); }
      added++;
    });
    save(); rebuildMine(); updateWrongCount();
    return { added: added, dup: dup };
  }
  // 세부항목 연결: 문제 글로 페이지를 추천하고(IPEImport.suggestPage), 사용자가 확인·변경한다
  var pageIdx = null;
  function pageOf(id) { return (id && pageById[id]) || null; }
  function pageIndex() {
    if (!pageIdx) pageIdx = IPEImport.pageIndex(pages.map(function (p) { return { id: p.id, sub: p.subject.id, head: p.sub.title + ' ' + (p.sub.topics || []).join(' '), body: p.text }; }));
    return pageIdx;
  }
  function suggestFor(it) { return IPEImport.suggestPage(pageIndex(), it); }
  // 점수가 높은 세부항목 3개(선택 목록 맨 위 "비슷한 세부항목"). 첫 추천이 틀려도 정답이 대개 이 안에 있다
  function nearFor(it) { return IPEImport.rankPages(pageIndex(), it).slice(0, 3).map(function (r) { return r.id; }).filter(pageOf); }
  // 없는 페이지는 지우고, auto면 비어 있을 때 추천한다
  function linkPage(it, auto) {
    if (it.pg && !pageOf(it.pg)) delete it.pg;
    if (auto && !it.pg) { var g = suggestFor(it); if (g) it.pg = g; }
    return it;
  }
  // 저장할 때: 과목이 비어 있으면 연결한 페이지의 과목으로
  function fixPage(it, auto) {
    linkPage(it, auto);
    if (it.pg && !it.sub) it.sub = pageOf(it.pg).subject.id;
    return it;
  }
  // 미리 보기의 과목 표시. 과목을 모르는 문제는 고른 세부항목의 과목으로 저장되므로 '(자동)'을 붙여 보인다
  function previewSubj(it) { return it.sub || !it.pg ? subjLabel(it.sub) : subjLabel(pageOf(it.pg).subject.id) + ' (자동)'; }
  // near: 맨 위에 따로 보여 줄 페이지 id들(같은 페이지가 아래 과목 목록에도 있지만, 고른 표시는 위쪽에만)
  function pageOptions(sub, val, auto, near) {
    near = near || [];
    var opt = function (p, sel) { return '<option value="' + p.id + '"' + (sel ? ' selected' : '') + '>' + esc(p.code + ' ' + p.sub.title) + '</option>'; };
    var h = (auto ? '<option value="*"' + (val === '*' ? ' selected' : '') + '>자동 추천</option>' : '') + '<option value=""' + (val ? '' : ' selected') + '>세부항목 연결 안 함</option>';
    if (near.length) h += '<optgroup label="비슷한 세부항목">' + near.map(function (id) { return opt(pageOf(id), id === val); }).join('') + '</optgroup>';
    // 다른 과목의 세부항목이 연결되어 있으면(실기 문제에 필기 개념 등) 과목 목록에 없으므로 따로 보인다
    var cur = pageOf(val);
    if (cur && sub && cur.subject.id !== sub && near.indexOf(val) < 0) h += '<optgroup label="지금 연결한 세부항목">' + opt(cur, true) + '</optgroup>';
    IPE.subjects.forEach(function (s) {
      if (sub && s.id !== sub) return;
      var ps = subjectPages(s);
      if (ps.length) h += '<optgroup label="' + esc(subjectName(s) + ' ' + s.title) + '">' + ps.map(function (p) { return opt(p, p.id === val && near.indexOf(p.id) < 0); }).join('') + '</optgroup>';
    });
    return h;
  }
  // 다른 시험 문제로 보이면 그 시험의 #/mine으로 붙여 넣은 내용을 옮긴다(같은 사이트라 sessionStorage를 함께 씀)
  var CARRY = 'mine-carry';
  function isOther(src) { var o = EXAM.other; return !!(o && o.detect && src && o.detect.test(src)); }
  function otherPath() { return EXAM.other.path + (/^https?:$/.test(location.protocol) ? '' : 'index.html') + '#/mine'; }
  function removeMine(id) { unsetItem('custom', id); unsetItem('wrong', 'c:' + id); unsetItem('stats', 'c:' + id); }
  function exportItem(c) {
    var o = { exam: EXAM.id, subject: /^s[1-4]$/.test(c.sub) ? +c.sub.charAt(1) : c.sub === 'p' ? '실기' : undefined, q: c.q };
    if (c.code) o.code = c.code;
    if (c.type === 'short') { o.type = 'short'; o.ans = c.ans; if (c.myText) o.my = c.myText; }
    else { o.o = c.o; o.a = c.a; if (c.my) o.my = c.my; }
    if (c.e) o.e = c.e;
    if (c.pg) o.page = c.pg;
    return o;
  }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name.replace(/[\\/:*?"<>|]+/g, '_') + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function copyText(text, msg) {
    var done = function () { toast(msg || '복사했습니다. AI 대화창에 붙여 넣고 문제를 이어 붙이세요.'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  }

  function renderMine(arg) {
    if (!window.IPEImport) { main.innerHTML = '<div class="empty">문제 해석기를 불러오지 못했습니다. 새로고침해 주세요.</div>'; return; }
    if (arg.indexOf('solve/') === 0) return renderMineSolve(arg.slice(6));
    var editId = arg.indexOf('edit/') === 0 ? arg.slice(5) : '', edit = editId && Object.prototype.hasOwnProperty.call(state.custom, editId) && state.custom[editId];
    if (editId && !edit) { main.innerHTML = '<div class="empty">없는 문제입니다. <a href="#/mine">내 문제로</a></div>'; renderSidebar(null); return; }
    if (edit) mineTab = 'form';
    var carry = null;
    if (!edit) {
      try { carry = JSON.parse(sessionStorage.getItem(CARRY) || 'null'); sessionStorage.removeItem(CARRY); } catch (e) { carry = null; }
      if (carry && (carry.tab === 'text' || carry.tab === 'json') && typeof carry.text === 'string') { mineTab = carry.tab; if (carry.set) mineLast.set = String(carry.set).slice(0, 60); }
      else carry = null;
    }
    var sets = mineSets(), total = 0;
    sets.forEach(function (x) { total += x.ids.length; });
    var subjSel = function (name, val) { return '<select name="' + name + '" id="' + (name === 'sub' ? 'mfSub' : 'mSubj') + '">' + SUBJ_OPTS.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (val || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    // 탭: 고른 탭만 Tab 키로 들어가고(나머지 tabindex=-1), ←/→/Home/End로 옮긴다(WAI-ARIA 탭 패턴)
    var tab = function (id, label) { var on = mineTab === id; return '<button type="button" role="tab" id="mtab-' + id + '" aria-controls="mpane-' + id + '" class="mine-tab' + (on ? ' on' : '') + '" data-tab="' + id + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + label + '</button>'; };
    var pane = function (id) { return '<div class="mine-pane"' + (edit ? '' : ' role="tabpanel" aria-labelledby="mtab-' + id + '"') + ' id="mpane-' + id + '" data-pane="' + id + '"' + (mineTab === id ? '' : ' hidden') + '>'; };
    var ev = function (v) { return esc(v == null ? '' : v); };
    var c = edit || { type: 'mc', o: [], a: 0, my: 0 };
    var html = '<article class="page mine"><h1>' + (edit ? '내 문제 고치기' : '내 문제 올리기') + '</h1>' +
      '<p class="lead">다른 CBT(이기적 CBT 등)에서 틀린 문제를 올리면 오답노트에 들어가 이 사이트 문제처럼 다시 풀 수 있습니다. 서로 다른 날에 연속 ' + STREAK_OUT + '번 맞히면 오답노트에서 빠지고, 문제는 아래 목록에 남아 언제든 다시 풀 수 있습니다.</p>' +
      '<section class="mine-add">' +
      (edit ? '' : '<div class="mine-common"><label>회차 이름 <input id="mSet" list="mSetList" maxlength="60" placeholder="예: 2024년 2회 필기" autocomplete="off" value="' + ev(mineLast.set) + '"></label>' +
        '<datalist id="mSetList">' + sets.map(function (x) { return '<option value="' + ev(x.name) + '">'; }).join('') + '</datalist>' +
        '<label>기본 과목 ' + subjSel('subj', mineLast.subj) + '</label></div>' +
        '<div class="mine-tabs" role="tablist" aria-label="올리는 방법">' + tab('text', '붙여넣기') + tab('json', 'JSON') + tab('form', '직접 입력') + '</div>') +
      pane('text') +
        '<p class="muted">CBT 결과·해설 화면에서 문제부터 해설까지 복사해 붙여 넣으세요. <b>1. 문제</b>, <b>① 보기</b>, <b>정답: ③</b>, <b>내 답: ②</b>, <b>해설: …</b> 같은 줄을 찾아 읽고, <b>' + EXAM.importer.headExample + '</b> 같은 줄로 과목을 나눕니다. 형식이 달라 못 읽으면 JSON이나 직접 입력을 쓰세요.</p>' +
        '<textarea id="mText" rows="10" aria-label="CBT 문제 붙여넣기" placeholder="1. 문제 내용&#10;① 보기1&#10;② 보기2&#10;③ 보기3&#10;④ 보기4&#10;정답: ③&#10;내 답: ②&#10;해설: …"></textarea>' +
        '<p><button class="btn primary" type="button" id="mParseText">읽어 오기</button></p></div>' +
      pane('json') +
        '<p class="muted">정해진 형식의 JSON 파일을 고르거나 내용을 붙여 넣으세요. CBT 화면을 캡처해 AI에게 바꿔 달라고 할 때는 요청 문구를 복사해 쓰면 됩니다.</p>' +
        '<p class="tools"><button class="btn" type="button" id="mTemplate">양식 받기</button><button class="btn" type="button" id="mPrompt">AI 요청 문구 복사</button>' +
        '<label class="btn file-btn">파일 고르기<input type="file" id="mFile" accept=".json,application/json,text/plain"></label></p>' +
        '<textarea id="mJson" rows="10" class="mono" aria-label="JSON 붙여넣기" placeholder="{&quot;title&quot;: &quot;2024년 2회 필기&quot;, &quot;items&quot;: [ … ]}"></textarea>' +
        '<p><button class="btn primary" type="button" id="mParseJson">읽어 오기</button></p></div>' +
      pane('form') +
        '<form id="mForm" class="mine-form" novalidate>' +
        (edit ? '<label>회차 이름 <input name="set" maxlength="60" value="' + ev(c.set) + '"></label>' : '') +
        '<div class="row"><label>과목 ' + subjSel('sub', edit ? c.sub : '') + '</label>' +
        '<span class="radio-row"><label><input type="radio" name="type" value="mc"' + (c.type !== 'short' ? ' checked' : '') + '> 객관식</label><label><input type="radio" name="type" value="short"' + (c.type === 'short' ? ' checked' : '') + '> 단답형</label></span></div>' +
        '<label>문제<textarea name="q" rows="3">' + ev(c.q) + '</textarea></label>' +
        '<details' + (c.code ? ' open' : '') + '><summary>코드 (문제에 코드가 있을 때만)</summary><textarea name="code" rows="5" class="mono" aria-label="코드">' + ev(c.code) + '</textarea></details>' +
        '<fieldset class="mf-mc"' + (c.type === 'short' ? ' hidden' : '') + '><legend>보기 · 정답에 표시</legend>' +
        [1, 2, 3, 4].map(function (i) {
          return '<div class="mf-opt"><label class="mf-a" title="정답"><input type="radio" name="a" value="' + i + '"' + (c.a === i ? ' checked' : '') + '><span>' + '①②③④'[i - 1] + '</span></label><input name="o' + i + '" aria-label="보기 ' + i + '" placeholder="보기 ' + i + '" value="' + ev(c.o && c.o[i - 1]) + '"></div>';
        }).join('') +
        '<label>CBT에서 고른 답 <select name="my"><option value="0">모름·생략</option>' + [1, 2, 3, 4].map(function (i) { return '<option value="' + i + '"' + (c.my === i ? ' selected' : '') + '>' + '①②③④'[i - 1] + '</option>'; }).join('') + '</select></label></fieldset>' +
        '<fieldset class="mf-short"' + (c.type === 'short' ? '' : ' hidden') + '><legend>정답</legend><label>정답 (인정할 답이 여럿이면 | 로 구분)<input name="ans" value="' + ev((c.ans || []).join(' | ')) + '"></label>' +
        '<label>CBT에서 쓴 답<input name="myText" value="' + ev(c.myText) + '"></label></fieldset>' +
        '<label>해설·메모<textarea name="e" rows="3">' + ev(c.e) + '</textarea></label>' +
        '<label>세부항목 <select name="pg">' + pageOptions('', edit ? (pageOf(c.pg) ? c.pg : '') : '*', true, edit ? nearFor(c) : null) + '</select></label>' +
        (edit ? '' : '<label class="check"><input type="checkbox" name="wrong" checked> 오답노트에 넣기</label>') +
        '<div class="mf-err" role="alert"></div>' +
        '<div class="actions">' + (edit ? '<a class="btn" href="#/mine">취소</a><button class="btn primary" type="submit">고친 내용 저장</button>' : '<button class="btn primary" type="submit">추가</button>') + '</div></form></div>' +
      '<div id="mPreview"></div></section>';
    if (!edit) {
      html += '<section class="mine-list"><h2>올린 문제 <span class="muted">' + total + '문제</span></h2>';
      if (!sets.length) html += '<div class="empty">아직 올린 문제가 없습니다.</div>';
      sets.forEach(function (x, si) {
        var inWrong = x.ids.filter(function (id) { return state.wrong['c:' + id]; }).length;
        html += '<div class="mine-set"><div class="mine-set-head"><b>' + ev(x.name || '이름 없는 회차') + '</b><span class="muted">' + x.ids.length + '문제 · 오답노트 ' + inWrong + '</span>' +
          '<span class="mine-set-btns"><a class="btn primary" href="#/mine/solve/' + encodeURIComponent(x.name) + '">풀기</a><button class="btn" type="button" data-export="' + si + '">JSON</button><button class="btn" type="button" data-delset="' + si + '">회차 삭제</button></span></div>' +
          '<details><summary>문제 목록</summary><ol class="mine-items">' + x.ids.map(function (id) {
            var it = state.custom[id];
            return '<li><span class="tag">' + subjLabel(it.sub) + '</span>' + (pageOf(it.pg) ? '<a class="tag" href="#/p/' + it.pg + '">' + esc(pageOf(it.pg).code) + '</a>' : '') + '<span class="qt">' + ev(it.q.split('\n')[0].slice(0, 80)) + '</span>' + (state.wrong['c:' + id] ? '<span class="tag bad">오답</span>' : '') +
              '<span class="mine-item-btns"><a class="btn" href="#/mine/edit/' + id + '">고치기</a><button class="btn" type="button" data-del="' + id + '">삭제</button></span></li>';
          }).join('') + '</ol></details></div>';
      });
      if (sets.length) {
        var pctUsed = Math.min(100, Math.round(stateSize() / SIZE_MAX * 100)), pctMine = Math.min(pctUsed, Math.round(byteLen(state.custom) / SIZE_MAX * 100));
        html += '<p class="tools"><button class="btn" type="button" id="mExportAll">전체 JSON 내보내기(백업)</button></p><p class="muted mine-size"><span class="acc"><i style="width:' + pctUsed + '%"></i></span> 저장 공간 ' + pctUsed + '% 사용 · 그중 올린 문제 ' + pctMine + '% (로그인 동기화 한도 기준)' +
          (pctUsed >= 80 ? '<br>공간이 얼마 남지 않았습니다. 오래된 회차를 JSON으로 내보낸 뒤 지우면 공간이 생깁니다.' : '') + '</p>';
      }
      html += '</section>';
    }
    main.innerHTML = html + '</article>';
    renderSidebar(null);

    var setIn = $('#mSet'), subjIn = $('#mSubj'), preview = $('#mPreview');
    var defaults = function () { return { set: setIn ? setIn.value.trim() : '', subject: subjIn ? subjIn.value : '' }; };
    if (setIn) { setIn.oninput = function () { mineLast.set = setIn.value; }; subjIn.onchange = function () { mineLast.subj = subjIn.value; }; }
    // 탭
    var tabs = Array.prototype.slice.call(main.querySelectorAll('.mine-tab'));
    var pick = function (b) {
      mineTab = b.getAttribute('data-tab');
      tabs.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      main.querySelectorAll('.mine-pane').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== mineTab; });
      preview.innerHTML = ''; minePreview = null;
    };
    tabs.forEach(function (b, i) {
      b.onclick = function () { pick(b); };
      b.onkeydown = function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (j === null) return;
        e.preventDefault();
        var t = tabs[(j + tabs.length) % tabs.length]; pick(t); t.focus();
      };
    });
    // 미리 보기 → 추가
    function showPreview(r, src) {
      var d = defaults();
      r.items.forEach(function (it) {
        if (!it.set) it.set = d.set || r.set || (new Date().toLocaleDateString('ko-KR') + ' 올린 문제');
        if (!it.sub) it.sub = d.subject;
        linkPage(it, true);
      });
      minePreview = r;
      var h = '<div class="mine-preview" aria-live="polite">';
      var o = EXAM.other;
      if (isOther(src)) h += '<div class="note mine-other"><b>' + esc(o.name) + ' 문제로 보입니다.</b> 여기서 추가하면 이 시험의 오답노트에 들어갑니다. ' + esc(o.name) + ' 오답노트에 넣으려면 아래 버튼을 누르세요. 붙여 넣은 내용을 그대로 가져갑니다.' +
        '<p><button class="btn" type="button" id="mOther">' + esc(o.name) + '에서 올리기</button></p></div>';
      h += '<p><b>' + r.items.length + '문제</b>를 읽었습니다.' + (r.errors.length ? ' <span class="bad-text">못 읽은 문제 ' + r.errors.filter(function (e) { return e.n; }).length + '개</span>' : '') + '</p>';
      if (r.errors.length) h += '<div class="note"><ul>' + r.errors.map(function (e) { return '<li>' + (e.n ? e.n + '번: ' : '') + esc(e.msg) + (e.q ? ' — ' + esc(e.q) : '') + '</li>'; }).join('') + '</ul>' + (r.items.length ? '읽은 문제만 추가하거나, ' : '') + '글을 고쳐 다시 읽어 오거나 직접 입력으로 넣으세요.</div>';
      if (r.items.length) {
        h += '<ol class="mine-items">' + r.items.map(function (it, i) {
          var ans = it.type === 'short' ? it.ans.join(' / ') : '①②③④⑤'[it.a - 1] + ' ' + it.o[it.a - 1];
          return '<li><span class="tag">' + previewSubj(it) + '</span><span class="qt">' + esc(it.q.split('\n')[0].slice(0, 70)) + '</span><span class="muted">정답 ' + esc(ans) + (it.my ? ' · 내 답 ' + '①②③④⑤'[it.my - 1] : '') + '</span>' +
            '<select class="mine-pg" data-i="' + i + '" aria-label="' + (i + 1) + '번 문제에 연결할 세부항목">' + pageOptions(it.sub, it.pg || '', false, nearFor(it)) + '</select></li>';
        }).join('') + '</ol>';
        h += '<p class="muted">세부항목은 문제 글을 보고 추천했습니다. 다르면 바꾸세요. 연결하면 오답노트의 "개념 다시 보기"로 그 페이지에 가고, 학습 통계의 약한 세부항목에도 함께 셉니다.</p>';
        h += '<p class="muted">회차: ' + esc(r.items[0].set) + ' · 추가하면 저장 공간 약 ' + Math.min(100, Math.round(stateSize(r.items) / SIZE_MAX * 100)) + '%</p><label class="check"><input type="checkbox" id="mToWrong" checked> 오답노트에 넣기</label>' +
          '<div class="actions"><button class="btn primary" type="button" id="mAdd">' + r.items.length + '문제 추가</button></div>';
      }
      preview.innerHTML = h + '</div>';
      preview.querySelectorAll('.mine-pg').forEach(function (sel) {
        sel.onchange = function () { var it = minePreview.items[+sel.getAttribute('data-i')]; if (sel.value) it.pg = sel.value; else delete it.pg; sel.parentNode.querySelector('.tag').textContent = previewSubj(it); };
      });
      var mo = $('#mOther');
      if (mo) mo.onclick = function () {
        try { sessionStorage.setItem(CARRY, JSON.stringify({ tab: mineTab, text: src, set: setIn ? setIn.value.trim() : '' })); } catch (e) {}
        location.href = otherPath();
      };
      var add = $('#mAdd');
      if (add) add.onclick = function () {
        var res = addMine(minePreview.items.map(function (it) { return fixPage(it, false); }), $('#mToWrong').checked);
        if (!res) return;
        mineLast.set = minePreview.items.length ? minePreview.items[0].set : mineLast.set;
        minePreview = null;
        toast(res.added + '문제를 추가했습니다.' + (res.dup ? ' 이미 있는 ' + res.dup + '문제는 건너뛰었습니다.' : ''));
        renderMine('');
      };
      preview.scrollIntoView({ block: 'nearest' });
    }
    function readJSON(v) { showPreview(IPEImport.parseJSON(v, { foreign: isOther(v) }), v); }
    var pt = $('#mParseText');
    if (pt) pt.onclick = function () { var v = $('#mText').value; showPreview(IPEImport.parseText(v, defaults()), v); };
    var pj = $('#mParseJson');
    if (pj) pj.onclick = function () { var v = $('#mJson').value; readJSON(v); };
    var tp = $('#mTemplate');
    if (tp) tp.onclick = function () { download('내문제-양식', IPEImport.TEMPLATE); };
    var pr = $('#mPrompt');
    if (pr) pr.onclick = function () { copyText(IPEImport.PROMPT); };
    var fi = $('#mFile');
    if (fi) fi.onchange = function () {
      var f = fi.files && fi.files[0];
      if (!f) return;
      if (f.size > 2000000) { alert('파일이 너무 큽니다(2MB까지).'); return; }
      var rd = new FileReader();
      rd.onload = function () { var v = String(rd.result); $('#mJson').value = v; readJSON(v); };
      rd.readAsText(f, 'utf-8');
    };
    // 직접 입력
    var form = $('#mForm');
    form.querySelectorAll('input[name=type]').forEach(function (r) {
      r.onchange = function () { var short = form.type.value === 'short'; form.querySelector('.mf-mc').hidden = short; form.querySelector('.mf-short').hidden = !short; };
    });
    form.onsubmit = function (e) {
      e.preventDefault();
      var short = form.type.value === 'short', pgSel = form.pg.value, raw = { subject: form.sub.value, q: form.q.value, code: form.code.value, e: form.e.value, page: pgSel === '*' ? '' : pgSel };
      if (short) { raw.type = 'short'; raw.ans = form.ans.value.split('|'); raw.my = form.myText.value; }
      else {
        raw.o = [1, 2, 3, 4].map(function (i) { return form['o' + i].value; });
        while (raw.o.length > 2 && !raw.o[raw.o.length - 1].trim()) raw.o.pop();   // 보기가 2~3개인 문제
        raw.a = +((form.querySelector('input[name=a]:checked') || {}).value || 0);
        raw.my = +form.my.value;
      }
      var r = IPEImport.check(raw, edit ? { set: form.set.value } : defaults());
      if (!r.item.set) r.item.set = edit ? '' : (new Date().toLocaleDateString('ko-KR') + ' 올린 문제');
      if (r.errors.length) { form.querySelector('.mf-err').textContent = r.errors.join(', '); return; }
      fixPage(r.item, pgSel === '*');
      if (edit) {
        r.item.t = Date.now();
        setItem('custom', editId, r.item); save(); rebuildMine();
        toast('고친 내용을 저장했습니다.');
        location.hash = '#/mine';
        return;
      }
      var res = addMine([r.item], form.wrong.checked);
      if (!res) return;
      toast(res.added ? '1문제를 추가했습니다.' : '이미 있는 문제입니다.');
      var keepSub = form.sub.value;
      mineLast.set = r.item.set;
      renderMine('');
      $('#mForm').sub.value = keepSub;   // 같은 회차·과목을 이어서 입력하기 쉽게
      $('#mForm').q.focus();
    };
    // 목록
    main.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () { if (!confirm('이 문제를 지울까요?')) return; removeMine(b.getAttribute('data-del')); save(); rebuildMine(); updateWrongCount(); renderMine(''); };
    });
    main.querySelectorAll('[data-delset]').forEach(function (b) {
      b.onclick = function () {
        var x = sets[+b.getAttribute('data-delset')];
        if (!confirm('"' + (x.name || '이름 없는 회차') + '" ' + x.ids.length + '문제를 모두 지울까요? 오답노트와 풀이 기록에서도 빠집니다.')) return;
        x.ids.forEach(removeMine); save(); rebuildMine(); updateWrongCount(); renderMine('');
      };
    });
    main.querySelectorAll('[data-export]').forEach(function (b) {
      b.onclick = function () { var x = sets[+b.getAttribute('data-export')]; download(x.name || '내문제', JSON.stringify({ title: x.name, items: x.ids.map(function (id) { return exportItem(state.custom[id]); }) }, null, 2)); };
    });
    var ea = $('#mExportAll');
    if (ea) ea.onclick = function () {
      // 회차가 여럿이면 문제마다 set을 넣어 한 파일로
      download('내문제-전체-' + new Date().toISOString().slice(0, 10), JSON.stringify({ title: '', items: sets.reduce(function (a, x) { return a.concat(x.ids.map(function (id) { var o = exportItem(state.custom[id]); o.set = x.name; return o; })); }, []) }, null, 2));
    };
    if (edit) form.q.focus();
    if (carry) {
      $(carry.tab === 'json' ? '#mJson' : '#mText').value = carry.text;
      $(carry.tab === 'json' ? '#mParseJson' : '#mParseText').click();
      toast('가져온 내용을 읽었습니다. 확인하고 추가하세요.');
    }
  }
  function renderMineSolve(enc) {
    var name; try { name = decodeURIComponent(enc); } catch (e) { name = enc; }
    var x = mineSets().filter(function (s) { return s.name === name; })[0];
    if (!x) { main.innerHTML = '<div class="empty">없는 회차입니다. <a href="#/mine">내 문제로</a></div>'; renderSidebar(null); return; }
    var entries = x.ids.map(function (id) { var q = qById['c:' + id]; return { qid: 'c:' + id, item: q.item, page: q.page }; });
    main.innerHTML = '<article class="page"><div class="crumb"><a href="#/mine">내 문제</a></div><h1>' + esc(name || '이름 없는 회차') + '</h1>' +
      '<p class="lead">' + entries.length + '문제 · 틀리면 오답노트에 들어가고, 오답노트 문제는 서로 다른 날에 연속 ' + STREAK_OUT + '번 맞히면 빠집니다. ' + KBD_HINT + '</p>' +
      '<section class="quiz" style="margin-top:0">' + quizHTML(entries, { instant: true, showSource: false }) + '</section></article>';
    bindQuiz(main, { instant: true });
    renderSidebar(null);
  }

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
      '<span class="muted">학습 내용 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ko" target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a> · 코드 MIT · 글꼴 Pretendard(OFL)</span>';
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

  // ---------- 기기 간 동기화용 연결부(assets/sync.js가 사용) ----------
  // 기록을 통째로 바꾼다(동기화·로그아웃, 다른 탭에서 바뀐 기록).
  // 주인이 바뀌면(로그아웃, 계정 전환, 이 기기 기록 버리기) 풀던 모의고사와 채점 결과 화면도 끝낸다. 그대로 두면 이전 계정의 답과 점수가 다시 저장된다.
  function swapState(next) {
    var was = state.owner, stop = next.owner !== was &&
      (mockLive && live ? !next.drafts[live.kind] && (was || !untouched()) : was && /^#\/p?mock$/.test(location.hash));
    state = next;
    if (stop) { mockLive = false; live = null; pmPend = 0; clearInterval(timerId); clearTimeout(pmTypeTimer); history.replaceState(null, '', '#/'); }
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
    clearDraft: function () { clearDraft(); dropBroken(); },   // 기록을 버릴 때(로그아웃, 계정이 바뀜) 부른다
    dropBroken: dropBroken,
    toast: toast,
    isBusy: function () { return !!mockLive; }
  };

  // ---------- 라우팅 ----------
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    // 채점 전 모의고사에서 나갈 때 확인(답과 남은 시간은 저장되어 있어 이어 풀 수 있다)
    if (pmPend) {
      if (h !== 'pmock' && !confirm(pendMsg())) { history.replaceState(null, '', '#/pmock'); return; }
      if (h === 'pmock') return;
      pmPend = 0;
    }
    if (mockLive && h !== mockLive && !untouched()) {
      if (!confirm('모의고사를 풀고 있습니다. 지금까지 쓴 답과 남은 시간은 저장되어, 다시 모의고사에 들어오면 이어서 풀 수 있습니다.\n\n다른 화면으로 이동할까요?')) {
        history.replaceState(null, '', '#/' + mockLive);
        return;
      }
      saveLive(true);
    }
    mockLive = false; live = null;
    clearInterval(timerId); clearTimeout(pmTypeTimer);
    setSidebar(false);
    render(h);
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  function render(h) {
    pageMarks = null;
    rebuildMine();
    if (h.indexOf('p/') === 0) renderPage(h.slice(2));
    else if (h === 'privacy') renderPrivacy();
    else if (h === 'changes') renderChanges();
    else if (h === 'move' && window.IPEMove) { IPEMove.render(main); renderSidebar(null); }
    else if (h === 'backup' && window.IPEMove) { IPEMove.backup(main); renderSidebar(null); }
    else if (h === 'mine' || h.indexOf('mine/') === 0) renderMine(h.slice(5));
    else if (h === 'wrong/print' || h.indexOf('wrong/print/') === 0) renderWrongPrint(h.slice(12));
    else if (h === 'wrong' || h.indexOf('wrong/') === 0) renderWrong(h.slice(6));
    else if (h === 'memo' || h.indexOf('memo/') === 0) renderMemo(h.slice(5));
    else if (h === 'mock') renderMock(false);
    else if (h === 'practice' || h.indexOf('practice/') === 0) renderPractice(h.slice(9));
    else if (h === 'pmock' && EXAM.pmock) renderPMock(false);
    else if (EXAM.pmock && (h === 'drill' || h.indexOf('drill/') === 0)) renderDrill(h.slice(6) || 'all');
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
  // 다른 기기의 기록을 받아 왔을 때: 문제를 풀던 화면은 그대로 두고, 목록 화면만 다시 그린다.
  function softRefresh() {
    rebuildMine();
    updateWrongCount();
    if (mockLive) {
      // 아직 손대지 않은 새 모의고사를 보고 있는데 다른 기기에서 풀던 것이 도착하면 그것을 이어서 푼다
      if (untouched() && state.drafts[live.kind]) { if (live.kind === 'mock') renderMock(false); else renderPMock(false); toast('다른 기기에서 풀던 모의고사를 불러왔습니다.'); }
      return;
    }
    var h = location.hash.replace(/^#\/?/, '');
    // 오답노트·문제 화면은 푸는 중일 수 있어 다시 그리지 않는다(오답 수 배지만 바뀜, 다음에 들어올 때 반영)
    if (h === '' || h === 'privacy') { var y = window.pageYOffset; render(h); window.scrollTo(0, y); }
  }
  // 같은 브라우저의 다른 탭에서 기록이 바뀌면 이 탭도 따라간다(안 그러면 이 탭이 저장할 때 덮어씀)
  window.addEventListener('storage', function (e) { if (e.key === KEY) { swapState(load()); softRefresh(); warnBroken(); } });
  window.addEventListener('hashchange', route);
  window.addEventListener('beforeunload', function (e) { if ((mockLive && !untouched()) || pmPend) { saveLive(false); e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('pagehide', function () { saveLive(false); });
  // 다른 앱으로 가거나 화면을 끄면 풀던 모의고사를 저장한다(로그인했으면 assets/sync.js가 곧바로 계정에 보냄 — 이 리스너가 먼저 등록되어 먼저 실행됨)
  document.addEventListener('visibilitychange', function () { 
    if (document.visibilityState === 'hidden') saveLive(true);
    else if (mockLive && live && live.tick) live.tick();   // 돌아오면 바로 남은 시간을 고치고, 떠난 사이 끝났으면 제출한다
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
      toast('새 버전이 게시되었습니다.', 0, { label: '새로고침', fn: function () {
        if (mockLive && !confirm('풀던 모의고사는 저장되어 이어서 풀 수 있습니다. 새로고침할까요?')) { updateShown = false; return; }
        if (pmPend && !confirm(pendMsg())) { updateShown = false; return; }
        saveLive(false); mockLive = false; pmPend = 0; location.reload();
      } });
    });
  }

  updateWrongCount();
  renderFoot();
  route();
  announceVersion();
  warnBroken();
})();
