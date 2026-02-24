import { useState } from "react";
import { postJson } from "../lib/api.js";
import useAuthStore from "../stores/useAuthStore.js";

export default function LoginPage() {
  const [form, setForm] = useState({ user_id: "", user_password: "" });
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const login = useAuthStore((state) => state.login);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setStatus(null);
    setError(null);
    try {
      const result = await postJson("/login", form);
      const fallbackUser = { user_id: form.user_id };
      login(result?.user ?? result ?? fallbackUser);
      setStatus("로그인 완료! 마이페이지에서 결과를 확인할 수 있어요.");
    } catch (err) {
      setError(err.message || "로그인에 실패했어요.");
    }
  };

  return (
    <section className="page">
      <div className="container narrow">
        <div className="page-header">
          <p className="eyebrow">Welcome Back</p>
          <h1>따뜻한 케어를 다시 이어가요</h1>
          <p>아이디와 비밀번호를 입력해 주세요.</p>
        </div>
        <form className="card form" onSubmit={onSubmit}>
          <label>
            아이디
            <input
              name="user_id"
              value={form.user_id}
              onChange={onChange}
              placeholder="아이디"
              required
            />
          </label>
          <label>
            비밀번호
            <input
              type="password"
              name="user_password"
              value={form.user_password}
              onChange={onChange}
              placeholder="비밀번호"
              required
            />
          </label>
          {error && <div className="alert error">{error}</div>}
          {status && <div className="alert success">{status}</div>}
          <button className="button" type="submit">
            로그인
          </button>
        </form>
      </div>
    </section>
  );
}

