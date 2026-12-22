// 사이트 주소 옮기기: 옛 주소(SITE.old)에서 새 주소(SITE.home)로 이 기기의 기록을 옮긴다. 주소는 assets/core.js의 SITE.
// - 기기 기록(localStorage)은 주소마다 따로 저장된다. 그래서 옛 주소 화면이 새 주소 창을 열고, 새 주소가 "준비됨"을 알리면
//   postMessage로 기록을 보낸다(받는 주소를 정확히 지정). 창을 열 수 없으면 파일로 저장해 새 주소에서 고른다.
// - 보내는 것: 시험별(EXAM_KEYS) 로그인 전 기록 전부(진도·오답·풀이 기록·모의고사·올린 문제와 세부항목 연결 등). 계정 기록(owner 있음)은
//   보내지 않는다. 새 주소에서 같은 계정으로 로그인하면 서버에서 받는다.
// - 받는 쪽은 사용자가 "합치기"를 누르면 IPESync.merge로 합친다. 새 주소에서 이미 로그인해 있으면 guestValues로 계정 기록에 붙인다.
//   옛 주소의 기록은 지우지 않는다.
// 화면: 옛 주소의 모든 화면 위 안내 띠, #/move (assets/app.js가 IPEMove.render를 부른다). 시험: tests/move-e2e.js
(function () {
  'use strict';
  if (typeof SITE === 'undefined' || !window.IPEStore || !window.IPESync) return;
  var KIND = 'gisa-note-move', THEME_KEY = 'ipe2027-theme', MAX = 5000000;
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
      else if (sync.hasData(s)) exams[id] = sync.norm(s);
    });
    var theme = null;
    try { theme = localStorage.getItem(THEME_KEY); } catch (e) {}
    return { kind: KIND, v: 1, exams: exams, owner: owner, theme: theme };
  }
  // 받은 묶음 검사: 모양이 맞는 시험 기록만 남긴다
  function clean(p) {
    if (!p || p.kind !== KIND || typeof p.exams !== 'object' || !p.exams) return null;
    var out = { kind: KIND, exams: {}, owner: [], theme: typeof p.theme === 'string' && /^(light|dark)$/.test(p.theme) ? p.theme : null };
    Object.keys(EXAM_KEYS).forEach(function (id) {
      if (p.exams[id] && typeof p.exams[id] === 'object' && sync.hasData(p.exams[id])) out.exams[id] = sync.norm(p.exams[id]);
      if (Array.isArray(p.owner) && p.owner.indexOf(id) >= 0) out.owner.push(id);
    });
    return out;
  }
  function summaryHTML(p) {
    var ids = Object.keys(p.exams), h = '';
    if (ids.length) {
      h += '<ul class="move-sum">' + ids.map(function (id) {
        var s = p.exams[id], mine = Object.keys(s.custom).length;
        var parts = ['읽은 페이지 ' + Object.keys(s.done).length, '푼 문제 ' + Object.keys(s.stats).length, '오답노트 ' + Object.keys(s.wrong).length];
        if (s.mocks.length + s.pmocks.length) parts.push('모의고사 ' + (s.mocks.length + s.pmocks.length) + '회');
        if (mine) parts.push('올린 문제 ' + mine);
        return '<li><b>' + esc(EXAM_NAMES[id]) + '</b> ' + parts.join(' · ') + '</li>';
      }).join('') + '</ul>';
    } else h += '<p>옮길 로그인 전 기록이 없습니다.</p>';
    if (p.owner.length) h += '<p class="muted">로그인해서 쓴 ' + p.owner.map(function (id) { return esc(EXAM_NAMES[id]); }).join('·') + ' 기록은 계정에 저장되어 있으므로, 새 주소에서 같은 Google 계정으로 로그인하면 그대로 이어집니다.</p>';
    return h;
  }
  // 받은 기록을 이 주소의 기록에 합친다 → 합친 시험 수
  function apply(p) {
    var n = 0;
    Object.keys(p.exams).forEach(function (id) {
      var key = EXAM_KEYS[id], cur = read(key) || {}, owner = cur.owner;
      var merged = sync.merge(cur, owner ? sync.guestValues(p.exams[id]) : p.exams[id]);
      if (owner) merged.owner = owner;
      localStorage.setItem(key, JSON.stringify(merged));
      n++;
    });
    try { if (p.theme && !localStorage.getItem(THEME_KEY)) localStorage.setItem(THEME_KEY, p.theme); } catch (e) {}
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

  function renderOld(main) {
    var p = pack(), has = Object.keys(p.exams).length > 0, win = null;
    var target = SITE.home + location.pathname + '#/move';
    main.innerHTML = '<article class="page move"><h1>새 주소로 옮기기</h1>' +
      '<p class="lead">사이트 주소가 <a href="' + esc(SITE.home + location.pathname) + '">' + esc(homeName) + '</a>(으)로 바뀌었습니다. 이 주소도 계속 열리지만 앞으로는 새 주소를 써 주세요. ' +
      '이 기기에 저장된 기록은 주소마다 따로 보관되므로, 아래 버튼으로 옮겨야 새 주소에서도 보입니다. 이 주소의 기록은 지우지 않습니다.</p>' +
      '<section class="home-sec content"><h2>옮길 기록</h2>' + summaryHTML(p) +
      '<p class="tools">' + (has ? '<button class="btn primary" type="button" id="moveOpen">기록 가지고 새 주소 열기</button><button class="btn" type="button" id="moveSave">기록 파일로 저장</button>' :
        '<a class="btn primary" href="' + esc(SITE.home + location.pathname) + '">새 주소 열기</a>') + '</p>' +
      '<p class="muted" id="moveStatus" role="status"></p>' +
      (has ? '<p class="muted">새 창이 열리지 않거나 기록이 넘어가지 않으면 "기록 파일로 저장"을 누른 뒤, 새 주소의 같은 화면(' + esc(homeName) + location.pathname + '#/move)에서 그 파일을 고르세요.</p>' : '') +
      '</section></article>';
    var status = main.querySelector('#moveStatus');
    listening = function (e) {
      if (e.origin !== SITE.home || !win || e.source !== win || !e.data) return;
      if (e.data.type === 'move-ready') { win.postMessage(p, SITE.home); status.textContent = '새 주소로 기록을 보냈습니다. 새 창에서 "합치기"를 누르세요.'; }
      if (e.data.type === 'move-done') status.textContent = '기록을 옮겼습니다. 이제 새 주소(' + homeName + ')를 쓰세요.';
    };
    var open = main.querySelector('#moveOpen');
    if (open) open.onclick = function () {
      win = window.open(target, 'gisa-note-move');
      status.textContent = win ? '새 주소 창을 여는 중입니다…' : '새 창을 열지 못했습니다(팝업 차단). "기록 파일로 저장"으로 옮기세요.';
    };
    var sv = main.querySelector('#moveSave');
    if (sv) sv.onclick = function () { download('기록-옮기기-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(p)); };
  }

  function renderNew(main) {
    main.innerHTML = '<article class="page move"><h1>옛 주소의 기록 가져오기</h1>' +
      '<p class="lead">옛 주소(' + esc(SITE.old[0].replace(/^https?:\/\//, '')) + ')의 "새 주소로 옮기기" 화면에서 버튼을 누르면 이 화면으로 기록이 옵니다. 창으로 받지 못했으면 옛 주소에서 저장한 파일을 고르세요.</p>' +
      '<section class="home-sec content"><div id="moveBox"><p class="muted">' + (window.opener ? '옛 주소에서 기록을 받는 중입니다…' : '받은 기록이 없습니다.') + '</p></div>' +
      '<p class="tools"><label class="btn file-btn">기록 파일 고르기<input type="file" id="moveFile" accept=".json,application/json"></label></p></section></article>';
    var box = main.querySelector('#moveBox');
    function show(p, reply) {
      var has = Object.keys(p.exams).length > 0;
      box.innerHTML = '<h2>받은 기록</h2>' + summaryHTML(p) +
        (has ? '<p>이 기기의 기록과 합칩니다. 같은 항목은 더 최근 기록을 따르고, 지금 있는 기록은 지우지 않습니다.' + (store.get().owner ? ' 로그인해 있으므로 합친 기록은 계정에도 저장됩니다.' : '') + '</p>' : '') +
        (has ? '<div class="actions"><button class="btn primary" type="button" id="moveApply">합치기</button></div>' : '');
      var b = box.querySelector('#moveApply');
      if (b) b.onclick = function () {
        var n;
        try { n = apply(p); } catch (e) { box.insertAdjacentHTML('beforeend', '<p class="bad-text">저장하지 못했습니다(기기 저장 공간 부족?).</p>'); return; }
        if (reply) try { reply({ type: 'move-done', n: n }); } catch (e) {}
        store.toast('옛 주소의 기록을 합쳤습니다.');
        history.replaceState(null, '', location.pathname + '#/');
        location.reload();   // 지금 시험의 기록도 새로 읽는다(로그인해 있으면 다시 읽은 뒤 계정과 동기화)
      };
    }
    listening = function (e) {
      if (SITE.old.indexOf(e.origin) < 0 || !window.opener || e.source !== window.opener) return;
      var p = clean(e.data);
      if (p) show(p, function (msg) { e.source.postMessage(msg, e.origin); });
    };
    if (window.opener) SITE.old.forEach(function (o) { try { window.opener.postMessage({ type: 'move-ready' }, o); } catch (e) {} });
    var fi = main.querySelector('#moveFile');
    fi.onchange = function () {
      var f = fi.files && fi.files[0];
      if (!f) return;
      if (f.size > MAX) { box.innerHTML = '<p class="bad-text">파일이 너무 큽니다.</p>'; return; }
      var rd = new FileReader();
      rd.onload = function () {
        var p = null;
        try { p = clean(JSON.parse(String(rd.result))); } catch (e) {}
        if (p) show(p, null); else box.innerHTML = '<p class="bad-text">옛 주소에서 저장한 기록 파일이 아닙니다.</p>';
      };
      rd.readAsText(f, 'utf-8');
    };
  }

  window.IPEMove = {
    render: function (main) {
      listening = null;
      if (isOld) renderOld(main);
      else if (isNew) renderNew(main);
      else main.innerHTML = '<article class="page move"><h1>주소 옮기기</h1><p class="lead">이 화면은 옛 주소에서 새 주소(' + esc(homeName) + ')로 기록을 옮길 때 씁니다.</p></article>';
    },
    pack: pack, clean: clean, apply: apply
  };
  // 처음부터 #/move로 열린 경우: app.js가 첫 화면을 그릴 때는 이 파일이 아직 없었으므로 다시 그리게 한다
  if (location.hash.replace(/^#\/?/, '') === 'move') window.dispatchEvent(new HashChangeEvent('hashchange'));
})();
