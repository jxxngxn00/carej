import { Link } from "react-router-dom";

export default function HealthPage() {
  return (
    <section className="page">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Body Care</p>
          <h1>내 몸에 맞는 식단을 추천받아요</h1>
          <p>
            관심 있는 카테고리를 선택하고, 음식을 고르면 맞춤 추천이
            제공됩니다.
          </p>
        </div>
        <div className="split">
          <div className="card">
            <h3>맞춤 식단 추천</h3>
            <p>
              탄수화물, 지방, 단백질 정보를 기반으로 비슷한 음식을 추천합니다.
            </p>
            <Link className="button" to="/health/test">
              건강 테스트 시작
            </Link>
          </div>
          <div className="panel">
            <h4>프로세스</h4>
            <ul className="timeline">
              <li>
                <strong>1</strong>
                카테고리 선택
              </li>
              <li>
                <strong>2</strong>
                음식 선택
              </li>
              <li>
                <strong>3</strong>
                추천 결과 확인
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
