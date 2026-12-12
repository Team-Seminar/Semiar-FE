import Button from "./common/Button";
import { PERIODS } from "../constants/seminar";
import {
  findReservation,
  getRoomCapacity,
  getRoomDisplayName,
  getRoomStatus,
  getStatusLabel,
} from "../utils/roomStatus";
import "../css/Room.css";

// 세미나실의 현재 상태와 교시별 상태를 표시하는 카드이다.
function RoomCard({ room, reservations, selectedPeriod, onViewDetails }) {
  const reservation = findReservation(
    reservations,
    room.id,
    selectedPeriod,
  );
  const status = getRoomStatus(room, reservation);
  const displayName = getRoomDisplayName(room.name);
  const availablePeriods = PERIODS.filter((period) => {
    const periodReservation = findReservation(reservations, room.id, period.value);
    return getRoomStatus(room, periodReservation) === "available";
  });
  const capacity = getRoomCapacity(room);

  return (
    <article
      className="room-card"
      data-status={status}
      aria-label={`${displayName}, ${selectedPeriod}교시 ${getStatusLabel(status)}`}
    >
      <div className="room-head">
        <div>
          <h3 className="room-name">{displayName}</h3>
        </div>
        <span className="room-state" data-status={status}>
          {getStatusLabel(status)}
        </span>
      </div>

      <div className="room-info">
        <div>
          <span>수용 인원</span>
          <strong>{capacity}명</strong>
        </div>
        <div>
          <span>운영 교시</span>
          <strong>
            {availablePeriods.length > 0
              ? availablePeriods.map((period) => period.label.replace("교시", "")).join(" · ") + "교시"
              : "현재 예약 불가"}
          </strong>
        </div>
      </div>

      <div className="room-divider" />

      <div className="room-actions">
        <Button
          variant="secondary"
          className="room-detail-link"
          type="button"
          onClick={() => onViewDetails(room.id)}
          aria-label={`${displayName} ${selectedPeriod}교시 상세 보기`}
        >
          <span>상세 보기</span>
          <span aria-hidden="true">→</span>
        </Button>
      </div>
    </article>
  );
}

export default RoomCard;
