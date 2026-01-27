# -*- coding: utf-8 -*-
from flask import Blueprint, request, jsonify

from ..services.health_service import (
    get_categories,
    get_subcategories,
    get_foods,
    get_recommendations,
)

health_bp = Blueprint("health", __name__)


@health_bp.route("/get_categories", methods=["GET"])
def health_get_categories():
    return jsonify({"categories": get_categories()})


@health_bp.route("/get_subcategories", methods=["POST"])
def health_get_subcategories():
    data = request.get_json(silent=True) or request.form or {}
    category = data.get("category")
    if not category:
        return jsonify({"error": "category_required"}), 400
    return jsonify({"subcategories": get_subcategories(category)})


@health_bp.route("/get_foods", methods=["POST"])
def health_get_foods():
    data = request.get_json(silent=True) or request.form or {}
    subcategory_choice = data.get("subcategory_choice")
    if not subcategory_choice:
        return jsonify({"error": "subcategory_required"}), 400
    return jsonify({"food_options": get_foods(subcategory_choice)})


@health_bp.route("/get_food_choice", methods=["POST"])
def health_get_food_choice():
    data = request.get_json(silent=True) or request.form or {}
    food_choice = data.get("food_choice")
    if not food_choice:
        return jsonify({"error": "food_choice_required"}), 400
    return jsonify({"recommendations": get_recommendations(food_choice)})
