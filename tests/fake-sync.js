// 로그인·동기화 테스트용 가짜 어댑터: 실제 Firebase 대신 서버를 localStorage에 흉내 낸다(sync-e2e.js, bigdata-e2e.js가 함께 씀)
// 페이지보다 먼저 실행되는 가짜 설정·어댑터
const FAKE = `
Object.defineProperty(window, 'IPE_FIREBASE', { configurable: true, get: function () { return { config: {}, operator: '테스트 운영자', contact: 'help@example.com' }; }, set: function () {} });
(function () {
  var S = function () { return JSON.parse(localStorage.getItem('fake-server') || '{}'); };
  var W = function (s) { localStorage.setItem('fake-server', JSON.stringify(s)); };
  var who = function () { return JSON.parse(sessionStorage.getItem('fake-user') || localStorage.getItem('fake-user') || 'null'); };
  var cb;
  window.IPE_SYNC_TEST_ADAPTER = {
    onAuth: function (f) { cb = f; setTimeout(function () { f(who()); }, 0); },
    signIn: function (shared) {
      var u = JSON.parse(localStorage.getItem('fake-next'));
      (shared ? sessionStorage : localStorage).setItem('fake-user', JSON.stringify(u));
      localStorage.setItem('fake-last-shared', String(shared));
      cb(u); return Promise.resolve();
    },
    signOut: function () { sessionStorage.removeItem('fake-user'); localStorage.removeItem('fake-user'); cb(null); return Promise.resolve(); },
    pull: function (uid) { return Promise.resolve(S()[uid] || null); },
    // 서버 위치: 정처기는 uid, 다른 시험은 uid/시험 id
    sync: function (uid, local, merge, examId) {
      if (localStorage.getItem('fake-deny')) return Promise.reject({ code: 'permission-denied' });
      if (localStorage.getItem('fake-fail') === examId) return Promise.reject({ code: 'unavailable' });
      var at = examId === 'ipe' ? uid : uid + '/' + examId;
      var s = S(), m = merge(s[at] || null, local); s[at] = m; W(s); return Promise.resolve(m);
    },
    remove: function (uid) { var s = S(); Object.keys(s).forEach(function (k) { if (k.split('/')[0] === uid) delete s[k]; }); W(s); return this.signOut(); }
  };
})();`;
module.exports = { FAKE };
