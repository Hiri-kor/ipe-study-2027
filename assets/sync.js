// 기기 간 동기화(Google 로그인). assets/firebase-config.js에 설정이 있을 때만 켜진다.
// - 계정마다, 시험마다 기록을 따로 저장한다(정처기 users/{uid}, 빅분기 users/{uid}/exams/bigdata).
//   평소에는 지금 연 시험만 동기화하고, 로그아웃·내 기록 삭제는 모든 시험(EXAM_KEYS)의 기록을 함께 다룬다.
// - 한 기기를 여럿이 써도 섞이지 않게:
//   · 이 기기의 기록에는 주인(owner = 계정 uid)을 표시한다.
//   · 다른 계정의 기록이 남아 있으면 절대 합치지 않고 버린 뒤 내 계정 기록을 불러온다.
//   · 로그인 전에 쌓인 기록은 합칠지 물어본다.
//   · 로그아웃하면(공용 기기 옵션으로 브라우저를 닫아 로그아웃된 경우 포함) 이 기기의 기록을 지운다.
//     공용 기기 로그인은 탭마다 따로라서 새 탭은 로그아웃 상태로 열린다. 그 계정으로 로그인한 탭이 아직 열려 있으면 지우지 않고,
//     그 탭이 닫히면 지운다(열려 있는지는 Web Locks로 안다. 지원하지 않는 브라우저에서는 바로 지운다).
// - 합치기 규칙(merge): 항목마다 더 최근 것을 따르고, 지운 기록(del)이 더 최근이면 지운 상태를 따른다.
// Firebase 연결 부분은 assets/sync-firebase.js(어댑터)에 있고, 테스트에서는 가짜 어댑터를 넣어 확인한다(tests/sync-e2e.js).
(function () {
  'use strict';
  var KEEP_DEL_MS = 180 * 24 * 3600 * 1000;   // 지운 기록은 180일 보관
  var KEEP_MOCKS = 50;

  // ---------- 순수 함수 (tests/sync.js가 Node에서 직접 시험) ----------
  function norm(s) {
    s = s ? JSON.parse(JSON.stringify(s)) : {};
    return { done: s.done || {}, wrong: s.wrong || {}, stats: s.stats || {}, mocks: s.mocks || [], pmocks: s.pmocks || [], del: s.del || {}, custom: s.custom || {}, prefs: s.prefs || {}, drafts: s.drafts || {} };
  }
  // 모의고사 기록 목록 합치기: 시각(t)으로 같은 회차를 찾고, 같은 회차는 나중에 고친 것(u)을 따른다. cut 이전 기록(전체 지우기)은 뺀다.
  function mergeList(a, b, cut) {
    var by = {};
    a.concat(b).forEach(function (m) { if (m && m.t > cut && (!by[m.t] || (m.u || 0) > (by[m.t].u || 0))) by[m.t] = m; });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (x, y) { return x.t - y.t; }).slice(-KEEP_MOCKS);
  }
  function merge(a, b, now) {
    a = norm(a); b = norm(b); now = now || Date.now();
    var out = { done: {}, wrong: {}, stats: {}, mocks: [], pmocks: [], del: {}, custom: {}, prefs: {}, drafts: {} };
    [a.del, b.del].forEach(function (d) {
      Object.keys(d).forEach(function (k) { if (now - d[k] < KEEP_DEL_MS && !(out.del[k] >= d[k])) out.del[k] = d[k]; });
    });
    var stamp = {
      done: function (v) { return typeof v === 'number' ? v : 0; },
      wrong: function (v) { return (v && v.t) || 0; },
      stats: function (v) { return (v && v.t) || 0; },
      custom: function (v) { return (v && v.t) || 0; },   // 내가 올린 문제(고치면 t가 바뀜)
      prefs: function (v) { return (v && v.t) || 0; },    // 시험일 등 설정
      drafts: function (v) { return (v && v.u) || 0; }    // 풀던 모의고사: 가장 최근에 저장한 것 하나(필기·실기 따로)
    };
    Object.keys(stamp).forEach(function (name) {
      var ts = stamp[name], m = out[name];
      [a[name], b[name]].forEach(function (src) {
        Object.keys(src).forEach(function (k) {
          var v = src[k], cur = m[k];
          if (cur === undefined || ts(v) > ts(cur) || (ts(v) === ts(cur) && name === 'stats' && (v.c + v.w) > (cur.c + cur.w))) m[k] = v;
        });
      });
      // 지운 시각이 값의 시각보다 늦으면 지운 상태가 이긴다(같으면 값이 이김)
      Object.keys(m).forEach(function (k) { var d = out.del[name + ':' + k]; if (d && d > ts(m[k])) delete m[k]; });
    });
    out.mocks = mergeList(a.mocks, b.mocks, out.del.mocks || 0);
    out.pmocks = mergeList(a.pmocks, b.pmocks, out.del.pmocks || 0);
    return out;
  }
  function hasData(s) {
    s = norm(s);
    return Object.keys(s.done).length + Object.keys(s.wrong).length + Object.keys(s.stats).length + Object.keys(s.custom).length + s.mocks.length + s.pmocks.length > 0;
  }
  // 로그인했을 때 이 기기의 기록을 어떻게 할지
  //  same    : 내 기록 → 서버와 합친다
  //  ask     : 로그인 전 기록 → 합칠지 묻는다
  //  adopt   : 기기에 기록이 없음 → 서버 기록을 받는다
  //  discard : 다른 계정의 기록 → 버리고 서버 기록을 받는다(절대 합치지 않음)
  function decide(owner, uid, local) {
    if (owner === uid) return 'same';
    if (owner) return 'discard';
    return hasData(local) ? 'ask' : 'adopt';
  }
  // 키 순서와 상관없이 같은 기록인지(합친 결과는 키 순서가 달라질 수 있다)
  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
    return JSON.stringify(v);
  }
  function same(a, b) { return canon(norm(a)) === canon(norm(b)); }
  // 로그인 전(게스트) 기록을 계정에 붙일 때는 '지운 기록'을 버린다. 게스트가 지운 것이 계정의 기록을 지우면 안 되므로.
  function guestValues(s) { var c = norm(s); c.del = {}; return c; }
  var api = { merge: merge, decide: decide, hasData: hasData, norm: norm, same: same, guestValues: guestValues };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;   // Node 테스트용
  if (typeof window === 'undefined') return;
  window.IPESync = api;

  // ---------- 화면 ----------
  if (!window.IPEStore) return;
  var cfg = window.IPE_FIREBASE, store = window.IPEStore;
  if (!cfg) return;   // 설정이 없으면 로그인 기능을 켜지 않는다(지금처럼 이 기기에만 저장)

  var EXAM_ID = window.EXAM.id;
  var here = document.currentScript && document.currentScript.src;
  var adapter = null, user = null, status = '', pushTimer = null, busy = false, blocked = false;
  var waiting = false;   // 로그인 전 기록을 합칠지 묻는 중(답하기 전에는 아무것도 보내지 않음)
  var DELAY = window.IPE_SYNC_TEST_ADAPTER ? 200 : 3000;   // 문제를 풀고 몇 ms 뒤 저장할지(여러 번 푼 것을 모아 한 번에)
  // 로그인한 적이 없는 기기에서는 로그인 버튼을 누를 때 Firebase를 받는다(첫 화면을 가볍게).
  var HINT = 'ipe2027-auth-hint', loading = null;
  function hinted() { try { return localStorage.getItem(HINT) === '1'; } catch (e) { return false; } }
  function setHint(on) { try { if (on) localStorage.setItem(HINT, '1'); else localStorage.removeItem(HINT); } catch (e) {} }
  var web = /^https?:$/.test(location.protocol);
  // 카카오톡·네이버·인스타그램 등 앱 안 브라우저: Google이 로그인을 막는다(403 disallowed_useragent)
  var UA = navigator.userAgent || '';
  var inApp = /KAKAOTALK|NAVER\(inapp|DaumApps|Instagram|FBAN|FBAV|FB_IAB|\bLine\/|everytimeApp|; wv\)/i.test(UA);
  var isKakao = /KAKAOTALK/i.test(UA), isAndroid = /Android/i.test(UA), isIOS = /iPhone|iPad|iPod/i.test(UA);

  // 상단바 계정 버튼
  var btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'accountBtn'; btn.className = 'account-btn';
  var theme = document.getElementById('themeBtn');
  theme.parentNode.insertBefore(btn, theme);
  function paint() {
    if (!adapter) { var lazyOk = web && !loading && !status; btn.innerHTML = '<svg class="login-ico" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg><span class="who">로그인</span>'; btn.setAttribute('aria-label', '로그인'); btn.disabled = !lazyOk && !(web && status); btn.title = lazyOk ? 'Google 계정으로 로그인해 기기 간 기록 동기화' : (status || '로그인 기능을 불러오는 중'); return; }
    btn.disabled = false;
    if (user) {
      var label = (user.name || user.email || '?').trim();
      btn.innerHTML = '<span class="avatar" aria-hidden="true">' + esc(label.charAt(0).toUpperCase()) + '</span><span class="who">' + esc(user.email || label) + '</span>';
      btn.setAttribute('aria-label', '계정 메뉴: ' + (user.email || label));
      btn.title = (user.email || label) + (status ? ' · ' + status : '');
    } else {
      btn.innerHTML = '<svg class="login-ico" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg><span class="who">로그인</span>'; btn.setAttribute('aria-label', '로그인'); btn.title = 'Google 계정으로 로그인해 기기 간 기록 동기화';
    }
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setStatus(s) { status = s; paint(); var el = document.getElementById('syncStatus'); if (el) el.textContent = s; }

  // 대화상자
  // 초점: 열 때는 [autofocus] 버튼(없으면 대화상자 자체 — 꼭 골라야 하는 창에서 실수로 Enter를 눌러도 아무것도 고르지 않게),
  // 닫으면 연 버튼으로 돌려보낸다. 제목은 aria-labelledby로 연결한다.
  var dlgSeq = 0;
  // <dialog>를 모르는 옛 브라우저(iOS 15.3 이하 등): 여는 데서 오류가 나 로그인할 수 없으므로 같은 일을 하는 것을 붙인다
  function oldDialog(d, sticky) {
    var back = document.createElement('div');
    back.className = 'old-back'; d.className += ' old'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.showModal = function () { document.body.insertBefore(back, d); d.setAttribute('open', ''); };
    d.close = function () { if (!d.hasAttribute('open')) return; d.removeAttribute('open'); back.remove(); d.dispatchEvent(new Event('close')); };
    if (!sticky) back.onclick = function () { d.close(); };
    d.addEventListener('keydown', function (e) {
      e.stopPropagation();   // 뒤 화면의 단축키가 듣지 않게
      if (e.key === 'Escape' && !sticky) { d.close(); return; }
      if (e.key !== 'Tab') return;
      var f = d.querySelectorAll('button:not([disabled]), input, a[href]'), a = document.activeElement;
      if (e.shiftKey ? a === f[0] || a === d : a === f[f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    });
  }
  function dialog(html, onReady, sticky) {
    var d = document.createElement('dialog'), opener = document.activeElement;
    d.className = 'sync-dialog';
    d.innerHTML = html;
    d.tabIndex = -1;
    var h = d.querySelector('h2'); if (h) { h.id = 'dlgTitle' + (++dlgSeq); d.setAttribute('aria-labelledby', h.id); }
    document.body.appendChild(d);
    if (!d.showModal) oldDialog(d, sticky);
    d.addEventListener('close', function () {
      d.remove();
      var back = opener && opener !== document.body && document.contains(opener) ? opener : btn;
      if (back && back.focus) back.focus();
    });
    if (sticky) d.addEventListener('cancel', function (e) { e.preventDefault(); });   // 꼭 골라야 하는 창은 Esc로 닫지 않음
    else d.addEventListener('click', function (e) { if (e.target === d) d.close(); });   // 바깥 누르면 닫기
    if (onReady) onReady(d);
    d.showModal();
    var f = d.querySelector('[autofocus]');
    (f || d).focus();
    return d;
  }
  var NOTICE = '<div class="privacy-note"><b>로그인하면 저장되는 정보</b><ul>' +
    '<li>Google 계정의 이메일·이름</li><li>학습 기록(완료한 페이지, 오답노트, 문제별 정답 횟수, 필기·실기 모의고사 점수와 풀던 모의고사, 내가 올린 문제)</li></ul>' +
    '<p>여러 기기에서 기록을 이어 쓰는 데만 쓰며, ' + esc(cfg.operator || '사이트 운영자') + '이(가) 관리 화면에서 볼 수 있습니다. 다른 사용자는 볼 수 없고, 언제든 <b>내 기록 삭제</b>로 지울 수 있습니다. <a href="#/privacy" data-close>자세히</a></p></div>';
  function openLogin() {
    dialog('<h2>Google 계정으로 로그인</h2>' + NOTICE +
      (cfg.restricted ? '<p class="muted">이 사이트는 운영자가 허용한 계정만 기록을 저장할 수 있습니다.</p>' : '') +
      '<label class="shared"><input type="checkbox" id="sharedDevice"> 공용 기기입니다 (브라우저를 닫으면 자동으로 로그아웃되고 이 기기의 기록이 지워집니다)</label>' +
      '<div class="actions"><button class="btn" type="button" data-close>취소</button><button class="btn primary" type="button" id="googleLogin" autofocus>Google로 로그인</button></div>', function (d) {
      d.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
      d.querySelector('#googleLogin').onclick = function () {
        var shared = d.querySelector('#sharedDevice').checked;
        setHint(true);   // 페이지 이동 방식 로그인에서 돌아왔을 때 바로 Firebase를 불러오도록
        this.disabled = true;
        adapter.signIn(shared).then(function () { d.close(); }, function (e) {
          d.querySelector('#googleLogin').disabled = false;
          if (!/cancelled|closed-by-user/.test(e && e.code || '')) store.toast('로그인하지 못했습니다. ' + ((e && e.code) || ''));
        });
      };
    });
  }
  function openMenu() {
    dialog('<h2>내 계정</h2><p><b>' + esc(user.email || '') + '</b>' + (user.name ? ' (' + esc(user.name) + ')' : '') + '</p>' +
      '<p class="muted" id="syncStatus">' + esc(status) + '</p>' +
      '<p class="muted">학습 기록이 이 계정에 저장되어 다른 기기에서도 이어서 쓸 수 있습니다. 로그아웃하면 이 기기에 남은 ' + ALL_EXAMS + ' 기록은 모두 지워집니다(계정에는 남아 있음).</p>' +
      '<div class="actions"><button class="btn" type="button" id="syncNow" autofocus>지금 동기화</button><button class="btn primary" type="button" id="logout">로그아웃</button></div>' +
      '<div class="danger"><a href="#/privacy" data-close>개인정보 안내</a><button class="btn" type="button" id="deleteMe">내 기록 삭제</button></div>', function (d) {
      d.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
      d.querySelector('#syncNow').onclick = function () { push(true); };
      d.querySelector('#logout').onclick = function () {
        if (store.isBusy() && !confirm('풀던 모의고사도 이 기기에서 지워집니다. 로그아웃할까요?')) return;
        d.close();
        flushAll().then(function (saved) {
          if (!saved && !blocked && !confirm((full ? '기록이 계정 저장 한도를 넘어 마지막 기록을 계정에 저장하지 못했습니다. ' : '마지막 기록을 계정에 저장하지 못했습니다(오프라인?). ') + '로그아웃하면 저장되지 않은 기록은 사라집니다. 그래도 로그아웃할까요?')) return;
          return adapter.signOut();
        });
      };
      d.querySelector('#deleteMe').onclick = function () {
        if (!confirm('이 계정에 저장된 ' + ALL_EXAMS + ' 기록과 로그인 정보를 모두 지웁니다. 되돌릴 수 없습니다. 계속할까요?')) return;
        d.close();
        var uid = user.uid;
        clearTimeout(pushTimer); blocked = true;
        adapter.remove(uid).then(function () {
          store.toast('계정의 학습 기록과 로그인 정보를 지웠습니다.');
        }, function (e) {
          if (e && e.code === 'account-kept') { store.toast('학습 기록은 지웠지만 로그인 정보는 지우지 못해 로그아웃했습니다. 다시 로그인한 뒤 한 번 더 삭제하세요.', 7000); return; }
          blocked = false; store.toast('삭제하지 못했습니다. ' + ((e && e.code) || ''));
        });
      };
    });
  }
  function openInApp() {
    var here = location.href, noHash = location.host + location.pathname + location.search;
    dialog('<h2>이 앱 안에서는 Google 로그인이 막혀 있습니다</h2>' +
      '<p>카카오톡·네이버·인스타그램처럼 앱 안에서 열린 화면에서는 Google이 로그인을 허용하지 않습니다. <b>Chrome이나 Safari 같은 기본 브라우저</b>로 열어서 로그인하세요.</p>' +
      '<p class="muted">로그인하지 않아도 학습 기록은 이 기기(이 앱)에 저장됩니다.</p>' +
      (isKakao || isAndroid ? '' : '<p class="muted">화면 아래나 위의 <b>···</b> 또는 공유 메뉴에서 <b>Safari로 열기</b>(또는 <b>다른 브라우저로 열기</b>)를 누르세요.</p>') +
      '<div class="actions"><button class="btn" type="button" id="copyUrl" autofocus>주소 복사</button>' +
      (isKakao ? '<a class="btn primary" id="openExternal" href="kakaotalk://web/openExternal?url=' + encodeURIComponent(here) + '">기본 브라우저로 열기</a>'
        : isAndroid ? '<a class="btn primary" id="openExternal" href="intent://' + esc(noHash) + '#Intent;scheme=https;package=com.android.chrome;end">Chrome으로 열기</a>' : '') +
      '</div>', function (d) {
      d.querySelector('#copyUrl').onclick = function () {
        var ok = function () { store.toast('주소를 복사했습니다. 기본 브라우저 주소창에 붙여 넣으세요.'); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(here).then(ok, fb); else fb();
        function fb() { var t = document.createElement('textarea'); t.value = here; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) {} t.remove(); }
      };
    });
  }
  btn.onclick = function () {
    if (user) { openMenu(); return; }
    if (inApp) { openInApp(); return; }   // Firebase를 받기 전에 먼저 안내
    if (adapter) { openLogin(); return; }
    if (!web || loading) return;
    status = ''; loading = boot(); paint();
    loading.then(function () { loading = null; paint(); if (adapter && !user) openLogin(); });
  };

  // ---------- 동기화 ----------
  function owned(s) { var c = JSON.parse(JSON.stringify(s)); delete c.owner; return c; }
  // 계정 문서의 한도: firestore.rules 900000자, Firestore 문서 1,048,576바이트(한글은 한 글자가 3바이트).
  // 올릴 때는 mine.js의 SIZE_MAX가 막지만, 두 기기에서 따로 올린 것을 합치면 넘을 수 있다
  var full = false;   // 한도를 넘었다고 이미 알렸는지
  function tooBig(s) { var t = JSON.stringify(s); return t.length >= 900000 || new Blob([t]).size > 1040000; }
  function push(now) {
    clearTimeout(pushTimer);
    if (!user || blocked || waiting) return Promise.resolve(false);
    if (!now) { pushTimer = setTimeout(function () { push(true); }, DELAY); return Promise.resolve(false); }
    if (busy) return busy.then(function () { return push(true); });   // 진행 중인 동기화가 끝나면 한 번 더
    setStatus('동기화 중…');
    var uid = user.uid, local = owned(store.get()), tried = [];
    busy = adapter.sync(uid, local, function (a, b) { var m = merge(a, b); tried.push(m); return m; }, EXAM_ID).then(function (merged) {
      busy = false; full = false;
      if (!user || user.uid !== uid) return false;
      if (!same(merged, owned(store.get()))) store.replace(merge(store.get(), merged), uid);   // 그사이 바뀐 것까지 합쳐 반영
      setStatus('저장됨 · ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
      return true;
    }, function (e) {
      busy = false;
      if (tried.some(tooBig)) {   // 권한 문제가 아니므로 blocked로 두지 않는다: 줄이면 다음 저장 때 다시 보낸다
        setStatus('계정 저장 한도를 넘어 이 기기에만 저장');
        if (!full) store.toast('기록이 계정 저장 한도를 넘어 이 기기에만 저장합니다. 내 문제에서 오래된 회차를 지우면 계정에도 다시 저장됩니다.', 9000);
        full = true;
      } else if (e && e.code === 'permission-denied') {
        blocked = true;
        setStatus('기록 저장 권한 없음');
        store.toast('이 계정은 기록을 저장할 수 없습니다(허용된 사용자만 가능). 기록은 이 기기에만 저장됩니다.', 7000);
      } else {
        setStatus('동기화 실패 · 다음에 다시 시도');
      }
      return false;
    });
    return busy;
  }
  function flush() { return push(true); }
  // 이 기기에 남은 다른 시험의 계정 기록(주인이 있는 것만) → [{ id, key, state }]
  function otherOwned() {
    return Object.keys(EXAM_KEYS).filter(function (id) { return id !== EXAM_ID; }).map(function (id) {
      var s = null; try { s = JSON.parse(localStorage.getItem(EXAM_KEYS[id])); } catch (e) {}
      return { id: id, key: EXAM_KEYS[id], state: s };
    }).filter(function (x) { return x.state && x.state.owner; });
  }
  // 로그아웃 전에 모든 시험의 기록을 계정에 저장한다. 다른 시험의 화면이 닫혀 있어 못 보낸 기록이 있을 수 있다. 모두 저장했으면 true
  function flushAll() {
    return flush().then(function (saved) {
      if (!saved) return false;
      var uid = user.uid;
      return Promise.all(otherOwned().filter(function (x) { return x.state.owner === uid; }).map(function (x) {
        return adapter.sync(uid, owned(x.state), merge, x.id);
      })).then(function () { return true; }, function () { return false; });
    });
  }
  store.syncNow = function () { push(true); };   // 모의고사를 열 때 계정에 풀던 것이 있는지 바로 확인
  store.onChange(function () { push(false); });
  document.addEventListener('visibilitychange', function () {
    if (!user || blocked) return;
    if (document.visibilityState === 'hidden') flush();
    else if (!busy) push(true);   // 다른 기기에서 바뀐 기록 받아오기
  });
  window.addEventListener('online', function () { if (user && !blocked) push(true); else if (!adapter && (store.get().owner || hinted())) { status = ''; boot(); } });

  // 로그인해 있는 동안 계정마다 잠금을 공유로 잡아 둔다. 탭을 닫거나 새로고침하면 브라우저가 풀어 준다
  var LOCK = 'ipe2027-login:', locks = navigator.locks && navigator.locks.query ? navigator.locks : null, held = null;
  function hold(uid) {
    if (held && held.uid === uid) return;
    if (held) held.release();
    held = null;
    if (!uid || !locks) return;
    var h = held = { uid: uid }, open = new Promise(function (r) { h.release = r; });
    locks.request(LOCK + uid, { mode: 'shared' }, function () { return open; }).catch(function () {});
  }
  // 로그인한 탭이 열려 있는 계정들 → { uid: true }
  function liveLogins() {
    if (!locks) return Promise.resolve({});
    return locks.query().then(function (q) {
      var out = {};
      q.held.concat(q.pending).forEach(function (l) { if (l.mode === 'shared' && l.name.indexOf(LOCK) === 0) out[l.name.slice(LOCK.length)] = true; });
      return out;
    }, function () { return {}; });
  }
  // 로그아웃된 상태에서 이 기기에 남은 계정 기록을 지운다. alive: 다른 탭에서 로그인해 쓰고 있는 계정(그 기록은 둔다)
  function dropOwned(alive) {
    var owner = store.get().owner, others = otherOwned(), gone = function (x) { return !alive[x.state.owner]; };
    if (!Object.keys(alive).length) {
      if (hinted()) store.dropBroken();   // 로그인해 쓰던 기기라면 읽지 못해 따로 둔 원본도 계정 기록이므로 함께 지운다
      setHint(false);
    }
    if (owner && !alive[owner]) {
      store.replace(store.emptyState(), null);
      store.clearDraft();
    }
    others.filter(gone).forEach(function (x) { try { localStorage.removeItem(x.key); } catch (e) {} });
    if ((owner && !alive[owner]) || others.some(gone)) store.toast('로그아웃되어 이 기기의 기록을 지웠습니다. 다시 로그인하면 계정 기록을 불러옵니다.');
    var kept = [owner].concat(others.map(function (x) { return x.state.owner; })).filter(function (o) { return o && alive[o]; });
    if (kept.length) waitClose(kept[0]);
    return !!(owner && alive[owner]);
  }
  // 그 계정으로 로그인한 탭이 모두 닫히면 다시 확인한다. 새로고침이면 로그인이 다시 이어질 때까지 시간이 걸리므로 기다린 뒤에(실제 15초)
  function waitClose(uid) {
    locks.request(LOCK + uid, function () {}).then(function () {
      setTimeout(function () { if (!user) liveLogins().then(function (alive) { if (!user) dropOwned(alive); }); }, DELAY * 5);
    }, function () {});
  }

  function onAuth(u) {
    var st = store.get(), was = user;
    blocked = false; waiting = false; full = false;
    hold(u && u.uid);
    if (!u) {
      user = null; setStatus('');
      // 이 탭에서 로그아웃했으면 바로 지운다. 처음부터 로그아웃 상태로 열렸으면 다른 탭에서 로그인해 쓰는 중인지 먼저 본다
      if (was) dropOwned({});
      else liveLogins().then(function (alive) {
        if (!user && dropOwned(alive)) store.toast('다른 탭에서 로그인해 쓰는 중입니다. 이 탭에서 푼 기록도 계정에 저장하려면 로그인하세요.', 7000);
      });
      return;
    }
    user = u; paint(); setHint(true);
    var how = decide(st.owner, u.uid, st);
    if (how === 'discard') {
      // 이전 사용자의 기록이 남아 있음 → 합치지 않고 버린다
      store.replace(store.emptyState(), u.uid);
      store.clearDraft();
      push(true);
    } else if (how === 'ask') {
      var n = Object.keys(st.wrong).length, m = Object.keys(st.stats).length;
      waiting = true;
      dialog('<h2>이 기기의 기록을 합칠까요?</h2><p>로그인하기 전에 이 기기에 쌓인 기록이 있습니다(푼 문제 ' + m + '개, 오답 ' + n + '개, 모의고사 ' + (st.mocks.length + (st.pmocks || []).length) + '회' + (Object.keys(st.custom || {}).length ? ', 내가 올린 문제 ' + Object.keys(st.custom).length + '개' : '') + ').</p>' +
        '<p class="muted">내가 쌓은 기록이면 합치고, 다른 사람이 이 기기로 푼 기록이면 버리세요.</p>' +
        '<div class="actions"><button class="btn" type="button" id="dropLocal">버리기</button><button class="btn primary" type="button" id="mergeLocal">내 계정에 합치기</button></div>', function (d) {
        function choose(keep) {
          if (!waiting || !user || user.uid !== u.uid) { d.close(); return; }
          waiting = false; d.close();
          if (keep) store.replace(guestValues(store.get()), u.uid);
          else { store.replace(store.emptyState(), u.uid); store.clearDraft(); }
          push(true);
        }
        d.querySelector('#mergeLocal').onclick = function () { choose(true); };
        d.querySelector('#dropLocal').onclick = function () { choose(false); };
      }, true);
    } else {
      if (how === 'adopt') store.replace(guestValues(store.get()), u.uid);
      push(true);
    }
  }

  // ---------- 시작 ----------
  function start(a) { adapter = a; paint(); a.onAuth(onAuth); }
  function boot() {
    if (window.IPE_SYNC_TEST_ADAPTER) { start(window.IPE_SYNC_TEST_ADAPTER); return Promise.resolve(); }   // 테스트용
    if (!web) { status = '웹에 게시된 주소에서만 로그인할 수 있습니다'; paint(); return Promise.resolve(); }
    return import(new URL('sync-firebase.js', here || location.href).href).then(function (m) { start(m.create(cfg)); }, function () {
      status = '로그인 기능을 불러오지 못했습니다(오프라인?) · 누르면 다시 시도'; paint();
    });
  }
  paint();
  // 로그인한 적이 있는 기기(기록 주인이 있거나 로그인 중)만 바로 불러온다
  if (window.IPE_SYNC_TEST_ADAPTER || !web || store.get().owner || hinted()) boot();
})();
