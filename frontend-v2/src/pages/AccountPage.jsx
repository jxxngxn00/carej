import { useState } from "react";
import { postJson } from "../lib/api.js";

const initialForm = {
  user_email: "",
  user_name: "",
  user_password: "",
  user_birth: "",
  user_gender: "",
  user_phone: "",
  user_id: "",
};

export default function AccountPage() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setStatus(null);
    setError(null);
    try {
      await postJson("/signup", form);
      setStatus("회원가입이 완료되었습니다. 로그인 후 서비스를 이용해 주세요.");
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "회원가입에 실패했어요.");
    }
  };

  return (
    <section className="page">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Create Account</p>
          <h1>새로운 케어 여정을 시작해요</h1>
          <p>기본 정보를 입력하면 개인 맞춤 케어가 시작됩니다.</p>
        </div>
        <form className="card form grid two" onSubmit={onSubmit}>
          <label>
            이름
            <input
              name="user_name"
              value={form.user_name}
              onChange={onChange}
              placeholder="홍길동"
              required
            />
          </label>
          <label>
            이메일
            <input
              type="email"
              name="user_email"
              value={form.user_email}
              onChange={onChange}
              placeholder="email@example.com"
              required
            />
          </label>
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
          <label>
            생년월일
            <input
              type="date"
              name="user_birth"
              value={form.user_birth}
              onChange={onChange}
              required
            />
          </label>
          <label>
            성별
            <select
              name="user_gender"
              value={form.user_gender}
              onChange={onChange}
              required
            >
              <option value="">선택</option>
              <option value="여">여</option>
              <option value="남">남</option>
              <option value="기타">기타</option>
            </select>
          </label>
          <label>
            휴대폰 번호
            <input
              name="user_phone"
              value={form.user_phone}
              onChange={onChange}
              placeholder="010-0000-0000"
              required
            />
          </label>
          <div className="form-actions">
            {error && <div className="alert error">{error}</div>}
            {status && <div className="alert success">{status}</div>}
            <button className="button" type="submit">
              가입하기
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
