export const AUTH_TOKEN_STORAGE_KEY = "seminar-room-auth-token-v1";
export const AUTH_ROLE_STORAGE_KEY = "seminar-room-auth-role-v1";
export const LEGACY_TEACHER_TOKEN_STORAGE_KEY = "seminar-room-teacher-token-v1";

// 화면에서 학생과 선생님을 구분하는 역할 값이며 실제 권한 검사는 서버의 책임이다.
export const AUTH_ROLES = Object.freeze({
  STUDENT: "student",
  TEACHER: "teacher",
});

export const PERIODS = Object.freeze([
  { value: "8", label: "8교시" },
  { value: "9", label: "9교시" },
  { value: "10", label: "10교시" },
]);

export const FLOORS = Object.freeze([4, 3, 2]);

export const FALLBACK_CLASSROOMS = Object.freeze([
  { id: 401, name: "4-1", floor: 4, status: "EMPTY" },
  { id: 402, name: "4-2", floor: 4, status: "EMPTY" },
  { id: 403, name: "4-3", floor: 4, status: "EMPTY" },
  { id: 404, name: "4-4", floor: 4, status: "EMPTY" },
  { id: 301, name: "3-1", floor: 3, status: "EMPTY" },
  { id: 302, name: "3-2", floor: 3, status: "EMPTY" },
  { id: 303, name: "3-3", floor: 3, status: "EMPTY" },
  { id: 304, name: "3-4", floor: 3, status: "EMPTY" },
  { id: 201, name: "2-1", floor: 2, status: "EMPTY" },
  { id: 202, name: "2-2", floor: 2, status: "EMPTY" },
  { id: 203, name: "2-3", floor: 2, status: "EMPTY" },
  { id: 204, name: "2-4", floor: 2, status: "EMPTY" },
]);
