from flask import Blueprint, render_template, request, session, abort, current_app, redirect, url_for, jsonify
from jinja2 import TemplateNotFound

from ..services.chatbot_service import get_chatbot_answer
from ..db import models

web_bp = Blueprint("web", __name__)


def _render_if_exists(template_name, **context):
    try:
        current_app.jinja_env.get_template(template_name)
    except TemplateNotFound:
        abort(404)
    return render_template(template_name, **context)


@web_bp.route("/")
def index():
    return render_template("index.html")


@web_bp.route("/chatbot", methods=["GET", "POST"])
def chatbot():
    inp = ""
    res = ""
    if request.method == "POST":
        inp = request.form.get("inputme", "").strip()
        if inp:
            res = get_chatbot_answer(inp)
    return render_template("chatbot.html", inp=inp, res=res)


@web_bp.route("/mv_map")
def mv_map():
    return render_template("map.html")


@web_bp.route("/mv_login")
def mv_login():
    return _render_if_exists("auth/login.html")


@web_bp.route("/mv_account")
def mv_account():
    return _render_if_exists("auth/account.html")


@web_bp.route("/mv_mental")
def mv_mental():
    return _render_if_exists("mental/MentalTest.html")


@web_bp.route("/mv_depression")
def mv_depression():
    return _render_if_exists("mental/TestPage_m_2.html")


@web_bp.route("/mv_selfEsteem")
def mv_selfEsteem():
    return _render_if_exists("mental/TestPage_m_3.html")


@web_bp.route("/mv_health")
def mv_health():
    return _render_if_exists("health/HealthTest.html")


@web_bp.route("/mv_healthTest")
def mv_healthTest():
    return _render_if_exists("health/TestPage_h.html")


@web_bp.route("/mv_status")
def mv_status():
    if "user_email" not in session:
        return redirect(url_for("web.mv_login"))

    results_d = models.User.select_test_result("우울증", session["user_email"])
    results_s = models.User.select_test_result("자존감", session["user_email"])

    def _rows(result):
        if hasattr(result, "data"):
            return result.data or []
        return result or []

    def _collect(rows):
        result = []
        explain = []
        for row in rows:
            if isinstance(row, dict):
                result.append(row.get("test_result"))
                explain.append(row.get("test_explain"))
            else:
                # tuple: (test, test_result, test_explain, test_date)
                result.append(row[1] if len(row) > 1 else None)
                explain.append(row[2] if len(row) > 2 else None)
        return result, explain

    result_d, result_d_e = _collect(_rows(results_d))
    result_s, result_s_e = _collect(_rows(results_s))
    return render_template(
        "mypage/mystatus.html",
        result_d=result_d,
        result_s=result_s,
        result_d_e=result_d_e,
        result_s_e=result_s_e,
    )


@web_bp.route("/save_result", methods=["POST"])
def save_result():
    if "user_email" not in session:
        return jsonify({"msg": "로그인이 필요합니다"}), 401

    test = request.form.get("test")
    test_result = request.form.get("test_result")
    test_explain = request.form.get("test_explain")
    if not test or test_result is None or test_explain is None:
        return jsonify({"msg": "필수 항목이 누락되었습니다"}), 400

    models.User.insert_d(test, test_result, test_explain)
    return jsonify({"msg": "저장 완료!"})


@web_bp.route("/login", methods=["POST"])
def login():
    user_id = request.form.get("user_id")
    user_password = request.form.get("user_password")
    if not user_id or not user_password:
        return render_template("auth/login.html", login_error="아이디와 비밀번호를 입력하세요")

    result = models.User.login(user_id, user_password)
    user_row = None
    if hasattr(result, "data"):
        user_row = result.data[0] if result.data else None
    elif result:
        row = result[0]
        if isinstance(row, dict):
            user_row = row
        elif isinstance(row, (list, tuple)) and len(row) >= 2:
            user_row = {
                "user_email": row[0],
                "user_name": row[1],
            }

    if user_row:
        session["user_name"] = user_row.get("user_name")
        session["user_email"] = user_row.get("user_email")
        return render_template("index.html")

    return render_template("auth/login.html", login_error="비밀번호가 일치하지 않습니다")


@web_bp.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "GET":
        return render_template("auth/login.html")

    user_email = request.form.get("user_email")
    user_name = request.form.get("user_name")
    user_password = request.form.get("user_password")
    user_birth = request.form.get("user_birth")
    user_gender = request.form.get("user_gender")
    user_phone = request.form.get("user_phone")
    user_id = request.form.get("user_id")

    if not all([user_email, user_name, user_password, user_birth, user_gender, user_phone, user_id]):
        return render_template("auth/login.html", login_error="필수 항목이 누락되었습니다")

    account = models.User(
        user_email,
        user_name,
        user_password,
        user_birth,
        user_gender,
        user_phone,
        user_id,
    )
    account.signup()
    return render_template("auth/login.html")


@web_bp.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("web.index"))
