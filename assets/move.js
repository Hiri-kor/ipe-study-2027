// 사이트 주소 옮기기: 옛 주소(SITE.old)에서 새 주소(SITE.home)로 이 기기의 기록을 옮긴다. 주소는 assets/core.js의 SITE.
// - 기기 기록(localStorage)은 주소마다 따로 저장된다. 그래서 옛 주소 화면이 새 주소 창을 열고, 새 주소가 "준비됨"을 알리면
//   postMessage로 기록을 보낸다(받는 주소를 정확히 지정). 창을 열 수 없으면 파일로 저장해 새 주소에서 고른다.
// - 보내는 것: 시험별(EXAM_KEYS) 로그인 전 기록 전부(진도·오답·풀이 기록·모의고사·올린 문제와 세부항목 연결 등). 계정 기록(owner 있음)은
//   보내지 않는다. 새 주소에서 같은 계정으로 로그인하면 서버에서 받는다.
// - 받는 쪽은 사용자가 "합치기"를 누르면 IPESync.merge로 합친다. 새 주소에서 이미 로그인해 있으면 guestValues로 계정 기록에 붙인다.
//   옛 주소의 기록은 지우지 않는다.
// 옛 주소는 새 주소로 자동 이동한다(assets/core.js). 로그인하지 않고 쓴 기록이 남은 기기만 이 화면을 먼저 보고, 옮기거나 건너뛰면(MOVED_KEY) 그 뒤로는 자동 이동한다.
// 화면: 옛 주소의 모든 화면 위 안내 띠, #/move (assets/app.js가 IPEMove.render를 부른다). 시험: tests/move-e2e.js
// 기록 백업·불러오기(#/backup, IPEMove.backup)도 같은 묶음·검사·합치기를 쓴다. 로그인해 쓰던 기록도 넣되 계정 정보(owner)는 뺀다. 시험: tests/keep-e2e.js
(function () {
  'use strict';
  if (typeof SITE === 'undefined' || !window.IPEStore || !window.IPESync) return;
  var KIND = 'gisa-note-move', BACKUP = 'gisa-note-backup', RESTORED = 'ipe2027-restored', THEME_KEY = 'ipe2027-theme';
  var MAX = 20000000;   // 고를 수 있는 기록 파일의 크기(바이트). 브라우저에 담기는 기록은 약 520만 글자이고 한글은 글자마다 3바이트라, 이 사이트가 저장한 파일은 모두 읽을 수 있다
  var here = location.origin, isOld = SITE.old.indexOf(here) >= 0, isNew = here === SITE.home;
  var homeName = SITE.home.replace(/^https?:\/\//, '');
  var sync = window.IPESync, store = window.IPEStore;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function read(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }

  // 옛 주소에서 보낼 묶음
  function pack() {
    var exams = {}, owner = [];
    Object.keys(EXAM_KEYS).forEach(function (id) {
      var s = read(EXAM_KEYS[id]);
      if (!s) return;
      if (s.owner) owner.push(id);
      else if (any(s)) exams[id] = sync.norm(s);
    });
    var theme = null;
    try { theme = localStorage.getItem(THEME_KEY); } catch (e) {}
    return { kind: KIND, v: 1, exams: exams, owner: owner, theme: theme };
  }
  // 받은 기록 검사. 파일은 누구나 고칠 수 있으므로, 아는 항목의 모양이 맞는 값만 새로 만들어 담는다(나머지는 버림).
  // 그대로 쓰면 숫자 자리에 넣은 HTML이 화면에서 실행되거나 빠진 값 때문에 화면이 멈춘다.
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function nums(o, keys) { return !!o && typeof o === 'object' && keys.every(function (k) { return num(o[k]); }); }
  function isId(v) { return typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9#:-]{0,79}$/.test(v); }   // 페이지·문제·올린 문제 id
  function each(o, ok, fn) {   // 키가 id이고 ok(값)인 것만 fn으로 바꿔 담는다
    var out = {};
    if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (isId(k) && ok(o[k], k)) out[k] = fn ? fn(o[k], k) : o[k]; });
    return out;
  }
  function only(o, keys) { var out = {}; keys.forEach(function (k) { if (o[k] !== undefined) out[k] = o[k]; }); return out; }
  function ids(a) { return Array.isArray(a) && a.length > 0 && a.every(isId); }
  var numList = function (a) { return Array.isArray(a) && a.every(num); };
  var DRAFT = {
    mock: function (d) {
      if (!Array.isArray(d.sets) || !d.sets.length || !d.sets.every(function (x) { return x && /^s[1-4]$/.test(x.sid) && ids(x.qids); })) return null;
      return { sets: d.sets.map(function (x) { return only(x, ['sid', 'qids']); }), orders: each(d.orders, numList), picks: each(d.picks, num) };
    },
    pmock: function (d) {
      if (!ids(d.qids)) return null;
      var text = function (v) { return typeof v === 'string'; };
      return { qids: d.qids, ans: each(d.ans, function (v) { return text(v) || Array.isArray(v) && v.every(text); }) };
    }
  };
  function cleanCustom(c) {   // 올린 문제는 직접 입력·JSON과 같은 규칙으로 검사한다(assets/import.js)
    var it = window.IPEImport.check({ set: c.set, subject: c.sub, q: c.q, e: c.e, code: c.code, page: c.pg, type: c.type, o: c.o, a: Array.isArray(c.also) ? [c.a].concat(c.also) : c.a, ans: c.ans, my: c.type === 'short' ? c.myText : c.my });
    if (it.errors.length) return null;
    it.item.t = c.t;
    return it.item;
  }
  function cleanState(s) {
    var out = {
      done: each(s.done, num), wrong: each(s.wrong, function (v) { return nums(v, ['t']); }, function (v) { return { t: v.t }; }),
      stats: each(s.stats, function (v) { return nums(v, ['c', 'w', 's', 't']); }, function (v) { return only(v, ['c', 'w', 's', 't']); }),
      mocks: (Array.isArray(s.mocks) ? s.mocks : []).filter(function (m) { return nums(m, ['t', 'avg']) && numList(m.s) && m.s.length; })
        .map(function (m) { return Object.assign({ t: m.t, avg: m.avg, pass: !!m.pass, s: m.s }, num(m.used) ? { used: m.used } : {}); }),
      pmocks: (Array.isArray(s.pmocks) ? s.pmocks : []).filter(function (m) { return nums(m, ['t', 'score', 'right', 'n']); })
        .map(function (m) { var r = only(m, ['t', 'score', 'right', 'n']); r.pass = !!m.pass; ['used', 'pend', 'u'].forEach(function (k) { if (num(m[k])) r[k] = m[k]; }); if (m.timeUp !== undefined) r.timeUp = !!m.timeUp; return r; }),
      custom: {}, prefs: {}, drafts: {}
    };
    var cs = each(s.custom, function (c) { return nums(c, ['t']); }, cleanCustom);
    Object.keys(cs).forEach(function (k) { if (cs[k]) out.custom[k] = cs[k]; });
    var ex = s.prefs && s.prefs.examDate;
    if (nums(ex, ['t']) && typeof ex.v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ex.v)) out.prefs.examDate = { v: ex.v, kind: ex.kind === '실기' ? '실기' : '필기', t: ex.t };
    Object.keys(DRAFT).forEach(function (kind) {
      var d = s.drafts && s.drafts[kind], c = nums(d, ['u', 'left']) ? DRAFT[kind](d) : null;
      if (!c) return;
      c.u = d.u; c.left = d.left; if (num(d.started)) c.started = d.started;
      c.flags = each(d.flags, function (v) { return !!v; }, function () { return 1; });
      out.drafts[kind] = c;
    });
    return out;
  }
  // 옮길 것이 있는지. sync.hasData와 달리 풀던 모의고사·시험 날짜만 있어도 옮긴다
  function any(s) { s = sync.norm(s); return sync.hasData(s) || Object.keys(s.drafts).length + Object.keys(s.prefs).length > 0; }
  function count(s) {   // 기록 수(지운 기록은 빼고)
    return ['done', 'wrong', 'stats', 'mocks', 'pmocks', 'custom', 'prefs', 'drafts'].reduce(function (n, k) { return n + (s[k] && typeof s[k] === 'object' ? Object.keys(s[k]).length : 0); }, 0);
  }
  // 받은 묶음 검사: 모양이 맞는 시험 기록만 남긴다. bad: 뺀 기록 수
  function clean(p, backup) {   // backup: 백업 파일도 받는다
    if (!p || !(p.kind === KIND || backup && p.kind === BACKUP) || typeof p.exams !== 'object' || !p.exams) return null;
    var out = { kind: KIND, exams: {}, owner: [], bad: 0, theme: typeof p.theme === 'string' && /^(light|dark)$/.test(p.theme) ? p.theme : null };
    Object.keys(EXAM_KEYS).forEach(function (id) {
      var s = p.exams[id] && typeof p.exams[id] === 'object' ? cleanState(p.exams[id]) : null;
      if (s) out.bad += count(p.exams[id]) - count(s);
      if (s && any(s)) out.exams[id] = sync.norm(s);
      if (Array.isArray(p.owner) && p.owner.indexOf(id) >= 0) out.owner.push(id);
    });
    return out;
  }
  function summaryHTML(p, none) {
    var ids = Object.keys(p.exams), h = '';
    if (ids.length) {
      h += '<ul class="move-sum">' + ids.map(function (id) {
        var s = p.exams[id], mine = Object.keys(s.custom).length;
        var parts = ['읽은 페이지 ' + Object.keys(s.done).length, '푼 문제 ' + Object.keys(s.stats).length, '오답노트 ' + Object.keys(s.wrong).length];
        if (s.mocks.length + s.pmocks.length) parts.push('모의고사 ' + (s.mocks.length + s.pmocks.length) + '회');
        if (mine) parts.push('올린 문제 ' + mine);
        var drafts = Object.keys(s.drafts).length;
        if (drafts) parts.push('풀던 모의고사 ' + drafts);
        if (s.prefs.examDate) parts.push('시험 날짜');
        return '<li><b>' + esc(EXAM_NAMES[id]) + '</b> ' + parts.join(' · ') + '</li>';
      }).join('') + '</ul>';
    } else h += '<p>' + (none || '옮길 로그인 전 기록이 없습니다.') + '</p>';
    if (p.bad) h += '<p class="bad-text">모양이 맞지 않아 뺀 기록 ' + p.bad + '개</p>';
    if (p.owner.length) h += '<p class="muted">로그인해서 쓴 ' + p.owner.map(function (id) { return esc(EXAM_NAMES[id]); }).join('·') + ' 기록은 계정에 저장되어 있으므로, 새 주소에서 같은 Google 계정으로 로그인하면 그대로 이어집니다.</p>';
    return h;
  }
  // 받은 기록을 이 주소의 기록에 합친다 → 다른 계정의 기록이 남아 있어 합치지 못한 시험 id 목록.
  // 옛 주소에서 지운 기록(del)은 쓰지 않는다(guestValues). 옛 주소에서 지운 것이 새 주소에 따로 쌓은 기록을 지우면 안 되므로
  // revive: 이 기기에서 지운 기록도 되살린다(백업 불러오기)
  function apply(p, revive) {
    var left = [], me = (read(EXAM_KEYS[window.EXAM.id]) || {}).owner;   // 이 기기에 로그인한 계정(지금 시험 기록의 주인)
    Object.keys(p.exams).forEach(function (id) {
      // 로그인해 있으면 아직 열지 않은 다른 시험의 기록에도 주인을 적는다. 안 적으면 로그아웃할 때 지워지지 않고 공용 기기에 남는다
      var key = EXAM_KEYS[id], cur = read(key) || {}, owner = cur.owner || me, got = sync.guestValues(p.exams[id]);
      if (me && owner !== me) { left.push(id); return; }   // 다른 계정의 기록이 남아 있으면 섞지 않는다
      if (revive) buried(cur, got, function (map, k, d) {
        // 계정에도 지운 표시가 남아 있으므로, 로그인한 기기에서는 값의 시각을 지운 시각으로 맞춰야 동기화 뒤에도 남는다(merge: 같으면 값이 이김)
        if (owner && map === 'done') got.done[k] = d;
        else if (owner && k) got[map][k].t = d;
        delete cur.del[k ? map + ':' + k : map];
      });
      var merged = sync.merge(cur, got);
      if (owner) merged.owner = owner;
      localStorage.setItem(key, JSON.stringify(merged));
      if (id === window.EXAM.id) store.replace(merged, owner);
    });
    try { if (p.theme && !localStorage.getItem(THEME_KEY)) localStorage.setItem(THEME_KEY, p.theme); } catch (e) {}
    return left;
  }
  // 불러온 뒤의 알림. left: 합치지 못한 시험
  function doneText(what, left) {
    if (!left.length) return what + '을 불러왔습니다.';
    var names = left.map(function (id) { return EXAM_NAMES[id]; }).join('·');
    return names + ' 기록은 빼고 불러왔습니다. 이 기기에 다른 계정의 ' + names + ' 기록이 남아 있습니다. ' + names + ' 화면을 한 번 연 뒤 다시 불러오세요.';
  }
  // 불러올 기록(got) 가운데 이 기기에서 더 나중에 지운 것의 수. 있으면 fn(묶음, id, 지운 시각).
  // 풀던 모의고사는 채점하면 지워지므로 세지 않는다. 모의고사 점수는 지운 시각 하나로 다루고, 계정에 남은 그 표시는 여기서 없앨 수 없어 로그인한 기기에서는 되살리지 못한다.
  function buried(cur, got, fn) {
    var del = cur.del || {}, n = 0;
    ['done', 'wrong', 'stats', 'custom', 'prefs'].forEach(function (map) {
      Object.keys(got[map]).forEach(function (k) {
        var v = got[map][k], d = del[map + ':' + k];
        if (d && d > (map === 'done' ? v : v.t)) { n++; if (fn) fn(map, k, d); }
      });
    });
    if (!cur.owner) ['mocks', 'pmocks'].forEach(function (map) {
      var m = got[map].filter(function (x) { return x.t <= (del[map] || 0); }).length;
      if (m) { n += m; if (fn) fn(map, '', del[map]); }
    });
    return n;
  }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // 옛 주소: 모든 화면 위 안내 띠
  if (isOld) {
    var bar = document.createElement('div');
    bar.className = 'move-banner';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '주소 변경 안내');
    bar.innerHTML = '사이트 주소가 <b>' + esc(homeName) + '</b>(으)로 바뀌었습니다. <a href="#/move">기록 옮기고 새 주소로 가기</a>';
    var layout = document.querySelector('.layout');
    if (layout) layout.parentNode.insertBefore(bar, layout);
  }

  var listening = null;   // 지금 화면의 메시지 처리(화면을 다시 그리면 바꾼다)
  window.addEventListener('message', function (e) { if (listening) listening(e); });

  function setMoved() { try { localStorage.setItem(MOVED_KEY, '1'); } catch (e) {} }
  function renderOld(main) {
    var p = pack(), has = Object.keys(p.exams).length > 0, win = null;
    var target = SITE.home + location.pathname + '#/move';
    main.innerHTML = '<article class="page move"><h1>새 주소로 옮기기</h1>' +
      '<p class="lead">사이트 주소가 <a href="' + esc(SITE.home + location.pathname) + '">' + esc(homeName) + '</a>(으)로 바뀌었습니다. 이 주소를 열면 새 주소로 자동 이동합니다. ' +
      '이 기기에 저장된 기록은 주소마다 따로 보관되므로, 아래 버튼으로 옮겨야 새 주소에서도 보입니다. 이 주소의 기록은 지우지 않습니다.</p>' +
      '<section class="home-sec content"><h2>옮길 기록</h2>' + summaryHTML(p) +
      '<p class="tools">' + (has ? '<button class="btn primary" type="button" id="moveOpen">기록 가지고 새 주소 열기</button><button class="btn" type="button" id="moveSave">기록 파일로 저장</button><button class="btn" type="button" id="moveSkip">옮기지 않고 새 주소로</button>' :
        '<a class="btn primary" href="' + esc(SITE.home + location.pathname) + '">새 주소 열기</a>') + '</p>' +
      '<p class="muted" id="moveStatus" role="status"></p>' +
      (has ? '<p class="muted">새 창이 열리지 않거나 기록이 넘어가지 않으면 "기록 파일로 저장"을 누른 뒤, 새 주소의 같은 화면(' + esc(homeName) + location.pathname + '#/move)에서 그 파일을 고르세요.</p>' : '') +
      '</section></article>';
    var status = main.querySelector('#moveStatus');
    listening = function (e) {
      if (e.origin !== SITE.home || !win || e.source !== win || !e.data) return;
      if (e.data.type === 'move-ready') { win.postMessage(p, SITE.home); status.textContent = '새 주소로 기록을 보냈습니다. 새 창에서 "합치기"를 누르세요.'; }
      if (e.data.type === 'move-done') {
        setMoved(); status.textContent = '기록을 옮겼습니다. 이제 새 주소(' + homeName + ')를 쓰세요.';
        try { win.postMessage({ type: 'move-ack' }, SITE.home); } catch (x) {}   // 받았다고 답해야 새 창이 다시 읽는다
      }
    };
    var open = main.querySelector('#moveOpen');
    if (open) open.onclick = function () {
      win = window.open(target, 'gisa-note-move');
      status.textContent = win ? '새 주소 창을 여는 중입니다…' : '새 창을 열지 못했습니다(팝업 차단). "기록 파일로 저장"으로 옮기세요.';
    };
    var sk = main.querySelector('#moveSkip');
    if (sk) sk.onclick = function () { setMoved(); location.href = SITE.home + location.pathname; };
    var sv = main.querySelector('#moveSave');
    if (sv) sv.onclick = function () { download('기록-옮기기-' + today() + '.json', JSON.stringify(p)); };
  }

  // 고른 파일을 읽어 검사한 묶음을 done에 넘긴다(기록 파일이 아니면 null)
  function pickFile(input, box, done) {
    input.onchange = function () {
      var f = input.files && input.files[0];
      if (!f) return;
      if (f.size > MAX) { box.innerHTML = '<p class="bad-text">파일이 너무 큽니다.</p>'; return; }
      var rd = new FileReader();
      rd.onload = function () {
        var p = null;
        try { p = clean(JSON.parse(String(rd.result)), true); } catch (e) {}
        done(p);
        input.value = '';   // 같은 파일을 다시 골라도 읽는다
      };
      rd.readAsText(f, 'utf-8');
    };
  }
  function renderNew(main) {
    main.innerHTML = '<article class="page move"><h1>옛 주소의 기록 가져오기</h1>' +
      '<p class="lead">옛 주소(' + esc(SITE.old[0].replace(/^https?:\/\//, '')) + ')의 "새 주소로 옮기기" 화면에서 버튼을 누르면 이 화면으로 기록이 옵니다. 창으로 받지 못했으면 옛 주소에서 저장한 파일을 고르세요.</p>' +
      '<section class="home-sec content"><div id="moveBox"><p class="muted">' + (window.opener ? '옛 주소에서 기록을 받는 중입니다…' : '받은 기록이 없습니다.') + '</p></div>' +
      '<p class="tools"><label class="btn file-btn">기록 파일 고르기<input type="file" id="moveFile" accept=".json,application/json"></label></p></section></article>';
    var box = main.querySelector('#moveBox');
    var acked = null;   // 옛 창의 move-ack를 기다리는 중이면 그때 부를 함수
    // 합친 뒤 다시 읽기 전에 옛 창이 move-done을 받았는지 확인한다. 보내자마자 다시 읽으면 알림이 사라지는 일이 있어
    // (옛 주소가 옮긴 줄 모르고 다음에도 옮기기 화면을 보여 줌) 받았다는 답이 올 때까지 다시 보내고, 오지 않아도 1.5초 뒤에는 다시 읽는다.
    function sendDone(reply, msg, then) {
      var tries = 0, timer = null;
      var finish = function () { if (!acked) return; acked = null; clearInterval(timer); then(); };
      acked = finish;
      var send = function () { try { reply(msg); } catch (e) {} if (++tries > 5) finish(); };
      send(); timer = setInterval(send, 300);
    }
    function show(p, reply) {
      var has = Object.keys(p.exams).length > 0;
      box.innerHTML = '<h2>받은 기록</h2>' + summaryHTML(p) +
        (has ? '<p>이 기기의 기록과 합칩니다. 같은 항목은 더 최근 기록을 따르고, 지금 있는 기록은 지우지 않습니다.' + (store.get().owner ? ' 로그인해 있으므로 합친 기록은 계정에도 저장됩니다.' : '') + '</p>' : '') +
        (has ? '<div class="actions"><button class="btn primary" type="button" id="moveApply">합치기</button></div>' : '');
      var b = box.querySelector('#moveApply');
      if (b) b.onclick = function () {
        var left;
        try { left = apply(p); } catch (e) { box.insertAdjacentHTML('beforeend', '<p class="bad-text">저장하지 못했습니다(기기 저장 공간 부족?).</p>'); return; }
        b.disabled = true;
        store.toast(left.length ? doneText('', left) : '옛 주소의 기록을 합쳤습니다.');
        var reload = function () {
          history.replaceState(null, '', location.pathname + '#/');
          location.reload();   // 지금 시험의 기록도 새로 읽는다(로그인해 있으면 다시 읽은 뒤 계정과 동기화)
        };
        if (reply) sendDone(reply, { type: 'move-done', n: Object.keys(p.exams).length - left.length }, reload); else reload();
      };
    }
    listening = function (e) {
      if (SITE.old.indexOf(e.origin) < 0 || !window.opener || e.source !== window.opener) return;
      if (e.data && e.data.type === 'move-ack') { if (acked) acked(); return; }
      var p = clean(e.data);
      if (p) show(p, function (msg) { e.source.postMessage(msg, e.origin); });
    };
    if (window.opener) SITE.old.forEach(function (o) { try { window.opener.postMessage({ type: 'move-ready' }, o); } catch (e) {} });
    pickFile(main.querySelector('#moveFile'), box, function (p) {
      if (p) show(p, null); else box.innerHTML = '<p class="bad-text">옛 주소에서 저장한 기록 파일이 아닙니다.</p>';
    });
  }

  // ---------- 기록 백업·불러오기(#/backup) ----------
  // 지금 시험은 저장된 것이 아니라 화면이 가진 기록을 넣는다(기기에 저장하지 못한 기록도 백업되게)
  function packAll() {
    var exams = {};
    Object.keys(EXAM_KEYS).forEach(function (id) {
      var s = id === window.EXAM.id ? store.get() : read(EXAM_KEYS[id]);
      if (s && any(s)) exams[id] = sync.guestValues(s);
    });
    return { kind: BACKUP, v: 1, exams: exams, owner: [] };
  }
  function today() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function renderBackup(main) {
    var p = packAll(), has = Object.keys(p.exams).length > 0, bKey = EXAM_KEYS[window.EXAM.id] + BROKEN, broken = null;
    try { broken = localStorage.getItem(bKey); } catch (e) {}
    main.innerHTML = '<article class="page move"><h1>기록 백업·불러오기</h1>' +
      '<p class="lead">진도, 오답노트, 통계, 모의고사 기록, 올린 문제를 파일 하나로 저장하고 다시 불러옵니다. 파일은 이 기기에만 저장되고 어디에도 보내지 않습니다.</p>' +
      (broken ? '<section class="home-sec content"><h2>읽지 못한 기록</h2><p>저장된 기록이 깨져 있어 읽지 못했습니다. 원본을 지우지 않고 따로 보관해 두었습니다. 백업 파일이 있으면 아래에서 불러오세요.</p>' +
        '<p class="tools"><button class="btn" type="button" id="brokenSave">원본을 파일로 저장</button><button class="btn" type="button" id="brokenDrop">원본 지우기</button></p></section>' : '') +
      '<section class="home-sec content"><h2>백업</h2>' + summaryHTML(p, '아직 저장할 기록이 없습니다.') +
      (has ? '<p class="tools"><button class="btn primary" type="button" id="backupSave">기록 파일로 저장</button></p>' : '') +
      '<p class="muted">' + (store.get().owner ? '로그인해 있으므로 기록은 계정에도 저장됩니다.' :
        '로그인하지 않으면 기록은 이 브라우저에만 있습니다. 방문 기록이나 쿠키를 지우면 함께 사라지고, iPhone·iPad·Mac의 Safari는 7일 동안 이 사이트를 쓰지 않으면 기록을 지울 수 있습니다. 로그인하거나 가끔 백업하세요.') + '</p></section>' +
      '<section class="home-sec content"><h2>불러오기</h2><div id="backupBox"></div>' +
      '<p class="tools"><label class="btn file-btn">백업 파일 고르기<input type="file" id="backupFile" accept=".json,application/json"></label></p></section></article>';
    var on = function (id, fn) { var b = main.querySelector(id); if (b) b.onclick = fn; };
    on('#backupSave', function () { download('gisa-note-백업-' + today() + '.json', JSON.stringify(packAll())); });
    on('#brokenSave', function () { download('gisa-note-읽지못한기록-' + today() + '.txt', broken); });
    on('#brokenDrop', function () {
      if (!confirm('읽지 못한 기록의 원본을 지울까요? 되돌릴 수 없습니다.')) return;
      try { localStorage.removeItem(bKey); } catch (e) {}
      renderBackup(main);
    });
    var box = main.querySelector('#backupBox');
    pickFile(main.querySelector('#backupFile'), box, function (got) {
      if (!got) { box.innerHTML = '<p class="bad-text">이 사이트에서 저장한 백업 파일이 아닙니다.</p>'; return; }
      var ids = Object.keys(got.exams), gone = ids.reduce(function (n, id) { return n + buried(read(EXAM_KEYS[id]) || {}, got.exams[id]); }, 0);
      box.innerHTML = summaryHTML(got, '파일에 불러올 기록이 없습니다.') +
        (ids.length ? '<p>이 기기의 기록과 합칩니다. 같은 항목은 더 최근 기록을 따르고, 지금 있는 기록은 지우지 않습니다.</p>' +
          (gone ? '<p><label><input type="checkbox" id="backupRevive"> 백업한 뒤에 이 기기에서 지운 기록 ' + gone + '개도 되살리기(다 맞혀서 오답노트에서 빠진 문제 포함)</label></p>' : '') +
          '<div class="actions"><button class="btn primary" type="button" id="backupApply">불러오기</button></div>' : '');
      on('#backupApply', function () {
        var r = main.querySelector('#backupRevive');
        var left;
        try { left = apply(got, !!(r && r.checked)); } catch (e) { box.insertAdjacentHTML('beforeend', '<p class="bad-text">저장하지 못했습니다(기기 저장 공간 부족?).</p>'); return; }
        try { sessionStorage.setItem(RESTORED, doneText('백업한 기록', left)); } catch (e) {}
        history.replaceState(null, '', location.pathname + '#/');
        location.reload();
      });
    });
  }
  try { var note = sessionStorage.getItem(RESTORED); if (note) { sessionStorage.removeItem(RESTORED); store.toast(note, note.length > 30 ? 9000 : 0); } } catch (e) {}

  window.IPEMove = {
    backup: function (main) { listening = null; renderBackup(main); },
    render: function (main) {
      listening = null;
      if (isOld) renderOld(main);
      else if (isNew) renderNew(main);
      else main.innerHTML = '<article class="page move"><h1>주소 옮기기</h1><p class="lead">이 화면은 옛 주소에서 새 주소(' + esc(homeName) + ')로 기록을 옮길 때 씁니다.</p></article>';
    },
    pack: pack, clean: clean, apply: apply
  };
  // 처음부터 #/move로 열린 경우: app.js가 첫 화면을 그릴 때는 이 파일이 아직 없었으므로 다시 그리게 한다
  if (/^#\/?(move|backup)$/.test(location.hash)) window.dispatchEvent(new HashChangeEvent('hashchange'));
})();
