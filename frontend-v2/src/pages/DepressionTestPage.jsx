import { useMemo, useState } from "react";
import { postJson } from "../lib/api.js";

const QUESTIONS = [
  "최근 2주 동안 우울하거나 무기력한 느낌이 있었나요?",
  "흥미나 즐거움이 줄어들었다고 느끼나요?",
  "수면 패턴이 불안정하거나 피곤함이 지속되나요?",
  "자기비난이나 죄책감이 늘었나요?",
  "집중하기 어렵거나 의욕이 떨어졌나요?",
];

const SCALE = [
  { label: "전혀 아님", value: 0 },
  { label: "가끔", value: 1 },
  { label: "자주", value: 2 },
  { label: "거의 항상", value: 3 },
];

function getResult(score) {
  if (score <= 4) {
    return {
      level: "낮음",
      message: "현재는 비교적 안정적인 상태로 보여요. 생활 리듬을 꾸준히 유지해 주세요.",
    };
  }
  if (score <= 9) {
    return {
      level: "중간",
      message: "최근 감정 기복이 있었을 수 있어요. 휴식과 감정 기록을 권해요.",
    };
  }
  return {
    level: "높음",
    message: "지속적인 우울감이 느껴질 수 있어요. 가까운 사람과 이야기하거나 전문 상담을 고려해 주세요.",
  };
}

export default function DepressionTestPage() {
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
        test: "우울",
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
          <p className="eyebrow">Depression Check</p>
          <h1>우울감 셀프 체크</h1>
          <p>각 항목에 가장 가까운 답변을 선택해 주세요.</p>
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
