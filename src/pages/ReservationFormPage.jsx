import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FLOORS, PERIODS } from "../constants/seminar";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import FormMessage from "../components/common/FormMessage";
import Input from "../components/common/Input";
import LoginRequired from "../components/common/LoginRequired";
import PageFrame from "../components/common/PageFrame";
import StateMessage from "../components/common/StateMessage";
import Textarea from "../components/common/Textarea";

// 층 순서(FLOORS)대로, 같은 층에서는 이름 순서대로 세미나실을 정렬하는 함수이다.
function sortRooms(rooms) {
  return [...rooms].sort((first, second) => {
    const floorOrder =
      FLOORS.indexOf(first.floor) - FLOORS.indexOf(second.floor);
    if (floorOrder !== 0) return floorOrder;
    return String(first.name).localeCompare(String(second.name), "ko-KR", {
      numeric: true,
    });
  });
}

// 세미나실·교시·일행·사유를 입력하는 예약 신청 첫 단계 화면이다.
function ReservationFormPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isStudentAuthenticated } = useAuth();
  const { classrooms, isLoading, classroomError } = useSeminar();
  const draft = location.state || {};
  const [roomId, setRoomId] = useState(String(draft.roomId ?? ""));
  const [period, setPeriod] = useState(draft.period || PERIODS[0].value);
  const [participants, setParticipants] = useState(draft.participants || "");
  const [reason, setReason] = useState(draft.reason || "");
  const [error, setError] = useState("");

  useDocumentTitle("예약 신청 | 세미나실 예약");

  const rooms = useMemo(
    () => sortRooms(classrooms.filter((room) => FLOORS.includes(room.floor))),
    [classrooms],
  );
  // 전달받은 방이 목록에 없으면 첫 번째 방을 선택해 화면과 제출 값이 항상 같게 한다.
  const selectedRoom =
    rooms.find((room) => String(room.id) === roomId) || rooms[0];
  const selectedRoomId = selectedRoom ? String(selectedRoom.id) : "";
  const isLocked = Boolean(classroomError);

  const next = (event) => {
    event.preventDefault();
    if (isLocked) {
      setError("서버의 공간 정보를 불러온 뒤에 신청할 수 있습니다.");
      return;
    }
    if (!selectedRoomId || !reason.trim()) {
      setError("세미나실과 사용 사유를 입력해 주세요.");
      return;
    }
    navigate("/reservations/confirm", {
      state: {
        roomId: selectedRoomId,
        period,
        participants,
        reason: reason.trim(),
      },
    });
  };

  if (!isStudentAuthenticated) {
    return (
      <PageFrame>
        <LoginRequired eyebrow="Reservation" title="학생 로그인이 필요합니다">
          예약 신청을 하려면 학생 계정으로 로그인해 주세요.
        </LoginRequired>
      </PageFrame>
    );
  }

  return (
    <PageFrame>
      <Link
        className="new-back-link"
        to={
          selectedRoom
            ? `/floors/${selectedRoom.floor}/rooms/${selectedRoom.id}`
            : "/floors/4"
        }
      >
        ← 세미나실 상세
      </Link>
      <section className="new-page-heading">
        <p className="eyebrow">Reservation request</p>
        <h2>예약 신청</h2>
        <p>사용할 공간과 시간을 입력하고 신청 내용을 확인하세요.</p>
      </section>
      <form className="wide-form-card new-form" onSubmit={next}>
        {isLoading && (
          <StateMessage type="loading">
            공간 정보를 불러오는 중입니다.
          </StateMessage>
        )}
        {isLocked && (
          <StateMessage type="error">
            서버에서 공간 정보를 불러오지 못해 지금은 예약을 신청할 수 없습니다.
          </StateMessage>
        )}
        <div className="form-grid-two">
          <label className="field-label">
            세미나실
            <select
              value={selectedRoomId}
              onChange={(event) => setRoomId(event.target.value)}
              required
            >
              {rooms.map((room) => (
                <option key={room.id} value={String(room.id)}>
                  {room.floorLabel} {room.name}실
                </option>
              ))}
            </select>
          </label>
          <label className="field-label">
            사용 교시
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              required
            >
              {PERIODS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Input
          label="일행"
          value={participants}
          onChange={(event) => setParticipants(event.target.value)}
          placeholder="일행의 로그인 아이디를 쉼표로 구분해 입력하세요"
        />
        <Textarea
          label="사용 사유"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="예: 팀 프로젝트 회의"
          rows={5}
          required
        />
        <FormMessage type="error">{error}</FormMessage>
        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(-1)}
          >
            취소
          </Button>
          <Button type="submit" disabled={isLoading || isLocked}>
            다음 단계
          </Button>
        </div>
      </form>
    </PageFrame>
  );
}

export default ReservationFormPage;
