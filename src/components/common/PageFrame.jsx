import { useAuth } from "../../context/AuthContext";
import "../../css/NewPages.css";
import SiteHeader from "./SiteHeader";

// 공용 헤더와 본문 영역을 묶어 각 페이지의 기본 틀을 제공하는 컴포넌트이다.
function PageFrame({
  eyebrow = "Seminar",
  title = "세미나실 예약",
  children,
  teacherMode = false,
  authMode = "single",
  className = "",
}) {
  const { isAuthenticated, accountType, logout } = useAuth();

  return (
    <div className={`new-page-shell ${className}`.trim()}>
      <SiteHeader
        eyebrow={eyebrow}
        title={title}
        onLogout={logout}
        accountType={accountType}
        isAuthenticated={isAuthenticated}
        teacherMode={teacherMode}
        authMode={authMode}
      />
      <main className="container new-page-content" id="main-content">
        {children}
      </main>
    </div>
  );
}

export default PageFrame;
