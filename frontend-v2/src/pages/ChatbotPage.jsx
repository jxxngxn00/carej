import { useState } from "react";
import { postJson } from "../lib/api.js";

const starterMessages = [
  {
    role: "bot",
    text: "안녕하세요. 오늘의 기분이나 고민을 편하게 이야기해 주세요.",
  },
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState(starterMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const data = await postJson("/chatbot", { input: text });
      setMessages((prev) => [...prev, { role: "bot", text: data.answer }]);
    } catch (err) {
      setError(err.message || "잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page">
      <div className="container narrow">
        <div className="page-header">
          <p className="eyebrow">J Chatbot</p>
          <h1>따뜻한 대화로 마음을 정리해요</h1>
          <p>
            지금 느끼는 감정을 적어 주세요. 간단한 대화를 통해 스스로의
            상태를 돌아볼 수 있어요.
          </p>
        </div>
        <div className="chat-shell">
          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={`${msg.role}-${idx}`} className={`chat-bubble ${msg.role}`}>
                {msg.text}
              </div>
            ))}
            {loading && <div className="chat-bubble bot">답변을 준비 중이에요...</div>}
          </div>
          {error && <div className="alert error">{error}</div>}
          <form className="chat-input" onSubmit={sendMessage}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="예: 오늘은 집중이 잘 안 돼요"
            />
            <button className="button" type="submit" disabled={loading}>
              보내기
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
