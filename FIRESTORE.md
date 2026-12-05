# PLAYS Firestore 운영

- 프로젝트: `plays-d9e4f`
- DB: `(default)`, Standard / Native, `asia-northeast3` (서울)
- 삭제 보호: 활성화. PITR/예약 백업은 아직 설정하지 않음.
- 콘솔: https://console.firebase.google.com/project/plays-d9e4f/firestore/databases/-default-/data

## 데이터

| 컬렉션 | 내용 | 접근 |
| --- | --- | --- |
| services | 서비스 소개 2건: story, place | published=true만 공개 읽기 |
| projects | 현재 홈페이지 프로젝트 4건 | published=true만 공개 읽기 |
| posts | 향후 소식 게시물 | published=true만 공개 읽기 |
| inquiries | 향후 문의: type, brandName, contactName, email, message, status, createdAt, consentVersion | 관리자 조회/수정, 생성은 검증된 서버 전용 |
| admins | 향후 관리자 프로필 | 관리자 조회, 쓰기는 서버 전용 |

Firestore는 첫 문서 저장 시 컬렉션이 나타납니다. posts/inquiries/admins에는 실제 데이터가 없어 아직 표시되지 않습니다. 빈 컬렉션 표시를 위한 가짜 문의나 관리자 문서를 생성하지 않았습니다.

## 현재 홈페이지 연결

`dist/firestore-content.js`는 공개 서비스 및 프로젝트의 제목/설명을 읽어 메인 화면에 반영합니다. 정적 HTML은 검색엔진 및 네트워크 오류 시 대체 콘텐츠로 유지합니다. 이미지/영상은 Hosting에 그대로 저장합니다.

published=false는 DB 공개 조회를 차단하지만 기존 정적 HTML을 삭제하지 않습니다. 공개 취소 및 검색엔진 콘텐츠 갱신은 HTML 수정과 Hosting 재배포도 필요합니다. 이 연결은 완전한 CMS가 아닌 기존 카드의 제목/설명 갱신용입니다. 신규 카드 추가/삭제 및 상세 페이지는 코드 배포로 관리합니다.

## 관리 및 보안

현재 데이터 수정은 프로젝트 IAM 권한을 가진 계정으로 Firebase 콘솔에서 진행합니다. 별도 관리자 로그인 화면/계정은 아직 만들지 않았습니다.

향후 앱 관리자는 Firebase Authentication ID token의 서버 발급 custom claim `admin=true`로 인증합니다. 클라이언트가 admins 문서를 쓰거나 스스로 관리자 권한을 얻을 수 없습니다. 콘솔 및 서버 OAuth/IAM 요청은 Security Rules를 우회하므로 IAM 권한도 별도로 관리해야 합니다.

현재 문의는 기존 이메일 연결을 유지합니다. 문의 폼/수집 동의/서버 검증/스팸 방지와 알림은 아직 구현되지 않았습니다. 이를 완성하기 전에는 inquiries에 공개 쓰기 규칙을 추가하지 마세요.

## 배포

```sh
firebase deploy --only firestore,hosting --project plays-d9e4f
```

초기 데이터는 `firestore.seed.json`에 보관합니다. `scripts/seed-firestore.py`는 GOOGLE_OAUTH_ACCESS_TOKEN 환경변수를 받아 초기 데이터를 생성하며, 기존 문서가 하나라도 있으면 전체 작업을 거부하여 덮어쓰지 않습니다. 비밀키/인증 토큰을 저장소에 커밋하지 마세요.
