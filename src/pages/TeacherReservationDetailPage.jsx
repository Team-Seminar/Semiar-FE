import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getReservationStatusLabel } from "../utils/roomStatus";
import Button from "../components/common/Button";
import FormMessage from "../components/common/FormMessage";
import LoginRequired from "../components/common/LoginRequired";
import PageFrame from "../components/common/PageFrame";
import StateMessage from "../components/common/StateMessage";

const APPROVED = "ALLOW";
const REJECTED = "REFUSE";

// 선생님이 예약 한 건을 확인하고 승인·거절하는 화면이다.
function TeacherReservationDetailPage() {
  const navigate = useNavigate();
  const { reservationId } = useParams();
  const { isTeacherAuthenticated } = useAuth();
  const { reservations, isLoading, updateReservationStatus } = useSeminar();
  const reservation = reservations.find(
    (item) => String(item.id) === String(reservationId),
  );
  const [pendingStatus, setPendingStatus] = useState("");
  const [error, setError] = useState("");
  const isBusy = Boolean(pendingStatus);

  useDocumentTitle("예약 상세 | 교사 관리");

  // 처리 중에는 다시 요청하지 않도록 막고 결과를 반영하는 처리이다.
  const update = async (status) => {
    if (isBusy) return;
    setPendingStatus(status);
    setError("");
    try {
      await updateReservationStatus(reservation.id, status);
      navigate("/teacher");
    } catch (requestError) {
      setError(requestError.message || "상태 변경에 실패했습니다.");
    } finally {
      setPendingStatus("");
    }
  };

  return (
    <PageFrame
      eyebrow="Teacher"
      title="교사 관리"
      teacherMode
      authMode="teacher"
    >
      {!isTeacherAuthenticated ? (
        <LoginRequired role="teacher" />
      ) : isLoading && !reservation ? (
        <StateMessage type="loading">예약 정보를 불러오는 중입니다.</StateMessage>
      ) : !reservation ? (
        <StateMessage type="empty">예약 정보를 찾을 수 없습니다.</StateMessage>
      ) : (
        <section className="review-card">
          <div className="detail-title-row">
            <h2>예약 상세</h2>
            <span className="status-chip" data-status={reservation.status}>
              {getReservationStatusLabel(reservation.status)}
            </span>
          </div>
          <dl className="summary-list">
            <dt>신청 학생</dt>
            <dd>{reservation.name || "학생"}</dd>
            <dt>공간</dt>
            <dd>
              {reservation.classroom?.floorLabel} {reservation.classroom?.name}
              실
            </dd>
            <dt>사용 교시</dt>
            <dd>{reservation.time}교시</dd>
            <dt>사용 사유</dt>
            <dd>{reservation.reason || "-"}</dd>
          </dl>
          {reservation.status === "READY" ? (
            <div className="form-actions">
              <Button onClick={() => update(APPROVED)} disabled={isBusy}>
                {pendingStatus === APPROVED ? "승인 중..." : "승인하기"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => update(REJECTED)}
                disabled={isBusy}
              >
                {pendingStatus === REJECTED ? "거절 중..." : "거절하기"}
              </Button>
            </div>
          ) : (
            <p className="notice-box">
              이미 {getReservationStatusLabel(reservation.status)} 처리된
              예약입니다.
            </p>
          )}
          <FormMessage type="error">{error}</FormMessage>
        </section>
      )}
    </PageFrame>
  );
}

export default TeacherReservationDetailPage;
