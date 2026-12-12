import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSeminar } from "../context/SeminarContext";
import "../css/Page.css";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import DeleteReservationDialog from "../components/DeleteReservationDialog";
import PendingReservationList from "../components/PendingReservationList";
import ReservationReviewDialog from "../components/ReservationReviewDialog";
import SiteHeader from "../components/common/SiteHeader";
import StateMessage from "../components/common/StateMessage";

// 선생님이 예약 현황을 확인하고 승인·거절·삭제하는 관리 화면이다.
function TeacherApprovalPage() {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    isTeacherAuthenticated,
    accountType,
    logout,
  } = useAuth();
  const {
    classrooms,
    reservations,
    isLoading,
    classroomError,
    reservationError,
    updateReservationStatus,
    deleteReservation,
  } = useSeminar();
  const [reviewReservation, setReviewReservation] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pendingCount = reservations.filter(
    (reservation) => reservation.status === "READY",
  ).length;
  const approvedCount = reservations.filter(
    (reservation) => reservation.status === "ALLOW",
  ).length;
  const usingCount = classrooms.filter(
    (classroom) => classroom.status === "USE",
  ).length;
  const emptyCount = Math.max(classrooms.length - usingCount, 0);

  useDocumentTitle("예약 승인 관리 | 세미나실 예약");

  const handleLogout = () => {
    logout();
    setReviewReservation(null);
    setDeleteTarget(null);
    navigate("/floors/4", { replace: true });
  };

  return (
    <div className="page">
      <SiteHeader
        eyebrow="Seminar"
        title="교사 관리"
        onLogout={handleLogout}
        accountType={accountType}
        isAuthenticated={isAuthenticated}
        teacherMode
        authMode="teacher"
      />

      <main className="container" id="main-content">
        <section className="page-header" aria-label="예약 승인 관리 안내">
          <div className="page-head">
            <p className="page-label">Teacher dashboard</p>
            <h2 className="page-title">예약 승인 관리</h2>
            <p className="page-desc">
              승인 대기 중인 신청을 확인하고 공간 상태를 관리할 수 있습니다.
            </p>
          </div>
        </section>

        {isTeacherAuthenticated && (
          <section className="stats" aria-label="예약 현황 요약">
            <article className="stat stat--pending">
              <span>승인 대기</span>
              <strong>{pendingCount}건</strong>
            </article>
            <article className="stat stat--approved">
              <span>승인 완료</span>
              <strong>{approvedCount}건</strong>
            </article>
            <article className="stat stat--busy">
              <span>사용 중</span>
              <strong>{usingCount}실</strong>
            </article>
            <article className="stat stat--empty">
              <span>비어 있는 공간</span>
              <strong>{emptyCount}실</strong>
            </article>
          </section>
        )}

        <div className="teacher-content">
          {!isTeacherAuthenticated ? (
            <StateMessage
              type="empty"
              action={
                <Button
                  type="button"
                  onClick={() => navigate("/teacher/login")}
                >
                  선생님 로그인
                </Button>
              }
            >
              {isAuthenticated
                ? "학생 계정으로 로그인되어 있습니다. 선생님 계정으로 다시 로그인해 주세요."
                : "예약 신청 관리는 선생님 로그인 후 이용할 수 있습니다."}
            </StateMessage>
          ) : (
            <PendingReservationList
              reservations={reservations}
              isLoading={isLoading}
              error={
                classroomError || reservationError
                  ? "현재 서버에 연결할 수 없습니다. 백엔드 서버가 열린 뒤 다시 시도해 주세요."
                  : ""
              }
              onReview={setReviewReservation}
              onDelete={setDeleteTarget}
              onLogout={handleLogout}
            />
          )}
        </div>
      </main>

      {reviewReservation && (
        <ReservationReviewDialog
          reservation={reviewReservation}
          onClose={() => setReviewReservation(null)}
          onUpdate={updateReservationStatus}
        />
      )}

      {deleteTarget && (
        <DeleteReservationDialog
          reservation={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDelete={deleteReservation}
        />
      )}
    </div>
  );
}

export default TeacherApprovalPage;
