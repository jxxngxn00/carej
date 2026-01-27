from flask import Blueprint, render_template, request, session, abort, current_app, redirect, url_for
from jinja2 import TemplateNotFound

from ..services.chatbot_service import get_chatbot_answer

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
    return _render_if_exists("login.html")


@web_bp.route("/mv_account")
def mv_account():
    return _render_if_exists("account.html")


@web_bp.route("/mv_mental")
def mv_mental():
    return _render_if_exists("MentalTest.html")


@web_bp.route("/mv_depression")
def mv_depression():
    return _render_if_exists("TestPage_m_2.html")


@web_bp.route("/mv_selfEsteem")
def mv_selfEsteem():
    return _render_if_exists("TestPage_m_3.html")


@web_bp.route("/mv_health")
def mv_health():
    return _render_if_exists("HealthTest.html")


@web_bp.route("/mv_healthTest")
def mv_healthTest():
    return _render_if_exists("TestPage_h.html")


@web_bp.route("/mv_status")
def mv_status():
    return _render_if_exists("mystatus.html")


@web_bp.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("web.index"))
