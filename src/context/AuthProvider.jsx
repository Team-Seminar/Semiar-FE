import { useCallback, useMemo, useState } from "react";
import {
  AUTH_ROLES,
  AUTH_ROLE_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
  LEGACY_TEACHER_TOKEN_STORAGE_KEY,
} from "../constants/seminar";
import {
  loginStudent as loginStudentRequest,
  loginTeacher as loginTeacherRequest,
  signupStudent as signupStudentRequest,
} from "../services/seminarApi";
import AuthContext from "./AuthContext";

// 현재 저장 키와 구버전 선생님 토큰에서 로그인 상태를 복원하는 함수이다.
function readStoredSession() {
  if (typeof window === "undefined") {
    return { token: null, accountType: null };
  }

  const storedToken = window.localStorage.getItem(
    AUTH_TOKEN_STORAGE_KEY,
  );
  const legacyTeacherToken = window.localStorage.getItem(
    LEGACY_TEACHER_TOKEN_STORAGE_KEY,
  );
  const storedRole = window.localStorage.getItem(
    AUTH_ROLE_STORAGE_KEY,
  );
  const isKnownRole = Object.values(AUTH_ROLES).includes(storedRole);

  let accountType = null;

  if (isKnownRole) accountType = storedRole;
  if (!isKnownRole && legacyTeacherToken) {
    accountType = AUTH_ROLES.TEACHER;
  }

  const token = storedToken || legacyTeacherToken;

  // 토큰과 역할 중 하나라도 없으면 화면 권한을 판단할 수 없으므로 로그아웃 상태로 본다.
  if (!token || !accountType) {
    return { token: null, accountType: null };
  }

  return { token, accountType };
}

// 학생·선생님 로그인 상태와 인증 기능을 앱 전체에 제공하는 컴포넌트이다.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // 토큰과 역할을 저장하고 공유 로그인 상태를 갱신하는 처리이다.
  const storeSession = useCallback((token, accountType) => {
    const nextSession = { token, accountType };

    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    window.localStorage.setItem(AUTH_ROLE_STORAGE_KEY, accountType);
    window.localStorage.removeItem(LEGACY_TEACHER_TOKEN_STORAGE_KEY);
    setSession(nextSession);

    return token;
  }, []);

  // 아이디의 공백을 제거하고 비밀번호 원문으로 인증하는 공통 처리이다.
  const authenticate = useCallback(
    async (request, accountType, userName, password) => {
      const loginId = userName.trim();

      if (!loginId || !password) {
        throw new Error("로그인 아이디와 비밀번호를 모두 입력해 주세요.");
      }

      setIsAuthenticating(true);

      try {
        const token = await request(loginId, password);
        return storeSession(token, accountType);
      } finally {
        setIsAuthenticating(false);
      }
    },
    [storeSession],
  );

  const loginTeacher = useCallback(
    (name, password) =>
      authenticate(
        loginTeacherRequest,
        AUTH_ROLES.TEACHER,
        name,
        password,
      ),
    [authenticate],
  );

  const loginStudent = useCallback(
    (name, password) =>
      authenticate(
        loginStudentRequest,
        AUTH_ROLES.STUDENT,
        name,
        password,
      ),
    [authenticate],
  );

  // 회원가입 후 학생 로그인까지 이어서 예약용 토큰을 저장하는 처리이다.
  const signupStudent = useCallback(
    async (schoolNumber, loginId, password, confirmPassword) => {
      const normalizedSchoolNumber = schoolNumber.trim();
      const normalizedLoginId = loginId.trim();

      if (!/^\d{4}$/.test(normalizedSchoolNumber)) {
        throw new Error("학번은 숫자 4자리로 입력해 주세요.");
      }

      if (!normalizedLoginId || !password) {
        throw new Error("로그인 아이디와 비밀번호를 모두 입력해 주세요.");
      }

      if (password !== confirmPassword) {
        throw new Error("비밀번호가 서로 다릅니다. 다시 확인해 주세요.");
      }

      setIsAuthenticating(true);

      try {
        await signupStudentRequest(
          normalizedSchoolNumber,
          normalizedLoginId,
          password,
          confirmPassword,
        );
        const token = await loginStudentRequest(
          normalizedLoginId,
          password,
        );
        return storeSession(token, AUTH_ROLES.STUDENT);
      } finally {
        setIsAuthenticating(false);
      }
    },
    [storeSession],
  );

  const logout = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(AUTH_ROLE_STORAGE_KEY);
      window.localStorage.removeItem(
        LEGACY_TEACHER_TOKEN_STORAGE_KEY,
      );
    }

    setSession({ token: null, accountType: null });
  }, []);

  const { token, accountType } = session;

  const value = useMemo(() => {
    const isAuthenticated = Boolean(token);

    return {
      token,
      accountType,
      isAuthenticated,
      isStudentAuthenticated:
        isAuthenticated && accountType === AUTH_ROLES.STUDENT,
      isTeacherAuthenticated:
        isAuthenticated && accountType === AUTH_ROLES.TEACHER,
      isAuthenticating,
      loginTeacher,
      loginStudent,
      signupStudent,
      logout,
    };
  }, [
    token,
    accountType,
    isAuthenticating,
    loginTeacher,
    loginStudent,
    signupStudent,
    logout,
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
