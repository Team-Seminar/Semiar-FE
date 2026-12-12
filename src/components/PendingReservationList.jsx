import "../css/Teacher.css";
import Button from "./common/Button";
import StateMessage from "./common/StateMessage";

// 승인 대기 예약의 검토와 삭제를 제공하는 목록이다.
function PendingReservationList({
  reservations,
  isLoading,
  error,
  onReview,
  onDelete,
  onLogout,
}) {
  const pendingReservations = reservations.filter(
    (reservation) => reservation.status === "READY",
  );

  return (
    <section className="teacher-panel" aria-labelledby="teacher-inbox-title">
      <div className="teacher-header">
        <div>
          <p className="teacher-label">Teacher Inbox</p>
          <h2 className="teacher-title" id="teacher-inbox-title">
            예약 신청 관리
          </h2>
        </div>
        <Button
          variant="secondary"
          type="button"
          onClick={onLogout}
        >
          로그아웃
        </Button>
      </div>

      <div className="requests" aria-live="polite">
        {isLoading && <StateMessage>예약 신청을 불러오는 중입니다.</StateMessage>}

        {!isLoading && error && (
          <StateMessage type="error">{error}</StateMessage>
        )}

        {!isLoading && !error && pendingReservations.length === 0 && (
          <StateMessage type="empty">
            아직 승인 대기 중인 예약이 없습니다.
          </StateMessage>
        )}

        {!isLoading &&
          !error &&
          pendingReservations.map((reservation) => (
            <article className="request" key={reservation.id}>
              <strong className="request-state">승인 대기</strong>
              <p className="request-text">
                {reservation.name}님이 {reservation.time}교시에{" "}
                {reservation.classroom.floorLabel}{" "}
                {reservation.classroom.name}실 사용을 신청했습니다. 사유는 ‘
                {reservation.reason}’입니다.
              </p>
              <small className="request-id">
                예약 ID {reservation.id}
              </small>
              <div className="request-actions">
                <Button
                  type="button"
                  onClick={() => onReview(reservation)}
                >
                  예약 검토
                </Button>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => onDelete(reservation)}
                >
                  예약 삭제
                </Button>
              </div>
            </article>
          ))}
      </div>
    </section>
  );
}

export default PendingReservationList;
