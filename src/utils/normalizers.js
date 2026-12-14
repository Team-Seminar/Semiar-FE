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
  const names = reservation.name ?? reservation.names;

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

// "4-1" 같은 교실 이름에서 교실 번호(401)를 계산하는 함수이다.
function getClassroomIdFromName(name) {
  const match = String(name ?? "").match(/^(\d+)-(\d+)/);
  if (!match) return "";
  return String(Number(match[1]) * 100 + Number(match[2]));
}

// 서버의 periods 배열(예: [6, 2, 7])을 "2, 6, 7" 문자열로 바꾸는 함수이다.
function getPeriodText(reservation) {
  if (Array.isArray(reservation.periods) && reservation.periods.length > 0) {
    return [...new Set(reservation.periods.map(Number))]
        .filter((period) => !Number.isNaN(period))
        .sort((a, b) => a - b)
        .join(", ");
  }

  return String(
      reservation.time ?? reservation.period ?? reservation.startAt ?? "",
  );
}

// 학번(예: "1219")을 "1학년 2반 19번 (1219)"로 바꾸는 함수이다.
function getSchoolNumberLabel(schoolNumber) {
  const value = String(schoolNumber ?? "").trim();
  if (!/^\d{4}$/.test(value)) return value;

  const grade = Number(value[0]);
  const classNumber = Number(value[1]);
  const number = Number(value.slice(2));
  return `${grade}학년 ${classNumber}반 ${number}번 (${value})`;
}

// 서버의 교실 목록을 화면에서 사용하는 데이터 형식으로 통일하는 함수이다.
export function normalizeClassroomList(data) {
  return getList(data).map(normalizeClassroom);
}

// 예약과 교실 정보를 연결해 화면용 예약 목록으로 통일하는 함수이다.
export function normalizeReservationList(data, classrooms = []) {
  return getList(data).map((reservation) => {
    const nestedClassroom = reservation.classroom || {};
    const classroomName = String(
        reservation.classroomName ?? nestedClassroom.name ?? "",
    ).replace(/실$/, "");

    const classroomId =
        reservation.classroomId ??
        reservation.tableId ??
        nestedClassroom.id ??
        nestedClassroom.classroomId ??
        classrooms.find((room) => room.name === classroomName)?.id ??
        getClassroomIdFromName(classroomName);

    const savedClassroom =
        classrooms.find(
            (room) => String(room.id) === String(classroomId),
        ) || {};

    const classroom = normalizeClassroom({
      ...savedClassroom,
      ...nestedClassroom,
      id: classroomId || savedClassroom.id,
      name: classroomName || savedClassroom.name,
    });

    const schoolNumber =
        reservation.schoolNumber == null ? "" : String(reservation.schoolNumber);

    return {
      id: reservation.id ?? reservation.reservationId,
      classroomId: classroom.id,
      classroom,
      // 이름이 오면 이름을, 없으면 학번으로 만든 "1학년 2반 19번 (1219)"를 쓴다.
      name: getParticipantNames(reservation) || getSchoolNumberLabel(schoolNumber),
      schoolNumber,
      password: reservation.password == null ? "" : String(reservation.password),
      reason: reservation.reason ?? "",
      time: getPeriodText(reservation),
      endAt: reservation.endAt,
      status: getReservationStatus(
          reservation.status ?? reservation.requestStatus,
      ),
      createdAt: reservation.createAt ?? reservation.createdAt,
    };
  });
}