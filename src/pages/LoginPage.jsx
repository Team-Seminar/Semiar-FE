import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import FormMessage from "../components/common/FormMessage";
import Input from "../components/common/Input";
import PageFrame from "../components/common/PageFrame";

// 학생·선생님 계정을 골라 로그인하는 화면이다.
function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginStudent, loginTeacher, isAuthenticating } = useAuth();
  const [role, setRole] = useState(
    location.pathname === "/teacher/login" ||
      new URLSearchParams(location.search).get("role") === "teacher"
      ? "teacher"
      : "student",
  );
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useDocumentTitle(
    `${role === "teacher" ? "선생님" : "학생"} 로그인 | 세미나실 예약`,
  );

  const submit = async (event) => {
    event.preventDefault();
    if (!loginId.trim() || !password) {
      setError("아이디와 비밀번호를 입력해 주세요.");
      return;
    }
    setError("");
    try {
      if (role === "teacher") {
        await loginTeacher(loginId, password);
        navigate("/teacher");
      } else {
        await loginStudent(loginId, password);
        navigate("/student");
      }
    } catch (requestError) {
      setError(requestError.message || "로그인에 실패했습니다.");
    }
  };

  return (
    <PageFrame className="auth-page" authMode="none">
      <section className="auth-panel" aria-labelledby="login-title">
        <div className="new-page-heading centered-heading">
          <p className="eyebrow">Seminar access</p>
          <h2 id="login-title">
            {role === "teacher" ? "선생님 로그인" : "학생 로그인"}
          </h2>
          <p>
            {role === "teacher"
              ? "선생님 계정으로 예약 승인과 공간 관리를 이용하세요."
              : "학생 계정으로 세미나실을 예약하고 내 예약을 확인하세요."}
          </p>
        </div>
        <div className="role-tabs" role="group" aria-label="로그인 계정 선택">
          <Button
            type="button"
            data-active={role === "student"}
            aria-pressed={role === "student"}
            onClick={() => setRole("student")}
          >
            학생 로그인
          </Button>
          <Button
            type="button"
            data-active={role === "teacher"}
            aria-pressed={role === "teacher"}
            onClick={() => setRole("teacher")}
          >
            선생님 로그인
          </Button>
        </div>
        <form className="new-form" onSubmit={submit}>
          <Input
            label="로그인 아이디"
            value={loginId}
            onChange={(event) => setLoginId(event.target.value)}
            placeholder="아이디를 입력하세요"
            autoComplete="username"
            required
          />
          <Input
            label="비밀번호"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="비밀번호를 입력하세요"
            autoComplete="current-password"
            required
          />
          <Button type="submit" fullWidth disabled={isAuthenticating}>
            {isAuthenticating ? "로그인 중..." : "로그인"}
          </Button>
          <FormMessage type="error">{error}</FormMessage>
        </form>
        <p className="auth-footnote">
          학생 계정이 없다면? <Link to="/signup">학생 회원가입 → </Link>
        </p>
      </section>
    </PageFrame>
  );
}

export default LoginPage;
