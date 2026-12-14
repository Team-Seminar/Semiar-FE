import { request, API } from "./http";

async function login(name, password) {
  const data = await request(`${API}/users/login`, {
    method: "POST",
    body: { loginId: name, pw: password },
  });
  localStorage.setItem("refreshToken", data.refreshToken);
  return data.accessToken;
}

export function loginTeacher(name, password) {
  return login(name, password);
}

export function loginStudent(name, password) {
  return login(name, password);
}

export async function refreshTokens(accessToken) {
  const data = await request(`${API}/users/refresh`, {
    method: "POST",
    token: accessToken,
    body: {
      refreshToken: localStorage.getItem("refreshToken"),
      accessToken,
    },
  });
  localStorage.setItem("refreshToken", data.refreshToken);
  return data.accessToken;
}
export function signupStudent(schoolNumber, loginId, password, confirmPassword) {
  return request(`${API}/students/join`, {
    method: "POST",
    body: {
      schoolNumber,
      loginId,
      pw: password,
      checkPw: confirmPassword,
    },
  });
}

export function getClassrooms() {
  return request(`${API}/classrooms`);
}
export function getReservations(classroomId, token) {
  const query = classroomId
      ? `?classroomId=${encodeURIComponent(classroomId)}`
      : "";
  return request(`${API}/reservation${query}`, { token });
}

export function getReservation(id, token) {
  return request(`${API}/reservation/${id}`, { token });
}

export function createReservation(reservation, token) {
  const { tableId, name, reason, startAt, endAt } = reservation;

  const periods = [];
  for (let p = startAt; p < endAt; p += 1) periods.push(p);

  return request(`${API}/reservation`, {
    method: "POST",
    token,
    body: {
      classroomId: String(tableId),
      names: name ?? [],
      reason,
      periods,
    },
  });
}
export function updateReservationStatus(id, status, token) {
  return request(`${API}/reservation/${id}/${status}`, {
    method: "PATCH",
    token,
  });
}

export function deleteReservation(id, token) {
  return request(`${API}/reservation/${id}`, {
    method: "DELETE",
    token,
  });
}