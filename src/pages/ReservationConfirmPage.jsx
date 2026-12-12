import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { normalizeKeypadPassword } from "../utils/normalizers";
import { getTodayLabel } from "../utils/roomStatus";
import Button from "../components/common/Button";
import FormMessage from "../components/common/FormMessage";
import LoginRequired from "../components/common/LoginRequired";
import PageFrame from "../components/common/PageFrame";
import StateMessage from "../components/common/StateMessage";

// 입력한 예약 내용을 확인하고 서버에 신청을 보내는 화면이다.
function ReservationConfirmPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isStudentAuthenticated } = useAuth();
  const { classrooms, classroomError, createReservation } = useSeminar();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const draft = location.state || {};
  // 선택한 방을 찾지 못하면 다른 방으로 바꾸지 않고 신청을 막는다.
  const room = classrooms.find(
    (item) => String(item.id) === String(draft.roomId),
  );
  const hasDraft = Boolean(draft.roomId && draft.reason);

  useDocumentTitle("예약 신청 확인 | 세미나실 예약");

  const submit = async () => {
    if (!room || !draft.reason) {
      setError("예약 정보를 다시 입력해 주세요.");
      return;
    }
    if (classroomError) {
      setError("서버의 공간 정보를 불러온 뒤에 신청할 수 있습니다.");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      const response = await createReservation({
        tableId: room.id,
        name: String(draft.participants || "")
          .split(/[,\n]+/)
          .map((value) => value.trim())
          .filter(Boolean),
        reason: draft.reason,
        startAt: Number(draft.period),
        endAt: Number(draft.period) + 1,
      });
      navigate("/reservations/complete", {
        replace: true,
        state: {
          room,
          period: draft.period,
          password: normalizeKeypadPassword(response),
        },
      });
    } catch (requestError) {
      setError(requestError.message || "예약 신청에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isStudentAuthenticated) {
    return (
      <PageFrame>
        <LoginRequired title="학생 로그인이 필요합니다" />
      </PageFrame>
    );
  }

  if (!hasDraft || !room) {
    return (
      <PageFrame>
        <StateMessage
          type="empty"
          action={
            <Button type="button" onClick={() => navigate("/reservations/new")}>
              예약 정보 입력하기
            </Button>
          }
        >
          확인할 예약 정보가 없습니다. 예약 정보를 다시 입력해 주세요.
        </StateMessage>
      </PageFrame>
    );
  }

  return (
    <PageFrame>
      <Link className="new-back-link" to="/reservations/new" state={draft}>
        ← 예약 정보 수정
      </Link>
      <section className="new-page-heading">
        <p className="eyebrow">Reservation review</p>
        <h2>신청 내용을 확인해 주세요</h2>
        <p>예약 정보가 맞는지 확인한 다음 신청을 완료하세요.</p>
      </section>
      <section
        className="review-card confirm-summary"
        aria-label="예약 신청 내용"
      >
        <div className="detail-title-row">
          <h3>예약 정보</h3>
          <span className="status-chip">제출 전 확인</span>
        </div>
        <div className="confirm-grid">
          <div>
            <span>예약 공간</span>
            <strong>
              {room.name}실 · {room.floorLabel}
            </strong>
          </div>
          <div>
            <span>예약 날짜</span>
            <strong>{getTodayLabel()}</strong>
          </div>
          <div>
            <span>이용 교시</span>
            <strong>{draft.period ? `${draft.period}교시` : "-"}</strong>
          </div>
          <div>
            <span>신청자</span>
            <strong>학생 계정</strong>
          </div>
          <div>
            <span>일행</span>
            <strong>{draft.participants || "예약자 본인"}</strong>
          </div>
          <div>
            <span>사용 사유</span>
            <strong>{draft.reason}</strong>
          </div>
        </div>
      </section>
      <p className="notice-box">
        신청 후에는 ‘승인 대기’ 상태가 됩니다. 담당 교사의 승인이 완료되어야
        사용할 수 있습니다.
      </p>
      <div className="form-actions">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate("/reservations/new", { state: draft })}
        >
          정보 수정
        </Button>
        <Button type="button" onClick={submit} disabled={isSubmitting}>
          {isSubmitting ? "신청 중..." : "예약 신청하기  →"}
        </Button>
      </div>
      <FormMessage type="error">{error}</FormMessage>
    </PageFrame>
  );
}

export default ReservationConfirmPage;
