import { useState } from "react";
import "../css/Teacher.css";
import Button from "./common/Button";
import Dialog from "./common/Dialog";
import FormMessage from "./common/FormMessage";

const APPROVED = "ALLOW";
const REJECTED = "REFUSE";

// 신청 내용을 확인하고 승인 또는 거절을 요청하는 팝업이다.
function ReservationReviewDialog({ reservation, onClose, onUpdate }) {
  const [pendingStatus, setPendingStatus] = useState("");
  const [error, setError] = useState("");

  if (!reservation) return null;

  const updateStatus = async (status) => {
    setPendingStatus(status);
    setError("");

    try {
      await onUpdate(reservation.id, status);
      onClose();
    } catch (requestError) {
      setError(
        requestError.message ||
          `${status === APPROVED ? "승인" : "거절"} 처리에 실패했습니다.`,
      );
    } finally {
      setPendingStatus("");
    }
  };

  const isBusy = Boolean(pendingStatus);
  const approveReservation = () => updateStatus(APPROVED);
  const rejectReservation = () => updateStatus(REJECTED);

  return (
    <Dialog
      onClose={onClose}
      eyebrow="Reservation Review"
      title="예약 검토"
      isBusy={isBusy}
    >
      <dl className="review-info">
        <dt>신청 학생</dt>
        <dd>{reservation.name}</dd>
        <dt>장소/시간</dt>
        <dd>
          {reservation.classroom.floorLabel} {reservation.classroom.name}실 /{" "}
          {reservation.time}교시
        </dd>
        <dt>학생 사유</dt>
        <dd className="review-reason">{reservation.reason}</dd>
      </dl>

      <div className="review-actions">
        <Button
          type="button"
          onClick={approveReservation}
          disabled={isBusy}
        >
          {pendingStatus === APPROVED ? "승인 중..." : "승인하기"}
        </Button>

        <Button
          type="button"
          onClick={rejectReservation}
          disabled={isBusy}
        >
          {pendingStatus === REJECTED ? "거절 중..." : "예약 거절"}
        </Button>

        <FormMessage type="error">{error}</FormMessage>
      </div>
    </Dialog>
  );
}

export default ReservationReviewDialog;
