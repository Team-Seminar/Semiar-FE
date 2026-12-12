import { useNavigate } from "react-router-dom";
import "../../css/NewPages.css";
import Button from "./Button";

const LOGIN_TARGETS = {
  student: { path: "/login?role=student", label: "학생 로그인" },
  teacher: { path: "/teacher/login", label: "선생님 로그인" },
};

// 로그인이 필요한 화면에서 안내 문구와 로그인 버튼을 보여 주는 컴포넌트이다.
function LoginRequired({ role = "student", eyebrow, title, children }) {
  const navigate = useNavigate();
  const target = LOGIN_TARGETS[role] ?? LOGIN_TARGETS.student;

  return (
    <section className="new-state-panel">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title ?? `${target.label}이 필요합니다`}</h2>
      {children && <p>{children}</p>}
      <Button type="button" onClick={() => navigate(target.path)}>
        {target.label}
      </Button>
    </section>
  );
}

export default LoginRequired;
