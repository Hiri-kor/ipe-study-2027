# Google 로그인 동기화 켜기 (Firebase)

설정 전에는 로그인 버튼이 나오지 않고, 학습 기록은 지금처럼 기기마다 따로 저장됩니다.
아래 순서대로 하면 웹에 게시되고, Google 계정으로 로그인해 여러 기기에서 같은 기록을 씁니다.
무료 요금제(Spark)로 충분하며 결제 정보는 필요 없습니다.

## 1. Firebase 프로젝트 만들기

1. <https://console.firebase.google.com> 에서 **프로젝트 추가**를 누릅니다. Google 애널리틱스는 꺼도 됩니다.
2. **빌드 → Authentication → 시작하기**를 누르고, 로그인 방법에서 **Google**을 사용 설정합니다. 지원 이메일은 본인 Gmail로 합니다.
3. **빌드 → Firestore Database → 데이터베이스 만들기**를 누릅니다.
   - 위치: `asia-northeast3 (서울)`
   - 모드: **프로덕션 모드**. 규칙은 4단계에서 저장소의 `firestore.rules`로 덮어씁니다.
4. **프로젝트 설정(톱니바퀴) → 일반 → 내 앱 → 웹(</>)**에서 앱을 등록합니다. Hosting 체크는 하지 않아도 됩니다. 화면에 나오는 `firebaseConfig` 값을 복사합니다.

## 2. 설정 값 넣기

[assets/firebase-config.js](../assets/firebase-config.js)에서 `window.IPE_FIREBASE = null;`을 아래처럼 바꿉니다.

```js
window.IPE_FIREBASE = {
  config: { apiKey: '...', authDomain: '...', projectId: '...', appId: '...' },
  operator: '운영자 이름',
  contact: '문의 이메일',
  restricted: false
};
```

- `operator`와 `contact`는 개인정보 안내 화면(`#/privacy`)에 표시됩니다.
- apiKey는 공개되어도 됩니다. 기록은 Firestore 규칙이 보호합니다.

## 3. 게시하기 (Firebase Hosting)

Node.js가 설치된 PC의 저장소 폴더에서 실행합니다.

```sh
npm install -g firebase-tools
firebase login
firebase use --add            # 1단계에서 만든 프로젝트 선택
firebase deploy               # 사이트(Hosting) + 저장 규칙(firestore.rules)을 함께 올림
```

끝나면 `https://프로젝트ID.web.app` 주소가 나옵니다. 휴대폰과 PC에서 이 주소로 접속해 로그인하면 기록이 이어집니다.

이후 사이트를 고친 뒤에는 `firebase deploy`만 다시 실행하면 됩니다.
`main`에 푸시할 때 자동으로 게시하려면 [auto-deploy.md](auto-deploy.md)를 봅니다.

- 규칙만 바꿨을 때: `firebase deploy --only firestore:rules`
- 사이트만 바꿨을 때: `firebase deploy --only hosting`

`firebase.json`의 설정으로 `tests/`, `docs/`, `TODO.md` 같은 파일은 게시되지 않습니다.

## 4. 다른 도메인에서 게시할 때

GitHub Pages나 개인 도메인에서 게시하려면 다음 위치에 그 도메인을 추가해야 로그인 창이 열립니다.

- **Authentication → 설정 → 승인된 도메인**

`프로젝트ID.web.app`과 `localhost`는 처음부터 등록되어 있습니다.

## 5. 사용할 사람 제한하기 (선택)

기본값은 Google 계정이 있는 누구나 로그인해 자기 기록을 저장할 수 있는 상태입니다. 다른 사람의 기록은 서로 볼 수 없습니다. 아는 사람만 쓰게 하려면 다음 순서로 합니다.

1. [firestore.rules](../firestore.rules)의 `allowed()`에서 `return true;`를 지우고, 방법 A 또는 방법 B의 주석을 풉니다.
   - **방법 A**: 규칙 파일에 이메일 목록을 직접 적습니다. 바꿀 때마다 다시 배포해야 합니다.
   - **방법 B**: Firestore 콘솔에서 `allowlist` 컬렉션을 만들고, 허용할 이메일을 **문서 ID**로 추가합니다. 필드는 아무거나 하나 넣으면 됩니다. 배포 없이 콘솔에서 바로 추가하고 뺄 수 있습니다.
2. [assets/firebase-config.js](../assets/firebase-config.js)의 `restricted`를 `true`로 바꿉니다. 로그인 창에 "허용한 계정만" 안내가 나옵니다.
3. `firebase deploy`를 실행합니다.

허용되지 않은 계정도 로그인 자체는 됩니다. 다만 기록 저장이 거부되어 "이 계정은 기록을 저장할 수 없습니다" 안내가 나오고, 기록은 그 기기에만 남습니다.

## 6. 동작 방식 요약

- **저장 위치**
  - 계정마다 시험별 Firestore 문서에 저장됩니다(정처기 `users/{uid}`, 빅분기 `users/{uid}/exams/bigdata`).
  - 학습 기록 전체를 JSON 문자열로 넣습니다. 모든 문제를 풀어도 수백 KB 수준입니다.
- **동기화 시점**
  - 문제를 풀면 3초 뒤 서버와 합쳐 저장합니다.
  - 탭을 닫거나 다른 앱으로 넘어갈 때 바로 저장합니다.
  - 탭으로 돌아오면 다른 기기의 기록을 받아 옵니다.
