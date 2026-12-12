import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import "../css/Reservations.css";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import SiteHeader from "../components/common/SiteHeader";
import StateMessage from "../components/common/StateMessage";
import { getReservationStatusLabel } from "../utils/roomStatus";

// 학생의 예약 내역과 승인 상태를 확인하는 화면이다.
function MyReservationsPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isStudentAuthenticated, accountType, logout } = useAuth();
  const { reservations, isLoading, reservationError } = useSeminar();

  useDocumentTitle("내 예약 | 세미나실 예약");

  return (
    <div className="my-page">
      <SiteHeader
        eyebrow="Seminar"
        title="세미나실 예약"
        onLogout={logout}
        accountType={accountType}
        isAuthenticated={isAuthenticated}
      />

      <main className="container my-content" id="main-content">
        <header className="my-header">
          <p>My reservations</p>
          <h2>내 예약</h2>
          <span>신청한 세미나실의 승인 상태와 이용 시간을 확인하세요.</span>
        </header>

        {!isStudentAuthenticated ? (
          <StateMessage
            type="empty"
            action={
              <Button type="button" onClick={() => navigate("/login?role=student")}>
                학생 로그인
              </Button>
            }
          >
            {isAuthenticated
              ? "학생 계정으로 로그인하면 내 예약을 확인할 수 있습니다."
              : "내 예약은 학생 로그인 후 확인할 수 있습니다."}
          </StateMessage>
        ) : (
          <section className="my-list" aria-live="polite">
            {isLoading && <StateMessage>예약 정보를 불러오는 중입니다.</StateMessage>}
            {!isLoading && reservationError && (
              <StateMessage type="error">예약 정보를 불러오지 못했습니다.</StateMessage>
            )}
            {!isLoading && !reservationError && reservations.length === 0 && (
              <StateMessage type="empty">
                아직 신청한 예약이 없습니다. 세미나실을 찾아 신청해 보세요.
              </StateMessage>
            )}
            {!isLoading && !reservationError && reservations.map((reservation) => (
              <Link className="my-card" key={reservation.id} to={`/reservations/${reservation.id}`}>
                <div>
                  <strong>{reservation.classroom?.name || "세미나실"}실</strong>
                  <span>{reservation.classroom?.floorLabel} · {reservation.time}교시</span>
                  <p>{reservation.reason || "사용 사유가 입력되지 않았습니다."}</p>
                </div>
                <span className="my-status" data-status={reservation.status}>
                  {getReservationStatusLabel(reservation.status)}
                </span>
              </Link>
            ))}
          </section>
        )}
      </main>

    </div>
  );
}

export default MyReservationsPage;
