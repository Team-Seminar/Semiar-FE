import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FLOORS, PERIODS } from "../constants/seminar";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import "../css/Page.css";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import FloorSection from "../components/FloorSection";
import NotFoundPage from "./NotFoundPage";
import SiteHeader from "../components/common/SiteHeader";
import StateMessage from "../components/common/StateMessage";

// 학생이 층과 교시별 세미나실을 조회하고 예약하는 화면이다.
function StudentReservationPage() {
  const { floor: floorParam } = useParams();
  const navigate = useNavigate();
  const floor = Number(floorParam);
  const isValidFloor = FLOORS.includes(floor);
  const {
    isAuthenticated,
    accountType,
    logout,
  } = useAuth();
  const {
    classrooms,
    reservations,
    isLoading,
    classroomError,
    reservationError,
  } = useSeminar();
  
  const [selectedPeriod, setSelectedPeriod] = useState(PERIODS[0].value);

  useDocumentTitle(
    isValidFloor
      ? `${floor}층 학생 예약 | 세미나실 예약`
      : "페이지를 찾을 수 없습니다",
  );

  const rooms = classrooms
    .filter((room) => room.floor === floor)
    .sort((first, second) =>
      String(first.name).localeCompare(String(second.name), "ko-KR", {
        numeric: true,
      }),
    );

  const orderedFloors = [...FLOORS].sort(
    (first, second) => first - second,
  );

  if (!isValidFloor) {
    return <NotFoundPage />;
  }

  return (
    <div className="page">
      <SiteHeader
        eyebrow="Seminar"
        title="세미나실 예약"
        onLogout={logout}
        accountType={accountType}
        isAuthenticated={isAuthenticated}
        authMode="roles"
      />

      <main className="container" id="main-content">
        <section className="room-view">
          <section className="page-header" aria-label="세미나실 탐색 안내">
            <div className="page-head">
              <p className="page-label">세미나실 안내</p>
              <h2 className="page-title">세미나실 찾기</h2>
              <p className="page-desc">
                층과 교시를 선택하면 조건에 맞는 공간만 남겨 비교가 쉬워집니다.
              </p>
            </div>
          </section>

          <section className="filters" aria-label="층과 교시 선택">
            <article className="filter-box">
              <div className="filter-head">
                <p className="filter-label">현재 조회</p>
                <strong className="filter-current">
                  {floor}층 · {selectedPeriod}교시
                </strong>
              </div>

              <div className="filter-groups">
              <div className="filter-group">
                <span className="filter-title">층</span>
                <div className="filter-options">
                  {orderedFloors.map((floorOption) => (
                    <Button
                      key={floorOption}
                      className="filter-button"
                      type="button"
                      aria-current={
                        floorOption === floor ? "page" : undefined
                      }
                      aria-label={`${floorOption}층`}
                      data-active={floorOption === floor}
                      onClick={() => navigate(`/floors/${floorOption}`)}
                    >
                      {floorOption}층
                    </Button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <span className="filter-title">교시</span>
                <div className="filter-options">
                  {PERIODS.map((period) => (
                    <Button
                      key={period.value}
                      className="filter-button"
                      type="button"
                      aria-pressed={
                        period.value === selectedPeriod
                      }
                      aria-label={`${period.label} 선택`}
                      data-active={period.value === selectedPeriod}
                      onClick={() => setSelectedPeriod(period.value)}
                    >
                      {period.label}
                    </Button>
                  ))}
                </div>
              </div>
              </div>
            </article>
          </section>

          <section
            className="room-list"
            aria-label={`${floor}층 세미나실 목록`}
            aria-busy={isLoading}
            aria-live="polite"
          >
          {isLoading && (
            <StateMessage type="loading">
              교실 정보를 불러오는 중입니다.
            </StateMessage>
          )}

          {!isLoading && classroomError && (
            <StateMessage type="error">
              현재 서버에 연결할 수 없어 임시 교실 정보를 표시합니다.
            </StateMessage>
          )}

          {!isLoading && reservationError && (
            <StateMessage type="error">
              현재 예약 상태를 불러오지 못했습니다. 중복 신청 여부는
              서버에서 최종 확인합니다.
            </StateMessage>
          )}

          {!isLoading && rooms.length === 0 && (
            <StateMessage type="empty">
              표시할 세미나실이 없습니다.
            </StateMessage>
          )}

          {!isLoading && rooms.length > 0 && (
            <>
              <FloorSection
                floor={floor}
                rooms={rooms}
                reservations={reservations}
                selectedPeriod={selectedPeriod}
                onViewDetails={(roomId) => navigate(`/floors/${floor}/rooms/${roomId}`)}
              />

              <section className="guide" aria-label="예약 이용 안내">
                <article className="guide-item">
                  <p className="guide-label">이용 안내</p>
                  <h2 className="guide-title">예약 이용 안내</h2>
                  <ul className="guide-list">
                    <li>학생 로그인 후 원하는 교실의 시간 예약을 선택합니다.</li>
                    <li>추가 참여자는 가입된 로그인 아이디로 입력합니다.</li>
                    <li>선생님 승인 후 세미나실을 사용할 수 있습니다.</li>
                  </ul>
                </article>
                <article className="guide-item">
                  <p className="guide-label">상태 안내</p>
                  <h2 className="guide-title">상태를 확인하는 방법</h2>
                  <p className="guide-text">
                    초록색은 예약 가능한 공간, 주황색은 승인 대기, 빨간색은
                    현재 사용 중인 공간입니다. 다른 교시를 확인하려면 위의
                    조회 교시를 바꿔주세요.
                  </p>
                </article>
              </section>
            </>
          )}
          </section>
          </section>
      </main>

    </div>
  );
}

export default StudentReservationPage;
