import { useEffect, useState } from "react";
import { getJson, postJson } from "../lib/api.js";

export default function HealthTestPage() {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [foods, setFoods] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [selectedFood, setSelectedFood] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getJson("/health/get_categories");
        setCategories(data.categories || []);
      } catch (err) {
        setError(err.message || "카테고리를 불러오지 못했어요.");
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;
    const loadSubcategories = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await postJson("/health/get_subcategories", {
          category: selectedCategory,
        });
        setSubcategories(data.subcategories || []);
        setSelectedSubcategory("");
        setFoods([]);
        setSelectedFood("");
        setRecommendations([]);
      } catch (err) {
        setError(err.message || "세부 항목을 불러오지 못했어요.");
      } finally {
        setLoading(false);
      }
    };
    loadSubcategories();
  }, [selectedCategory]);

  useEffect(() => {
    if (!selectedSubcategory) return;
    const loadFoods = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await postJson("/health/get_foods", {
          subcategory_choice: selectedSubcategory,
        });
        setFoods(data.food_options || []);
        setSelectedFood("");
        setRecommendations([]);
      } catch (err) {
        setError(err.message || "음식 목록을 불러오지 못했어요.");
      } finally {
        setLoading(false);
      }
    };
    loadFoods();
  }, [selectedSubcategory]);

  useEffect(() => {
    if (!selectedFood) return;
    const loadRecommendations = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await postJson("/health/get_food_choice", {
          food_choice: selectedFood,
        });
        setRecommendations(data.recommendations || []);
      } catch (err) {
        setError(err.message || "추천 결과를 불러오지 못했어요.");
      } finally {
        setLoading(false);
      }
    };
    loadRecommendations();
  }, [selectedFood]);

  return (
    <section className="page">
      <div className="container narrow">
        <div className="page-header">
          <p className="eyebrow">Body Care Test</p>
          <h1>맞춤 식단 추천 받기</h1>
          <p>단계를 따라가며 내 몸에 맞는 음식을 추천받아 보세요.</p>
        </div>

        <div className="card form">
          <label>
            카테고리 선택
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="">선택</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <label>
            세부 카테고리
            <select
              value={selectedSubcategory}
              onChange={(event) => setSelectedSubcategory(event.target.value)}
              disabled={!selectedCategory}
            >
              <option value="">선택</option>
              {subcategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </label>
          <label>
            음식 선택
            <select
              value={selectedFood}
              onChange={(event) => setSelectedFood(event.target.value)}
              disabled={!selectedSubcategory}
            >
              <option value="">선택</option>
              {foods.map((food) => (
                <option key={food} value={food}>
                  {food}
                </option>
              ))}
            </select>
          </label>
          {loading && <p className="muted">불러오는 중...</p>}
          {error && <div className="alert error">{error}</div>}
        </div>

        <div className="card result">
          <h3>추천 결과</h3>
          {selectedFood ? (
            <p>
              <strong>{selectedFood}</strong>과 비슷한 음식으로는 아래를 추천해요.
            </p>
          ) : (
            <p>음식을 선택하면 추천 결과가 나타납니다.</p>
          )}
          <div className="tag-list">
            {recommendations.map((item) => (
              <span key={item} className="tag">
                {item}
              </span>
            ))}
            {!recommendations.length && selectedFood && !loading && (
              <span className="muted">추천 결과가 없습니다.</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
