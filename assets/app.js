(function () {
  'use strict';

  // ---------- 저장소 ----------
  var KEY = 'ipe2027-study-v1';
  var state = load();
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY)) || {};
      s.done = s.done || {}; s.wrong = s.wrong || {};
      return s;
    } catch (e) { return { done: {}, wrong: {} }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  // ---------- 유틸 ----------
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function prep(html) {
    return String(html || '').replace(/\[\[code\]\]\n?([\s\S]*?)\n?\[\[\/code\]\]/g, function (_, body) {
      return '<pre class="code"><code>' + esc(body) + '</code></pre>';
    }).replace(/<table>([\s\S]*?)<\/table>/g, '<div class="table-wrap"><table>$1</table></div>');
  }
  function codeBlock(code) { return code ? '<pre class="code"><code>' + esc(code.replace(/^\n/, '').replace(/\n\s*$/, '')) + '</code></pre>' : ''; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function optionOrder(o) {
    var idx = o.map(function (_, i) { return i; });
    var numeric = o.every(function (t) { return /^\s*-?\d[\d,.]*\s*[%a-zA-Z가-힣]{0,3}\s*$/.test(String(t).replace(/<[^>]+>/g, '')); });
    return numeric ? idx : shuffle(idx);
  }
  function norm(s) { return String(s).toLowerCase().replace(/[\s.,·()\[\]{}'"`\-_/;:→]/g, ''); }
  function strip(html) { return prep(html).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' '); }
  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  // ---------- 데이터 평탄화 ----------
  var pages = [];      // 학습 페이지 순서대로
  var pageById = {};
  var qById = {};      // qid -> {page, item, index}
  IPE.subjects.forEach(function (s) {
    s.majors.forEach(function (m) {
      m.subs.forEach(function (sub) {
        var id = s.id + '-' + m.no + '-' + sub.no;
        var code = s.kind === 'written' ? (s.no + '.' + m.no + '.' + sub.no) : ('실기 ' + m.no + '.' + sub.no);
        var p = { id: id, code: code, subject: s, major: m, sub: sub };
        pages.push(p); pageById[id] = p;
        (sub.quiz || []).forEach(function (item, i) {
          qById[id + '#' + i] = { page: p, item: item, index: i };
        });
      });
    });
  });
  pages.forEach(function (p) { p.text = (p.sub.title + ' ' + (p.sub.topics || []).join(' ') + ' ' + strip(p.sub.html)); });

  function subjectPages(s) { return pages.filter(function (p) { return p.subject === s; }); }
  function pct(list) {
    if (!list.length) return 0;
    var d = list.filter(function (p) { return state.done[p.id]; }).length;
    return Math.round(d / list.length * 100);
  }

  // ---------- 사이드바 ----------
  var sidebar = $('#sidebar');
  function renderSidebar(activeId) {
    var groups = [['written', '필기 · 4과목 80문항'], ['practical', '실기 · 정보처리 실무']];
    var html = '';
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
              (state.done[id] ? '✓' : '') + '</span><span>' + esc(sub.title) + '</span></a></li>';
          });
          html += '</ul></details>';
        });
        html += '</details>';
      });
      html += '</section>';
    });
    html += '<section class="tree-group"><h2>도구</h2><details class="tree-subject" open><summary><span>문제 풀기</span></summary>' +
      '<div class="tree-major"><ul><li><a href="#/mock">필기 모의고사 (80문항)</a></li><li><a href="#/drill">실기 랜덤 20문제</a></li><li><a href="#/wrong">오답노트</a></li><li><a href="#/">처음 화면 · 진도</a></li></ul></div></details></section>';
    sidebar.innerHTML = html;
    var act = sidebar.querySelector('a.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
  }
  function updateWrongCount() { $('#wrongCount').textContent = Object.keys(state.wrong).filter(function (k) { return qById[k]; }).length; }

  // ---------- 문제 렌더링 ----------
  // opts.instant: 즉시 채점(학습용). false면 모의고사(선택만).
  function quizHTML(entries, opts) {
    return entries.map(function (en, k) {
      var it = en.item;
      var tag = opts.showSource ? '<span class="tag">' + esc(en.page.code + ' ' + en.page.sub.title) + '</span>' : '';
      var head = '<div class="q-head"><span class="n">' + (k + 1) + '.</span><div>' + it.q + '</div>' + tag + '</div>' + codeBlock(it.code);
      var body, order = '';
      if (it.type === 'short') {
        body = '<form class="short"><input type="text" aria-label="답 입력" placeholder="답을 입력하세요" autocomplete="off"><button class="btn primary" type="submit">채점</button><button class="btn reveal" type="button">정답 보기</button></form>';
      } else if (it.type === 'essay') {
        body = '<form class="essay"><textarea rows="4" aria-label="답안 입력" placeholder="2~3문장으로 핵심 키워드를 넣어 써 보세요"></textarea>' +
          '<div><button class="btn primary" type="submit">모범 답안과 비교</button></div></form>';
      } else {
        // 데이터의 정답 위치가 한쪽에 몰리지 않도록 보기 순서를 화면에서 섞는다.
        // data-i는 원래 인덱스(채점용), 번호(①②…)는 화면 위치. 숫자만 있는 보기는 오름차순 그대로 둔다.
        var idx = optionOrder(it.o);
        order = ' data-order="' + idx.join(',') + '"';
        body = '<ul class="opts">' + idx.map(function (i, pos) {
          return '<li><button type="button" data-i="' + i + '"><span class="on">' + '①②③④⑤'[pos] + '</span><span>' + it.o[i] + '</span></button></li>';
        }).join('') + '</ul>';
      }
      return '<div class="q" data-qid="' + en.qid + '"' + order + '>' + head + body + '<div class="explain" hidden></div></div>';
    }).join('');
  }
  function bindQuiz(root, opts) {
    root.querySelectorAll('.q').forEach(function (qEl) {
      var qid = qEl.getAttribute('data-qid');
      var it = qById[qid].item;
      var ex = qEl.querySelector('.explain');
      if (it.type === 'short') {
        var form = qEl.querySelector('form'), input = form.querySelector('input');
        var accepted = it.ans.map(norm);
        var show = function (verdict) {
          ex.hidden = false;
          ex.innerHTML = (verdict === null ? '' : '<span class="verdict ' + (verdict ? 'ok">정답' : 'bad">오답') + '</span>') +
            '<b>정답:</b> ' + esc(it.ans[0]) + (it.ans.length > 1 ? ' <span style="color:var(--muted)">(인정: ' + esc(it.ans.slice(1).join(', ')) + ')</span>' : '') +
            (it.e ? '<div style="margin-top:6px">' + prep(it.e) + '</div>' : '') +
            (verdict === true ? '' : '<div class="self">채점 결과가 실제와 다르면 직접 고르세요. <button type="button" class="btn" data-self="1">맞혔음</button><button type="button" class="btn" data-self="0">틀렸음</button></div>');
          ex.querySelectorAll('[data-self]').forEach(function (b) {
            b.onclick = function () {
              var self = b.getAttribute('data-self') === '1';
              // 자동 채점이 오답으로 넣은 것을 사용자가 "맞혔음"으로 고치면 오답노트에서 뺀다(오답노트 화면에서는 '빼기' 버튼으로만 지움).
              if (self && location.hash.indexOf('#/wrong') !== 0) { delete state.wrong[qid]; save(); updateWrongCount(); } else mark(qid, self);
              b.parentNode.innerHTML = b.getAttribute('data-self') === '1' ? '맞힌 문제로 기록했습니다.' : '오답노트에 넣었습니다.'; };
          });
        };
        form.onsubmit = function (e) {
          e.preventDefault();
          if (!input.value.trim()) { input.focus(); return; }
          var ok = accepted.indexOf(norm(input.value)) >= 0;
          input.className = ok ? 'correct' : 'wrong';
          mark(qid, ok); show(ok);
        };
        form.querySelector('.reveal').onclick = function () { show(null); };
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
            (it.e ? '<div style="margin-top:6px">' + prep(it.e) + '</div>' : '') +
            '<div class="self">키워드와 문장을 비교해 직접 채점하세요. <button type="button" class="btn" data-self="1">맞혔음</button><button type="button" class="btn" data-self="0">틀렸음</button></div>';
          ex.querySelectorAll('[data-self]').forEach(function (b) {
            b.onclick = function () {
              var self = b.getAttribute('data-self') === '1';
              if (self) { if (location.hash.indexOf('#/wrong') !== 0) { delete state.wrong[qid]; save(); updateWrongCount(); } }
              else mark(qid, false);
              b.parentNode.innerHTML = self ? '맞힌 문제로 기록했습니다.' : '오답노트에 넣었습니다.';
            };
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
              return;
            }
            reveal(qEl, it, pick);
            mark(qid, pick === it.a);
          };
        });
      }
    });
  }
  function reveal(qEl, it, pick) {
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
    ex.innerHTML = '<span class="verdict ' + (ok ? 'ok">정답' : 'bad">' + (pick == null ? '미응답' : '오답')) + '</span>정답은 ' + '①②③④⑤'[(qEl.getAttribute('data-order') || '').split(',').indexOf(String(it.a))] + (it.e ? '<div style="margin-top:6px">' + prep(it.e) + '</div>' : '');
  }
  function mark(qid, ok) {
    if (ok) { if (state.wrong[qid] && location.hash.indexOf('#/wrong') === 0) { /* 오답노트에서는 맞혀도 '삭제' 버튼으로 지움 */ } }
    else state.wrong[qid] = { t: Date.now() };
    save(); updateWrongCount();
  }
  function entriesOf(page) { return (page.sub.quiz || []).map(function (item, i) { return { qid: page.id + '#' + i, item: item, page: page }; }); }

  // ---------- 화면들 ----------
  var main = $('#main');
  var timerId = null;

  function renderHome() {
    var written = IPE.subjects.filter(function (s) { return s.kind === 'written'; });
    var practical = IPE.subjects.filter(function (s) { return s.kind === 'practical'; });
    var qCount = Object.keys(qById).length;
    var html = '<div class="hero"><h1>정보처리기사, 2027 출제기준 그대로</h1>' +
      '<p>2027.1.1부터 적용되는 출제기준의 과목 → 주요항목 → 세부항목 순서로 목차를 짰고, 세세항목마다 설명을 넣었습니다. 각 페이지 끝에는 연습문제가 있습니다. 진도와 오답은 이 브라우저에 저장됩니다.</p></div>' +
      '<dl class="facts"><div><dt>필기</dt><dd>4과목 · 80문항 · 2시간</dd></div><div><dt>필기 합격</dt><dd>과목 40점↑ · 평균 60점↑</dd></div><div><dt>실기</dt><dd>필답형 · 2시간 30분</dd></div><div><dt>실기 합격</dt><dd>100점 만점 60점↑</dd></div></dl>' +
      '<div class="subject-list">';
    written.concat(practical).forEach(function (s) {
      var list = subjectPages(s), p = pct(list);
      html += '<a class="subject-row" href="#/p/' + list[0].id + '"><span class="no">' + (s.kind === 'written' ? s.no : '실') + '</span><div><h3>' + esc(s.title) + '</h3><p>' + esc(s.desc || '') + '</p></div>' +
        '<div><div class="meter" role="img" aria-label="진도 ' + p + '%"><i style="width:' + p + '%"></i></div><div class="meter-label">' + list.filter(function (x) { return state.done[x.id]; }).length + ' / ' + list.length + ' 페이지 완료</div></div></a>';
    });
    html += '</div><section class="home-sec content"><h2>2026년까지와 달라진 점</h2>' +
      '<ul><li>필기가 5과목 100문항(2시간 30분)에서 <mark>4과목 80문항(2시간)</mark>으로 줄었습니다.</li>' +
      '<li>기존 1과목 소프트웨어 설계와 2과목 소프트웨어 개발이 <b>1과목 소프트웨어 개발</b>로 합쳐졌습니다.</li>' +
      '<li>소프트웨어개발 방법론 활용(생명주기, 비용산정, 테일러링)이 정보시스템 구축관리에서 <b>1과목</b>으로 옮겨졌습니다.</li>' +
      '<li>필기에서 <b>현행 시스템 분석</b>, <b>데이터 입출력 구현</b>이 빠졌고, 자료구조는 3과목 기본문법 활용 아래로 옮겨졌습니다. 실기 출제기준은 2026년과 같아서 빠진 항목도 실기 페이지에 따로 정리했습니다.</li>' +
      '<li>합격 기준은 그대로입니다. 과목당 20문항 중 8문항 이상, 전체 80문항 중 48문항 이상이면 합격입니다.</li></ul>' +
      '<p style="color:var(--muted);font-size:14px">수록 문제 ' + qCount + '개. 시험 일정과 출제기준 원문은 큐넷(q-net.or.kr)의 공고로 최종 확인하세요.</p>' +
      '<p><button class="btn" id="resetBtn" type="button">진도·오답 기록 모두 지우기</button></p></section>';
    main.innerHTML = html;
    $('#resetBtn').onclick = function () {
      if (confirm('완료 표시와 오답노트를 모두 지울까요? 되돌릴 수 없습니다.')) { state = { done: {}, wrong: {} }; save(); route(); }
    };
    renderSidebar(null);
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
      html += '<section class="quiz"><h2>연습문제</h2><p>' + entries.length + '문제. 선택하면 바로 채점되고 틀린 문제는 오답노트에 모입니다.</p>' + quizHTML(entries, { instant: true }) + '</section>';
    }
    html += '<div class="done-bar"><span>' + (state.done[id] ? '이 페이지를 다 봤다고 표시했습니다.' : '다 읽었으면 완료로 표시하세요.') + '</span><button class="btn ' + (state.done[id] ? '' : 'primary') + '" id="doneBtn" type="button">' + (state.done[id] ? '완료 취소' : '학습 완료') + '</button></div>' +
      '<nav class="pager">' + (prev ? '<a href="#/p/' + prev.id + '"><small>이전</small>' + esc(prev.code + ' ' + prev.sub.title) + '</a>' : '<span></span>') +
      (next ? '<a href="#/p/' + next.id + '" style="text-align:right"><small>다음</small>' + esc(next.code + ' ' + next.sub.title) + '</a>' : '') + '</nav></article>';
    main.innerHTML = html;
    var heads = main.querySelectorAll('.content > h2');
    main.querySelectorAll('.topics a').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); var h = heads[+a.getAttribute('data-t')]; if (h) h.scrollIntoView({ behavior: 'smooth' }); };
    });
    $('#doneBtn').onclick = function () {
      if (state.done[id]) delete state.done[id]; else state.done[id] = Date.now();
      save();
      if (state.done[id] && next) { location.hash = '#/p/' + next.id; } else { renderPage(id); }
    };
    var q = $('.quiz', main); if (q) bindQuiz(q, { instant: true });
    renderSidebar(id);
  }

  function renderWrong() {
    var ids = Object.keys(state.wrong).filter(function (k) { return qById[k]; })
      .sort(function (a, b) { return pages.indexOf(qById[a].page) - pages.indexOf(qById[b].page) || qById[a].index - qById[b].index; });
    var html = '<article class="page"><h1>오답노트</h1><p class="lead">틀린 문제가 출제기준 순서대로 모입니다. 다시 풀어 보고, 확실히 알게 되면 "오답노트에서 빼기"를 누르세요.</p>';
    if (!ids.length) { main.innerHTML = html + '<div class="empty">아직 틀린 문제가 없습니다. 페이지 끝의 연습문제나 모의고사를 풀면 여기에 쌓입니다.</div></article>'; renderSidebar(null); return; }
    var entries = ids.map(function (k) { var x = qById[k]; return { qid: k, item: x.item, page: x.page }; });
    html += '<section class="quiz" style="margin-top:0">' + quizHTML(entries, { instant: true, showSource: true }) + '</section></article>';
    main.innerHTML = html;
    main.querySelectorAll('.q').forEach(function (qEl) {
      var qid = qEl.getAttribute('data-qid'), page = qById[qid].page;
      var bar = document.createElement('div');
      bar.style.cssText = 'margin-top:10px;display:flex;gap:8px;flex-wrap:wrap';
      bar.innerHTML = '<button class="btn ok" type="button">오답노트에서 빼기</button><a class="btn" href="#/p/' + page.id + '">개념 다시 보기</a>';
      bar.firstChild.onclick = function () { delete state.wrong[qid]; save(); updateWrongCount(); qEl.remove(); };
      qEl.appendChild(bar);
    });
    bindQuiz(main, { instant: true });
    renderSidebar(null);
  }

  function renderMock() {
    var written = IPE.subjects.filter(function (s) { return s.kind === 'written'; });
    var sets = written.map(function (s) {
      var pool = [];
      subjectPages(s).forEach(function (p) { entriesOf(p).forEach(function (en) { if (en.item.o) pool.push(en); /* 객관식만 */ }); });
      return { s: s, list: shuffle(pool).slice(0, 20) };
    });
    var all = []; sets.forEach(function (x) { all = all.concat(x.list); });
    var html = '<article class="page" style="max-width:860px"><h1>필기 모의고사</h1><p class="lead">과목마다 문제은행에서 20문항씩 무작위로 뽑습니다(총 ' + all.length + '문항). 제한시간 2시간이고, 제출하면 과목별 점수와 합격 여부, 해설을 보여줍니다.</p>' +
      '<div class="mock-head"><span class="timer" id="timer">120:00</span><span id="answered">0 / ' + all.length + ' 답함</span><button class="btn primary" id="submitMock" type="button">제출하고 채점</button></div><div id="mockResult"></div>';
    var n = 0;
    sets.forEach(function (x) {
      html += '<section class="quiz" style="margin-top:28px"><h2>' + x.s.no + '과목 ' + esc(x.s.title) + '</h2>' +
        quizHTML(x.list, { instant: false }).replace(/<span class="n">(\d+)\./g, function (_, d) { return '<span class="n">' + (n + (+d)) + '.'; }) + '</section>';
      n += x.list.length;
    });
    html += '</article>';
    main.innerHTML = html;
    bindQuiz(main, { instant: false });
    main.onclick = function () {
      $('#answered') && ($('#answered').textContent = main.querySelectorAll('.q[data-pick]').length + ' / ' + all.length + ' 답함');
    };
    var end = Date.now() + 120 * 60 * 1000;
    clearInterval(timerId);
    timerId = setInterval(function () {
      var left = Math.max(0, end - Date.now()), m = Math.floor(left / 60000), sec = Math.floor(left % 60000 / 1000);
      var t = $('#timer'); if (!t) { clearInterval(timerId); return; }
      t.textContent = (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
      if (!left) { clearInterval(timerId); grade(); }
    }, 1000);
    var graded = false;
    $('#submitMock').onclick = function () {
      var un = all.length - main.querySelectorAll('.q[data-pick]').length;
      if (un && !confirm('아직 ' + un + '문항을 풀지 않았습니다. 그래도 제출할까요?')) return;
      grade();
    };
    function grade() {
      if (graded) return; graded = true; clearInterval(timerId);
      var rows = '', total = 0, cnt = 0, allPass = true;
      sets.forEach(function (x) {
        var right = 0;
        x.list.forEach(function (en) {
          var qEl = main.querySelector('.q[data-qid="' + en.qid + '"]');
          var pick = qEl.hasAttribute('data-pick') ? +qEl.getAttribute('data-pick') : null;
          reveal(qEl, en.item, pick);
          if (pick === en.item.a) right++; else state.wrong[en.qid] = { t: Date.now() };
        });
        var score = x.list.length ? Math.round(right / x.list.length * 100) : 0;
        if (score < 40) allPass = false;
        total += score; cnt++;
        rows += '<tr><td>' + x.s.no + '과목 ' + esc(x.s.title) + '</td><td>' + right + ' / ' + x.list.length + '</td><td>' + score + '점</td><td>' + (score < 40 ? '<span class="fail">과락</span>' : '통과') + '</td></tr>';
      });
      save(); updateWrongCount();
      var avg = cnt ? Math.round(total / cnt) : 0, pass = allPass && avg >= 60;
      $('#mockResult').innerHTML = '<div class="result"><div style="font-size:20px">평균 <b>' + avg + '점</b> · <span class="' + (pass ? 'pass">합격' : 'fail">불합격') + '</span></div>' +
        '<table><thead><tr><th>과목</th><th>맞힌 수</th><th>점수</th><th>과락</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p style="margin:10px 0 0;color:var(--muted);font-size:14px">틀린 문제는 오답노트에 넣었습니다. 아래에서 문항별 해설을 확인하세요.</p><p style="margin-top:10px"><a class="btn" href="#/mock" onclick="location.reload()">새 모의고사 보기</a></p></div>';
      $('#submitMock').disabled = true;
      $('#mockResult').scrollIntoView({ behavior: 'smooth' });
    }
    renderSidebar(null);
  }

  // 실기 영역: 페이지 id 앞부분으로 나눈다 (새 문제도 자동 분류)
  var DRILL_AREAS = [
    { id: 'all', name: '전체', pre: ['p-'] },
    { id: 'code', name: '코드 전체', pre: ['p-3-'] },
    { id: 'c', name: 'C', pre: ['p-3-1'] },
    { id: 'java', name: 'Java', pre: ['p-3-2'] },
    { id: 'py', name: 'Python', pre: ['p-3-3'] },
    { id: 'sql', name: 'SQL·DB', pre: ['p-4-'] },
    { id: 'key', name: '단답 키워드', pre: ['p-1-', 'p-2-', 'p-5-1', 'p-5-2'] },
    { id: 'essay', name: '약술형', pre: ['p-5-3'] }
  ];

  function drillPool(area) {
    var pool = [];
    IPE.subjects.filter(function (s) { return s.kind === 'practical'; }).forEach(function (s) {
      subjectPages(s).forEach(function (p) {
        // 'p-3-'처럼 '-'로 끝나면 접두어, 'p-5-1'처럼 끝나면 그 페이지만
        var hit = area.pre.some(function (x) { return x.slice(-1) === '-' ? p.id.indexOf(x) === 0 : p.id === x; });
        if (hit) pool = pool.concat(entriesOf(p));
      });
    });
    return pool;
  }

  function renderDrill(areaId) {
    var area = DRILL_AREAS.filter(function (a) { return a.id === areaId; })[0] || DRILL_AREAS[0];
    var pool = drillPool(area);
    var list = shuffle(pool).slice(0, 20);
    var chips = '<nav aria-label="실기 영역 선택"><ul class="topics drill-areas">' + DRILL_AREAS.map(function (a) {
      var on = a.id === area.id;
      return '<li><a href="#/drill/' + a.id + '"' + (on ? ' class="on" aria-current="true"' : '') + '>' + a.name + ' <span class="n">' + drillPool(a).length + '</span></a></li>';
    }).join('') + '</ul></nav>';
    main.innerHTML = '<article class="page"><h1>실기 랜덤 ' + list.length + '문제' + (area.id === 'all' ? '' : ' · ' + area.name) + '</h1><p class="lead">고른 영역의 문제(' + pool.length + '문제)에서 무작위로 뽑습니다. 단답형은 띄어쓰기·대소문자를 무시하고 채점하며, 채점이 실제와 다르면 직접 맞음/틀림을 고를 수 있습니다. 약술형은 모범 답안·핵심 키워드와 비교해 스스로 채점합니다.</p>' +
      chips + '<p><button class="btn" type="button" id="again">다른 ' + list.length + '문제 뽑기</button></p><section class="quiz" style="margin-top:12px">' + quizHTML(list, { instant: true, showSource: true }) + '</section></article>';
    bindQuiz(main, { instant: true });
    $('#again').onclick = function () { renderDrill(area.id); window.scrollTo(0, 0); };
    renderSidebar(null);
  }

  function renderSearch(q) {
    var words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var hits = pages.filter(function (p) { var t = p.text.toLowerCase(); return words.every(function (w) { return t.indexOf(w) >= 0; }); });
    var html = '<article class="page"><h1>검색: ' + esc(q) + '</h1><p class="lead">' + hits.length + '개 페이지에서 찾았습니다.</p>';
    if (!hits.length) html += '<div class="empty">찾는 용어가 없습니다. 더 짧게, 또는 영문 약어(예: ERD, OSPF)로 찾아보세요.</div>';
    hits.forEach(function (p) {
      var t = p.text, i = t.toLowerCase().indexOf(words[0]);
      var snip = t.slice(Math.max(0, i - 50), i + 90);
      snip = esc(snip).replace(new RegExp(words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'gi'), function (m) { return '<mark class="hl">' + m + '</mark>'; });
      html += '<a class="search-hit" href="#/p/' + p.id + '"><small>' + esc(p.code + ' · ' + p.subject.title + ' › ' + p.major.title) + '</small><b>' + esc(p.sub.title) + '</b><p>…' + snip + '…</p></a>';
    });
    main.innerHTML = html + '</article>';
    renderSidebar(null);
  }

  // ---------- 라우팅 ----------
  function route() {
    clearInterval(timerId); main.onclick = null;
    var h = location.hash.replace(/^#\/?/, '');
    sidebar.classList.remove('open');
    if (h.indexOf('p/') === 0) renderPage(h.slice(2));
    else if (h === 'wrong') renderWrong();
    else if (h === 'mock') renderMock();
    else if (h === 'drill' || h.indexOf('drill/') === 0) renderDrill(h.slice(6) || 'all');
    else if (h.indexOf('search/') === 0) renderSearch(decodeURIComponent(h.slice(7)));
    else renderHome();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);
  $('#searchForm').onsubmit = function (e) {
    e.preventDefault();
    var v = $('#searchInput').value.trim();
    if (v) location.hash = '#/search/' + encodeURIComponent(v);
  };
  $('#menuBtn').onclick = function () { sidebar.classList.toggle('open'); };
  updateWrongCount();
  route();
})();
