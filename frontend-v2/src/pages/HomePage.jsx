import { Link } from "react-router-dom";

const highlights = [
  {
    title: "마음 케어 체크",
    desc: "간단한 셀프 테스트로 오늘의 감정 상태를 확인해요.",
    to: "/mental",
  },
  {
    title: "몸 케어 식단",
    desc: "식습관과 건강 데이터를 바탕으로 맞춤 추천을 받아요.",
    to: "/health",
  },
  {
    title: "J 챗봇",
    desc: "대화로 마음을 정리하고 필요한 도움을 찾아요.",
    to: "/chatbot",
  },
  {
    title: "상담 센터 찾기",
    desc: "내 주변의 전문 상담 기관을 빠르게 검색해요.",
    to: "/map",
  },
];

export default function HomePage() {
  return (
    <section className="page">
      <div className="hero">
        <div className="container hero-inner">
          <div>
            <p className="eyebrow">Warm Care Platform</p>
            <h1>
              마음과 몸을
              <span className="accent"> 부드럽게</span> 돌보는
              <br />
              새로운 케어 경험
            </h1>
            <p className="hero-copy">
              Care J V2는 감정 체크, 건강 식단 추천, 전문 상담 정보까지
              하나의 흐름으로 연결합니다. 오늘의 컨디션을 기록하고, 필요한
              도움을 빠르게 찾아보세요.
            </p>
            <div className="hero-actions">
              <Link className="button" to="/mental">
                마음 케어 시작
              </Link>
              <Link className="button ghost" to="/health">
                몸 케어 시작
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <strong>3단계</strong>
                <span>셀프 케어 루틴</span>
              </div>
              <div>
                <strong>실시간</strong>
                <span>챗봇 대화</span>
              </div>
              <div>
                <strong>맞춤형</strong>
                <span>식단 추천</span>
              </div>
            </div>
          </div>
          <div className="hero-card">
            <div className="hero-badge">오늘의 체크</div>
            <h3>오늘 가장 필요한 케어는?</h3>
            <p>
              감정 온도, 수면, 식사 상태를 한 번에 체크하고 맞춤 조언을
              받아보세요.
            </p>
            <div className="hero-grid">
              <div className="pill">감정 온도</div>
              <div className="pill">스트레스</div>
              <div className="pill">에너지</div>
              <div className="pill">수면</div>
            </div>
            <Link className="button block" to="/chatbot">
              J 챗봇과 시작하기
            </Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="section-title">
          <h2>Care J V2의 새 흐름</h2>
          <p>따뜻한 톤으로 정리한 새로운 화면과 여정.</p>
        </div>
        <div className="grid four">
          {highlights.map((item) => (
            <Link key={item.title} className="card" to={item.to}>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <span className="card-link">자세히 보기</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="container section">
        <div className="split">
          <div>
            <h2>오늘의 감정 기록을 남겨요</h2>
            <p>
              간단한 질문만으로 우울, 자존감 상태를 체크하고, 결과를
              기록합니다. 한눈에 변화 흐름을 확인할 수 있어요.
            </p>
            <Link className="button ghost" to="/mental/depression">
              우울 체크 시작
            </Link>
          </div>
          <div className="panel">
            <h4>케어 루틴</h4>
            <ul className="timeline">
              <li>
                <strong>1</strong>
                감정 셀프 체크
              </li>
              <li>
                <strong>2</strong>
                맞춤 식단 추천
              </li>
              <li>
                <strong>3</strong>
                상담 센터 찾기
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
