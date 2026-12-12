import { createContext, useContext } from "react";

const SeminarContext = createContext(undefined);
SeminarContext.displayName = "SeminarContext";

// 하위 컴포넌트에서 교실·예약 데이터와 관리 함수를 사용하는 연결 함수이다.
export function useSeminar() {
  const value = useContext(SeminarContext);

  if (!value) {
    throw new Error("useSeminar는 SeminarProvider 안에서 사용해야 합니다.");
  }

  return value;
}

export default SeminarContext;
