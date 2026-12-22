// Firebase 어댑터(ES 모듈). assets/sync.js가 설정이 있을 때만 불러온다.
// 저장 위치: Firestore 문서 users/{uid}(정처기), users/{uid}/exams/{시험 id}(그 밖의 시험) = { data: 학습 기록(JSON 문자열), updated: 서버 시각 }
// 접근 규칙은 저장소의 firestore.rules(본인 문서만 읽고 쓰기, 허용 목록은 선택)에 있다.
const V = '10.12.2';
const base = 'https://www.gstatic.com/firebasejs/' + V + '/';
const [{ initializeApp }, A, F] = await Promise.all([
  import(base + 'firebase-app.js'),
  import(base + 'firebase-auth.js'),
  import(base + 'firebase-firestore.js')
]);

export function create(cfg) {
  const app = initializeApp(cfg.config);
  const auth = A.getAuth(app);
  auth.languageCode = 'ko';
  const db = F.getFirestore(app);
  const ref = (uid, examId) => examId === 'ipe' ? F.doc(db, 'users', uid) : F.doc(db, 'users', uid, 'exams', examId);
  const parse = (snap) => {
    if (!snap.exists()) return null;
    try { return JSON.parse(snap.data().data || 'null'); } catch (e) { return null; }
  };

  return {
    onAuth(cb) {
      A.getRedirectResult(auth).catch(() => {});
      A.onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, email: u.email, name: u.displayName } : null));
    },
    // shared=true(공용 기기): 이 탭/브라우저 세션 동안만 로그인 유지
    async signIn(shared) {
      await A.setPersistence(auth, shared ? A.browserSessionPersistence : A.browserLocalPersistence);
      const provider = new A.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try {
        await A.signInWithPopup(auth, provider);
      } catch (e) {
        // 팝업이 막힌 환경(일부 모바일 브라우저)에서는 페이지 이동 방식으로 다시 시도
        if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) {
          await A.signInWithRedirect(auth, provider);
        } else throw e;
      }
    },
    signOut() { return A.signOut(auth); },
    // 서버 기록과 이 기기 기록을 합쳐 저장하고, 합친 결과를 돌려준다(동시에 두 기기가 써도 잃지 않도록 트랜잭션).
    sync(uid, local, merge, examId) {
      const at = ref(uid, examId);
      return F.runTransaction(db, async (tx) => {
        const remote = parse(await tx.get(at));
        const merged = merge(remote, local);
        if (!remote || JSON.stringify(merge(remote, {})) !== JSON.stringify(merged)) {
          tx.set(at, { data: JSON.stringify(merged), updated: F.serverTimestamp() });
        }
        return merged;
      });
    },
    // 내 기록 삭제: 모든 시험의 학습 기록을 한 번에 지우고(하나만 지워지는 일이 없게) 로그인 정보(계정)도 지운다.
    async remove(uid) {
      const batch = F.writeBatch(db);
      Object.keys(window.EXAM_KEYS).forEach((examId) => batch.delete(ref(uid, examId)));
      await batch.commit();
      const u = auth.currentUser;
      if (!u) return;
      try {
        try {
          await u.delete();
        } catch (e) {
          if (e && e.code === 'auth/requires-recent-login') {
            await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider());
            await u.delete();
          } else throw e;
        }
      } catch (e) {
        // 기록은 이미 지웠으므로 로그아웃해서 이 기기 기록이 다시 올라가지 않게 한다
        await A.signOut(auth);
        throw { code: 'account-kept', cause: e };
      }
    }
  };
}
