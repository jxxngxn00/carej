import { Link } from "react-router-dom";

export default function StatusPage() {
  return (
    <section className="page">
      <div className="container narrow">
        <div className="page-header">
          <p className="eyebrow">My Status</p>
          <h1>나의 케어 히스토리</h1>
          <p>로그인 후 마음 케어 결과를 저장하고 확인할 수 있어요.</p>
        </div>
        <div className="card">
          <h3>결과 확인 안내</h3>
          <p>
            현재 V2 프론트에서는 결과 조회 API가 준비되지 않아 저장된
            결과는 서버의 마이페이지에서 확인할 수 있습니다. 로그인 후
            테스트 결과를 저장하면 기존 마이페이지에서도 확인이 가능합니다.
          </p>
          <div className="hero-actions">
            <Link className="button" to="/login">
              로그인 하기
            </Link>
            <Link className="button ghost" to="/mental">
              테스트 진행
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
