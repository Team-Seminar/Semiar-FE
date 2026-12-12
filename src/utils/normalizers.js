function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.list)) return data.list;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

// 예약 응답의 키패드 비밀번호를 문자열로 통일하는 함수이다.
export function normalizeKeypadPassword(payload) {
  const namedValue =
    payload?.keypadPassword ??
    payload?.password ??
    payload?.pw ??
    payload?.data?.keypadPassword ??
    payload?.data?.password ??
    payload?.data?.pw;

  if (
    typeof namedValue === "string" ||
    typeof namedValue === "number"
  ) {
    return String(namedValue);
  }

  if (
    typeof payload?.data === "string" ||
    typeof payload?.data === "number"
  ) {
    return String(payload.data);
  }

  if (typeof payload === "string" || typeof payload === "number") {
    return String(payload);
  }

  return "";
}

function getClassroomStatus(status) {
  const value = String(status ?? "").toUpperCase();

  if (value === "0" || value === "USE") return "USE";
  if (value === "1" || value === "ONE") return "ONE";
  return "EMPTY";
}

function getReservationStatus(status) {
  const value = String(status ?? "").toUpperCase();

  if (value === "0" || value === "ALLOW") return "ALLOW";
  if (value === "USE") return "ALLOW";
  if (value === "2" || value === "REFUSE") return "REFUSE";
  return "READY";
}

function getParticipantNames(reservation) {
  const groups = Array.isArray(reservation.groups)
    ? reservation.groups
        .map((student) =>
          student?.loginId ?? student?.name ?? student?.studentName ?? "",
        )
        .filter(Boolean)
    : [];
  const names = reservation.name;

  if (Array.isArray(names)) return names.filter(Boolean).join(", ");
  if (typeof names === "string" && names.trim()) return names;
  if (groups.length > 0) return groups.join(", ");

  return (
    reservation.student ??
    reservation.studentName ??
    reservation.user?.loginId ??
    ""
  );
}

function getFloor(room, name, id) {
  if (Number(room.floor)) return Number(room.floor);

  const floorFromName = Number(name.match(/^\d+/)?.[0]);
  if (floorFromName) return floorFromName;

  return Math.trunc(Number(id) / 100) || 0;
}

function normalizeClassroom(room = {}) {
  const id = room.id ?? room.classroomId ?? "";
  const originalName = String(
    room.name ?? room.classroomName ?? "",
  ).replace(/실$/, "");
  const floor = getFloor(room, originalName, id);
  const name =
    originalName ||
    (floor && id ? `${floor}-${Number(id) % 100}` : "");

  return {
    id,
    name,
    floor,
    floorLabel: floor ? `${floor}층` : "",
    status: getClassroomStatus(room.status),
  };
}

// 서버의 교실 목록을 화면에서 사용하는 데이터 형식으로 통일하는 함수이다.
export function normalizeClassroomList(data) {
  return getList(data).map(normalizeClassroom);
}

// 예약과 교실 정보를 연결해 화면용 예약 목록으로 통일하는 함수이다.
export function normalizeReservationList(data, classrooms) {
  return getList(data).map((reservation) => {
    const nestedClassroom = reservation.classroom || {};
    const classroomId =
      reservation.classroomId ??
      reservation.tableId ??
      nestedClassroom.id ??
      nestedClassroom.classroomId ??
      "";
    const savedClassroom =
      classrooms.find(
        (room) => String(room.id) === String(classroomId),
      ) || {};

    const classroom = normalizeClassroom({
      ...savedClassroom,
      ...nestedClassroom,
      id: classroomId || savedClassroom.id,
    });

    return {
      id: reservation.id ?? reservation.reservationId,
      classroomId: classroom.id,
      classroom,
      name: getParticipantNames(reservation),
      reason: reservation.reason ?? "",
      time: String(
        reservation.time ?? reservation.period ?? reservation.startAt ?? "",
      ),
      endAt: reservation.endAt,
      status: getReservationStatus(
        reservation.status ?? reservation.requestStatus,
      ),
    };
  });
}
