import { useMemo, useState } from "react";
import { postJson } from "../lib/api.js";

const QUESTIONS = [
  "아무렇지도 않던 일들이 괴롭고 귀찮게 느껴졌다.",
  "먹고 싶지 않고 식욕이 없다.",
  "어느 누가 도와준다 하더라도 나의 울적한 기분을 떨쳐 버릴 수 없을 것 같다.",
  "무슨 일을 하던 정신을 집중하기가 힘들었다.",
  "비교적 잘 지냈다.",
  "상당히 우울했다.",
  "모든 일들이 힘들게 느껴졌다.",
  "앞일이 암담하게 느껴졌다.",
  "지금까지의 내 인생은 실패작이라는 생각이 들었다.",
  "적어도 보통 사람들만큼의 능력은 있었다고 생각한다.",
  "잠을 설쳤다. (잠을 잘 이루지 못했다.)",
  "두려움을 느꼈다.",
  "평소에 비해 말수가 적었다.",
  "세상에 홀로 있는 듯 한 외로움을 느꼈다.",
  "큰 불만 없이 생활했다.",
  "사람들이 나에게 차갑게 대하는 것 같았다.",
  "갑자기 울음이 나왔다.",
  "마음이 슬펐다.",
  "사람들이 나를 싫어하는 것 같았다.",
  "도무지 뭘 해 나갈 엄두가 나지 않았다.",
];

const REVERSED = new Set([4, 12, 16]);

const SCALE = [
  { label: "1일 이하", value: 0 },
  { label: "1~2일", value: 1 },
  { label: "3~4일", value: 2 },
  { label: "5일 이상", value: 3 },
];

function getResult(score) {
  if (score < 16) {
    return {
      level: "정상 범위",
      message: "정상적인 우울감, 누구나 가지고 있는 일반적인 정도입니다.",
    };
  }
  if (score < 25) {
    return {
      level: "주의",
      message: "주의가 필요한 우울감, 우울증 극복방법들을 통해 나아질 수 있습니다.",
    };
  }
  return {
    level: "심각",
    message: "심각한 우울증, 이런 경우라면 꼭 전문가의 도움을 받기를 바랍니다.",
  };
}

export default function DepressionTestPage() {
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null));
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [error, setError] = useState(null);

  const score = useMemo(() => {
    return answers.reduce((sum, value, index) => {
      if (value === null) return sum;
      const questionNumber = index + 1;
      const normalized = REVERSED.has(questionNumber) ? 3 - value : value;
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
        test: "우울증",
        test_result: `${result.level} (${score}점 / 60점)`,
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
          <p>해당 증상이 지난 1주일 동안 얼마나 있었는지 선택해 주세요.</p>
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
            총점 <strong>{score}점</strong> (최대 60점) · 상태{" "}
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
