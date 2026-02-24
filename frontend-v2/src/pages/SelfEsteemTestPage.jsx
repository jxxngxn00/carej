import { useMemo, useState } from "react";
import { postJson } from "../lib/api.js";

const QUESTIONS = [
  "나는 내가 다른 사람들처럼 가치 있는 사람이라고 느낀다.",
  "나는 내가 좋은 성품을 많이 가졌다고 생각한다.",
  "나는 대체적으로 실패한 사람이라는 느낀이 든다.",
  "나는 대부분의 다른 사람들과 같이 일을 잘 할 수가 있다.",
  "나는 자랑할 것이 별로 없다.",
  "나는 내 자신에 대하여 긍정적인 태도를 가지고 있다.",
  "나는 내 자신에 대하여 대체로 만족한다.",
  "나는 내 자신을 좀 더 존경할 수 있으면 좋겠다.",
  "나는 가끔 내 자신이 쓸모없는 사람이라는 느낌이 든다.",
  "나는 때때로 내가 좋지 않은 사람이라고 생각한다.",
];

const REVERSED = new Set([3, 5, 8, 9, 10]);

const SCALE = [
  { label: "전혀 그렇지 않다", value: 1 },
  { label: "대체로 아니다", value: 2 },
  { label: "대체로 그렇다", value: 3 },
  { label: "거의 그렇다", value: 4 },
];

function getResult(score) {
  if (score >= 30) {
    return {
      level: "건강",
      message: "건강하고 바람직한 자존감을 가졌어요!",
    };
  }
  if (score >= 20) {
    return {
      level: "보통",
      message: "보통 수준의 자존감이에요.",
    };
  }
  return {
    level: "낮음",
    message: "자존감이 낮은 편에 속해요.",
  };
}

export default function SelfEsteemTestPage() {
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null));
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [error, setError] = useState(null);

  const score = useMemo(() => {
    return answers.reduce((sum, value, index) => {
      if (value === null) return sum;
      const questionNumber = index + 1;
      const normalized = REVERSED.has(questionNumber) ? 5 - value : value;
      return sum + normalized;
    }, 0);
  }, [answers]);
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
        test_result: `${result.level} (${score}점 / 40점)`,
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
          <p>
            전혀 그렇지 않다(1점)부터 거의 그렇다(4점)까지 선택해 주세요.
          </p>
        </div>

        <div className="card form">
          {QUESTIONS.map((q, idx) => (
            <div key={q} className="question">
              <p>
                Q{idx + 1}. {q}
              </p>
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
            총점 <strong>{score}점</strong> (최대 40점) · 상태{" "}
            <strong>{result.level}</strong>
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
