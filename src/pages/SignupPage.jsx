import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/common/Button";
import FormMessage from "../components/common/FormMessage";
import Input from "../components/common/Input";
import PageFrame from "../components/common/PageFrame";

// 학번과 로그인 정보를 입력해 학생 계정을 만드는 화면이다.
function SignupPage() {
  const navigate = useNavigate();
  const { signupStudent, isAuthenticating } = useAuth();
  const [schoolNumber, setSchoolNumber] = useState("");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  useDocumentTitle("학생 회원가입 | 세미나실 예약");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await signupStudent(schoolNumber, loginId, password, confirmPassword);
      navigate("/student");
    } catch (requestError) {
      setError(requestError.message || "회원가입에 실패했습니다.");
    }
  };

  return (
    <PageFrame className="auth-page" authMode="none">
      <section
        className="auth-panel signup-panel"
        aria-labelledby="signup-title"
      >
        <div className="new-page-heading centered-heading">
          <p className="eyebrow">Student account</p>
          <h2 id="signup-title">학생 회원가입</h2>
          <p>학번과 사용할 로그인 정보를 입력해 주세요.</p>
        </div>
        <form className="new-form" onSubmit={submit}>
          <div className="form-grid-two">
            <Input
              label="학번"
              value={schoolNumber}
              onChange={(event) => setSchoolNumber(event.target.value)}
              placeholder="예: 1301"
              inputMode="numeric"
              maxLength={4}
              required
            />
            <Input
              label="로그인 아이디"
              value={loginId}
              onChange={(event) => setLoginId(event.target.value)}
              placeholder="사용할 아이디"
              autoComplete="username"
              required
            />
          </div>
          <Input
            label="비밀번호"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="비밀번호를 입력하세요"
            autoComplete="new-password"
            required
          />
          <Input
            label="비밀번호 확인"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="비밀번호를 다시 입력하세요"
            autoComplete="new-password"
            required
          />
          <Button type="submit" fullWidth disabled={isAuthenticating}>
            {isAuthenticating ? "가입 중..." : "회원가입"}
          </Button>
          <FormMessage type="error">{error}</FormMessage>
        </form>
        <p className="auth-footnote">
          이미 계정이 있다면? <Link to="/login">로그인 → </Link>
        </p>
      </section>
    </PageFrame>
  );
}

export default SignupPage;