- **합치는 규칙**
  - 문제·페이지마다 더 최근 기록을 따릅니다.
  - 지운 기록(오답노트에서 빼기, 완료 해제, 전체 지우기)도 시각과 함께 남겨, 다른 기기에서 다시 살아나지 않습니다.
- **기기를 여럿이 함께 쓸 때**
  - 기기의 기록에는 어느 계정의 것인지 표시됩니다.
  - 다른 계정으로 로그인하면 이전 사람 기록은 합치지 않고 지운 뒤, 새 계정의 기록을 불러옵니다.
  - 로그인 전에 쌓인 기록이 있으면 합칠지 버릴지 묻습니다.
  - 로그아웃하면 그 기기의 기록을 지웁니다. 계정에는 그대로 남습니다.
  - 로그인 창에서 **공용 기기**를 체크하면, 브라우저를 닫을 때 자동으로 로그아웃되고 기록도 지워집니다.
- **내 기록 삭제**
  - 계정 메뉴에서 누르면 서버의 학습 기록과 로그인 정보(Firebase 계정)를 모두 지웁니다.

## 7. 무료 한도 (Spark)

| 항목 | 무료 한도 |
|---|---|
| Firestore 읽기 | 하루 5만 회 |
| Firestore 쓰기 | 하루 2만 회 |
| Firestore 저장 | 1GiB |
| Hosting 저장 | 10GB |
| Hosting 전송 | 하루 360MB |

이 사이트는 문제를 풀 때마다 바로 쓰지 않고 몇 초씩 모아 한 번에 저장합니다. 그래서 수십 명이 매일 써도 무료 한도 안에 들어옵니다. 한도를 넘기면 그날은 동기화만 멈추고, 사이트와 기기 내 저장은 계속 동작합니다.

## 8. 배포한 뒤 확인할 것

1. 새 주소 `https://gisa-note.web.app`에서 로그인 → 문제 몇 개 풀기 → Firestore 콘솔의 `users` 컬렉션에 내 문서가 생겼는지 확인
2. 다른 기기(휴대폰)에서 같은 계정으로 로그인 → 기록이 이어지는지 확인
3. 로그아웃 → 화면의 기록이 비워지는지, 다시 로그인하면 돌아오는지 확인
4. (선택) API 키 사용처 제한 — 아래 9번

## 9. API 키 사용처 제한 (선택)

`assets/firebase-config.js`의 `apiKey`는 사이트에 공개되는 값이라, 다른 사람이 복사해 자기 사이트에서 이 Firebase 프로젝트에 요청을 보낼 수 있습니다.
- 학습 기록은 `firestore.rules`가 막으므로 남의 기록을 읽거나 쓸 수는 없습니다.
- 다만 로그인 화면을 남의 사이트에 띄우거나 무료 한도를 소모시키는 일은 가능합니다.

키를 **이 사이트 주소에서만** 쓰게 제한하면 이런 일을 줄일 수 있습니다.

1. <https://console.cloud.google.com/apis/credentials?project=ipe-study-2027> 에 접속합니다(프로젝트가 바로 선택됨). 다른 프로젝트의 키만 보이면 맨 위 프로젝트 선택에서 `ipe-study-2027`로 바꾸고, 목록에 없으면 Firebase를 만든 Google 계정으로 로그인했는지 확인합니다.
2. **API 키** 목록에서 `Browser key (auto created by Firebase)`를 누릅니다. 키 값이 firebase-config.js의 apiKey와 같은지 확인합니다.
3. **애플리케이션 제한사항 설정** → **웹사이트**를 고르고, **웹사이트 제한사항**에 아래를 하나씩 추가합니다.
   - `https://gisa-note.web.app/*` (새 주소, 2026-12-22부터)
   - `https://ipe-study-2027.web.app/*` (옛 주소. 안내와 기록 옮기기를 위해 계속 연다)
   - `https://ipe-study-2027.firebaseapp.com/*` (로그인 창이 이 주소를 씁니다. 빼면 로그인이 안 됩니다)
   - `http://localhost/*`, `http://127.0.0.1/*` (내 PC에서 시험할 때. 필요 없으면 생략)
4. **API 제한사항**은 건드리지 않습니다. Firebase가 이미 Firebase용 API 목록(Identity Toolkit, Token Service, Cloud Firestore 등 25개 정도)으로 제한해 두었습니다. 이 목록에서 빼면 로그인이나 저장이 멈추고, "키 제한 안함"으로 바꾸면 보호가 약해집니다.
5. **저장**을 누릅니다. 적용까지 최대 5분쯤 걸립니다.
6. 사이트에서 로그아웃했다가 다시 로그인하고, 문제를 풀어 동기화가 되는지 확인합니다.
   - 안 되면 브라우저 개발자 도구(F12) 콘솔에 `API_KEY_HTTP_REFERRER_BLOCKED` 오류가 있는지 봅니다.
   - 그 오류가 있으면 3번의 주소에 빠진 것이 있는 경우입니다.

**새 주소 `gisa-note.web.app`을 게시하기 전에** 이 주소를 3번 목록과 **Authentication → 설정 → 승인된 도메인**에 추가합니다(빠지면 새 주소에서 로그인이 안 됩니다). 나중에 다른 주소(개인 도메인 등)에서도 게시하면 그 주소를 3번 목록과 **Authentication → 설정 → 승인된 도메인**에 함께 추가해야 합니다.
