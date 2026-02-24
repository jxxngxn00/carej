import { Link, NavLink, Outlet } from "react-router-dom";
import useAuthStore from "../stores/useAuthStore.js";

const navItems = [
  { to: "/", label: "홈" },
  { to: "/mental", label: "마음 케어" },
  { to: "/health", label: "몸 케어" },
  { to: "/chatbot", label: "J 챗봇" },
  { to: "/map", label: "상담 센터" },
  { to: "/status", label: "마이페이지", authOnly: true },
];

export default function SiteLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/">
            <span className="brand-mark">Care J</span>
            <span className="brand-sub">Warm care for mind & body</span>
          </Link>
          <nav className="nav">
            {navItems
              .filter((item) => !item.authOnly || isAuthenticated)
              .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            {isAuthenticated ? (
              <>
                <span className="muted">
                  안녕하세요, {user?.user_name || user?.user_id || "사용자"}님
                </span>
                <Link className="button ghost" to="/status">
                  마이페이지
                </Link>
                <button className="button" type="button" onClick={logout}>
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link className="button ghost" to="/login">
                  로그인
                </Link>
                <Link className="button" to="/account">
                  회원가입
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <h3>Care J</h3>
            <p>
              마음과 몸의 균형을 따뜻하게 돌보는 헬스케어 플랫폼. 오늘의
              컨디션을 확인하고, 필요한 도움을 찾으세요.
            </p>
          </div>
          <div>
            <h4>바로가기</h4>
            <div className="footer-links">
              {navItems
                .filter((item) => !item.authOnly || isAuthenticated)
                .map((item) => (
                <Link key={item.to} to={item.to}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h4>지원</h4>
            <p>상담센터 안내, 셀프 체크, 식단 추천까지 한곳에서.</p>
            <p className="footer-note">ⓒ 2026 Care J. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

