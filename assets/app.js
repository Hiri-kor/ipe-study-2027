(function () {
  'use strict';

  // ---------- 저장소 ----------
  // state.done   : { 페이지id: 완료 시각 }
  // state.wrong  : { 문제id: { t: 마지막으로 틀린 시각 } }  — 오답노트
  // state.stats  : { 문제id: { c: 맞힌 횟수, w: 틀린 횟수, s: 연속 정답, t: 마지막 풀이 시각 } }
  // state.mocks  : [ { t, avg, pass, s: [과목별 점수], used: 걸린 초 } ]  — 모의고사 기록(최근 50회)
  // state.del    : { '종류:키': 지운 시각 } — 지운 기록(기기 간 동기화 때 다른 기기에서 되살아나지 않게). 'mocks'는 그 시각 이전 모의고사 기록 전체 삭제
  // state.custom : { 내문제id: { t, set, sub, type:'mc'|'short', q, o[], a, my, ans[], myText, e, code } } — 다른 CBT에서 틀려 직접 올린 문제(#/mine).
  //                 오답노트·통계에서는 문제id 'c:내문제id'로 쓴다.
  // state.prefs  : { 설정이름: { v: 값, t: 바꾼 시각 } } — 시험일(examDate) 등. 전체 지우기에서도 남긴다.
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
  function emptyState() { return { done: {}, wrong: {}, stats: {}, mocks: [], del: {}, custom: {}, prefs: {} }; }
  function normalize(s) {
    s = s || {};
    s.done = s.done || {}; s.wrong = s.wrong || {}; s.stats = s.stats || {}; s.mocks = s.mocks || []; s.del = s.del || {}; s.custom = s.custom || {}; s.prefs = s.prefs || {};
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
  var subjectById = {};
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
    return { q: brText(c.q), o: c.o.map(esc), a: c.a - 1, code: c.code,
      e: (c.my ? '<p class="muted">CBT에서 고른 답: ' + esc(c.o[c.my - 1]) + '</p>' : '') + brText(c.e) };
  }
  function rebuildMine() {
    Object.keys(qById).forEach(function (k) { if (k.indexOf('c:') === 0) delete qById[k]; });
    Object.keys(state.custom).forEach(function (id) {
      var c = state.custom[id];
      if (c && c.q) qById['c:' + id] = { page: minePage(c), item: mineItem(c), index: c.t || 0, mine: id };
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
      '<div class="tree-major"><ul><li><a href="#/mock">필기 모의고사 (80문항)</a></li><li><a href="#/drill">실기 랜덤 20문제</a></li><li><a href="#/wrong">오답노트</a></li><li><a href="#/mine">내 문제 올리기 (CBT 오답)</a></li><li><a href="#/">처음 화면 · 진도·통계</a></li></ul></div></details></section>';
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
    // 내가 올린 문제: 따로 한 줄(사이트 문제 수와 섞지 않음)
    var mineSt = { total: 0, tried: 0, c: 0, w: 0 }, mineBySet = {};
    Object.keys(qById).forEach(function (k) {
      var x = qById[k]; if (!x.mine) return;
      mineSt.total++;
      var st = state.stats[k], set = x.page.sub.title;
      if (!st) return;
      mineSt.tried++; mineSt.c += st.c; mineSt.w += st.w; any = true;
      var g = mineBySet[set] || (mineBySet[set] = { c: 0, w: 0 }); g.c += st.c; g.w += st.w;
    });
    if (mineSt.total) {
      var macc = mineSt.c + mineSt.w ? Math.round(mineSt.c / (mineSt.c + mineSt.w) * 100) : null;
      rows += '<tr><td><a href="#/mine">내가 올린 문제</a></td><td>' + mineSt.tried + ' / ' + mineSt.total + '</td><td>' +
        (macc === null ? '<span class="muted">-</span>' : '<span class="acc"><i style="width:' + macc + '%"></i></span> ' + macc + '%') + '</td></tr>';
    }
    // 약한 세부항목: 3번 이상 풀어 본 페이지 중 정답률이 낮은 순
    var weak = pages.map(function (p) {
      var c = 0, w = 0;
      entriesOf(p).forEach(function (en) { var st = state.stats[en.qid]; if (st) { c += st.c; w += st.w; } });
      return { p: p, n: c + w, acc: c + w ? c / (c + w) : 1 };
    }).concat(Object.keys(mineBySet).map(function (set) {
      var g = mineBySet[set];
      return { mine: set, n: g.c + g.w, acc: g.c + g.w ? g.c / (g.c + g.w) : 1 };
    })).filter(function (x) { return x.n >= 3 && x.acc < 0.8; })
      .sort(function (a, b) { return a.acc - b.acc || b.n - a.n; }).slice(0, 5);
    var html = '<section class="home-sec content stats"><h2>학습 통계</h2>';
    if (!any) html += '<p class="muted">아직 푼 문제가 없습니다. 페이지 끝 연습문제나 모의고사를 풀면 과목별 정답률과 약한 부분이 여기에 나옵니다.</p>';
    else {
      html += '<div class="table-wrap"><table><thead><tr><th>과목</th><th>푼 문제</th><th>정답률</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      html += '<h3>약한 세부항목</h3>' + (weak.length ? '<ul class="weak">' + weak.map(function (x) {
        return '<li>' + (x.mine != null ? '<a href="#/mine/solve/' + encodeURIComponent(x.mine) + '">내 문제 · ' + esc(x.mine || '이름 없는 회차') + '</a>' : '<a href="#/p/' + x.p.id + '">' + esc(x.p.code + ' ' + x.p.sub.title) + '</a>') + ' <span class="muted">정답률 ' + Math.round(x.acc * 100) + '% · ' + x.n + '회 풀이</span></li>';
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

  // ---------- 시험일 D-day ----------
  // 공식 일정은 큐넷 공고로 확인해 직접 넣는다(state.prefs.examDate = { v: 'YYYY-MM-DD', kind: '필기'|'실기', t }).
  function dayDiff(ymd) {
    var p = ymd.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), now = new Date();
    now = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((d - now) / 86400000);
  }
  function ddayHTML() {
    var ex = state.prefs.examDate, v = ex && ex.v, html = '<section class="dday" id="dday">';
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      var n = dayDiff(v), wd = '일월화수목금토'[new Date(v + 'T00:00:00').getDay()];
      html += '<div class="dday-main"><b class="dday-n">' + (n > 0 ? 'D-' + n : n === 0 ? 'D-DAY' : '지남') + '</b><span>' + esc(ex.kind || '필기') + ' 시험 ' + v.replace(/-/g, '.') + ' (' + wd + ')' +
        (n < 0 ? ' · 다음 시험일을 정해 주세요' : n === 0 ? ' · 오늘 시험입니다. 잘 보세요!' : '') + '</span></div>';
      var ms = state.mocks;
      if (ms.length) {
        var last3 = ms.slice(-3), avg = Math.round(last3.reduce(function (a, m) { return a + m.avg; }, 0) / last3.length);
        var prev = ms.slice(-6, -3), pavg = prev.length ? Math.round(prev.reduce(function (a, m) { return a + m.avg; }, 0) / prev.length) : null;
        html += '<div class="dday-sub">최근 모의고사 ' + last3.length + '회 평균 <b>' + avg + '점</b>' + (pavg !== null ? ' (그 전 ' + prev.length + '회 ' + pavg + '점, ' + (avg - pavg >= 0 ? '+' : '') + (avg - pavg) + ')' : '') +
          (avg >= 60 ? ' · 합격선 위' : ' · 합격선(60점)까지 ' + (60 - avg) + '점') + '</div>';
      } else html += '<div class="dday-sub">아직 모의고사 기록이 없습니다. <a href="#/mock">모의고사 풀기</a></div>';
    } else {
      html += '<div class="dday-main"><span>시험 날짜를 정하면 남은 날과 모의고사 추이를 여기서 보여 줍니다. 날짜는 큐넷 공고에서 확인하세요.</span></div>';
    }
    html += '<form class="dday-form" id="ddayForm" hidden><select name="kind" aria-label="시험 종류"><option>필기</option><option' + (ex && ex.kind === '실기' ? ' selected' : '') + '>실기</option></select>' +
      '<input type="date" name="date" aria-label="시험 날짜" value="' + (v ? esc(v) : '') + '" min="2026-01-01" max="2030-12-31"><button class="btn primary" type="submit">저장</button>' +
      (v ? '<button class="btn" type="button" id="ddayClear">지우기</button>' : '') + '</form>' +
      '<button class="btn" type="button" id="ddayEdit">' + (v ? '바꾸기' : '시험 날짜 정하기') + '</button></section>';
    return html;
  }
  function bindDday() {
    var f = $('#ddayForm'), b = $('#ddayEdit');
    if (!f) return;
    b.onclick = function () { f.hidden = false; b.hidden = true; f.date.focus(); };
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date.value)) { f.date.focus(); return; }
      setItem('prefs', 'examDate', { v: f.date.value, kind: f.kind.value, t: Date.now() }); save(); renderHome();
    };
    var c = $('#ddayClear');
    if (c) c.onclick = function () { unsetItem('prefs', 'examDate'); save(); renderHome(); };
  }

  function renderHome() {
    var written = IPE.subjects.filter(function (s) { return s.kind === 'written'; });
    var practical = IPE.subjects.filter(function (s) { return s.kind === 'practical'; });
    var qCount = Object.keys(qById).filter(function (k) { return !qById[k].mine; }).length;
    var html = '<div class="hero"><h1>정보처리기사, 2027 출제기준 그대로</h1>' +
      '<p>2027.1.1부터 적용되는 출제기준의 과목 → 주요항목 → 세부항목 순서로 목차를 짰고, 세세항목마다 설명을 넣었습니다. 각 페이지 끝에는 연습문제가 있습니다. 진도와 오답은 이 브라우저에 저장되고, 로그인하면 여러 기기에서 이어집니다.</p></div>' +
      ddayHTML() +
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
    bindDday();
    $('#resetBtn').onclick = function () {
      if (confirm('완료 표시, 오답노트, 풀이 통계, 모의고사 기록, 내가 올린 문제를 모두 지울까요? 되돌릴 수 없습니다.')) {
        // 다른 기기와 동기화해도 되살아나지 않도록 지금 있는 기록을 모두 '지움'으로 남긴다.
        var now = Date.now(), del = {};
        ['done', 'wrong', 'stats', 'custom'].forEach(function (m) { Object.keys(state[m]).forEach(function (k) { del[m + ':' + k] = now; }); });
        del.mocks = now;
        state = Object.assign(emptyState(), { del: del, owner: state.owner, prefs: state.prefs }); save();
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

  var wrongSort = 'std';   // 오답노트 정렬: std 출제기준 · old 오래 안 푼 · many 많이 틀린 · recent 최근 틀린 · shuffle 섞기
  function renderWrong(filter) {
    var all = Object.keys(state.wrong).filter(function (k) { return qById[k]; });
    var subj = IPE.subjects.filter(function (s) { return s.id === filter; })[0] || null;
    var ids = all.filter(function (k) { return !subj || qById[k].page.subject === subj; })
      .filter(function (k) { return filter !== 'mine' || qById[k].mine; })
      .sort(function (a, b) { return order(a) - order(b) || qById[a].index - qById[b].index; });
    function order(k) { var x = qById[k]; var si = IPE.subjects.indexOf(x.page.subject); return x.mine ? 10000 + (si < 0 ? 99 : si) : pages.indexOf(x.page); }
    var stOf = function (k) { return state.stats[k] || { c: 0, w: 1, s: 0, t: 0 }; };
    if (wrongSort === 'shuffle') ids = shuffle(ids);
    else if (wrongSort === 'old') ids.sort(function (a, b) { return (stOf(a).t || 0) - (stOf(b).t || 0); });
    else if (wrongSort === 'many') ids.sort(function (a, b) { var x = stOf(a), y = stOf(b); return y.w - x.w || (x.c / (x.c + x.w)) - (y.c / (y.c + y.w)); });
    else if (wrongSort === 'recent') ids.sort(function (a, b) { return (state.wrong[b].t || 0) - (state.wrong[a].t || 0); });
    var chips = '<nav aria-label="과목 선택"><ul class="topics drill-areas"><li><a href="#/wrong"' + (subj ? '' : ' class="on" aria-current="true"') + '>전체 <span class="n">' + all.length + '</span></a></li>' +
      IPE.subjects.map(function (s) {
        var n = all.filter(function (k) { return qById[k].page.subject === s; }).length;
        return n || subj === s ? '<li><a href="#/wrong/' + s.id + '"' + (subj === s ? ' class="on" aria-current="true"' : '') + '>' + subjectName(s) + ' <span class="n">' + n + '</span></a></li>' : '';
      }).join('') + (function () {
        var n = all.filter(function (k) { return qById[k].mine; }).length;
        return n || filter === 'mine' ? '<li><a href="#/wrong/mine"' + (filter === 'mine' ? ' class="on" aria-current="true"' : '') + '>내가 올린 문제 <span class="n">' + n + '</span></a></li>' : '';
      })() + '</ul></nav>';
    var html = '<article class="page"><h1>오답노트' + (subj ? ' · ' + subjectName(subj) : filter === 'mine' ? ' · 내가 올린 문제' : '') + '</h1><p class="lead">틀린 문제가 모입니다. 다시 풀어서 <b>연속 ' + STREAK_OUT + '번 맞히면 자동으로 빠지고</b>, 확실히 알게 된 문제는 "오답노트에서 빼기"로 바로 뺄 수 있습니다. ' + KBD_HINT + '</p>';
    if (!all.length) { main.innerHTML = html + '<div class="empty">아직 틀린 문제가 없습니다. 페이지 끝의 연습문제나 모의고사를 풀면 여기에 쌓입니다. 다른 CBT에서 틀린 문제는 <a href="#/mine">내 문제 올리기</a>로 넣을 수 있습니다.</div></article>'; renderSidebar(null); return; }
    var SORTS = [['std', '출제기준 순서'], ['old', '오래 안 푼 문제 먼저'], ['many', '많이 틀린 문제 먼저'], ['recent', '최근 틀린 문제 먼저'], ['shuffle', '섞어서']];
    html += chips + '<p class="tools"><label class="sort-label">정렬 <select id="wrongSort">' + SORTS.map(function (o) { return '<option value="' + o[0] + '"' + (wrongSort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      (wrongSort === 'shuffle' ? '<button class="btn" type="button" id="wrongReshuffle">다시 섞기</button>' : '') + '<a class="btn" href="#/mine">CBT 오답 올리기</a></p>';
    if (!ids.length) { main.innerHTML = html + '<div class="empty">이 과목에는 틀린 문제가 없습니다.</div></article>'; }
    else {
      var entries = ids.map(function (k) { var x = qById[k]; return { qid: k, item: x.item, page: x.page }; });
      main.innerHTML = html + '<section class="quiz" style="margin-top:0">' + quizHTML(entries, { instant: true, showSource: true }) + '</section></article>';
      main.querySelectorAll('.q').forEach(function (qEl) {
        var qid = qEl.getAttribute('data-qid'), x = qById[qid], page = x.page, st = state.stats[qid] || { w: 1, s: 0 };
        var bar = document.createElement('div');
        bar.className = 'wrong-bar';
        bar.innerHTML = '<span class="muted">틀린 횟수 ' + Math.max(1, st.w) + '회 · 연속 정답 ' + st.s + '/' + STREAK_OUT + '</span><button class="btn ok" type="button">오답노트에서 빼기</button>' + (x.mine ? '<a class="btn" href="#/mine/edit/' + x.mine + '">문제 고치기</a>' : '<a class="btn" href="#/p/' + page.id + '">개념 다시 보기</a>');
        bar.querySelector('.btn.ok').onclick = function () { unsetItem('wrong', qid); save(); updateWrongCount(); qEl.remove(); };
        qEl.appendChild(bar);
      });
      bindQuiz(main, { instant: true });
    }
    $('#wrongSort').onchange = function () { wrongSort = this.value; renderWrong(filter); };
    if ($('#wrongReshuffle')) $('#wrongReshuffle').onclick = function () { renderWrong(filter); };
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
    var mineHits = Object.keys(state.custom).filter(function (id) {
      var c = state.custom[id]; if (!c || !c.q) return false;
      var t = [c.q, c.code, c.e].concat(c.o || [], c.ans || []).join(' ').toLowerCase();
      return words.every(function (w) { return t.indexOf(w) >= 0; });
    });
    var html = '<article class="page"><h1>검색: ' + esc(q) + '</h1><p class="lead">' + hits.length + '개 페이지' + (mineHits.length ? ', 내가 올린 문제 ' + mineHits.length + '개' : '') + '에서 찾았습니다.</p>';
    if (!hits.length && !mineHits.length) html += '<div class="empty">찾는 용어가 없습니다. 더 짧게, 또는 영문 약어(예: ERD, OSPF)로 찾아보세요.</div>';
    hits.forEach(function (p) {
      var t = p.text, i = t.toLowerCase().indexOf(words[0]);
      var snip = t.slice(Math.max(0, i - 50), i + 90);
      snip = esc(snip).replace(new RegExp(words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'gi'), function (m) { return '<mark class="hl">' + m + '</mark>'; });
      html += '<a class="search-hit" href="#/p/' + p.id + '"><small>' + esc(p.code + ' · ' + p.subject.title + ' › ' + p.major.title) + '</small><b>' + esc(p.sub.title) + '</b><p>…' + snip + '…</p></a>';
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

  // ---------- 내 문제 올리기 (#/mine) ----------
  // 다른 CBT에서 틀린 문제를 붙여넣기(글)·JSON·직접 입력으로 올린다. 해석은 assets/import.js(IPEImport).
  var mineTab = 'text', minePreview = null, mineSeq = 0, mineLast = { set: '', subj: '' };   // 회차·기본 과목은 이어서 올리기 쉽게 기억
  var SUBJ_OPTS = [['', '과목 없음'], ['s1', '1과목 소프트웨어 개발'], ['s2', '2과목 데이터베이스 구축'], ['s3', '3과목 프로그래밍 언어 활용'], ['s4', '4과목 정보시스템 구축관리'], ['p', '실기']];
  function subjLabel(id) { for (var i = 0; i < SUBJ_OPTS.length; i++) if (SUBJ_OPTS[i][0] === (id || '')) return SUBJ_OPTS[i][1]; return '과목 없음'; }
  function mineSets() {
    var sets = {};
    Object.keys(state.custom).forEach(function (id) { var c = state.custom[id]; if (c && c.q) (sets[c.set || ''] = sets[c.set || ''] || []).push(id); });
    return Object.keys(sets).sort().map(function (k) { return { name: k, ids: sets[k].sort() }; });
  }
  function newMineId(i) { return Date.now().toString(36) + '-' + ('00' + (mineSeq++ % 1000)).slice(-3) + Math.random().toString(36).slice(2, 5) + (i || ''); }
  function sameKey(c) { return (c.set || '') + '\n' + c.q + '\n' + (c.o || c.ans || []).join('\n'); }
  function stateSize(extra) { return JSON.stringify(state).length + (extra ? JSON.stringify(extra).length : 0); }
  var SIZE_MAX = 850000;   // 계정 동기화 한 문서(firestore.rules 900000자) 안에 들어가도록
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
  function removeMine(id) { unsetItem('custom', id); unsetItem('wrong', 'c:' + id); unsetItem('stats', 'c:' + id); }
  function exportItem(c) {
    var o = { subject: /^s[1-4]$/.test(c.sub) ? +c.sub.charAt(1) : c.sub === 'p' ? '실기' : undefined, q: c.q };
    if (c.code) o.code = c.code;
    if (c.type === 'short') { o.type = 'short'; o.ans = c.ans; if (c.myText) o.my = c.myText; }
    else { o.o = c.o; o.a = c.a; if (c.my) o.my = c.my; }
    if (c.e) o.e = c.e;
    return o;
  }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name.replace(/[\\/:*?"<>|]+/g, '_') + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function copyText(text) {
    var done = function () { toast('복사했습니다. AI 대화창에 붙여 넣고 문제를 이어 붙이세요.'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  }

  function renderMine(arg) {
    if (!window.IPEImport) { main.innerHTML = '<div class="empty">문제 해석기를 불러오지 못했습니다. 새로고침해 주세요.</div>'; return; }
    if (arg.indexOf('solve/') === 0) return renderMineSolve(arg.slice(6));
    var editId = arg.indexOf('edit/') === 0 ? arg.slice(5) : '', edit = editId && state.custom[editId];
    if (editId && !edit) { main.innerHTML = '<div class="empty">없는 문제입니다. <a href="#/mine">내 문제로</a></div>'; renderSidebar(null); return; }
    if (edit) mineTab = 'form';
    var sets = mineSets(), total = 0;
    sets.forEach(function (x) { total += x.ids.length; });
    var subjSel = function (name, val) { return '<select name="' + name + '" id="' + (name === 'sub' ? 'mfSub' : 'mSubj') + '">' + SUBJ_OPTS.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (val || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    var tab = function (id, label) { return '<button type="button" role="tab" class="mine-tab' + (mineTab === id ? ' on' : '') + '" data-tab="' + id + '" aria-selected="' + (mineTab === id) + '">' + label + '</button>'; };
    var ev = function (v) { return esc(v == null ? '' : v); };
    var c = edit || { type: 'mc', o: [], a: 0, my: 0 };
    var html = '<article class="page mine"><h1>' + (edit ? '내 문제 고치기' : '내 문제 올리기') + '</h1>' +
      '<p class="lead">다른 CBT(이기적 CBT 등)에서 틀린 문제를 올리면 오답노트에 들어가 이 사이트 문제처럼 다시 풀 수 있습니다. 연속 ' + STREAK_OUT + '번 맞히면 오답노트에서 빠지고, 문제는 아래 목록에 남아 언제든 다시 풀 수 있습니다.</p>' +
      '<section class="mine-add">' +
      (edit ? '' : '<div class="mine-common"><label>회차 이름 <input id="mSet" list="mSetList" maxlength="60" placeholder="예: 2024년 2회 필기" autocomplete="off" value="' + ev(mineLast.set) + '"></label>' +
        '<datalist id="mSetList">' + sets.map(function (x) { return '<option value="' + ev(x.name) + '">'; }).join('') + '</datalist>' +
        '<label>기본 과목 ' + subjSel('subj', mineLast.subj) + '</label></div>' +
        '<div class="mine-tabs" role="tablist">' + tab('text', '붙여넣기') + tab('json', 'JSON') + tab('form', '직접 입력') + '</div>') +
      '<div class="mine-pane" data-pane="text"' + (mineTab === 'text' ? '' : ' hidden') + '>' +
        '<p class="muted">CBT 결과·해설 화면에서 문제부터 해설까지 복사해 붙여 넣으세요. <b>1. 문제</b>, <b>① 보기</b>, <b>정답: ③</b>, <b>내 답: ②</b>, <b>해설: …</b> 같은 줄을 찾아 읽고, <b>1과목 : 소프트웨어 설계</b> 같은 줄로 과목을 나눕니다. 형식이 달라 못 읽으면 JSON이나 직접 입력을 쓰세요.</p>' +
        '<textarea id="mText" rows="10" aria-label="CBT 문제 붙여넣기" placeholder="1. 문제 내용&#10;① 보기1&#10;② 보기2&#10;③ 보기3&#10;④ 보기4&#10;정답: ③&#10;내 답: ②&#10;해설: …"></textarea>' +
        '<p><button class="btn primary" type="button" id="mParseText">읽어 오기</button></p></div>' +
      '<div class="mine-pane" data-pane="json"' + (mineTab === 'json' ? '' : ' hidden') + '>' +
        '<p class="muted">정해진 형식의 JSON 파일을 고르거나 내용을 붙여 넣으세요. CBT 화면을 캡처해 AI에게 바꿔 달라고 할 때는 요청 문구를 복사해 쓰면 됩니다.</p>' +
        '<p class="tools"><button class="btn" type="button" id="mTemplate">양식 받기</button><button class="btn" type="button" id="mPrompt">AI 요청 문구 복사</button>' +
        '<label class="btn file-btn">파일 고르기<input type="file" id="mFile" accept=".json,application/json,text/plain"></label></p>' +
        '<textarea id="mJson" rows="10" class="mono" aria-label="JSON 붙여넣기" placeholder="{&quot;title&quot;: &quot;2024년 2회 필기&quot;, &quot;items&quot;: [ … ]}"></textarea>' +
        '<p><button class="btn primary" type="button" id="mParseJson">읽어 오기</button></p></div>' +
      '<div class="mine-pane" data-pane="form"' + (mineTab === 'form' ? '' : ' hidden') + '>' +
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
            return '<li><span class="tag">' + subjLabel(it.sub) + '</span><span class="qt">' + ev(it.q.split('\n')[0].slice(0, 80)) + '</span>' + (state.wrong['c:' + id] ? '<span class="tag bad">오답</span>' : '') +
              '<span class="mine-item-btns"><a class="btn" href="#/mine/edit/' + id + '">고치기</a><button class="btn" type="button" data-del="' + id + '">삭제</button></span></li>';
          }).join('') + '</ol></details></div>';
      });
      if (sets.length) {
        var pctUsed = Math.min(100, Math.round(stateSize() / SIZE_MAX * 100));
        html += '<p class="tools"><button class="btn" type="button" id="mExportAll">전체 JSON 내보내기(백업)</button></p><p class="muted">저장 공간 ' + pctUsed + '% 사용 (로그인 동기화 한도 기준)</p>';
      }
      html += '</section>';
    }
    main.innerHTML = html + '</article>';
    renderSidebar(null);

    var setIn = $('#mSet'), subjIn = $('#mSubj'), preview = $('#mPreview');
    var defaults = function () { return { set: setIn ? setIn.value.trim() : '', subject: subjIn ? subjIn.value : '' }; };
    if (setIn) { setIn.oninput = function () { mineLast.set = setIn.value; }; subjIn.onchange = function () { mineLast.subj = subjIn.value; }; }
    // 탭
    main.querySelectorAll('.mine-tab').forEach(function (b) {
      b.onclick = function () {
        mineTab = b.getAttribute('data-tab');
        main.querySelectorAll('.mine-tab').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
        main.querySelectorAll('.mine-pane').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== mineTab; });
        preview.innerHTML = ''; minePreview = null;
      };
    });
    // 미리 보기 → 추가
    function showPreview(r) {
      var d = defaults();
      r.items.forEach(function (it) {
        if (!it.set) it.set = d.set || r.set || (new Date().toLocaleDateString('ko-KR') + ' 올린 문제');
        if (!it.sub) it.sub = d.subject;
      });
      minePreview = r;
      var h = '<div class="mine-preview" aria-live="polite">';
      h += '<p><b>' + r.items.length + '문제</b>를 읽었습니다.' + (r.errors.length ? ' <span class="bad-text">못 읽은 문제 ' + r.errors.filter(function (e) { return e.n; }).length + '개</span>' : '') + '</p>';
      if (r.errors.length) h += '<div class="note"><ul>' + r.errors.map(function (e) { return '<li>' + (e.n ? e.n + '번: ' : '') + esc(e.msg) + (e.q ? ' — ' + esc(e.q) : '') + '</li>'; }).join('') + '</ul>' + (r.items.length ? '읽은 문제만 추가하거나, ' : '') + '글을 고쳐 다시 읽어 오거나 직접 입력으로 넣으세요.</div>';
      if (r.items.length) {
        h += '<ol class="mine-items">' + r.items.map(function (it) {
          var ans = it.type === 'short' ? it.ans.join(' / ') : '①②③④⑤'[it.a - 1] + ' ' + it.o[it.a - 1];
          return '<li><span class="tag">' + subjLabel(it.sub) + '</span><span class="qt">' + esc(it.q.split('\n')[0].slice(0, 70)) + '</span><span class="muted">정답 ' + esc(ans) + (it.my ? ' · 내 답 ' + '①②③④⑤'[it.my - 1] : '') + '</span></li>';
        }).join('') + '</ol>';
        h += '<p class="muted">회차: ' + esc(r.items[0].set) + '</p><label class="check"><input type="checkbox" id="mToWrong" checked> 오답노트에 넣기</label>' +
          '<div class="actions"><button class="btn primary" type="button" id="mAdd">' + r.items.length + '문제 추가</button></div>';
      }
      preview.innerHTML = h + '</div>';
      var add = $('#mAdd');
      if (add) add.onclick = function () {
        var res = addMine(minePreview.items, $('#mToWrong').checked);
        if (!res) return;
        mineLast.set = minePreview.items.length ? minePreview.items[0].set : mineLast.set;
        minePreview = null;
        toast(res.added + '문제를 추가했습니다.' + (res.dup ? ' 이미 있는 ' + res.dup + '문제는 건너뛰었습니다.' : ''));
        renderMine('');
      };
      preview.scrollIntoView({ block: 'nearest' });
    }
    var pt = $('#mParseText');
    if (pt) pt.onclick = function () { showPreview(IPEImport.parseText($('#mText').value, defaults())); };
    var pj = $('#mParseJson');
    if (pj) pj.onclick = function () { showPreview(IPEImport.parseJSON($('#mJson').value)); };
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
      rd.onload = function () { $('#mJson').value = String(rd.result); showPreview(IPEImport.parseJSON(rd.result)); };
      rd.readAsText(f, 'utf-8');
    };
    // 직접 입력
    var form = $('#mForm');
    form.querySelectorAll('input[name=type]').forEach(function (r) {
      r.onchange = function () { var short = form.type.value === 'short'; form.querySelector('.mf-mc').hidden = short; form.querySelector('.mf-short').hidden = !short; };
    });
    form.onsubmit = function (e) {
      e.preventDefault();
      var short = form.type.value === 'short', raw = { subject: form.sub.value, q: form.q.value, code: form.code.value, e: form.e.value };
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
  }
  function renderMineSolve(enc) {
    var name; try { name = decodeURIComponent(enc); } catch (e) { name = enc; }
    var x = mineSets().filter(function (s) { return s.name === name; })[0];
    if (!x) { main.innerHTML = '<div class="empty">없는 회차입니다. <a href="#/mine">내 문제로</a></div>'; renderSidebar(null); return; }
    var entries = x.ids.map(function (id) { var q = qById['c:' + id]; return { qid: 'c:' + id, item: q.item, page: q.page }; });
    main.innerHTML = '<article class="page"><div class="crumb"><a href="#/mine">내 문제</a></div><h1>' + esc(name || '이름 없는 회차') + '</h1>' +
      '<p class="lead">' + entries.length + '문제 · 틀리면 오답노트에 들어가고, 오답노트 문제는 연속 ' + STREAK_OUT + '번 맞히면 빠집니다. ' + KBD_HINT + '</p>' +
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
      '<li><b>학습 기록</b>: 완료한 페이지, 오답노트, 문제별 맞힘·틀림 횟수, 모의고사 점수와 날짜, 내가 올린 문제(내 문제 올리기)</li></ul>' +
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
    rebuildMine();
    if (h.indexOf('p/') === 0) renderPage(h.slice(2));
    else if (h === 'privacy') renderPrivacy();
    else if (h === 'mine' || h.indexOf('mine/') === 0) renderMine(h.slice(5));
    else if (h === 'wrong' || h.indexOf('wrong/') === 0) renderWrong(h.slice(6));
    else if (h === 'mock') renderMock(false);
    else if (h === 'drill' || h.indexOf('drill/') === 0) renderDrill(h.slice(6) || 'all');
    else if (h.indexOf('search/') === 0) { var q; try { q = decodeURIComponent(h.slice(7)); } catch (e) { q = h.slice(7); } renderSearch(q); }
    else renderHome();
  }
  // 다른 기기의 기록을 받아 왔을 때: 문제를 풀던 화면은 그대로 두고, 목록 화면만 다시 그린다.
  function softRefresh() {
    rebuildMine();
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
    // 서비스 워커가 뒤에서 받은 파일이 지금 화면과 다르면(새로 게시됨) 새로고침을 권한다.
    var updateShown = false;
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (!e.data || e.data.type !== 'updated' || updateShown) return;
      updateShown = true;
      toast('새 버전이 게시되었습니다.', 0, { label: '새로고침', fn: function () {
        if (mockLive && !confirm('풀던 모의고사는 저장되어 이어서 풀 수 있습니다. 새로고침할까요?')) { updateShown = false; return; }
        mockLive = false; location.reload();
      } });
    });
  }

  updateWrongCount();
  route();
})();
