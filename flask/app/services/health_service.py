from functools import lru_cache
from pathlib import Path

import numpy as np
import pandas as pd
from flask import current_app
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = Path(__file__).resolve().parent.parent


def _data_path():
    data_dir = Path(current_app.config.get("DATA_DIR", BASE_DIR / "data"))
    return data_dir / "subset_data.xlsx"


@lru_cache(maxsize=1)
def _load_df():
    path = _data_path()
    return pd.read_excel(path)


def _col(df, candidates, fallback_idx=None):
    for name in candidates:
        if name in df.columns:
            return name
    if fallback_idx is not None and len(df.columns) > fallback_idx:
        return df.columns[fallback_idx]
    raise KeyError("column_not_found")


def _columns(df):
    col_category = _col(df, ["식품대분류", "??i’??€e¶?e￥?"], fallback_idx=0)
    col_subcategory = _col(df, ["식품소분류", "??i’???i?¸e¶?e￥?"], fallback_idx=1)
    col_food = _col(df, ["식품명", "??i’?eª?"], fallback_idx=2)
    col_fat = _col(df, ["지방(g)", "i§€e°?g)"], fallback_idx=3)
    col_carb = _col(df, ["탄수화물(g)", "??i???”e￢¼(g)"], fallback_idx=4)
    col_protein = _col(df, ["단백질(g)", "?¨e°±i§?g)"], fallback_idx=5)
    col_gl = _col(df, ["GL지수", "GLi§€??"], fallback_idx=6)
    return col_category, col_subcategory, col_food, col_fat, col_carb, col_protein, col_gl


def get_categories():
    df = _load_df()
    col_category, _, _, _, _, _, _ = _columns(df)
    return df[col_category].unique().tolist()


def get_subcategories(category):
    df = _load_df()
    col_category, col_subcategory, _, _, _, _, _ = _columns(df)
    return df[df[col_category] == category][col_subcategory].unique().tolist()


def get_foods(subcategory_choice):
    df = _load_df()
    _, col_subcategory, col_food, _, _, _, _ = _columns(df)
    food_options = df[df[col_subcategory] == subcategory_choice]
    return food_options[col_food].unique().tolist()


def get_recommendations(food_choice):
    df = _load_df()
    col_category, col_subcategory, col_food, col_fat, col_carb, col_protein, col_gl = _columns(df)

    features = df[[col_fat, col_carb, col_protein]].values
    selected_food_details = df[df[col_food] == food_choice]
    if selected_food_details.empty:
        return []

    selected_food_subcategory = selected_food_details[col_subcategory].iloc[0]
    selected_food_features = selected_food_details[[col_fat, col_carb, col_protein]].iloc[0].to_numpy()

    similarity_scores = cosine_similarity([selected_food_features], features)

    gl_mask = (df[col_gl] <= 10) & (df[col_subcategory] == selected_food_subcategory)
    filtered_indices = np.argsort(similarity_scores.flatten())[::-1]
    filtered_indices = [idx for idx in filtered_indices if gl_mask.iloc[idx]]

    top_recommendation_indices = [idx for idx in filtered_indices if df.iloc[idx][col_food] != food_choice][:3]
    return df.iloc[top_recommendation_indices][col_food].tolist()
