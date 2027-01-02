// 모의고사와 랜덤 풀기 화면: 필기·실기 모의고사(#/mock, #/pmock), 필기 랜덤(#/practice), 실기 랜덤(#/drill).
// app.js보다 먼저 불러오고, app.js가 공통 함수를 담은 A를 넘겨 IPEParts.mock(A)로 시작한다. 기록은 통째로 바뀔 수 있어 늘 A.state로 읽는다.
window.IPEParts = window.IPEParts || {};
window.IPEParts.mock = function (A) {
  'use strict';
  var EXAM = A.EXAM, setItem = A.setItem, save = A.save, saveLocal = A.saveLocal, unsetItem = A.unsetItem, dropLegacyDraft = A.dropLegacyDraft, $ = A.$,
    mmss = A.mmss, shuffle = A.shuffle, writtenSubjects = A.writtenSubjects, subjectPages = A.subjectPages, entriesOf = A.entriesOf,
    optionOrder = A.optionOrder, draftOk = A.draftOk, qById = A.qById, hourText = A.hourText, KBD_HINT = A.KBD_HINT, ENTER_HINT = A.ENTER_HINT, esc = A.esc, quizHTML = A.quizHTML,
    main = A.main, mockFilter = A.mockFilter, bindQuiz = A.bindQuiz, scrollToQ = A.scrollToQ, record = A.record, reveal = A.reveal,
    guessHTML = A.guessHTML, conceptHTML = A.conceptHTML, updateWrongCount = A.updateWrongCount, renderSidebar = A.renderSidebar, weakWritten = A.weakWritten,
    subjectName = A.subjectName, PRACTICE_N = A.PRACTICE_N, shortHint = A.shortHint, partHint = A.partHint, caseNote = A.caseNote, codeBlock = A.codeBlock, filesHTML = A.filesHTML,
    pmockAnswered = A.pmockAnswered, bindColab = A.bindColab, prep = A.prep, restore = A.restore, filled = A.filled,
    modelHTML = A.modelHTML, checksHTML = A.checksHTML, bindChecks = A.bindChecks, projPass = A.projPass, projTotal = A.projTotal, snapshot = A.snapshot;

  // ---------- 모의고사 ----------
  // 풀던 모의고사는 state.drafts에 저장해 두고(문항·보기 순서·선택·표시·남은 시간), 다시 들어오면 이어서 푼다.
  // 답을 고르거나 쓸 때는 save()로 저장해 로그인한 경우 다른 기기에도 보내고, 남은 시간은 15초마다 이 기기에만 저장한다
  // (매초 보내면 동기화가 끝없이 미뤄지므로). 화면을 떠나거나 창을 닫을 때도 저장한다.
  var MOCK_MS = EXAM.mock.minutes * 60000, PMOCK_MS = EXAM.pmock ? EXAM.pmock.minutes * 60000 : 0;
  var mockLive = false;   // 채점 전 모의고사 화면에 있으면 그 경로('mock' 필기 · 'pmock' 실기)
  var live = null;   // 풀고 있는 모의고사 { kind, d }
  var timerId = null;
  function getDraft(kind) { var d = A.state.drafts[kind]; return d ? JSON.parse(JSON.stringify(d)) : null; }
  // u는 늘 앞으로만 간다: 시계가 빠른 다른 기기에서 받은 draft라도 이어서 저장하거나 지운 것이 이기도록
  function putDraft(kind, d, push) {
    var cur = A.state.drafts[kind], del = A.state.del['drafts:' + kind] || 0;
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
    var d = A.state.drafts[kind]; if (!d) return;
    unsetItem('drafts', kind);
    A.state.del['drafts:' + kind] = Math.max(A.state.del['drafts:' + kind], (d.u || 0) + 1);
  }
  function clearDraft() { dropDraft('mock'); dropDraft('pmock'); dropLegacyDraft(); }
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
  var FILTER_BOX = '<div class="mock-filter" id="mockFilter" role="group" aria-label="보여 줄 문항"></div>';
  function gridResult(b, ok) {
    b.className = ok === true ? 'g-ok' : ok === false ? 'g-bad' : 'g-pend';
    b.setAttribute('aria-label', b.textContent + '번, ' + (ok === true ? '맞힘' : ok === false ? '틀림' : '직접 채점 남음'));
  }
  // 안 푼 문제를 먼저(무작위), 그다음 푼 지 오래된 순서로 늘어놓는다.
  // shown: 방금 보여 준 문제 id 배열. 풀지 않고 다시 뽑을 때 같은 문제가 또 나오지 않게 맨 뒤로 보낸다
  function freshFirst(list, shown) {
    var t = function (en) { return (A.state.stats[en.qid] || {}).t || 0; };
    var late = function (en) { return shown && shown.indexOf(en.qid) >= 0 ? 1 : 0; };
    return shuffle(list).sort(function (a, b) { return late(a) - late(b) || t(a) - t(b); });
  }
  function qidsOf(list) { return list.map(function (en) { return en.qid; }); }
  function unseenOf(list) { return list.filter(function (en) { return !A.state.stats[en.qid]; }); }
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
    var old = fresh ? null : A.savedDone('mock');   // 채점한 결과로 돌아왔으면 그것을 다시 보인다(기록은 건드리지 않음)
    var draft = old ? old.d : fresh ? null : getDraft('mock');
    if (!draftOk('mock', draft)) draft = null;
    var resumed = !!draft && !old;
    if (!old) A.keepDone('mock', null);
    if (!draft) { draft = newDraft(); beginDraft('mock', draft, fresh); }
    var sets = draft.sets.map(function (x) {
      return { s: IPE.subjects.filter(function (s) { return s.id === x.sid; })[0], list: x.qids.map(function (k) { var o = qById[k]; return { qid: k, item: o.item, page: o.page }; }) };
    });
    var all = []; sets.forEach(function (x) { all = all.concat(x.list); });
    var html = '<article class="page mock" style="max-width:860px"><h1>필기 모의고사</h1><p class="lead">과목마다 문제은행에서 ' + EXAM.mock.per + '문항씩, 주요항목마다 고르게 뽑고 아직 안 푼 문제부터 냅니다(총 ' + all.length + '문항). 제한시간 ' + hourText(EXAM.mock.minutes) + '이고, 제출하면 과목별 점수와 합격 여부, 해설을 보여줍니다. ' +
      '풀던 답과 남은 시간은 자동 저장되어 다른 화면에 다녀오거나 창을 닫아도 이어서 풀 수 있습니다. ' + KBD_HINT + '</p>' +
      (resumed ? '<div class="note resume">이전에 풀던 모의고사를 이어서 풉니다. <button class="btn" type="button" id="restartMock">새 모의고사로 다시 시작</button></div>' : '') +
      '<div class="mock-head" id="mockHead"><span class="timer" id="timer">' + mmss(draft.left) + '</span><span id="answered"></span>' +
      '<button class="btn" type="button" id="gridBtn" aria-expanded="false" aria-controls="mockGrid"><span class="wide">문항 </span>번호판</button>' +
      '<button class="btn primary" id="submitMock" type="button">제출<span class="wide">하고 채점</span></button>' + FILTER_BOX +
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
    if (!old) { mockLive = 'mock'; live = { kind: 'mock', d: draft }; }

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

    if (old) grade(old.timeUp);
    else {
      startTimer(draft, function () { grade(true); });
      if (draft.left <= 0) grade(true);
    }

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
          if (!old) record(en.qid, ok, true);
          reveal(qEl, en.item, pick, (ok ? guessHTML(en.qid) : '') + conceptHTML(en.qid));
          var g = $('#mockGrid [data-go="' + en.qid + '"]'); if (g) gridResult(g, ok);
        });
        var score = x.list.length ? Math.round(right / x.list.length * 100) : 0;
        if (score < 40) allPass = false;
        total += score; cnt++; scores.push(score);
        rows += '<tr><td>' + x.s.no + '과목 ' + esc(x.s.title) + '</td><td>' + right + ' / ' + x.list.length + '</td><td>' + score + '점</td><td>' + (score < 40 ? '<span class="fail">과락</span>' : '통과') + '</td></tr>';
      });
      var avg = cnt ? Math.round(total / cnt) : 0, pass = allPass && avg >= 60;
      var used = old ? old.used : Math.round((MOCK_MS - draft.left) / 1000), at = old ? old.t : Date.now();
      if (!old) {
        A.state.mocks.push({ t: at, avg: avg, pass: pass, s: scores, used: used });
        if (A.state.mocks.length > 50) A.state.mocks = A.state.mocks.slice(-50);
        dropDraft('mock'); save(); updateWrongCount();
        A.keepDone('mock', { t: at, used: used, timeUp: !!timeUp, d: draft });
      }
      var prev = A.state.mocks.filter(function (m) { return m.t < at; }).pop();
      $('#mockResult').innerHTML = '<div class="result">' + (timeUp ? '<p class="fail" style="margin:0 0 6px">시간이 끝나 자동으로 제출했습니다.</p>' : '') +
        '<div style="font-size:20px">평균 <b>' + avg + '점</b> · <span class="' + (pass ? 'pass">합격' : 'fail">불합격') + '</span></div>' +
        '<p class="muted" style="margin:4px 0 0;font-size:14px">걸린 시간 ' + Math.floor(used / 60) + '분 ' + (used % 60) + '초' + (prev ? ' · 지난번 평균 ' + prev.avg + '점 (' + (avg - prev.avg >= 0 ? '+' : '') + (avg - prev.avg) + ')' : '') + '</p>' +
        '<table><thead><tr><th>과목</th><th>맞힌 수</th><th>점수</th><th>과락</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p style="margin:10px 0 0" class="muted">틀린 문제는 오답노트에 넣었습니다. 번호판에서 맞힌 문제는 초록, 틀린 문제는 빨강으로 표시됩니다. 지난 기록은 처음 화면의 학습 통계에 있습니다.</p><p style="margin-top:10px"><button class="btn" type="button" id="newMock">새 모의고사 보기</button></p></div>';
      $('#newMock').onclick = function () { A.keepDone('mock', null); renderMock(!getDraft('mock')); window.scrollTo(0, 0); };   // 그 사이 풀던 것이 있으면 이어서
      $('#submitMock').disabled = true;
      main.querySelectorAll('.flag').forEach(function (f) { f.disabled = true; });
      filter.set([['bad', '틀린 문제', function (k) { return !!wrongIds[k]; }], flagged]);
      if (!old) $('#mockResult').scrollIntoView({ behavior: 'smooth' });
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

  // 실제 시험과 형식이 다른 문제가 섞여 있으면 알려 준다(필기 랜덤의 단답형, 실기 랜덤의 객관식). 모의고사에는 넣지 않는다
  function mixedText(pool, practical) {
    var n = pool.filter(function (en) { return !!en.item.o === practical; }).length;
    return !n ? '' : (practical ? '객관식도 ' : '단답형도 ') + n + '문제 섞여 있습니다. 실제 ' + (practical ? '실기' : '필기') + '와 형식이 다른 개념 확인용이고, 모의고사에는 나오지 않습니다. ';
  }
  // 랜덤 풀기의 문제: 다녀오거나 새로고침한 화면이면 풀던 그대로, 아니면 make()로 새로 뽑는다(app.js의 savedSet)
  function drawSet(make, shown) {
    var set = shown ? null : A.savedSet();
    if (!set) {
      set = A.newSet();
      make().forEach(function (en) { A.addToSet(set, en); });
      A.keepSet(set, true);
    }
    return {
      list: set.q.map(function (k) { return { qid: k, item: qById[k].item, page: qById[k].page }; }),
      opts: A.setOpts(set, true)
    };
  }
  // shown: "다른 문제 뽑기"를 눌렀을 때 화면에 있던 문제 id
  function renderDrill(areaId, shown) {
    var area = DRILL_AREAS.filter(function (a) { return a.id === areaId; })[0] || DRILL_AREAS[0];
    var pool = drillPool(area);
    var drawn = drawSet(function () { return shuffle(freshFirst(pool, shown).slice(0, 20)); }, shown), list = drawn.list;
    var chips = '<nav aria-label="실기 영역 선택"><ul class="topics drill-areas">' + DRILL_AREAS.map(function (a) {
      var on = a.id === area.id;
      return '<li><a href="#/drill/' + a.id + '"' + (on ? ' class="on" aria-current="true"' : '') + '>' + a.name + ' <span class="n">' + drillPool(a).length + '</span></a></li>';
    }).join('') + '</ul></nav>';
    main.innerHTML = '<article class="page"><h1>실기 랜덤 ' + list.length + '문제' + (area.id === 'all' ? '' : ' · ' + area.name) + '</h1><p class="lead">고른 영역에서 안 푼 문제부터 뽑고, 다 풀었으면 푼 지 오래된 문제부터 나옵니다. 안 푼 문제 ' + unseenOf(pool).length + '개 / 전체 ' + pool.length + '개. ' + mixedText(pool, true) + EXAM.drillLead + ' ' + ENTER_HINT + '</p>' +
      chips + '<p><button class="btn" type="button" id="again">다른 ' + list.length + '문제 뽑기</button></p><section class="quiz" style="margin-top:12px">' + quizHTML(list, drawn.opts) + '</section></article>';
    bindQuiz(main, drawn.opts);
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
    var drawn = drawSet(function () {
      return unseen.length >= PRACTICE_N ? pickSpread(unseen, PRACTICE_N, area.id === 'weak' ? function (en) { return en.page.id; } : majorOf) : shuffle(freshFirst(area.pool, shown).slice(0, PRACTICE_N));
    }, shown), list = drawn.list;
    var html = '<article class="page"><h1>필기 랜덤 ' + (list.length || PRACTICE_N) + '문제' + (area.id === 'all' ? '' : ' · ' + esc(area.name)) + '</h1>' +
      '<p class="lead">고른 범위에서 안 푼 문제부터 고르게 뽑고, 풀면 바로 채점합니다. 안 푼 문제 ' + unseen.length + '개 / 전체 ' + area.pool.length + '개. ' + mixedText(area.pool, false) + KBD_HINT + '</p>' +
      '<nav aria-label="필기 범위 선택"><ul class="topics drill-areas">' + areas.map(function (a) {
        return '<li><a href="#/practice/' + a.id + '"' + (a === area ? ' class="on" aria-current="true"' : '') + '>' + esc(a.name) + ' <span class="n">' + a.pool.length + '</span></a></li>';
      }).join('') + '</ul></nav>';
    if (area.id === 'weak') html += weak.length ? '<p class="muted">정답률이 낮은 순: ' + weak.map(function (p) { return '<a href="#/p/' + p.id + '">' + esc(p.code + ' ' + p.sub.title) + '</a>'; }).join(' · ') + '</p>' :
      '<div class="empty">약한 세부항목이 아직 없습니다. 3번 이상 푼 필기 세부항목 중 정답률이 80% 미만인 것이 여기에 모입니다.</div>';
    if (list.length) html += '<p><button class="btn" type="button" id="again">다른 ' + list.length + '문제 뽑기</button></p><section class="quiz" style="margin-top:12px">' + quizHTML(list, drawn.opts) + '</section>';
    main.innerHTML = html + '</article>';
    if (list.length) {
      bindQuiz(main, drawn.opts);
      $('#again').onclick = function () { renderPractice(area.id, qidsOf(list)); window.scrollTo(0, 0); };
    }
    renderSidebar(null);
  }

  // ---------- 실기 모의고사 ----------
  // 문제 수·점수·시간은 EXAM.pmock에서 정하고, 100점 만점에 60점 이상이면 합격이다.
  // 제출하면 단답·코드는 자동 채점(직접 고칠 수 있음), 약술형은 모범 답안과 비교해 직접 채점한다. 고치면 점수와 기록도 바뀐다.
  // 작업형(빅분기)과 여러 칸 문제(정처기, 둘 다 task)는 소문항마다 채점해 부분 점수를 주고(고치기도 소문항마다), 제2유형(project)은 체크리스트 점수를 직접 매긴다.
  // 배점이 칸 수로 나누어떨어지지 않으면(5점에 3칸) 소수 첫째 자리까지 보이고(shown1), 총점은 버림한다(59.7점은 합격이 아님)
  // 쓴 답 draft.ans[qid]: 단답·약술형은 글, task는 소문항 답의 배열, project는 예측 파일을 만들었으면 '1'
  function shown1(p) { return Math.round(p * 10) / 10; }
  var PMOCK_PLAN = EXAM.pmock ? EXAM.pmock.plan : [];
  var PMOCK_N = PMOCK_PLAN.reduce(function (n, pl) { return n + pl[1]; }, 0);
  // 문제의 배점: 그 문제가 속한 영역의 점수
  function pmPts(qid) { var a = areaOf(qid).id, pl = PMOCK_PLAN.filter(function (x) { return x[0] === a; })[0] || PMOCK_PLAN[0]; return pl[2]; }
  var pmTypeTimer = null, pmPend = 0, pmPendName = '';   // pmPend: 채점 결과 화면에서 아직 직접 채점하지 않은 문제(약술형·제2유형) 수
  function pendMsg(anew) {
    return pmPendName + ' ' + pmPend + '문제를 아직 직접 채점하지 않았습니다(지금은 0점). ' +
      (anew ? '새 모의고사를 시작하면 나중에 채점할 수 없습니다.\n\n그래도 시작할까요?' : '이 화면을 떠나면 뒤로 가기로 돌아와야만 이어서 채점할 수 있습니다.\n\n그래도 떠날까요?');
  }
  function pmPool(area) { return drillPool(area).filter(function (en) { return en.item.type; /* 객관식 제외 */ }); }
  function newPDraft() {
    var used = {}, qids = [];
    var take = function (en) { if (qids.length < PMOCK_N && !used[en.qid]) { used[en.qid] = 1; qids.push(en.qid); return true; } return false; };
    PMOCK_PLAN.forEach(function (pl) {
      var pool = freshFirst(pmPool(areaById(pl[0])));
      var multi = pl[3] ? pool.filter(function (en) { return en.item.type === 'task'; }).slice(0, pl[3]) : [];   // 칸이 여럿인 문제를 적어도 이만큼
      shuffle(multi.concat(pool.filter(function (en) { return multi.indexOf(en) < 0; }).slice(0, pl[1] - multi.length))).forEach(take);
    });
    freshFirst(pmPool(DRILL_AREAS[0])).forEach(take);   // 어느 영역 문제가 모자라면 나머지 실기 문제로 채운다
    return { qids: qids, ans: {}, flags: {}, left: PMOCK_MS, started: Date.now() };
  }
  function renderPMock(fresh) {
    clearTimeout(pmTypeTimer); pmPend = 0;
    var old = fresh ? null : A.savedDone('pmock');
    var draft = old ? old.d : fresh ? null : getDraft('pmock');
    if (!draftOk('pmock', draft)) draft = null;
    var resumed = !!draft && !old;
    if (!old) A.keepDone('pmock', null);
    if (!draft) { draft = newPDraft(); beginDraft('pmock', draft, fresh); }
    draft.ans = draft.ans || {}; draft.flags = draft.flags || {};
    var list = draft.qids.map(function (k) { return { qid: k, item: qById[k].item, page: qById[k].page }; });
    var html = '<article class="page mock pmock" style="max-width:860px"><h1>실기 모의고사</h1><p class="lead">' + EXAM.pmock.lead.replace('{n}', list.length) +
      '쓰던 답과 남은 시간은 자동 저장되어 이어서 풀 수 있습니다. 답칸에서 Enter를 누르면 다음 ' + (list.some(function (en) { return en.item.type === 'task'; }) ? '답칸으' : '문제') + '로 갑니다.</p>' +
      (resumed ? '<div class="note resume">이전에 풀던 실기 모의고사를 이어서 풉니다. <button class="btn" type="button" id="restartMock">새 모의고사로 다시 시작</button></div>' : '') +
      '<div class="mock-head" id="mockHead"><span class="timer" id="timer">' + mmss(draft.left) + '</span><span id="answered"></span>' +
      '<button class="btn" type="button" id="gridBtn" aria-expanded="false" aria-controls="mockGrid"><span class="wide">문항 </span>번호판</button>' +
      '<button class="btn primary" id="submitMock" type="button">제출<span class="wide">하고 채점</span></button>' + FILTER_BOX +
      '<div class="mock-grid" id="mockGrid" hidden><div class="grid-row"><span>실기</span><div>' +
      list.map(function (en, k) { return '<button type="button" data-go="' + en.qid + '">' + (k + 1) + '</button>'; }).join('') +
      '</div></div><p class="grid-legend"><i class="g-done"></i>답함 <i class="g-flag"></i>다시 볼 문제 <i class="g-none"></i>안 푼 문제</p></div></div><div id="mockResult"></div><div class="empty" id="mockEmpty" hidden>해당하는 문항이 없습니다.</div>' +
      '<section class="quiz" style="margin-top:28px">' + list.map(function (en, k) {
        var it = en.item, val = draft.ans[en.qid] || '', a = areaOf(en.qid);
        var field = it.type === 'task' ? it.parts.map(function (p, j) {
            return '<label class="part"><span class="part-q"><b>(' + (j + 1) + ')</b> ' + p.q + '</span><input type="text" aria-label="' + (k + 1) + '번 (' + (j + 1) + ') 답" placeholder="' + partHint(p, it) + '" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc((val && val[j]) || '') + '"></label>';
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
    var moved = {};   // 결과로 돌아오기 전에 다른 화면에서 다시 푼 문제: 채점을 고쳐도 학습 기록은 그대로 둔다(되돌리면 그 사이 푼 것이 사라짐)
    var solvedAt = function (qid) { return (A.state.stats[qid] || {}).t || 0; };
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
    if (!old) { mockLive = 'pmock'; live = { kind: 'pmock', d: draft }; }

    $('#gridBtn').onclick = function () { var g = $('#mockGrid'); g.hidden = !g.hidden; this.setAttribute('aria-expanded', g.hidden ? 'false' : 'true'); };
    $('#mockGrid').onclick = function (e) {
      var b = e.target.closest('[data-go]'); if (!b) return;
      var to = qEl(b.getAttribute('data-go')); filter.reveal(to); scrollToQ(to);
      if (window.innerWidth < 900) { $('#mockGrid').hidden = true; $('#gridBtn').setAttribute('aria-expanded', 'false'); }
    };
    if ($('#restartMock')) $('#restartMock').onclick = function () {
      if (confirm('풀던 실기 모의고사를 버리고 새로 시작할까요?')) { mockLive = false; live = null; renderPMock(true); window.scrollTo(0, 0); }
    };
    if (!old) startTimer(draft, function () { grade(true); });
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
        var hit = 0;
        var keys = (it.keys || []).map(function (k) {
          var ok = IPEGrade.hasKey(k, mine);
          if (ok) hit++;
          return '<li class="' + (ok ? 'hit' : 'miss') + '">' + (ok ? '✓ ' : '· ') + esc(k.split('|')[0]) + '</li>';
        });
        h += (keys.length ? '<div><b>핵심 키워드</b> ' + hit + ' / ' + keys.length + '개 포함</div><ul class="keys">' + keys.join('') + '</ul>' : '') +
          '<div class="model"><b>모범 답안</b><p>' + prep(it.model) + '</p></div>';
      } else {
        h += (r === false ? caseNote(it, mine) : '') + '<b>정답:</b> ' + esc(it.ans[0]) + (it.ans.length > 1 ? ' <span class="muted">(인정: ' + esc(it.ans.slice(1).join(', ')) + ')</span>' : '') +
          (mine ? '<div class="muted">내 답: ' + esc(mine) + '</div>' : '');
      }
      h += (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') +
        '<div class="self">' + (r === null ? '모범 답안과 비교해 직접 채점하세요.' : it.type === 'essay' ? '채점을 바꾸려면 고르세요.' : '자동 채점이 실제와 다르면 고르세요.') +
        ' <button type="button" class="btn" data-self="1" aria-pressed="' + (r === true) + '">맞혔음</button><button type="button" class="btn" data-self="0" aria-pressed="' + (r === false) + '">틀렸음</button></div>' + guess(en) + conceptHTML(en.qid);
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
    function setRes(en, ok, p) {
      if (!moved[en.qid]) { restore(en.qid, before[en.qid]); record(en.qid, ok, true); }
      res[en.qid] = ok; pts[en.qid] = p;
    }
    function setParts(en) {
      var ps = parts[en.qid], n = ps.filter(Boolean).length;
      setRes(en, n === ps.length, pmPts(en.qid) * n / ps.length);
    }
    function paintTask(en, el, ex) {
      var it = en.item, ps = parts[en.qid], v = draft.ans[en.qid] || [], p = pts[en.qid];
      el.querySelectorAll('.pm-field input').forEach(function (x, j) { x.className = ps[j] ? 'correct' : 'wrong'; });
      ex.hidden = false;
      ex.innerHTML = '<span class="verdict ' + (res[en.qid] ? 'ok">정답' : 'bad">' + (p ? '부분 점수' : v.some(filled) ? '오답' : '미응답')) + ' · ' + shown1(p) + '점</span>' +
        '<ul class="part-ans">' + it.parts.map(function (q, j) {
          return '<li class="' + (ps[j] ? 'hit' : 'miss') + '"><b>(' + (j + 1) + ')</b> 정답 ' + esc(IPEGrade.answer(q, it)) + (q.kind === 'term' && q.ans.length > 1 ? ' <span class="muted">(인정: ' + esc(q.ans.slice(1).join(', ')) + ')</span>' : '') + (q.tol ? ' <span class="muted">(±' + q.tol + '까지 인정)</span>' : '') +
            ' · ' + (ps[j] ? '맞음' : '틀림') + ' · 내 답 ' + (filled(v[j]) ? esc(v[j].trim()) : '(빈칸)') +
            ' <button type="button" class="btn fix" data-fix="' + j + '" aria-label="(' + (j + 1) + ') ' + (ps[j] ? '틀림' : '맞음') + '으로 고치기">' + (ps[j] ? '틀림' : '맞음') + '으로 고치기</button></li>';
        }).join('') + '</ul>' + modelHTML(it) + (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + guess(en) + conceptHTML(en.qid);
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
      ex.innerHTML = '<div class="proj-head">' + head + '</div><p>정답 파일 <a href="files/' + esc(it.answer) + '" download>' + esc(it.answer) + '</a>과 비교하도록 아래에서 내 result.csv를 고르면 점수를 계산합니다. 나머지는 체크리스트로 채점하세요.</p>' +
        modelHTML(it) + (it.e ? '<div class="ex-body">' + prep(it.e) + '</div>' : '') + checksHTML(it) + conceptHTML(en.qid);
      bindChecks(ex, it, function (got) {
        setRes(en, got >= projPass(it), Math.round(pmPts(en.qid) * got / projTotal(it)));
        paintQ(en); score(false);
        note();
      });
      function note() { ex.querySelector('.proj-note').innerHTML = '<p>' + pts[en.qid] + '점으로 기록했습니다. 고른 것을 바꾸고 다시 누르면 점수가 바뀝니다.</p>' + guess(en); }
      if (old && r !== null) note();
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
      var sc = Math.floor(got / total * 100 + 1e-6), pass = sc >= 60;
      pmPend = pend;
      filter.count();
      if (!(first && old)) {   // 결과로 돌아와 다시 그리기만 할 때는 기록하지 않는다
        rec.score = sc; rec.pass = pass; rec.right = right; rec.n = list.length; rec.pend = pend; rec.u = Date.now();
        var at = -1, stamp = {};
        A.state.pmocks.forEach(function (m, i) { if (m.t === rec.t) at = i; });
        if (at >= 0) A.state.pmocks[at] = JSON.parse(JSON.stringify(rec));
        else if (!old) A.state.pmocks.push(JSON.parse(JSON.stringify(rec)));   // 돌아온 결과인데 없으면 그 사이 지운 것
        if (A.state.pmocks.length > 50) A.state.pmocks = A.state.pmocks.slice(-50);
        save(); updateWrongCount();
        list.forEach(function (en) { stamp[en.qid] = moved[en.qid] ? -1 : solvedAt(en.qid); });
        A.keepDone('pmock', { t: rec.t, used: rec.used, timeUp: !!rec.timeUp, d: draft, res: res, pts: pts, parts: parts, before: before, at: stamp });
      }
      var prev = A.state.pmocks.filter(function (m) { return m.t < rec.t; }).pop();
      $('#mockResult').innerHTML = '<div class="result" aria-live="polite">' + (rec.timeUp ? '<p class="fail" style="margin:0 0 6px">시간이 끝나 자동으로 제출했습니다.</p>' : '') +
        '<div style="font-size:20px">점수 <b>' + sc + '점</b> · <span class="' + (pass ? 'pass">합격' : 'fail">불합격') + '</span></div>' +
        '<p class="muted" style="margin:4px 0 0;font-size:14px">맞힌 문제 ' + right + ' / ' + list.length + ' · 걸린 시간 ' + Math.floor(rec.used / 60) + '분 ' + (rec.used % 60) + '초' +
        (prev ? ' · 지난번 ' + prev.score + '점 (' + (sc - prev.score >= 0 ? '+' : '') + (sc - prev.score) + ')' : '') + '</p>' +
        (pend ? '<p class="note">' + pmPendName + ' ' + pend + '문제를 아직 채점하지 않았습니다. 문제 아래에서 직접 채점하면 점수에 들어갑니다(채점 전에는 0점).</p>' : '') +
        '<table><thead><tr><th>영역</th><th>맞힌 수</th><th>점수</th></tr></thead><tbody>' + byArea.map(function (g) {
          return '<tr><td>' + esc(g.name) + '</td><td>' + g.r + ' / ' + g.n + '</td><td>' + shown1(g.got / total * 100) + ' / ' + Math.round(g.total / total * 100) + '점</td></tr>';
        }).join('') + '</tbody></table>' +
        '<p style="margin:10px 0 0" class="muted">틀린 문제는 오답노트에 넣었습니다. 자동 채점이 실제와 다르면 문제 아래에서 고칠 수 있고, 점수와 기록도 함께 바뀝니다. 지난 기록은 처음 화면의 학습 통계에 있습니다.</p>' +
        '<p style="margin-top:10px"><button class="btn" type="button" id="newMock">새 실기 모의고사 보기</button></p></div>';
      $('#newMock').onclick = function () { if (pmPend && !confirm(pendMsg(true))) return; A.keepDone('pmock', null); renderPMock(!getDraft('pmock')); window.scrollTo(0, 0); };
      if (first && !old) $('#mockResult').scrollIntoView({ behavior: 'smooth' });
    }
    function grade(timeUp) {
      if (graded) return; syncLeft(); graded = true; mockLive = false; live = null; clearInterval(timerId); clearTimeout(pmTypeTimer);
      if (old) {
        res = old.res; pts = old.pts; parts = old.parts; before = old.before;
        list.forEach(function (en) { if (solvedAt(en.qid) !== old.at[en.qid]) moved[en.qid] = 1; });
      }
      list.forEach(function (en) {
        var it = en.item, self = it.type === 'essay' || it.type === 'project';
        if (!old) before[en.qid] = snapshot(en.qid);
        qEl(en.qid).querySelectorAll('.pm-field input, .pm-field textarea').forEach(function (x) { if (x.type === 'checkbox') x.disabled = true; else x.readOnly = true; });
        if (old) return;
        if (it.type === 'task') {
          var v = draft.ans[en.qid] || [];
          parts[en.qid] = it.parts.map(function (p, j) { return IPEGrade.part(p, v[j], it); });
          setParts(en);
        } else if (self && answered(en.qid)) { res[en.qid] = null; pts[en.qid] = 0; }   // 직접 채점 대기
        else { var ok = !self && answered(en.qid) && IPEGrade.short(it, draft.ans[en.qid]); setRes(en, ok, ok ? pmPts(en.qid) : 0); }
      });
      rec = old ? { t: old.t, used: old.used, timeUp: old.timeUp || undefined } : { t: Date.now(), used: Math.round((PMOCK_MS - draft.left) / 1000), timeUp: timeUp || undefined };
      if (!old) dropDraft('pmock');
      list.forEach(paintQ);
      filter.set([['bad', '틀린 문제', function (k) { return res[k] === false; }], ['pend', '직접 채점 남음', function (k) { return res[k] === null; }], flagged]);
      score(true);
      $('#submitMock').disabled = true;
      main.querySelectorAll('.flag').forEach(function (f) { f.disabled = true; });
    }
    if (old) grade(old.timeUp); else if (draft.left <= 0) grade(true);
    renderSidebar(null);
  }

  // 지금 풀고 있는 모의고사와 채점 결과 화면을 그만둔다(기록은 건드리지 않음)
  function leave() { mockLive = false; live = null; pmPend = 0; clearInterval(timerId); clearTimeout(pmTypeTimer); }
  return {
    renderMock: renderMock, renderPMock: renderPMock, renderPractice: renderPractice, renderDrill: renderDrill,
    areas: function () { return DRILL_AREAS.filter(function (a) { return !a.group; }).map(function (a) { return { id: a.id, name: a.name, pool: drillPool(a) }; }); },   // 실기 영역과 그 문제들
    pmockCount: PMOCK_N,                                        // 실기 모의고사 문제 수
    kind: function () { return mockLive; },                     // 채점 전 모의고사 화면이면 'mock'·'pmock', 아니면 false
    untouched: untouched,
    ungraded: function () { return pmPend ? pendMsg() : ''; },  // 직접 채점하지 않은 문제가 남은 결과 화면이면 떠날 때 물을 말
    tick: function () { if (mockLive && live && live.tick) live.tick(); },
    save: saveLive, leave: leave, clearDraft: clearDraft
  };
};
