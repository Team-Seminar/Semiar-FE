import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../css/Page.css";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import SiteHeader from "../components/common/SiteHeader";

// 존재하지 않는 주소를 안내하고 세미나실 목록으로 연결하는 화면이다.
function NotFoundPage() {
  const { isAuthenticated, accountType, logout } = useAuth();

  useDocumentTitle("페이지를 찾을 수 없습니다 | 세미나실 예약");

  return (
    <div className="page">
      <SiteHeader
        eyebrow="404 Error"
        title="페이지를 찾을 수 없습니다"
        onLogout={logout}
        accountType={accountType}
        isAuthenticated={isAuthenticated}
      />

      <main className="container" id="main-content">
        <section className="not-found">
          <h2>요청한 페이지가 없습니다.</h2>
          <p>주소가 올바른지 확인하거나 4층 세미나실 화면으로 이동해 주세요.</p>
          <Link className="not-found-link" to="/floors/4">
            4층 화면으로 이동
          </Link>
        </section>
      </main>

    </div>
  );
}

export default NotFoundPage;
