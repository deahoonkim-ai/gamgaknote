# 감각노트 1단계 배포 방법

## 목표

현재 앱을 Vercel에 배포한 뒤, 생성된 링크를 네이버 카페에 공유합니다.

## 현재 상태

- 앱은 Vite + React로 구현되어 있습니다.
- Vercel 설정 파일 `vercel.json`이 준비되어 있습니다.
- `npm run build`가 성공합니다.
- 1단계 버전은 회원 각자의 브라우저 `localStorage`에 기록을 저장합니다.

## 방법 A: Vercel 웹사이트에서 배포

초보자에게 가장 쉬운 방식입니다.

1. GitHub에 새 저장소를 만듭니다.
2. 이 프로젝트 폴더를 GitHub 저장소에 올립니다.
3. https://vercel.com 에 로그인합니다.
4. `Add New...` > `Project`를 선택합니다.
5. GitHub 저장소를 선택합니다.
6. Vercel이 자동으로 Vite 앱을 인식합니다.
7. 아래 설정을 확인합니다.

```text
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

8. `Deploy`를 누릅니다.
9. 배포가 끝나면 `https://...vercel.app` 링크가 생성됩니다.
10. `CAFE_SHARE.md`의 테스트 링크 자리에 배포 링크를 넣고 네이버 카페에 게시합니다.

## 방법 B: Vercel CLI로 배포

터미널에서 진행하는 방식입니다.

```bash
npm install
npm run build
npx vercel login
npx vercel --prod
```

로그인 과정에서 Vercel이 이메일 인증을 요구할 수 있습니다.

## 카페 공유 전 주의 문구

카페에 공유할 때 아래 내용은 꼭 포함하는 것이 좋습니다.

```text
현재 1단계 버전은 각자의 브라우저에만 기록이 저장됩니다.
회사 기밀 정보, 실제 고객사명, 민감한 공정 조건은 입력하지 말아 주세요.
공정명과 제품명은 익명화해서 입력해도 됩니다.
```

## 다음 단계

회원들이 실제로 써본 뒤 반응이 있으면 2단계에서 Supabase를 붙입니다.

2단계가 되면 아래가 가능해집니다.

- 회원들이 입력한 기록을 중앙 DB에 저장
- 관리자 검토 후 노하우 카드 승인
- 공동 노하우 검색
- 신뢰도와 반복 검증 횟수 누적
