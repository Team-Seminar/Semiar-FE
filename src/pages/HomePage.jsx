import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { PERIODS } from "../constants/seminar";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import "../css/Home.css";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import SiteHeader from "../components/common/SiteHeader";
import {
  findReservation,
  getRoomCapacity,
  getRoomStatus,
  getStatusLabel,
} from "../utils/roomStatus";

// 이용 방법과 주요 세미나실을 안내하는 첫 화면이다.
function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, accountType, logout } = useAuth();
  const { classrooms, reservations } = useSeminar();

  useDocumentTitle("세미나실 예약");

  const featuredRooms = useMemo(
    () => classrooms.filter((room) => room.floor === 4).slice(0, 3),
    [classrooms],
  );
  const availableCount = featuredRooms.filter((room) => {
    const reservation = findReservation(
      reservations,
      room.id,
      PERIODS[0].value,
    );
    return getRoomStatus(room, reservation) === "available";
  }).length;

  return (
    <div className="home">
      <SiteHeader
        eyebrow="Seminar"
        title="세미나실 예약"
        onLogout={logout}
        accountType={accountType}
        isAuthenticated={isAuthenticated}
      />

      <main className="container" id="main-content">
        <section className="hero" aria-labelledby="home-title">
          <div className="hero-text">
            <p className="home-label">세미나실 안내</p>
            <h2 className="hero-title" id="home-title">
              예약 가능한 공간을
              <br />
              빠르게 찾고 신청하세요
            </h2>
            <p className="hero-desc">
              층과 교시를 선택하면 현재 가능한 세미나실을 먼저 보여주고,
              예약 상태는 신청 후에도 계속 확인할 수 있습니다.
            </p>
            <div className="hero-actions">
              <Button type="button" onClick={() => navigate("/floors/4")}>
                세미나실 찾기
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  document
                    .getElementById("how-title")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                예약 이용 안내
              </Button>
            </div>
          </div>

          <aside
            className="home-status"
            aria-label="오늘 예약 상태"
          >
            <p className="status-title">오늘 예약 상태</p>
            <strong>{availableCount}개 세미나실</strong>
            <span>8~10교시 기준</span>
            <div className="status-list">
              <span data-status="available">사용 가능</span>
              <span data-status="pending">승인 대기</span>
              <span data-status="using">사용 중</span>
            </div>
          </aside>
        </section>

        <section className="home-section" aria-labelledby="how-title">
          <div className="home-heading">
            <h2 id="how-title">예약은 세 단계로 진행됩니다</h2>
            <p>공간 확인부터 신청 결과까지 간단하게 이어집니다.</p>
          </div>
          <div className="steps">
            {[
              [
                "1",
                "공간·시간 선택",
                "층과 교시를 고르면 가능한 공간을 바로 비교합니다.",
              ],
              [
                "2",
                "예약 정보 입력",
                "학번·이름·사용 사유를 확인하고 신청합니다.",
              ],
              [
                "3",
                "승인 상태 확인",
                "선생님 승인 전후 상태를 내 예약에서 확인합니다.",
              ],
            ].map(([number, title, description]) => (
              <article className="step" key={number}>
                <span className="step-no">{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="home-section" aria-labelledby="rooms-title">
          <div className="home-heading">
            <h2 id="rooms-title">오늘의 공간 현황</h2>
          </div>
          <div className="home-rooms">
            {featuredRooms.map((room) => {
              const reservation = findReservation(
                reservations,
                room.id,
                PERIODS[0].value,
              );
              const status = getRoomStatus(room, reservation);
              return (
                <article className="home-room" key={room.id}>
                  <div className="home-room-head">
                    <h3>{room.name}실</h3>
                    <span className="home-state" data-status={status}>
                      {getStatusLabel(status)}
                    </span>
                  </div>
                  <div className="home-room-facts">
                    <div>
                      <span>수용 인원</span>
                      <strong>{getRoomCapacity(room)}명</strong>
                    </div>
                    <div>
                      <span>운영 교시</span>
                      <strong>8 · 9 · 10교시</strong>
                    </div>
                  </div>
                  <div className="home-room-divider" />
                  <Button
                    type="button"
                    className="home-room-link"
                    onClick={() => navigate(`/floors/${room.floor}/rooms/${room.id}`)}
                  >
                    상세 보기 <span aria-hidden="true">→</span>
                  </Button>
                </article>
              );
            })}
          </div>
        </section>
      </main>

    </div>
  );
}

export default HomePage;
