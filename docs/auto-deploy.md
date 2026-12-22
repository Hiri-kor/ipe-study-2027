# 자동 테스트·배포 (GitHub Actions)

`main`에 푸시하면 GitHub가 테스트를 모두 돌리고, 전부 통과하면 사이트를 새 주소 <https://gisa-note.web.app> 와 옛 주소 <https://ipe-study-2027.web.app> 에 함께 게시합니다(`firebase.json`의 두 사이트).
하나라도 실패하면 게시하지 않고, GitHub가 메일로 알려 줍니다. 워크플로 파일은 `.github/workflows/ci.yml`입니다.

**2026-12-22에 켰습니다.** 아래 두 단계는 처음 한 번만 하는 설정이라 다시 할 필요가 없습니다(저장소를 옮기거나 새로 연결할 때 참고).

비밀 키 파일은 만들지 않습니다. Google이 "이 GitHub 저장소의 main 브랜치에서 온 요청"인지 직접 확인하는 방식(Workload Identity)이라, 새어 나갈 키가 없습니다.

## 1. Google 쪽 연결 (약 2분)

1. <https://console.cloud.google.com/?project=ipe-study-2027&cloudshell=true> 를 Firebase를 만든 Google 계정으로 엽니다. 화면 아래에 검은 창(Cloud Shell)이 열립니다.
2. 아래를 통째로 복사해 붙여 넣고 Enter를 누릅니다. 권한을 묻는 창이 나오면 **승인**을 누릅니다.

```sh
P=ipe-study-2027
N=366445338860
REPO=Hiri-kor/ipe-study-2027
SA=github-deploy@$P.iam.gserviceaccount.com
gcloud config set project $P
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com
gcloud iam service-accounts create github-deploy --display-name="GitHub Actions deploy"
sleep 10
gcloud projects add-iam-policy-binding $P --member="serviceAccount:$SA" --role=roles/firebasehosting.admin --condition=None --quiet
gcloud projects add-iam-policy-binding $P --member="serviceAccount:$SA" --role=roles/serviceusage.apiKeysViewer --condition=None --quiet
gcloud iam workload-identity-pools create github --location=global --display-name="GitHub"
gcloud iam workload-identity-pools providers create-oidc ipe-study --location=global --workload-identity-pool=github --issuer-uri="https://token.actions.githubusercontent.com" --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" --attribute-condition="assertion.repository=='$REPO' && assertion.ref=='refs/heads/main'"
gcloud iam service-accounts add-iam-policy-binding $SA --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository/$REPO"
echo "끝"
```

이 계정이 할 수 있는 일은 사이트 게시(Hosting)와 API 키 목록 보기뿐입니다. 학습 기록(Firestore)이나 로그인 정보에는 접근할 수 없습니다.

## 2. GitHub에서 켜기

1. <https://github.com/Hiri-kor/ipe-study-2027/settings/variables/actions> 를 엽니다.
2. **New repository variable**을 누르고 이름 `DEPLOY_ENABLED`, 값 `true`로 저장합니다.
3. <https://github.com/Hiri-kor/ipe-study-2027/actions> 에서 가장 최근 실행을 열고 **Re-run all jobs**를 누릅니다. `deploy`까지 초록색이면 끝입니다.

자동 게시를 잠시 끄려면 `DEPLOY_ENABLED`를 `false`로 바꿉니다.

## 알아 둘 것

- 잇달아 푸시하면 앞의 실행은 취소되고(Actions에 회색으로 표시) 마지막 커밋만 게시됩니다. `TODO.md`나 `docs/`만 바꾼 푸시는 테스트도 게시도 하지 않습니다.
- **저장 규칙(`firestore.rules`)은 자동으로 올리지 않습니다.** 규칙을 바꿨을 때만 PC에서 `firebase deploy --only firestore:rules`를 실행합니다.
- PC에서 직접 `firebase deploy`를 해도 됩니다. 다만 커밋하지 않은 내용을 올리면 다음 자동 게시 때 커밋된 내용으로 돌아갑니다.
- 게시한 내용을 되돌리려면 Firebase 콘솔의 **Hosting → 출시 기록**에서 이전 버전의 **롤백**을 누릅니다.
- 저장소 이름이나 주인이 바뀌면 1단계의 `REPO` 값으로 연결을 다시 만들어야 합니다.
