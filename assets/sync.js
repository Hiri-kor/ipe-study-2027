// 기기 간 동기화(Google 로그인). assets/firebase-config.js에 설정이 있을 때만 켜진다.
// - 계정마다 기록을 따로 저장한다(Firestore users/{uid}).
// - 한 기기를 여럿이 써도 섞이지 않게:
//   · 이 기기의 기록에는 주인(owner = 계정 uid)을 표시한다.
//   · 다른 계정의 기록이 남아 있으면 절대 합치지 않고 버린 뒤 내 계정 기록을 불러온다.
//   · 로그인 전에 쌓인 기록은 합칠지 물어본다.
//   · 로그아웃하면(공용 기기 옵션으로 브라우저를 닫아 로그아웃된 경우 포함) 이 기기의 기록을 지운다.
// - 합치기 규칙(merge): 항목마다 더 최근 것을 따르고, 지운 기록(del)이 더 최근이면 지운 상태를 따른다.
// Firebase 연결 부분은 assets/sync-firebase.js(어댑터)에 있고, 테스트에서는 가짜 어댑터를 넣어 확인한다(tests/sync-e2e.js).
(function () {
  'use strict';
  var KEEP_DEL_MS = 180 * 24 * 3600 * 1000;   // 지운 기록은 180일 보관
  var KEEP_MOCKS = 50;

  // ---------- 순수 함수 (tests/sync.js가 Node에서 직접 시험) ----------
  function norm(s) {
    s = s ? JSON.parse(JSON.stringify(s)) : {};
    return { done: s.done || {}, wrong: s.wrong || {}, stats: s.stats || {}, mocks: s.mocks || [], del: s.del || {} };
  }
  function merge(a, b, now) {
    a = norm(a); b = norm(b); now = now || Date.now();
    var out = { done: {}, wrong: {}, stats: {}, mocks: [], del: {} };
    [a.del, b.del].forEach(function (d) {
      Object.keys(d).forEach(function (k) { if (now - d[k] < KEEP_DEL_MS && !(out.del[k] >= d[k])) out.del[k] = d[k]; });
    });
    var stamp = {
      done: function (v) { return typeof v === 'number' ? v : 0; },
      wrong: function (v) { return (v && v.t) || 0; },
      stats: function (v) { return (v && v.t) || 0; }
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
    var cut = out.del.mocks || 0, seen = {};
    a.mocks.concat(b.mocks).sort(function (x, y) { return x.t - y.t; }).forEach(function (m) {
      if (m.t > cut && !seen[m.t]) { seen[m.t] = 1; out.mocks.push(m); }
    });
    out.mocks = out.mocks.slice(-KEEP_MOCKS);
    return out;
  }
  function hasData(s) {
    s = norm(s);
    return Object.keys(s.done).length + Object.keys(s.wrong).length + Object.keys(s.stats).length + s.mocks.length > 0;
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
  function same(a, b) { return JSON.stringify(norm(a)) === JSON.stringify(norm(b)); }
  var api = { merge: merge, decide: decide, hasData: hasData, norm: norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;   // Node 테스트용
  if (typeof window === 'undefined') return;
  window.IPESync = api;

  // ---------- 화면 ----------
  if (!window.IPEStore) return;
  var cfg = window.IPE_FIREBASE, store = window.IPEStore;
  if (!cfg) return;   // 설정이 없으면 로그인 기능을 켜지 않는다(지금처럼 이 기기에만 저장)

  var here = document.currentScript && document.currentScript.src;
  var adapter = null, user = null, status = '', pushTimer = null, busy = false, blocked = false;
  var DELAY = window.IPE_SYNC_TEST_ADAPTER ? 200 : 3000;   // 문제를 풀고 몇 ms 뒤 저장할지(여러 번 푼 것을 모아 한 번에)

  // 상단바 계정 버튼
  var btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'accountBtn'; btn.className = 'account-btn';
  var theme = document.getElementById('themeBtn');
  theme.parentNode.insertBefore(btn, theme);
  function paint() {
    if (!adapter) { btn.innerHTML = '<svg class="login-ico" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg><span class="who">로그인</span>'; btn.setAttribute('aria-label', '로그인'); btn.disabled = true; btn.title = status || '로그인 기능을 불러오는 중'; return; }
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
  function dialog(html, onReady) {
    var d = document.createElement('dialog');
    d.className = 'sync-dialog';
    d.innerHTML = html;
    document.body.appendChild(d);
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });   // 바깥 누르면 닫기
    if (onReady) onReady(d);
    d.showModal();
    return d;
  }
  var NOTICE = '<div class="privacy-note"><b>로그인하면 저장되는 정보</b><ul>' +
    '<li>Google 계정의 이메일·이름</li><li>학습 기록(완료한 페이지, 오답노트, 문제별 정답 횟수, 모의고사 점수)</li></ul>' +
    '<p>여러 기기에서 기록을 이어 쓰는 데만 쓰며, ' + esc(cfg.operator || '사이트 운영자') + '이(가) 관리 화면에서 볼 수 있습니다. 다른 사용자는 볼 수 없고, 언제든 <b>내 기록 삭제</b>로 지울 수 있습니다. <a href="#/privacy" data-close>자세히</a></p></div>';
  function openLogin() {
    dialog('<h2>Google 계정으로 로그인</h2>' + NOTICE +
      (cfg.restricted ? '<p class="muted">이 사이트는 운영자가 허용한 계정만 기록을 저장할 수 있습니다.</p>' : '') +
      '<label class="shared"><input type="checkbox" id="sharedDevice"> 공용 기기입니다 (브라우저를 닫으면 자동으로 로그아웃되고 이 기기의 기록이 지워집니다)</label>' +
      '<div class="actions"><button class="btn" type="button" data-close>취소</button><button class="btn primary" type="button" id="googleLogin">Google로 로그인</button></div>', function (d) {
      d.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
      d.querySelector('#googleLogin').onclick = function () {
        var shared = d.querySelector('#sharedDevice').checked;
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
      '<p class="muted">학습 기록이 이 계정에 저장되어 다른 기기에서도 이어서 쓸 수 있습니다. 로그아웃하면 이 기기에 남은 기록은 지워집니다(계정에는 남아 있음).</p>' +
      '<div class="actions"><button class="btn" type="button" id="syncNow">지금 동기화</button><button class="btn primary" type="button" id="logout">로그아웃</button></div>' +
      '<div class="danger"><a href="#/privacy" data-close>개인정보 안내</a><button class="btn" type="button" id="deleteMe">내 기록 삭제</button></div>', function (d) {
      d.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
      d.querySelector('#syncNow').onclick = function () { push(true); };
      d.querySelector('#logout').onclick = function () {
        if (store.isBusy() && !confirm('풀던 모의고사도 이 기기에서 지워집니다. 로그아웃할까요?')) return;
        d.close(); flush().then(function () { return adapter.signOut(); });
      };
      d.querySelector('#deleteMe').onclick = function () {
        if (!confirm('이 계정에 저장된 학습 기록과 로그인 정보를 모두 지웁니다. 되돌릴 수 없습니다. 계속할까요?')) return;
        d.close();
        var uid = user.uid;
        clearTimeout(pushTimer); blocked = true;
        adapter.remove(uid).then(function () {
          store.toast('계정의 학습 기록과 로그인 정보를 지웠습니다.');
        }, function (e) { blocked = false; store.toast('삭제하지 못했습니다. ' + ((e && e.code) || '')); });
      };
    });
  }
  btn.onclick = function () { if (!adapter) return; if (user) openMenu(); else openLogin(); };

  // ---------- 동기화 ----------
  function owned(s) { var c = JSON.parse(JSON.stringify(s)); delete c.owner; return c; }
  function push(now) {
    clearTimeout(pushTimer);
    if (!user || blocked) return Promise.resolve();
    if (!now) { pushTimer = setTimeout(function () { push(true); }, DELAY); return Promise.resolve(); }
    if (busy) { pushTimer = setTimeout(function () { push(true); }, 1000); return Promise.resolve(); }
    busy = true; setStatus('동기화 중…');
    var uid = user.uid, local = owned(store.get());
    return adapter.sync(uid, local, merge).then(function (merged) {
      busy = false;
      if (!user || user.uid !== uid) return;
      if (!same(merged, owned(store.get()))) store.replace(merge(store.get(), merged), uid);   // 그사이 바뀐 것까지 합쳐 반영
      setStatus('저장됨 · ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
    }, function (e) {
      busy = false;
      if (e && e.code === 'permission-denied') {
        blocked = true;
        setStatus('기록 저장 권한 없음');
        store.toast('이 계정은 기록을 저장할 수 없습니다(허용된 사용자만 가능). 기록은 이 기기에만 저장됩니다.', 7000);
      } else {
        setStatus('동기화 실패 · 다음에 다시 시도');
      }
    });
  }
  function flush() { return push(true); }
  store.onChange(function () { push(false); });
  document.addEventListener('visibilitychange', function () {
    if (!user || blocked) return;
    if (document.visibilityState === 'hidden') flush();
    else if (!busy) push(true);   // 다른 기기에서 바뀐 기록 받아오기
  });
  window.addEventListener('online', function () { if (user && !blocked) push(true); else if (!adapter) boot(); });

  function onAuth(u) {
    var st = store.get();
    blocked = false;
    if (!u) {
      var wasOwned = !!st.owner;
      user = null; setStatus('');
      if (wasOwned) {
        // 로그아웃(또는 공용 기기에서 세션 종료) → 이 기기에 남은 계정 기록을 지운다
        store.replace(store.emptyState(), null);
        store.clearDraft();
        store.toast('로그아웃되어 이 기기의 기록을 지웠습니다. 다시 로그인하면 계정 기록을 불러옵니다.');
      }
      return;
    }
    user = u; paint();
    var how = decide(st.owner, u.uid, st);
    if (how === 'discard') {
      // 이전 사용자의 기록이 남아 있음 → 합치지 않고 버린다
      store.replace(store.emptyState(), u.uid);
      store.clearDraft();
      push(true);
    } else if (how === 'ask') {
      var n = Object.keys(st.wrong).length, m = Object.keys(st.stats).length;
      dialog('<h2>이 기기의 기록을 합칠까요?</h2><p>로그인하기 전에 이 기기에 쌓인 기록이 있습니다(푼 문제 ' + m + '개, 오답 ' + n + '개, 모의고사 ' + st.mocks.length + '회).</p>' +
        '<p class="muted">내가 쌓은 기록이면 합치고, 다른 사람이 이 기기로 푼 기록이면 버리세요.</p>' +
        '<div class="actions"><button class="btn" type="button" id="dropLocal">버리기</button><button class="btn primary" type="button" id="mergeLocal">내 계정에 합치기</button></div>', function (d) {
        var chosen = false;
        d.querySelector('#mergeLocal').onclick = function () { chosen = true; d.close(); store.replace(store.get(), u.uid); push(true); };
        d.querySelector('#dropLocal').onclick = function () { chosen = true; d.close(); store.replace(store.emptyState(), u.uid); store.clearDraft(); push(true); };
        // 고르지 않고 닫으면 버린다(다른 사람 기록이 섞이는 것보다 안전)
        d.addEventListener('close', function () { if (!chosen) { store.replace(store.emptyState(), u.uid); push(true); } });
      });
    } else {
      if (how === 'adopt') store.replace(store.get(), u.uid);
      push(true);
    }
  }

  // ---------- 시작 ----------
  function start(a) { adapter = a; paint(); a.onAuth(onAuth); }
  function boot() {
    if (window.IPE_SYNC_TEST_ADAPTER) return start(window.IPE_SYNC_TEST_ADAPTER);   // 테스트용
    if (!/^https?:$/.test(location.protocol)) { status = '웹에 게시된 주소에서만 로그인할 수 있습니다'; paint(); return; }
    import(new URL('sync-firebase.js', here || location.href).href).then(function (m) { start(m.create(cfg)); }, function () {
      status = '로그인 기능을 불러오지 못했습니다(오프라인?)'; paint();
    });
  }
  paint();
  boot();
})();
