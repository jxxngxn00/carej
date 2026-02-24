import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJson } from "../lib/api.js";

const emptyState = {
  depression: [],
  self_esteem: [],
};

function formatDate(value) {
  if (!value) return "";
  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return value;
  }
}

function ResultList({ title, items }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {items.length === 0 ? (
        <p className="muted">아직 저장된 결과가 없습니다.</p>
      ) : (
        <ul className="result-list">
          {items.map((item, idx) => (
            <li key={`${item.test}-${idx}`}>
              <div>
                <strong>{item.test_result}</strong>
                {item.test_explain && <span>{item.test_explain}</span>}
              </div>
              <span className="muted">{formatDate(item.test_date)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function StatusPage() {
  const [data, setData] = useState(emptyState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getJson("/results");
        setData({
          depression: result.depression || [],
          self_esteem: result.self_esteem || [],
        });
      } catch (err) {
        setError(
          err.status === 401
            ? "로그인 후 결과를 확인할 수 있어요."
            : err.message || "결과를 불러오지 못했어요."
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <section className="page">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">My Status</p>
          <h1>나의 케어 히스토리</h1>
          <p>저장된 마음 케어 결과를 한눈에 확인할 수 있어요.</p>
        </div>

        {loading && <div className="card">불러오는 중...</div>}
        {error && (
          <div className="card">
            <p className="muted">{error}</p>
            <div className="hero-actions">
              <Link className="button" to="/login">
                로그인 하기
              </Link>
              <Link className="button ghost" to="/mental">
                테스트 진행
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="grid two">
            <ResultList title="우울감 검사" items={data.depression} />
            <ResultList title="자존감 검사" items={data.self_esteem} />
          </div>
        )}
      </div>
    </section>
  );
}
