// 교실과 교시가 일치하는 승인 대기·승인 완료 예약을 찾는 함수이다.
export function findReservation(reservations, classroomId, period) {
  if (!Array.isArray(reservations)) return undefined;

  return reservations.find(
    (reservation) =>
      String(reservation.classroomId) === String(classroomId) &&
      String(reservation.time) === String(period) &&
      ["READY", "ALLOW"].includes(reservation.status),
  );
}

// 예약 상태와 교실 상태로 현재 이용 가능 여부를 판단하는 함수이다.
export function getRoomStatus(room, reservation) {
  if (reservation?.status === "READY") return "pending";
  if (reservation?.status === "ALLOW") return "using";
  if (room?.status === "USE") return "unavailable";
  return "available";
}

// 교실과 예약 상태를 화면에 표시할 안내 문구로 변환하는 기능이다.
export function getClassroomStatusLabel(status) {
  return (
    {
      USE: "사용 중",
      ONE: "일부 사용",
      EMPTY: "비어 있음",
    }[status] || "상태 확인 필요"
  );
}

export function getStatusLabel(status) {
  return (
    {
      available: "사용 가능",
      pending: "승인 대기",
      using: "사용 중",
      unavailable: "사용 중",
    }[status] || "상태 확인 필요"
  );
}

export function getShortStatusLabel(status) {
  return (
    {
      available: "가능",
      pending: "대기",
      using: "사용",
      unavailable: "사용",
    }[status] || "확인"
  );
}

// 예약 상태(READY·ALLOW·REFUSE)를 화면 문구로 바꾸는 함수이다.
export function getReservationStatusLabel(status) {
  if (status === "ALLOW") return "승인 완료";
  if (status === "REFUSE") return "예약 거절";
  return "승인 대기";
}

// 서버가 수용 인원을 주지 않을 때 사용하는 기본값을 한곳에서 정하는 함수이다.
export function getRoomCapacity(room) {
  if (room?.capacity) return room.capacity;
  return String(room?.name ?? "").endsWith("3") ? 10 : 8;
}

// 세미나실 이름 뒤에 '실'을 한 번만 붙이는 함수이다.
export function getRoomDisplayName(name) {
  const roomName = String(name ?? "");
  return roomName.endsWith("실") ? roomName : `${roomName}실`;
}

// 오늘 날짜를 "12월 12일 (토)" 형식으로 반환하는 함수이다.
export function getTodayLabel() {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(new Date());
}

export function getStatusDescription(status) {
  if (status === "unavailable") return "현재 교실이 사용 중입니다";
  if (status === "pending") return "예약 승인 대기 중입니다";
  if (status === "using") return "예약 승인되어 사용 중입니다";
  return "예약할 수 있습니다";
}
