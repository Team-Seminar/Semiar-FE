import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthProvider";
import { SeminarProvider } from "../context/SeminarProvider";
import NotFoundPage from "../pages/NotFoundPage";
import HomePage from "../pages/HomePage";
import SpaceDetailPage from "../pages/SpaceDetailPage";
import MyReservationsPage from "../pages/MyReservationsPage";
import StudentReservationPage from "../pages/StudentReservationPage";
import TeacherApprovalPage from "../pages/TeacherApprovalPage";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import ReservationFormPage from "../pages/ReservationFormPage";
import ReservationConfirmPage from "../pages/ReservationConfirmPage";
import ReservationCompletePage from "../pages/ReservationCompletePage";
import StudentDashboardPage from "../pages/StudentDashboardPage";
import ReservationDetailPage from "../pages/ReservationDetailPage";
import TeacherReservationDetailPage from "../pages/TeacherReservationDetailPage";
import TeacherRoomManagementPage from "../pages/TeacherRoomManagementPage";

// 로그인과 예약 상태를 공유하고 주소별 화면을 연결하는 앱의 시작점이다.
function App() {
  return (
    <AuthProvider>
      <SeminarProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/teacher/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/student" element={<StudentDashboardPage />} />
          <Route path="/spaces" element={<Navigate to="/floors/4" replace />} />
          <Route
            path="/floors/:floor"
            element={<StudentReservationPage />}
          />
          <Route path="/floors/:floor/rooms/:roomId" element={<SpaceDetailPage />} />
          <Route path="/reservations/new" element={<ReservationFormPage />} />
          <Route path="/reservations/confirm" element={<ReservationConfirmPage />} />
          <Route path="/reservations/complete" element={<ReservationCompletePage />} />
          <Route path="/reservations" element={<MyReservationsPage />} />
          <Route path="/reservations/:reservationId" element={<ReservationDetailPage />} />
          <Route path="/teacher" element={<TeacherApprovalPage />} />
          <Route path="/teacher/rooms" element={<TeacherRoomManagementPage />} />
          <Route path="/teacher/reservations/:reservationId" element={<TeacherReservationDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </SeminarProvider>
    </AuthProvider>
  );
}

export default App;
