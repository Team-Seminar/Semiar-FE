import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getReservationStatusLabel } from "../utils/roomStatus";
import Button from "../components/common/Button";
import LoginRequired from "../components/common/LoginRequired";
import PageFrame from "../components/common/PageFrame";
import StateMessage from "../components/common/StateMessage";

// 학생이 예약 한 건의 신청 정보와 승인 상태를 확인하는 화면이다.
function ReservationDetailPage() {
  const navigate = useNavigate();
  const { reservationId } = useParams();
  const { isStudentAuthenticated } = useAuth();
  const { reservations, isLoading } = useSeminar();
  const reservation = reservations.find(
    (item) => String(item.id) === String(reservationId),
  );
  const status = reservation?.status || "READY";

  useDocumentTitle("예약 상세 | 세미나실 예약");

  if (!isStudentAuthenticated) {
    return (
      <PageFrame>
        <LoginRequired title="학생 로그인이 필요합니다">
          예약 상세는 학생 로그인 후 확인할 수 있습니다.
        </LoginRequired>
      </PageFrame>
    );
  }

  return (
    <PageFrame>
      <section className="new-page-heading">
        <p className="eyebrow">My reservation</p>
        <h2>예약 상세</h2>
        <p>신청 정보와 승인 상태를 확인하세요.</p>
      </section>
      {isLoading && !reservation ? (
        <StateMessage type="loading">예약 정보를 불러오는 중입니다.</StateMessage>
      ) : !reservation ? (
        <StateMessage
          type="empty"
          action={
            <Button onClick={() => navigate("/reservations")}>
              내 예약으로
            </Button>
          }
        >
          예약 정보를 찾을 수 없습니다.
        </StateMessage>
      ) : (
        <section className="review-card">
          <div className="detail-title-row">
            <h3>{reservation.classroom?.name || "세미나실"}실</h3>
            <span className="status-chip" data-status={status}>
              {getReservationStatusLabel(status)}
            </span>
          </div>
          <dl className="summary-list">
            <dt>신청 학생</dt>
            <dd>{reservation.name || "학생"}</dd>
            <dt>시간</dt>
            <dd>{reservation.time}교시</dd>
            <dt>사용 사유</dt>
            <dd>{reservation.reason || "-"}</dd>
            {reservation.password && (
                <>
                  <dt>인증번호</dt>
                  <dd className="reservation-password">{reservation.password}</dd>
                </>
            )}
          </dl>
          {status === "REFUSE" && (
            <p className="notice-box danger">
              신청이 거절되었습니다. 사유를 확인한 뒤 다시 신청해 주세요.
            </p>
          )}
          <Button variant="secondary" onClick={() => navigate("/reservations")}>
            내 예약 목록
          </Button>
        </section>
      )}
    </PageFrame>
  );
}

export default ReservationDetailPage;
