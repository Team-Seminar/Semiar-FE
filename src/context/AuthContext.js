import { createContext, useContext } from "react";

const AuthContext = createContext(undefined);
AuthContext.displayName = "AuthContext";

// 하위 컴포넌트에서 로그인 상태와 인증 함수를 사용하는 연결 함수이다.
export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth는 AuthProvider 안에서 사용해야 합니다.");
  }

  return value;
}

export default AuthContext;
