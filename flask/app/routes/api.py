from flask import Blueprint, request, jsonify, session

from ..services.chatbot_service import get_chatbot_answer
from ..services.meal_service import recommend_meals
from ..services.health_service import (
    get_categories,
    get_subcategories,
    get_foods,
    get_recommendations,
)
from ..db import models

api_bp = Blueprint("api", __name__)


def _rows(result):
    if hasattr(result, "data"):
        return result.data or []
    return result or []


def _normalize_rows(rows):
    normalized = []
    for row in rows:
        if isinstance(row, dict):
            normalized.append(
                {
                    "test": row.get("test"),
                    "test_result": row.get("test_result"),
                    "test_explain": row.get("test_explain"),
                    "test_date": row.get("test_date"),
                }
            )
        else:
            normalized.append(
                {
                    "test": row[0] if len(row) > 0 else None,
                    "test_result": row[1] if len(row) > 1 else None,
                    "test_explain": row[2] if len(row) > 2 else None,
                    "test_date": row[3] if len(row) > 3 else None,
                }
            )
    return normalized


@api_bp.route("/chatbot", methods=["POST"])
def chatbot_api():
    data = request.get_json(silent=True) or {}
    user_input = (data.get("input") or "").strip()
    if not user_input:
        return jsonify({"error": "input_required"}), 400
    return jsonify({"answer": get_chatbot_answer(user_input)})


@api_bp.route("/recommend", methods=["POST"])
def recommend_meal():
    if request.headers.get("Content-Type") != "application/json":
        return jsonify({"error": "unsupported_media_type"}), 415

    request_data = request.get_json(silent=True) or {}
    result = recommend_meals(request_data)
    if "error" in result:
        return jsonify(result), 400
    return jsonify(result)


@api_bp.route("/health/get_categories", methods=["GET"])
def health_get_categories():
    return jsonify({"categories": get_categories()})


@api_bp.route("/health/get_subcategories", methods=["POST"])
def health_get_subcategories():
    data = request.get_json(silent=True) or {}
    category = data.get("category")
    if not category:
        return jsonify({"error": "category_required"}), 400
    return jsonify({"subcategories": get_subcategories(category)})


@api_bp.route("/health/get_foods", methods=["POST"])
def health_get_foods():
    data = request.get_json(silent=True) or {}
    subcategory_choice = data.get("subcategory_choice")
    if not subcategory_choice:
        return jsonify({"error": "subcategory_required"}), 400
    return jsonify({"food_options": get_foods(subcategory_choice)})


@api_bp.route("/health/get_food_choice", methods=["POST"])
def health_get_food_choice():
    data = request.get_json(silent=True) or {}
    food_choice = data.get("food_choice")
    if not food_choice:
        return jsonify({"error": "food_choice_required"}), 400
    return jsonify({"recommendations": get_recommendations(food_choice)})


@api_bp.route("/signup", methods=["POST"])
def signup():
    data = request.get_json(silent=True) or {}
    required = ["user_email", "user_name", "user_password", "user_birth", "user_gender", "user_phone", "user_id"]
    if any(not data.get(k) for k in required):
        return jsonify({"error": "missing_fields"}), 400
    account = models.User(
        data["user_email"],
        data["user_name"],
        data["user_password"],
        data["user_birth"],
        data["user_gender"],
        data["user_phone"],
        data["user_id"],
    )
    account.signup()
    return jsonify({"ok": True})


@api_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    user_id = data.get("user_id")
    user_password = data.get("user_password")
    if not user_id or not user_password:
        return jsonify({"error": "missing_fields"}), 400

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
        return jsonify({"ok": True})
    return jsonify({"error": "invalid_credentials"}), 401


@api_bp.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"ok": True})


@api_bp.route("/save_result", methods=["POST"])
def save_result():
    data = request.get_json(silent=True) or {}
    required = ["test", "test_result", "test_explain"]
    if any(not data.get(k) for k in required):
        return jsonify({"error": "missing_fields"}), 400
    if "user_email" not in session:
        return jsonify({"error": "unauthorized"}), 401
    models.User.insert_d(data["test"], data["test_result"], data["test_explain"])
    return jsonify({"ok": True})


@api_bp.route("/results", methods=["GET"])
def get_results():
    if "user_email" not in session:
        return jsonify({"error": "unauthorized"}), 401

    results_d = models.User.select_test_result("우울증", session["user_email"])
    results_s = models.User.select_test_result("자존감", session["user_email"])

    return jsonify(
        {
            "depression": _normalize_rows(_rows(results_d)),
            "self_esteem": _normalize_rows(_rows(results_s)),
        }
    )
