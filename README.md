# PLAYS website — Firebase Hosting

플레이스 공식 사이트 https://playsplace.kr 의 최신 소스입니다. 저장소는 Private으로 유지합니다.

## 구성
- `dist/`: 배포용 HTML, CSS, JavaScript, 이미지, 영상, 폰트 및 SEO 파일
- `firebase.json`: Firebase Hosting 설정 (`public: dist`)
- `design-system.json`, `video-credit.json`: 디자인 및 영상 출처 정보

별도 빌드와 데이터베이스가 필요 없는 정적 웹사이트입니다.
루트의 기존 `index.html` 및 `KakaoTalk_20240720_184850652.mp4`는 과거 자료이며 Firebase 배포 대상에 포함되지 않습니다.

## 배포
공식 Firebase CLI를 설치한 개발 환경에서 실행합니다.

```sh
npm install -g firebase-tools
firebase login
firebase projects:list
firebase deploy --only hosting --project YOUR_FIREBASE_PROJECT_ID
```

`YOUR_FIREBASE_PROJECT_ID`를 실제 프로젝트 ID로 교체합니다. 프로젝트 ID와 계정이 아직 지정되지 않아 실제 Firebase 배포 및 도메인 변경은 수행하지 않았습니다.

## 도메인 이관
1. Firebase 기본 Hosting 주소에서 홈 및 하위 페이지, 영상 로딩을 확인합니다.
2. Firebase Hosting 콘솔에서 `playsplace.kr` 커스텀 도메인을 추가합니다.
3. 콘솔이 안내하는 DNS 레코드를 가비아에 설정합니다. 기존 서비스가 유지되는 이관 절차를 사용합니다.
4. HTTPS 인증서 발급 완료, 리디렉션, 검색 소유권 확인 및 사이트맵을 검증합니다.

프로젝트 키·서비스 계정 개인키·CLI 토큰을 저장소에 커밋하지 않습니다.

원본 기준: Sites 버전 15, commit c4c3d4044919b91dc62e13f9ca0d18a1e3a9b608.
공식 설정 문서: https://firebase.google.com/docs/hosting/full-config
