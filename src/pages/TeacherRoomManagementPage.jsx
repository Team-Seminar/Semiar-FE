import { useMemo } from "react";
import { FLOORS } from "../constants/seminar";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getRoomCapacity } from "../utils/roomStatus";
import LoginRequired from "../components/common/LoginRequired";
import PageFrame from "../components/common/PageFrame";

// 선생님이 층별 공간 상태와 수용 인원을 확인하는 화면이다.
function TeacherRoomManagementPage() {
  const { isTeacherAuthenticated } = useAuth();
  const { classrooms } = useSeminar();
  const grouped = useMemo(
    () =>
      FLOORS.map((floor) => ({
        floor,
        rooms: classrooms.filter((room) => room.floor === floor),
      })).filter((group) => group.rooms.length),
    [classrooms],
  );

  useDocumentTitle("공간 관리 | 교사 관리");

  return (
    <PageFrame
      eyebrow="Teacher"
      title="교사 관리"
      teacherMode
      authMode="teacher"
    >
      {!isTeacherAuthenticated ? (
        <LoginRequired role="teacher" />
      ) : (
        <>
          <section className="new-page-heading">
            <p className="eyebrow">Space management</p>
            <h2>공간 관리</h2>
            <p>층별 공간 상태와 수용 인원을 확인합니다.</p>
          </section>
          <div className="room-management">
            {grouped.map(({ floor, rooms }) => (
              <section key={floor}>
                <div className="section-row">
                  <h3>{floor}층</h3>
                  <span>{rooms.length}개 공간</span>
                </div>
                <div className="management-grid">
                  {rooms.map((room) => (
                    <article key={room.id}>
                      <div>
                        <strong>{room.name}실</strong>
                        <small>수용 인원 {getRoomCapacity(room)}명</small>
                      </div>
                      <span className="status-chip" data-status={room.status}>
                        {room.status === "USE" ? "사용 중" : "사용 가능"}
                      </span>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </PageFrame>
  );
}

export default TeacherRoomManagementPage;
