(function () {
  'use strict';

  // ---------- 저장소 ----------
  // state.done   : { 페이지id: 완료 시각 }
  // state.wrong  : { 문제id: { t: 마지막으로 틀린 시각 } }  — 오답노트
  // state.stats  : { 문제id: { c: 맞힌 횟수, w: 틀린 횟수, s: 연속 정답, t: 마지막 풀이 시각 } }
  // state.mocks  : [ { t, avg, pass, s: [과목별 점수], used: 걸린 초 } ]  — 모의고사 기록(최근 50회)
  // state.del    : { '종류:키': 지운 시각 } — 지운 기록(기기 간 동기화 때 다른 기기에서 되살아나지 않게). 'mocks'는 그 시각 이전 모의고사 기록 전체 삭제
  // state.owner  : 이 기기의 기록이 누구의 것인지(로그인한 계정 uid, 로그인 전 기록이면 없음) — assets/sync.js가 관리
  var KEY = 'ipe2027-study-v1', DRAFT_KEY = 'ipe2027-mock-draft', THEME_KEY = 'ipe2027-theme';
  var STREAK_OUT = 2;   // 오답노트 문제를 연속 몇 번 맞히면 자동으로 뺄지
  var state = load();
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY)) || {};
      return normalize(s);
    } catch (e) { return emptyState(); }
  }
  function emptyState() { return { done: {}, wrong: {}, stats: {}, mocks: [], del: {} }; }
  function normalize(s) {
    s = s || {};
    s.done = s.done || {}; s.wrong = s.wrong || {}; s.stats = s.stats || {}; s.mocks = s.mocks || []; s.del = s.del || {};
    return s;
  }
  var listeners = [];
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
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
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(ms) { var m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000); return pad2(m) + ':' + pad2(s); }
  function dateStr(t) { var d = new Date(t); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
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
  function subjectName(s) { return s.kind === 'written' ? s.no + '과목' : '실기'; }
  function pct(list) {
    if (!list.length) return 0;
    var d = list.filter(function (p) { return state.done[p.id]; }).length;
    return Math.round(d / list.length * 100);
  }

  // ---------- 풀이 기록 ----------
  // 모든 문제 유형(객관식·단답·약술·모의고사)이 같은 규칙을 쓴다.
  // 틀리면 오답노트에 넣고 연속 정답을 0으로, 맞히면 연속 정답 +1. 오답노트 문제는 연속 STREAK_OUT번 맞히면 자동으로 뺀다.
  function record(qid, ok) {
    if (!state.stats[qid]) setItem('stats', qid, { c: 0, w: 0, s: 0 });
    var st = state.stats[qid];
    st.t = Date.now();
    var removed = false;
    if (ok) {
      st.c++; st.s++;
      if (state.wrong[qid] && st.s >= STREAK_OUT) { unsetItem('wrong', qid); removed = true; }
    } else {
      st.w++; st.s = 0;
      setItem('wrong', qid, { t: st.t });
    }
    save(); updateWrongCount();
    return removed;
  }
  // 자동 채점 결과를 사용자가 고칠 때, 채점 직전 상태로 되돌린 뒤 다시 기록한다.
  function snapshot(qid) { return { st: state.stats[qid] ? JSON.parse(JSON.stringify(state.stats[qid])) : null, w: state.wrong[qid] || null }; }
  function restore(qid, sn) {
    if (sn.st) setItem('stats', qid, sn.st); else unsetItem('stats', qid);
    if (sn.w) setItem('wrong', qid, sn.w); else unsetItem('wrong', qid);
  }
  // 기록 후 문제 아래에 보여 줄 오답노트 안내
  function wrongNote(qid, ok, removed) {
    if (removed) return '<div class="note ok">' + STREAK_OUT + '번 연속 맞혀서 오답노트에서 뺐습니다.</div>';
    if (!ok) return '<div class="note">오답노트에 넣었습니다. 연속 ' + STREAK_OUT + '번 맞히면 자동으로 빠집니다.</div>';
    if (state.wrong[qid]) return '<div class="note">오답노트 문제 · 연속 정답 ' + state.stats[qid].s + '/' + STREAK_OUT + '</div>';
    return '';
  }

  // ---------- 사이드바 ----------
  var sidebar = $('#sidebar'), backdrop = $('#backdrop'), menuBtn = $('#menuBtn');
  function setSidebar(open) {
    sidebar.classList.toggle('open', open);
    backdrop.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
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
      '<div class="tree-major"><ul><li><a href="#/mock">필기 모의고사 (80문항)</a></li><li><a href="#/drill">실기 랜덤 20문제</a></li><li><a href="#/wrong">오답노트</a></li><li><a href="#/">처음 화면 · 진도·통계</a></li></ul></div></details></section>';
    sidebar.innerHTML = html;
    var act = sidebar.querySelector('a.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
  }
  function updateWrongCount() { $('#wrongCount').textContent = Object.keys(state.wrong).filter(function (k) { return qById[k]; }).length; }

  // ---------- 문제 렌더링 ----------
  // opts.instant: 즉시 채점(학습용). false면 모의고사(선택만).
  // opts.orders: { qid: [보기 순서] } — 모의고사 이어 풀기처럼 보기 순서를 고정해야 할 때
  var KBD_HINT = '<span class="kbd-hint">키보드: 1~4 보기 선택 · Enter 또는 J 다음 문제 · K 이전 문제</span>';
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
        var idx = (opts.orders && opts.orders[en.qid]) || optionOrder(it.o);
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
      // 스스로 채점 버튼: before가 있으면 자동 채점 기록을 되돌리고 다시 기록한다.
      var selfButtons = function (before) {
        ex.querySelectorAll('[data-self]').forEach(function (b) {
          b.onclick = function () {
            var self = b.getAttribute('data-self') === '1';
            if (before) restore(qid, before);
            var removed = record(qid, self);
            b.parentNode.innerHTML = (self ? '맞힌 문제로 기록했습니다.' : '틀린 문제로 기록했습니다.') + wrongNote(qid, self, removed);
          };
        });
      };
      if (it.type === 'short') {
        var form = qEl.querySelector('form'), input = form.querySelector('input');
        var accepted = it.ans.map(norm);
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
          var ok = accepted.indexOf(norm(input.value)) >= 0;
          input.className = ok ? 'correct' : 'wrong';
          var before = snapshot(qid);
          var removed = record(qid, ok);
          show(ok, wrongNote(qid, ok, removed));
          selfButtons(before);
        };
        form.querySelector('.reveal').onclick = function () { show(null); selfButtons(null); };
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
          selfButtons(null);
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
            var removed = record(qid, ok);
            reveal(qEl, it, pick, wrongNote(qid, ok, removed));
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
  var mockLive = false;   // 채점 전 모의고사 화면에 있는지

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
    // 약한 세부항목: 3번 이상 풀어 본 페이지 중 정답률이 낮은 순
    var weak = pages.map(function (p) {
      var c = 0, w = 0;
      entriesOf(p).forEach(function (en) { var st = state.stats[en.qid]; if (st) { c += st.c; w += st.w; } });
      return { p: p, n: c + w, acc: c + w ? c / (c + w) : 1 };
    }).filter(function (x) { return x.n >= 3 && x.acc < 0.8; })
      .sort(function (a, b) { return a.acc - b.acc || b.n - a.n; }).slice(0, 5);
    var html = '<section class="home-sec content stats"><h2>학습 통계</h2>';
    if (!any) html += '<p class="muted">아직 푼 문제가 없습니다. 페이지 끝 연습문제나 모의고사를 풀면 과목별 정답률과 약한 부분이 여기에 나옵니다.</p>';
    else {
      html += '<div class="table-wrap"><table><thead><tr><th>과목</th><th>푼 문제</th><th>정답률</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      html += '<h3>약한 세부항목</h3>' + (weak.length ? '<ul class="weak">' + weak.map(function (x) {
        return '<li><a href="#/p/' + x.p.id + '">' + esc(x.p.code + ' ' + x.p.sub.title) + '</a> <span class="muted">정답률 ' + Math.round(x.acc * 100) + '% · ' + x.n + '회 풀이</span></li>';
      }).join('') + '</ul>' : '<p class="muted">정답률 80% 미만인 세부항목이 없습니다(3번 이상 푼 항목 기준).</p>');
    }
    if (state.mocks.length) {
      var recent = state.mocks.slice(-10).reverse();
      var best = Math.max.apply(null, state.mocks.map(function (m) { return m.avg; }));
      html += '<h3>모의고사 기록</h3><p class="muted">총 ' + state.mocks.length + '회 · 최고 ' + best + '점 · 최근 10회</p>' +
        '<div class="table-wrap"><table><thead><tr><th>날짜</th><th>평균</th><th>1과목</th><th>2과목</th><th>3과목</th><th>4과목</th><th>결과</th></tr></thead><tbody>' +
        recent.map(function (m) {
          return '<tr><td>' + dateStr(m.t) + '</td><td><b>' + m.avg + '</b></td>' + m.s.map(function (x) { return '<td' + (x < 40 ? ' class="fail"' : '') + '>' + x + '</td>'; }).join('') +
            '<td>' + (m.pass ? '<span class="pass">합격</span>' : '<span class="fail">불합격</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    return html + '</section>';
  }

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
    html += '</div>' + statsHTML() + '<section class="home-sec content"><h2>2026년까지와 달라진 점</h2>' +
      '<ul><li>필기가 5과목 100문항(2시간 30분)에서 <mark>4과목 80문항(2시간)</mark>으로 줄었습니다.</li>' +
      '<li>기존 1과목 소프트웨어 설계와 2과목 소프트웨어 개발이 <b>1과목 소프트웨어 개발</b>로 합쳐졌습니다.</li>' +
      '<li>소프트웨어개발 방법론 활용(생명주기, 비용산정, 테일러링)이 정보시스템 구축관리에서 <b>1과목</b>으로 옮겨졌습니다.</li>' +
      '<li>필기에서 <b>현행 시스템 분석</b>, <b>데이터 입출력 구현</b>이 빠졌고, 자료구조는 3과목 기본문법 활용 아래로 옮겨졌습니다. 실기 출제기준은 2026년과 같아서 빠진 항목도 실기 페이지에 따로 정리했습니다.</li>' +
      '<li>합격 기준은 그대로입니다. 과목당 20문항 중 8문항 이상, 전체 80문항 중 48문항 이상이면 합격입니다.</li></ul>' +
      '<p class="muted" style="font-size:14px">수록 문제 ' + qCount + '개. 시험 일정과 출제기준 원문은 큐넷(q-net.or.kr)의 공고로 최종 확인하세요.</p>' +
      '<p><button class="btn" id="resetBtn" type="button">진도·오답·통계 기록 모두 지우기</button></p></section>';
    main.innerHTML = html;
    $('#resetBtn').onclick = function () {
      if (confirm('완료 표시, 오답노트, 풀이 통계, 모의고사 기록을 모두 지울까요? 되돌릴 수 없습니다.')) {
        // 다른 기기와 동기화해도 되살아나지 않도록 지금 있는 기록을 모두 '지움'으로 남긴다.
        var now = Date.now(), del = {};
        ['done', 'wrong', 'stats'].forEach(function (m) { Object.keys(state[m]).forEach(function (k) { del[m + ':' + k] = now; }); });
        del.mocks = now;
        state = Object.assign(emptyState(), { del: del, owner: state.owner }); save();
        clearDraft();
        updateWrongCount(); route();
      }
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
      html += '<section class="quiz"><h2>연습문제</h2><p>' + entries.length + '문제. 선택하면 바로 채점되고 틀린 문제는 오답노트에 모입니다. ' + KBD_HINT + '</p>' + quizHTML(entries, { instant: true }) + '</section>';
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
      if (state.done[id]) unsetItem('done', id); else setItem('done', id, Date.now());
      save();
      if (state.done[id] && next) { location.hash = '#/p/' + next.id; } else { renderPage(id); }
    };
    var q = $('.quiz', main); if (q) bindQuiz(q, { instant: true });
    renderSidebar(id);
  }

  var wrongShuffled = false;
  function renderWrong(filter) {
    var all = Object.keys(state.wrong).filter(function (k) { return qById[k]; });
    var subj = IPE.subjects.filter(function (s) { return s.id === filter; })[0] || null;
    var ids = all.filter(function (k) { return !subj || qById[k].page.subject === subj; })
      .sort(function (a, b) { return pages.indexOf(qById[a].page) - pages.indexOf(qById[b].page) || qById[a].index - qById[b].index; });
    if (wrongShuffled) ids = shuffle(ids);
    var chips = '<nav aria-label="과목 선택"><ul class="topics drill-areas"><li><a href="#/wrong"' + (subj ? '' : ' class="on" aria-current="true"') + '>전체 <span class="n">' + all.length + '</span></a></li>' +
      IPE.subjects.map(function (s) {
        var n = all.filter(function (k) { return qById[k].page.subject === s; }).length;
        return n || subj === s ? '<li><a href="#/wrong/' + s.id + '"' + (subj === s ? ' class="on" aria-current="true"' : '') + '>' + subjectName(s) + ' <span class="n">' + n + '</span></a></li>' : '';
      }).join('') + '</ul></nav>';
    var html = '<article class="page"><h1>오답노트' + (subj ? ' · ' + subjectName(subj) : '') + '</h1><p class="lead">틀린 문제가 모입니다. 다시 풀어서 <b>연속 ' + STREAK_OUT + '번 맞히면 자동으로 빠지고</b>, 확실히 알게 된 문제는 "오답노트에서 빼기"로 바로 뺄 수 있습니다. ' + KBD_HINT + '</p>';
    if (!all.length) { main.innerHTML = html + '<div class="empty">아직 틀린 문제가 없습니다. 페이지 끝의 연습문제나 모의고사를 풀면 여기에 쌓입니다.</div></article>'; renderSidebar(null); return; }
    html += chips + '<p class="tools"><button class="btn" type="button" id="wrongOrder">' + (wrongShuffled ? '출제기준 순서로 보기' : '순서 섞어서 풀기') + '</button></p>';
    if (!ids.length) { main.innerHTML = html + '<div class="empty">이 과목에는 틀린 문제가 없습니다.</div></article>'; }
    else {
      var entries = ids.map(function (k) { var x = qById[k]; return { qid: k, item: x.item, page: x.page }; });
      main.innerHTML = html + '<section class="quiz" style="margin-top:0">' + quizHTML(entries, { instant: true, showSource: true }) + '</section></article>';
      main.querySelectorAll('.q').forEach(function (qEl) {
        var qid = qEl.getAttribute('data-qid'), page = qById[qid].page, st = state.stats[qid] || { w: 1, s: 0 };
        var bar = document.createElement('div');
        bar.className = 'wrong-bar';
        bar.innerHTML = '<span class="muted">틀린 횟수 ' + Math.max(1, st.w) + '회 · 연속 정답 ' + st.s + '/' + STREAK_OUT + '</span><button class="btn ok" type="button">오답노트에서 빼기</button><a class="btn" href="#/p/' + page.id + '">개념 다시 보기</a>';
        bar.querySelector('.btn.ok').onclick = function () { unsetItem('wrong', qid); save(); updateWrongCount(); qEl.remove(); };
        qEl.appendChild(bar);
      });
      bindQuiz(main, { instant: true });
    }
    $('#wrongOrder').onclick = function () { wrongShuffled = !wrongShuffled; renderWrong(filter); };
    renderSidebar(null);
  }

  // ---------- 모의고사 ----------
  // 풀던 모의고사는 DRAFT_KEY에 저장해 두고(문항·보기 순서·선택·표시·남은 시간), 다시 들어오면 이어서 푼다.
  var MOCK_MS = 120 * 60 * 1000;
  function loadDraft() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (e) { return null; } }
  function saveDraft(d) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch (e) {} }
  function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} }
  function newDraft() {
    var d = { sets: [], orders: {}, picks: {}, flags: {}, left: MOCK_MS, started: Date.now() };
    IPE.subjects.filter(function (s) { return s.kind === 'written'; }).forEach(function (s) {
      var pool = [];
      subjectPages(s).forEach(function (p) { entriesOf(p).forEach(function (en) { if (en.item.o) pool.push(en); /* 객관식만 */ }); });
      var list = shuffle(pool).slice(0, 20);
      list.forEach(function (en) { d.orders[en.qid] = optionOrder(en.item.o); });
      d.sets.push({ sid: s.id, qids: list.map(function (en) { return en.qid; }) });
    });
    return d;
  }

  function renderMock(fresh) {
    var draft = fresh ? null : loadDraft();
    // 문제가 바뀌어(문항 삭제 등) 저장된 문항을 찾을 수 없으면 새로 만든다.
    if (draft && !(draft.sets || []).every(function (x) { return x.qids.every(function (k) { return qById[k] && qById[k].item.o; }); })) draft = null;
    var resumed = !!draft;
    if (!draft) { draft = newDraft(); saveDraft(draft); }
    var sets = draft.sets.map(function (x) {
      return { s: IPE.subjects.filter(function (s) { return s.id === x.sid; })[0], list: x.qids.map(function (k) { var o = qById[k]; return { qid: k, item: o.item, page: o.page }; }) };
    });
    var all = []; sets.forEach(function (x) { all = all.concat(x.list); });
    var html = '<article class="page mock" style="max-width:860px"><h1>필기 모의고사</h1><p class="lead">과목마다 문제은행에서 20문항씩 무작위로 뽑습니다(총 ' + all.length + '문항). 제한시간 2시간이고, 제출하면 과목별 점수와 합격 여부, 해설을 보여줍니다. ' +
      '풀던 답과 남은 시간은 자동 저장되어 다른 화면에 다녀오거나 창을 닫아도 이어서 풀 수 있습니다. ' + KBD_HINT + '</p>' +
      (resumed ? '<div class="note resume">이전에 풀던 모의고사를 이어서 풉니다. <button class="btn" type="button" id="restartMock">새 모의고사로 다시 시작</button></div>' : '') +
      '<div class="mock-head" id="mockHead"><span class="timer" id="timer">' + mmss(draft.left) + '</span><span id="answered"></span>' +
      '<button class="btn" type="button" id="gridBtn" aria-expanded="false" aria-controls="mockGrid">문항 번호판</button>' +
      '<button class="btn primary" id="submitMock" type="button">제출하고 채점</button>' +
      '<div class="mock-grid" id="mockGrid" hidden></div></div><div id="mockResult"></div>';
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
      f.onclick = function () { if (graded) return; if (draft.flags[qid]) delete draft.flags[qid]; else draft.flags[qid] = 1; saveDraft(draft); paint(); refresh(); };
      paint();
      qEl.insertBefore(f, qEl.querySelector('.explain'));
      // 저장된 선택 복원
      if (draft.picks[qid] != null) {
        var b = qEl.querySelector('.opts button[data-i="' + draft.picks[qid] + '"]');
        if (b) { b.classList.add('picked'); qEl.setAttribute('data-pick', draft.picks[qid]); }
      }
    });
    var graded = false;
    function refresh() {
      var done = main.querySelectorAll('.q[data-pick]').length;
      $('#answered').textContent = done + ' / ' + all.length + ' 답함';
      $('#mockGrid').querySelectorAll('[data-go]').forEach(function (b) {
        var qEl = main.querySelector('.q[data-qid="' + b.getAttribute('data-go') + '"]');
        if (!graded) {
          b.className = (qEl.hasAttribute('data-pick') ? 'g-done' : '') + (draft.flags[b.getAttribute('data-go')] ? ' g-flag' : '');
        }
      });
    }
    bindQuiz(main, { instant: false, onPick: function (qEl, pick) { draft.picks[qEl.getAttribute('data-qid')] = pick; saveDraft(draft); refresh(); } });
    refresh();
    mockLive = true;

    $('#gridBtn').onclick = function () {
      var g = $('#mockGrid'); g.hidden = !g.hidden; this.setAttribute('aria-expanded', g.hidden ? 'false' : 'true');
    };
    $('#mockGrid').onclick = function (e) {
      var b = e.target.closest('[data-go]'); if (!b) return;
      var qEl = main.querySelector('.q[data-qid="' + b.getAttribute('data-go') + '"]');
      scrollToQ(qEl);
      if (window.innerWidth < 900) { $('#mockGrid').hidden = true; $('#gridBtn').setAttribute('aria-expanded', 'false'); }
    };
    if ($('#restartMock')) $('#restartMock').onclick = function () {
      if (confirm('풀던 모의고사를 버리고 새로 시작할까요?')) { clearDraft(); mockLive = false; renderMock(true); window.scrollTo(0, 0); }
    };

    var end = Date.now() + draft.left;
    clearInterval(timerId);
    var tick = function () {
      var left = Math.max(0, end - Date.now());
      var t = $('#timer'); if (!t) { clearInterval(timerId); return; }
      t.textContent = mmss(left);
      t.classList.toggle('low', left < 10 * 60 * 1000);
      draft.left = left; saveDraft(draft);   // 남은 시간 저장(창을 닫으면 그 시점에서 멈춤)
      if (!left) { clearInterval(timerId); grade(true); }
    };
    timerId = setInterval(tick, 1000);
    if (draft.left <= 0) grade(true);

    $('#submitMock').onclick = function () {
      var un = all.length - main.querySelectorAll('.q[data-pick]').length;
      var fl = Object.keys(draft.flags).length;
      if ((un || fl) && !confirm((un ? '아직 ' + un + '문항을 풀지 않았습니다. ' : '') + (fl ? '다시 볼 문제로 표시한 문항이 ' + fl + '개 있습니다. ' : '') + '그래도 제출할까요?')) return;
      grade(false);
    };
    function grade(timeUp) {
      if (graded) return; graded = true; mockLive = false; clearInterval(timerId);
      var rows = '', total = 0, cnt = 0, allPass = true, scores = [];
      sets.forEach(function (x) {
        var right = 0;
        x.list.forEach(function (en) {
          var qEl = main.querySelector('.q[data-qid="' + en.qid + '"]');
          var pick = qEl.hasAttribute('data-pick') ? +qEl.getAttribute('data-pick') : null;
          var ok = pick === en.item.a;
          if (ok) right++;
          reveal(qEl, en.item, pick);
          record(en.qid, ok);
          var g = $('#mockGrid [data-go="' + en.qid + '"]'); if (g) g.className = ok ? 'g-ok' : 'g-bad';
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
      save(); updateWrongCount(); clearDraft();
      var prev = state.mocks.length > 1 ? state.mocks[state.mocks.length - 2] : null;
      $('#mockResult').innerHTML = '<div class="result">' + (timeUp ? '<p class="fail" style="margin:0 0 6px">시간이 끝나 자동으로 제출했습니다.</p>' : '') +
        '<div style="font-size:20px">평균 <b>' + avg + '점</b> · <span class="' + (pass ? 'pass">합격' : 'fail">불합격') + '</span></div>' +
        '<p class="muted" style="margin:4px 0 0;font-size:14px">걸린 시간 ' + Math.floor(used / 60) + '분 ' + (used % 60) + '초' + (prev ? ' · 지난번 평균 ' + prev.avg + '점 (' + (avg - prev.avg >= 0 ? '+' : '') + (avg - prev.avg) + ')' : '') + '</p>' +
        '<table><thead><tr><th>과목</th><th>맞힌 수</th><th>점수</th><th>과락</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p style="margin:10px 0 0" class="muted">틀린 문제는 오답노트에 넣었습니다. 번호판에서 맞힌 문제는 초록, 틀린 문제는 빨강으로 표시됩니다. 지난 기록은 처음 화면의 학습 통계에 있습니다.</p><p style="margin-top:10px"><button class="btn" type="button" id="newMock">새 모의고사 보기</button></p></div>';
      $('#newMock').onclick = function () { renderMock(true); window.scrollTo(0, 0); };
      $('#submitMock').disabled = true;
      main.querySelectorAll('.flag').forEach(function (f) { f.disabled = true; });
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
  function currentQ() {
    var cur = main.querySelector('.q.cur');
    if (cur) {
      var r = cur.getBoundingClientRect();
      if (r.bottom > headBottom() && r.top < window.innerHeight) return cur;   // 화면에 보일 때만 유지
    }
    var top = headBottom(), qs = main.querySelectorAll('.q');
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
    var qs = main.querySelectorAll('.q'); if (!qs.length) return;
    var cur = currentQ(), list = Array.prototype.slice.call(qs), i = cur ? list.indexOf(cur) : -1;
    if (/^[1-5]$/.test(e.key) && cur) {
      var b = cur.querySelectorAll('.opts button')[+e.key - 1];
      if (b && !b.disabled) { e.preventDefault(); setCur(cur); b.click(); }
    } else if (e.key === 'j' || e.key === 'J' || (e.key === 'Enter' && (t === document.body || t === main || t.classList.contains('q')))) {
      e.preventDefault(); scrollToQ(list[Math.min(list.length - 1, i + 1)]);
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

  // ---------- 개인정보 안내 ----------
  // 로그인(기기 간 동기화)을 켰을 때 무엇을 저장하는지 알린다. 운영자·문의처는 assets/firebase-config.js에서 정한다.
  function renderPrivacy() {
    var cfg = window.IPE_FIREBASE || null;
    var op = cfg && cfg.operator ? esc(cfg.operator) : '사이트 운영자';
    var html = '<article class="page"><h1>개인정보 안내</h1><p class="lead">이 사이트는 로그인 없이도 쓸 수 있습니다. 로그인하지 않으면 학습 기록은 이 기기의 브라우저에만 저장되고 어디에도 전송되지 않습니다.</p>' +
      '<div class="content">' +
      '<h2>로그인하면 저장되는 정보</h2><ul>' +
      '<li><b>Google 계정 정보</b>: 이메일 주소, 이름(표시 이름), 계정 고유 번호 — 로그인 처리를 위해 Firebase 인증에 저장됩니다. 비밀번호는 이 사이트에 전달되지 않습니다.</li>' +
      '<li><b>학습 기록</b>: 완료한 페이지, 오답노트, 문제별 맞힘·틀림 횟수, 모의고사 점수와 날짜</li></ul>' +
      '<h2>쓰는 목적</h2><p>여러 기기에서 같은 학습 기록을 이어서 쓰기 위해서만 씁니다. 광고, 분석, 제3자 제공에 쓰지 않습니다.</p>' +
      '<h2>볼 수 있는 사람</h2><p>' + op + '은(는) 관리 화면(Firebase 콘솔)에서 위 정보를 볼 수 있습니다. 다른 사용자는 서로의 기록을 볼 수 없습니다.</p>' +
      '<h2>보관과 삭제</h2><p>직접 삭제할 때까지 보관합니다. 로그인한 뒤 오른쪽 위 계정 메뉴의 <b>내 기록 삭제</b>를 누르면 계정에 저장된 학습 기록과 로그인 정보가 지워집니다. 로그아웃하면 이 기기에 남은 기록도 지워집니다.</p>' +
      '<h2>저장 위치</h2><p>Google Firebase(Google 클라우드)에 저장됩니다.</p>' +
      (cfg && cfg.contact ? '<h2>문의</h2><p>' + esc(cfg.contact) + '</p>' : '') +
      '</div></article>';
    main.innerHTML = html;
    renderSidebar(null);
  }

  // ---------- 알림 ----------
  var toastTimer = null;
  function toast(msg, ms) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 4000);
  }

  // ---------- 기기 간 동기화용 연결부(assets/sync.js가 사용) ----------
  window.IPEStore = {
    get: function () { return state; },
    emptyState: emptyState,
    // 동기화로 받은 기록으로 바꾼다(다시 보내지 않도록 listeners는 부르지 않음).
    replace: function (s, owner) { state = normalize(s); if (owner) state.owner = owner; else delete state.owner; saveLocal(); softRefresh(); },
    onChange: function (fn) { listeners.push(fn); },
    clearDraft: clearDraft,
    toast: toast,
    isBusy: function () { return mockLive; }
  };

  // ---------- 라우팅 ----------
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    // 채점 전 모의고사에서 나갈 때 확인(답과 남은 시간은 저장되어 있어 이어 풀 수 있다)
    if (mockLive && h !== 'mock') {
      if (!confirm('모의고사를 풀고 있습니다. 지금까지 고른 답과 남은 시간은 저장되어, 다시 모의고사에 들어오면 이어서 풀 수 있습니다.\n\n다른 화면으로 이동할까요?')) {
        history.replaceState(null, '', '#/mock');
        return;
      }
    }
    mockLive = false;
    clearInterval(timerId);
    setSidebar(false);
    render(h);
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  function render(h) {
    if (h.indexOf('p/') === 0) renderPage(h.slice(2));
    else if (h === 'privacy') renderPrivacy();
    else if (h === 'wrong' || h.indexOf('wrong/') === 0) renderWrong(h.slice(6));
    else if (h === 'mock') renderMock(false);
    else if (h === 'drill' || h.indexOf('drill/') === 0) renderDrill(h.slice(6) || 'all');
    else if (h.indexOf('search/') === 0) { var q; try { q = decodeURIComponent(h.slice(7)); } catch (e) { q = h.slice(7); } renderSearch(q); }
    else renderHome();
  }
  // 다른 기기의 기록을 받아 왔을 때: 문제를 풀던 화면은 그대로 두고, 목록 화면만 다시 그린다.
  function softRefresh() {
    updateWrongCount();
    if (mockLive) return;
    var h = location.hash.replace(/^#\/?/, '');
    // 오답노트·문제 화면은 푸는 중일 수 있어 다시 그리지 않는다(오답 수 배지만 바뀜, 다음에 들어올 때 반영)
    if (h === '' || h === 'privacy') { var y = window.pageYOffset; render(h); window.scrollTo(0, y); }
  }
  // 같은 브라우저의 다른 탭에서 기록이 바뀌면 이 탭도 따라간다(안 그러면 이 탭이 저장할 때 덮어씀)
  window.addEventListener('storage', function (e) { if (e.key === KEY) { state = load(); softRefresh(); } });
  window.addEventListener('hashchange', route);
  window.addEventListener('beforeunload', function (e) { if (mockLive) { e.preventDefault(); e.returnValue = ''; } });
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
  }

  updateWrongCount();
  route();
})();
