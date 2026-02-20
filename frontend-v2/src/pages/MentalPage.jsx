import { Link } from "react-router-dom";

export default function MentalPage() {
  return (
    <section className="page">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Mind Care</p>
          <h1>오늘의 마음 상태를 체크해요</h1>
          <p>
            간단한 셀프 테스트로 현재 감정 상태를 확인하고, 결과를 기록할 수
            있습니다.
          </p>
        </div>
        <div className="grid two">
          <div className="card">
            <h3>우울감 체크</h3>
            <p>최근 2주 동안의 감정 흐름을 확인해요.</p>
            <Link className="button" to="/mental/depression">
              테스트 시작
            </Link>
          </div>
          <div className="card">
            <h3>자존감 체크</h3>
            <p>자기평가와 자신감을 돌아볼 수 있어요.</p>
            <Link className="button" to="/mental/self-esteem">
              테스트 시작
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
