import { useMemo, useState } from "react";
import { postJson } from "../lib/api.js";

const QUESTIONS = [
  "나는 나 자신을 가치 있는 사람이라고 느낀다.",
  "나는 대체로 만족스러운 사람이라고 생각한다.",
  "때때로 나 자신이 쓸모없다고 느낀다.",
  "나는 내가 가진 장점이 많다고 느낀다.",
  "나는 나 자신을 존중한다.",
];

const SCALE = [
  { label: "전혀 아니다", value: 0 },
  { label: "아니다", value: 1 },
  { label: "그렇다", value: 2 },
  { label: "매우 그렇다", value: 3 },
];

function getResult(score) {
  if (score <= 5) {
    return {
      level: "낮음",
      message: "자기 확신이 부족할 수 있어요. 작은 성취를 기록하며 자신을 격려해 주세요.",
    };
  }
  if (score <= 9) {
    return {
      level: "보통",
      message: "일상에서의 강점을 자주 떠올리면 자존감이 높아질 수 있어요.",
    };
  }
  return {
    level: "높음",
    message: "자신에 대한 긍정적 인식이 잘 형성되어 있어요. 좋은 상태를 유지해 주세요.",
  };
}

export default function SelfEsteemTestPage() {
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null));
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [error, setError] = useState(null);

  const score = useMemo(
    () => answers.reduce((sum, value) => sum + (value ?? 0), 0),
    [answers]
  );
  const result = useMemo(() => getResult(score), [score]);

  const handleChange = (index, value) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const saveResult = async () => {
    setSaving(true);
    setError(null);
    setSaveStatus(null);
    try {
      await postJson("/save_result", {
        test: "자존감",
        test_result: `${result.level} (${score}점)`,
        test_explain: result.message,
      });
      setSaveStatus("결과가 저장되었습니다.");
    } catch (err) {
      setError(
        err.status === 401
          ? "로그인 후 결과를 저장할 수 있어요."
          : err.message || "저장에 실패했어요."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page">
      <div className="container narrow">
        <div className="page-header">
          <p className="eyebrow">Self Esteem</p>
          <h1>자존감 셀프 체크</h1>
          <p>각 문항에 얼마나 동의하는지 선택해 주세요.</p>
        </div>

        <div className="card form">
          {QUESTIONS.map((q, idx) => (
            <div key={q} className="question">
              <p>{q}</p>
              <div className="scale">
                {SCALE.map((option) => (
                  <label key={option.label}>
                    <input
                      type="radio"
                      name={`q-${idx}`}
                      checked={answers[idx] === option.value}
                      onChange={() => handleChange(idx, option.value)}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="card result">
          <h3>결과 요약</h3>
          <p>
            총점 <strong>{score}점</strong> · 상태 <strong>{result.level}</strong>
          </p>
          <p>{result.message}</p>
          <div className="result-actions">
            <button className="button" onClick={saveResult} disabled={saving}>
              결과 저장
            </button>
            {saveStatus && <span className="status success">{saveStatus}</span>}
            {error && <span className="status error">{error}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}
