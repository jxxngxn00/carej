import json
from functools import lru_cache
from pathlib import Path

import numpy as np
import pandas as pd
from flask import current_app
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = Path(__file__).resolve().parent.parent


def _dataset_path():
    data_dir = Path(current_app.config.get("DATA_DIR", BASE_DIR / "data"))
    candidate = data_dir / "wellness_dataset.csv"
    if candidate.exists():
        return candidate
    return BASE_DIR.parent / "wellness_dataset.csv"


@lru_cache(maxsize=1)
def _load_model():
    return SentenceTransformer("jhgan/ko-sroberta-multitask")


@lru_cache(maxsize=1)
def _load_dataset():
    path = _dataset_path()
    df = pd.read_csv(path)
    if "embedding" in df.columns:
        df["embedding"] = df["embedding"].apply(lambda x: json.loads(x) if isinstance(x, str) else x)
    return df


def get_chatbot_answer(user_input: str) -> str:
    model = _load_model()
    df = _load_dataset()

    embedding = model.encode(user_input)
    embeddings = np.vstack(df["embedding"].to_list())
    similarities = cosine_similarity([embedding], embeddings).squeeze()
    idx = int(similarities.argmax())

    text_cols = [c for c in df.columns if c != "embedding"]
    answer_col = text_cols[-1] if text_cols else "embedding"
    return str(df.iloc[idx][answer_col])
