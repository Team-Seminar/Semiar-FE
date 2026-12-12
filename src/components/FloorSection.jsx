import RoomCard from "./RoomCard";
import "../css/Room.css";
import { findReservation, getRoomStatus } from "../utils/roomStatus";

// 선택한 층의 제목, 상태 안내와 세미나실 목록을 표시하는 영역이다.
function FloorSection({
  floor,
  rooms,
  reservations,
  selectedPeriod,
  onViewDetails,
}) {
  const headingId = `floor-${floor}`;
  const availableRoomCount = rooms.filter((room) => {
    const reservation = findReservation(reservations, room.id, selectedPeriod);
    return getRoomStatus(room, reservation) === "available";
  }).length;
  const pendingRoomCount = rooms.filter((room) => {
    const reservation = findReservation(reservations, room.id, selectedPeriod);
    return getRoomStatus(room, reservation) === "pending";
  }).length;
  const usingRoomCount = rooms.filter((room) => {
    const reservation = findReservation(reservations, room.id, selectedPeriod);
    return ["using", "unavailable"].includes(getRoomStatus(room, reservation));
  }).length;

  return (
    <section className="rooms-section" aria-labelledby={headingId}>
      <header className="rooms-header">
        <div className="rooms-title">
          <div>
            <h2 id={headingId}>오늘 · {floor}층 · {selectedPeriod}교시</h2>
            <p className="rooms-desc">
              사용 가능 {availableRoomCount}실 · 승인 대기 {pendingRoomCount}실 · 사용 중 {usingRoomCount}실
            </p>
          </div>
        </div>
      </header>

      <div className="rooms-grid">
        {rooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            reservations={reservations}
            selectedPeriod={selectedPeriod}
            onViewDetails={onViewDetails}
          />
        ))}
      </div>
    </section>
  );
}

export default FloorSection;
