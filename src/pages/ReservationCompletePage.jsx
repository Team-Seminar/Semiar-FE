import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import PageFrame from "../components/common/PageFrame";

// 예약 신청 결과와 키패드 비밀번호를 한 번만 보여 주는 화면이다.
function ReservationCompletePage() {
  const navigate = useNavigate();
  const location = useLocation();
  // 첫 화면에서 받은 결과를 보관하고, 방문 기록에서는 비밀번호를 지운다.
  const [result] = useState(() => location.state || {});
  const { room, period, password } = result;

  useDocumentTitle("예약 신청 완료 | 세미나실 예약");

  useEffect(() => {
    if (location.state) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  return (
    <PageFrame>
      <section className="complete-card">
        <span className="complete-icon" aria-hidden="true">
          ✓
        </span>
        <p className="eyebrow">Reservation submitted</p>
        <h2>예약 신청이 완료되었습니다</h2>
        <p>{room ? `${room.name}실 · ${period}교시` : "예약 신청 내역"}</p>
        {password && (
          <div className="password-box">
            <span>키패드 비밀번호</span>
            <strong>{password}</strong>
          </div>
        )}
        <p className="sub-text">승인 결과는 내 예약에서 확인할 수 있습니다.</p>
        <div className="form-actions">
          <Button variant="secondary" onClick={() => navigate("/reservations")}>
            내 예약 보기
          </Button>
          <Button onClick={() => navigate("/floors/4")}>세미나실 찾기</Button>
        </div>
      </section>
    </PageFrame>
  );
}

export default ReservationCompletePage;
