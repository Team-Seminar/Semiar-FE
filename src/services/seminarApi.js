// TODO(API): 백엔드 API 연결 전입니다. 아래 함수의 이름과 인자는 화면 코드가
// 이미 사용하고 있으니, 이름은 그대로 두고 내용만 실제 요청으로 채워 주세요.
// 연결 전에는 모든 요청이 실패하므로 화면에는 임시 교실 데이터가 보이고
// 예약 신청은 잠깁니다.

function notConnected() {
  return Promise.reject(new Error("아직 API가 연결되지 않았습니다."));
}

// 선생님 로그인 → 인증 토큰(문자열)을 반환해야 한다.
export function loginTeacher(/* name, password */) {
  return notConnected();
}

// 학생 로그인 → 인증 토큰(문자열)을 반환해야 한다.
export function loginStudent(/* name, password */) {
  return notConnected();
}

// 학생 회원가입
export function signupStudent(/* schoolNumber, loginId, password, confirmPassword */) {
  return notConnected();
}

// 교실 목록 → normalizeClassroomList()가 받을 수 있는 배열을 반환해야 한다.
export function getClassrooms() {
  return notConnected();
}

// 예약 목록 → normalizeReservationList()가 받을 수 있는 배열을 반환해야 한다.
export function getReservations() {
  return notConnected();
}

// 예약 생성 → 응답에 키패드 비밀번호를 담아 반환해야 한다(normalizeKeypadPassword 참고).
export function createReservation(/* reservation, token */) {
  return notConnected();
}

// 예약 승인·거절 (status: "ALLOW" | "REFUSE")
export function updateReservationStatus(/* id, status, token */) {
  return notConnected();
}

// 예약 삭제
export function deleteReservation(/* id, token */) {
  return notConnected();
}
