# 세미나실 예약 React 프로젝트

기존 HTML, CSS, JavaScript 프로젝트를 React와 JavaScript(JSX)로 변환한 프로젝트입니다.
2층·3층·4층의 중복 HTML을 하나의 페이지로 합쳤습니다.
화면 컴포넌트는 `src/components`, CSS 파일은 `src/css`에서 한눈에 찾을 수 있습니다.

## 실행 방법

Node.js 20.19 이상이 필요합니다.

```bash
npm install
npm run dev
```

터미널에 표시되는 로컬 주소를 브라우저에서 열면 됩니다.

## 확인 명령어

```bash
# 문법과 React Hooks 규칙 검사
npm run lint

# 배포용 파일 생성
npm run build

# 배포용 결과 로컬 확인
npm run preview
```

## API 연결

백엔드 API는 아직 연결되지 않았습니다. `src/services/seminarApi.js`에 화면이
사용하는 함수 이름만 남겨 두었고, 지금은 모든 요청이 실패합니다. 그래서
화면에는 임시 교실 데이터가 표시되고 로그인과 예약 신청은 되지 않습니다.

API를 연결할 때는 이 파일의 함수 이름과 인자를 유지한 채 내용만 실제
요청으로 바꾸면 됩니다.

## 주요 폴더

```text
src/
├── app/          # App.jsx: 주소(URL)와 페이지 연결
├── pages/        # 주소 하나에 대응하는 페이지 컴포넌트
├── components/   # 여러 페이지에서 쓰는 화면 조각
│   └── common/   # Button, Dialog, PageFrame 등 공용 컴포넌트
├── constants/    # 교시, 층 등 바뀌지 않는 값
├── context/      # 로그인과 서버 데이터 공유 상태
├── css/          # 모든 CSS
├── hooks/        # 재사용 React Hook
├── services/     # API 통신 (연결 예정)
└── utils/        # 데이터 변환과 상태 계산 함수
```

새 페이지는 `pages`, 여러 화면에서 쓰는 조각은 `components`, 새 스타일 파일은
`css`에 넣으면 됩니다. 모든 팝업은 브라우저 기본 `<dialog>` 태그를 사용합니다.

페이지 파일은 이름만 보고 역할을 알 수 있게 정했습니다.

- `HomePage.jsx`: 이용 방법과 주요 세미나실 안내
- `LoginPage.jsx`, `SignupPage.jsx`: 학생·선생님 로그인과 학생 회원가입
- `StudentReservationPage.jsx`: 층·교시별 세미나실 목록
- `SpaceDetailPage.jsx`: 세미나실 한 곳의 교시별 예약 가능 여부
- `ReservationFormPage.jsx` → `ReservationConfirmPage.jsx` → `ReservationCompletePage.jsx`:
  예약 입력, 확인, 완료(키패드 비밀번호 표시)
- `StudentDashboardPage.jsx`, `MyReservationsPage.jsx`, `ReservationDetailPage.jsx`:
  학생 홈과 예약 내역
- `TeacherApprovalPage.jsx`, `TeacherReservationDetailPage.jsx`, `TeacherRoomManagementPage.jsx`:
  선생님의 승인·거절, 공간 관리
- `NotFoundPage.jsx`: 존재하지 않는 주소 안내

주요 컴포넌트는 다음과 같습니다.

- `FloorSection.jsx`: 층 제목, 상태 요약, 세미나실 목록
- `RoomCard.jsx`: 방 한 개의 현재 상태와 교시별 상태
- `PendingReservationList.jsx`: 선생님이 확인할 승인 대기 목록
- `ReservationReviewDialog.jsx`: 예약 승인과 거절
- `DeleteReservationDialog.jsx`: 예약 삭제 확인
- `common/PageFrame.jsx`: 헤더와 본문 영역을 묶은 페이지 기본 틀
- `common/LoginRequired.jsx`: 로그인이 필요한 화면의 안내

## 처음 코드를 읽는 순서

처음부터 모든 파일을 볼 필요는 없습니다. 아래 순서대로 보면 흐름이
쉽게 이어집니다.

1. `src/main.jsx`
   - React 앱을 시작하고 `BrowserRouter`를 연결합니다.
2. `src/app/App.jsx`
   - URL과 페이지의 연결을 확인할 수 있습니다.
3. `src/pages/StudentReservationPage.jsx`
   - 층·교시 선택과 세미나실 목록 흐름이 있습니다.
4. `src/components/RoomCard.jsx`
   - 교실 카드와 교시별 상태가 어떻게 만들어지는지 볼 수 있습니다.
5. `src/pages/ReservationFormPage.jsx`, `ReservationConfirmPage.jsx`
   - 예약 입력, 검사, 신청 흐름이 있습니다.
6. `src/context/AuthProvider.jsx`
   - 학생·선생님 로그인 상태를 관리합니다.
7. `src/context/SeminarProvider.jsx`
   - 여러 화면에서 함께 쓰는 교실·예약 데이터를 관리합니다.
8. `src/services/seminarApi.js`
   - 백엔드 API를 연결할 자리입니다. (현재는 비어 있음)

```text
화면(Page)
  → 컴포넌트
  → 공유 상태(Context)
  → API 함수(Service)
  → 백엔드 서버
```

`Context`는 여러 컴포넌트가 함께 쓰는 데이터를 보관하는 React 기능입니다.
이 프로젝트에서는 로그인 정보와 교실·예약 정보만 Context에 넣고, 팝업
열림 여부와 입력값은 사용하는 컴포넌트 안에 두었습니다.

## 배포할 때

이 프로젝트는 React Router DOM의 `BrowserRouter`를 사용합니다. 정적
호스팅에 배포할 때는 `/floors/4` 같은 주소를 새로고침해도 `index.html`을
반환하도록 SPA rewrite 설정이 필요합니다.

## React Router 보안 알림

요청에 따라 현재 `react-router-dom` 최신 정식 버전인 `7.18.2`를 사용합니다.
`npm audit`에는 React Server Components(RSC) 모드 관련 경고가 표시되지만,
이 프로젝트는 브라우저의 `BrowserRouter`만 사용하는 클라이언트 앱이라
해당 서버 기능을 사용하지 않습니다.

`npm audit fix --force`로 임의 다운그레이드하지 말고, 수정된
`react-router-dom` 정식 버전이 나오면 해당 버전으로 업데이트하세요.
