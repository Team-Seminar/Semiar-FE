import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getReservationStatusLabel } from "../utils/roomStatus";
import Button from "../components/common/Button";
import LoginRequired from "../components/common/LoginRequired";
import PageFrame from "../components/common/PageFrame";
import StateMessage from "../components/common/StateMessage";

// 학생의 예약 현황 요약과 최근 예약을 보여 주는 화면이다.
function StudentDashboardPage() {
  const navigate = useNavigate();
  const { isStudentAuthenticated } = useAuth();
  const { reservations, classrooms } = useSeminar();
  const studentReservations = reservations.slice(0, 3);
  const countByStatus = (status) =>
    reservations.filter((item) => item.status === status).length;

  useDocumentTitle("학생 홈 | 세미나실 예약");

  return (
    <PageFrame eyebrow="Student" title="학생 홈">
      {!isStudentAuthenticated ? (
        <LoginRequired
          eyebrow="Student home"
          title="학생 계정으로 로그인해 주세요"
        >
          예약 현황과 신청 내역을 확인할 수 있습니다.
        </LoginRequired>
      ) : (
        <>
          <section className="new-page-heading">
            <p className="eyebrow">Student dashboard</p>
            <h2>안녕하세요, 학생님</h2>
            <p>예약 가능한 공간과 내 신청 상태를 확인하세요.</p>
          </section>
          <div className="metric-grid">
            <article>
              <span>승인 대기</span>
              <strong>{countByStatus("READY")}건</strong>
            </article>
            <article>
              <span>승인 완료</span>
              <strong>{countByStatus("ALLOW")}건</strong>
            </article>
            <article>
              <span>거절된 예약</span>
              <strong>{countByStatus("REFUSE")}건</strong>
            </article>
            <article>
              <span>예약 가능 공간</span>
              <strong>{classrooms.length}실</strong>
            </article>
          </div>
          <section className="dashboard-section">
            <div className="section-row">
              <div>
                <p className="eyebrow">Recent reservations</p>
                <h3>최근 예약</h3>
              </div>
              <Link to="/reservations">전체 보기</Link>
            </div>
            {studentReservations.length === 0 ? (
              <StateMessage type="empty">
                아직 예약 신청이 없습니다.
              </StateMessage>
            ) : (
              <div className="dashboard-list">
                {studentReservations.map((reservation) => (
                  <Link
                    key={reservation.id}
                    to={`/reservations/${reservation.id}`}
                    className="dashboard-row"
                  >
                    <span>
                      <strong>
                        {reservation.classroom?.name || "세미나실"}실
                      </strong>
                      <small>
                        {reservation.time}교시 ·{" "}
                        {reservation.reason || "사용 사유 없음"}
                      </small>
                    </span>
                    <b data-status={reservation.status}>
                      {getReservationStatusLabel(reservation.status)}
                    </b>
                  </Link>
                ))}
              </div>
            )}
          </section>
          <section className="dashboard-cta">
            <div>
              <h3>원하는 공간을 찾아볼까요?</h3>
              <p>
                층과 교시를 선택하면 현재 가능한 세미나실을 비교할 수 있습니다.
              </p>
            </div>
            <Button onClick={() => navigate("/floors/4")}>세미나실 찾기</Button>
          </section>
        </>
      )}
    </PageFrame>
  );
}

export default StudentDashboardPage;
