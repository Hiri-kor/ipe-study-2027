// 기기 간 동기화(Google 로그인) 설정. 비워 두면(null) 로그인 기능이 꺼지고 기록은 이 기기에만 저장된다.
// 켜는 방법은 docs/firebase-setup.md 참고. 아래 값은 Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹)에서 복사한다.
// (apiKey 등은 공개되어도 되는 값이다. 실제 보호는 firestore.rules가 한다.)
window.IPE_FIREBASE = null;

/* 예시
window.IPE_FIREBASE = {
  config: {
    apiKey: 'AIza...',
    authDomain: '프로젝트ID.firebaseapp.com',
    projectId: '프로젝트ID',
    appId: '1:...:web:...'
  },
  operator: '홍길동',                 // 개인정보 안내에 표시할 운영자 이름
  contact: 'example@gmail.com',      // 개인정보 안내에 표시할 문의처(선택)
  restricted: false                  // firestore.rules에서 허용 목록을 켰다면 true(로그인 창에 안내 문구 표시)
};
*/
