# -*- coding: utf-8 -*-
from pathlib import Path

import numpy as np
import pandas as pd
from flask import current_app

BASE_DIR = Path(__file__).resolve().parent.parent


def _data_dir():
    return Path(current_app.config.get("DATA_DIR", BASE_DIR / "data"))


def _meal_file():
    data_dir = _data_dir()
    candidates = [
        "???_????.xlsx",
        "capstone_meal.xlsx",
        "meal_data.xlsx",
        "meal.xlsx",
    ]
    for name in candidates:
        path = data_dir / name
        if path.exists():
            return path
    for path in data_dir.glob("*.xlsx"):
        if path.name != "subset_data.xlsx" and not path.name.startswith("~$"):
            return path
    return None


def _col(df, candidates, fallback_idx=None):
    for name in candidates:
        if name in df.columns:
            return name
    if fallback_idx is not None and len(df.columns) > fallback_idx:
        return df.columns[fallback_idx]
    raise KeyError("column_not_found")


def recommend_meals(request_data):
    path = _meal_file()
    if not path:
        return {"error": "meal_data_not_found"}

    data = pd.read_excel(path).fillna(0)

    col_cal = _col(data, ["???", "??"], fallback_idx=0)
    col_type = _col(data, ["????", "????"], fallback_idx=1)
    col_menu = [_col(data, [f"??{i}", f"??{i}?"], fallback_idx=2 + (i - 1)) for i in range(1, 7)]

    col_meat = _col(data, ["??"], fallback_idx=8)
    col_fish = _col(data, ["??"], fallback_idx=9)
    col_noodles = _col(data, ["??"], fallback_idx=10)
    col_rice = _col(data, ["??"], fallback_idx=11)
    col_spicy = _col(data, ["???"], fallback_idx=12)

    try:
        preference_meat = int(request_data.get("preference_meat", 0))
        preference_fish = int(request_data.get("preference_fish", 0))
        preference_noodles = int(request_data.get("preference_noodles", 0))
        preference_rice = int(request_data.get("preference_rice", 0))
        preference_spicy = int(request_data.get("preference_spicy", 0))
        gender = request_data.get("gender")
        height = int(request_data.get("height", 0))
        weight = int(request_data.get("weight", 0))
        activity_level = request_data.get("activity_level")
    except (TypeError, ValueError):
        return {"error": "invalid_input"}

    if gender not in {"??", "??"}:
        return {"error": "invalid_gender"}

    if height <= 0 or weight <= 0:
        return {"error": "invalid_height_weight"}

    if gender == "??":
        standard_weight = (height / 100) ** 2 * 22
    else:
        standard_weight = (height / 100) ** 2 * 21

    if activity_level == "??? ??":
        calorie_range = (standard_weight * 25, standard_weight * 30)
    elif activity_level == "???? ??":
        calorie_range = (standard_weight * 30, standard_weight * 35)
    elif activity_level == "?? ??":
        calorie_range = (standard_weight * 35, standard_weight * 40)
    else:
        return {"error": "invalid_activity"}

    target_calories = (calorie_range[0] + calorie_range[1]) / 2

    if target_calories <= 1500:
        recommended_calories = 1400
    elif target_calories <= 1700:
        recommended_calories = 1600
    elif target_calories <= 1900:
        recommended_calories = 1800
    else:
        recommended_calories = 2000

    filtered_data = data[[col_cal, col_type, *col_menu, col_meat, col_fish, col_noodles, col_rice, col_spicy]]

    meal_types = ["??", "??", "??"]
    filtered_data_meals = filtered_data[filtered_data[col_type].isin(meal_types)]

    filtered_data_meals = filtered_data_meals[
        (filtered_data_meals[col_cal] == recommended_calories)
        & (
            (
                (preference_meat == 1) & ((filtered_data_meals[col_meat] == 1) | (filtered_data_meals[col_meat] == 0))
                | (preference_fish == 1) & ((filtered_data_meals[col_fish] == 1) | (filtered_data_meals[col_fish] == 0))
                | (preference_noodles == 1) & ((filtered_data_meals[col_noodles] == 1) | (filtered_data_meals[col_noodles] == 0))
                | (preference_rice == 1) & ((filtered_data_meals[col_rice] == 1) | (filtered_data_meals[col_rice] == 0))
                | (preference_spicy == 1) & ((filtered_data_meals[col_spicy] == 1) | (filtered_data_meals[col_spicy] == 0))
            )
            | (
                (preference_meat == 0)
                & (preference_fish == 0)
                & (preference_noodles == 0)
                & (preference_rice == 0)
                & (preference_spicy == 0)
            )
        )
        & (
            ~(
                (preference_meat == 0) & (filtered_data_meals[col_meat] == 1)
                | (preference_fish == 0) & (filtered_data_meals[col_fish] == 1)
                | (preference_noodles == 0) & (filtered_data_meals[col_noodles] == 1)
                | (preference_rice == 0) & (filtered_data_meals[col_rice] == 1)
                | (preference_spicy == 0) & (filtered_data_meals[col_spicy] == 1)
            )
        )
    ]

    recommended_meals = []
    for meal_type in meal_types:
        filtered_meals_type = filtered_data_meals[filtered_data_meals[col_type] == meal_type]
        if len(filtered_meals_type) > 0:
            random_meal_index = np.random.randint(0, len(filtered_meals_type))
            recommended_meals.append(filtered_meals_type.iloc[random_meal_index])

    if not recommended_meals:
        return {"error": "no_recommendations"}

    result_lines = ["=== ?? ?? ==="]
    for i, meal in enumerate(recommended_meals):
        menu = [meal[m] for m in col_menu]
        menu_str = ", ".join([m for m in map(str, menu) if m != "0" and m != "nan"])
        result_lines.append(f"meal{i + 1}: {menu_str}")

    return {"result_str": "\n".join(result_lines)}
