import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PERIODS } from "../constants/seminar";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import "../css/Detail.css";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import NotFoundPage from "./NotFoundPage";
import SiteHeader from "../components/common/SiteHeader";
import StateMessage from "../components/common/StateMessage";
import {
  findReservation,
  getRoomCapacity,
  getRoomDisplayName,
  getRoomStatus,
  getStatusLabel,
  getTodayLabel,
} from "../utils/roomStatus";

// 세미나실 정보와 교시별 예약 가능 여부를 확인하고 신청하는 화면이다.
function SpaceDetailPage() {
  const { floor: floorParam, roomId } = useParams();
  const navigate = useNavigate();
  const floor = Number(floorParam);
  const { isAuthenticated, isStudentAuthenticated, accountType, logout } = useAuth();
  const { classrooms, reservations, classroomError } = useSeminar();
  const [selectedPeriod, setSelectedPeriod] = useState(PERIODS[0].value);

  const room = classrooms.find((item) => String(item.id) === String(roomId));

  useDocumentTitle(room ? `${room.name}실 상세 | 세미나실 예약` : "페이지를 찾을 수 없습니다");

  if (!room || room.floor !== floor) return <NotFoundPage />;

  const reservation = findReservation(reservations, room.id, selectedPeriod);
  const status = getRoomStatus(room, reservation);
  const displayName = getRoomDisplayName(room.name);
  const capacity = getRoomCapacity(room);
  const canReserve = status === "available" && !classroomError;

  const openReservation = () => {
    if (!isStudentAuthenticated) {
      navigate("/login?role=student");
      return;
    }
    navigate("/reservations/new", {
      state: { roomId: room.id, period: selectedPeriod },
    });
  };

  return (
    <div className="detail">
      <SiteHeader
        eyebrow="Seminar"
        title="세미나실 예약"
        onLogout={logout}
        accountType={accountType}
        isAuthenticated={isAuthenticated}
      />

      <main className="container" id="main-content">
        <Link className="back-link" to={`/floors/${floor}`}>
          ← 세미나실 목록
        </Link>

        <header className="detail-header">
          <div>
            <div className="detail-title">
              <h2>{displayName}</h2>
              <span className="detail-state" data-status={status}>
                {getStatusLabel(status)}
              </span>
            </div>
            <p>{getTodayLabel()} · {floor}층 · 정원 {capacity}명</p>
          </div>
        </header>

        <section className="detail-grid" aria-label="세미나실 상세 정보">
          <article className="detail-info">
            <h3>이용 가능 교시</h3>
            <p>예약 가능한 시간만 선택할 수 있습니다.</p>
            <div className="periods">
              {PERIODS.map((period) => (
                <Button
                  type="button"
                  key={period.value}
                  className="period-button"
                  data-active={selectedPeriod === period.value}
                  onClick={() => setSelectedPeriod(period.value)}
                >
                  <span>{period.label}</span>
                  <small>
                    {selectedPeriod === period.value
                      ? "선택됨"
                      : getRoomStatus(room, findReservation(reservations, room.id, period.value)) === "available"
                        ? "예약 가능"
                        : "예약 불가"}
                  </small>
                </Button>
              ))}
            </div>
            <div className="detail-room-copy">
              <h4>공간 안내</h4>
              <p>팀 프로젝트, 발표 연습 등 소규모 활동을 위한 세미나실입니다.</p>
            </div>
          </article>

          <article className="detail-summary">
            <h3>예약 요약</h3>
            <dl>
              <dt>공간</dt>
              <dd>{displayName}</dd>
              <dt>선택 교시</dt>
              <dd>{selectedPeriod}교시</dd>
            </dl>
            {classroomError && (
              <StateMessage type="error">
                서버에서 공간 정보를 불러오지 못해 지금은 신청할 수 없습니다.
              </StateMessage>
            )}
            <Button type="button" onClick={openReservation} disabled={!canReserve}>
              {canReserve ? "선택한 시간으로 신청하기" : "예약할 수 없는 시간"}
            </Button>
          </article>
        </section>

        <section className="detail-notes" aria-label="이용 전 확인">
          <h3>이용 전 확인</h3>
          <div className="detail-notes-grid">
            <article><strong>중복 예약 방지</strong><p>같은 시간·같은 공간에 기존 예약이 있으면 신청할 수 없습니다.</p></article>
            <article><strong>승인 후 사용</strong><p>예약은 선생님 승인이 완료되어야 실제 사용이 가능합니다.</p></article>
            <article><strong>금요일 시간</strong><p>금요일은 6~10교시까지 예약할 수 있습니다.</p></article>
          </div>
        </section>
      </main>

    </div>
  );
}

export default SpaceDetailPage;
