import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FALLBACK_CLASSROOMS } from "../constants/seminar";
import {
  createReservation as createReservationRequest,
  deleteReservation as deleteReservationRequest,
  getClassrooms,
  getReservations,
  updateReservationStatus as updateStatusRequest,
} from "../services/seminarApi";
import {
  normalizeClassroomList,
  normalizeReservationList,
} from "../utils/normalizers";
import { useAuth } from "./AuthContext";
import SeminarContext from "./SeminarContext";

const fallbackClassrooms = normalizeClassroomList(FALLBACK_CLASSROOMS);

function getRequestError(result, label) {
  if (result.status !== "rejected") return "";
  const message =
    result.reason instanceof Error
      ? result.reason.message
      : "알 수 없는 오류가 발생했습니다.";
  return `${label}: ${message}`;
}

function hasUnauthorizedError(results) {
  return results.some(
    (result) =>
      result.status === "rejected" && result.reason?.status === 401,
  );
}

// 교실·예약 데이터와 예약 관리 기능을 앱 전체에 제공하는 컴포넌트이다.
export function SeminarProvider({ children }) {
  const { token, logout } = useAuth();
  const [classrooms, setClassrooms] = useState(fallbackClassrooms);
  const [reservations, setReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [classroomError, setClassroomError] = useState("");
  const [reservationError, setReservationError] = useState("");
  const latestRequestId = useRef(0);

  // 교실과 예약을 함께 조회하고 가장 최근 요청의 결과만 반영하는 갱신 처리이다.
  const refreshData = useCallback(async () => {
    const requestId = latestRequestId.current + 1;
    latestRequestId.current = requestId;
    setIsLoading(true);
    setClassroomError("");
    setReservationError("");

    const [classroomResult, reservationResult] =
      await Promise.allSettled([
        getClassrooms(),
        getReservations(undefined, token),
      ]);

    if (requestId !== latestRequestId.current) return;

    const nextClassrooms =
      classroomResult.status === "fulfilled"
        ? normalizeClassroomList(classroomResult.value)
        : fallbackClassrooms;
    const nextReservations =
      reservationResult.status === "fulfilled"
        ? normalizeReservationList(
            reservationResult.value,
            nextClassrooms,
          )
        : [];

    setClassrooms(nextClassrooms);
    setReservations(nextReservations);
    setClassroomError(
      getRequestError(classroomResult, "교실 정보"),
    );
    setReservationError(
      getRequestError(reservationResult, "예약 정보"),
    );
    setIsLoading(false);

    if (hasUnauthorizedError([classroomResult, reservationResult])) {
      logout();
    }
  }, [logout]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      void refreshData();
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      latestRequestId.current += 1;
    };
  }, [refreshData]);

  // 인증 만료 응답을 받으면 로그아웃하는 처리이다.
  const logoutOnUnauthorized = useCallback(
    (requestError) => {
      if (requestError?.status === 401) logout();
    },
    [logout],
  );

  // 예약 생성 결과를 먼저 반환하고 목록을 별도로 갱신하는 신청 처리이다.
  const createReservation = useCallback(
    async (reservation) => {
      try {
        const response = await createReservationRequest(
          reservation,
          token,
        );

        void refreshData();
        return response;
      } catch (requestError) {
        logoutOnUnauthorized(requestError);
        throw requestError;
      }
    },
    [token, refreshData, logoutOnUnauthorized],
  );

  // 예약 승인·거절 결과를 반영하고 목록을 다시 조회하는 처리이다.
  const updateReservationStatus = useCallback(
    async (id, status) => {
      try {
        const response = await updateStatusRequest(
          id,
          status,
          token,
        );
        await refreshData();
        return response;
      } catch (requestError) {
        logoutOnUnauthorized(requestError);
        throw requestError;
      }
    },
    [token, refreshData, logoutOnUnauthorized],
  );

  // 예약을 삭제하고 남은 예약 목록을 다시 조회하는 처리이다.
  const deleteReservation = useCallback(
    async (id) => {
      try {
        const response = await deleteReservationRequest(id, token);
        await refreshData();
        return response;
      } catch (requestError) {
        logoutOnUnauthorized(requestError);
        throw requestError;
      }
    },
    [token, refreshData, logoutOnUnauthorized],
  );

  const value = useMemo(
    () => ({
      classrooms,
      reservations,
      isLoading,
      classroomError,
      reservationError,
      error: classroomError || reservationError,
      createReservation,
      updateReservationStatus,
      deleteReservation,
    }),
    [
      classrooms,
      reservations,
      isLoading,
      classroomError,
      reservationError,
      createReservation,
      updateReservationStatus,
      deleteReservation,
    ],
  );

  return (
    <SeminarContext.Provider value={value}>
      {children}
    </SeminarContext.Provider>
  );
}
