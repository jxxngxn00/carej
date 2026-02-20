import { useEffect, useRef, useState } from "react";

const KAKAO_APP_KEY = "a97cdc214e16db7b329bf93f85e1dd14";

export default function MapPage() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);
  const placesRef = useRef(null);
  const infoRef = useRef(null);

  const [keyword, setKeyword] = useState("서울 정신건강의학과");
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadScript = () =>
      new Promise((resolve) => {
        if (window.kakao && window.kakao.maps) {
          resolve();
          return;
        }
        const script = document.createElement("script");
        script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_APP_KEY}&libraries=services`;
        script.async = true;
        script.onload = resolve;
        document.head.appendChild(script);
      });

    loadScript().then(() => {
      const { kakao } = window;
      const center = new kakao.maps.LatLng(37.566826, 126.9786567);
      mapInstance.current = new kakao.maps.Map(mapRef.current, {
        center,
        level: 4,
      });
      placesRef.current = new kakao.maps.services.Places();
      infoRef.current = new kakao.maps.InfoWindow({ zIndex: 1 });
      searchPlaces();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearMarkers = () => {
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];
  };

  const searchPlaces = () => {
    if (!placesRef.current || !keyword.trim()) return;
    setLoading(true);
    placesRef.current.keywordSearch(keyword, (data, status) => {
      setLoading(false);
      if (status === window.kakao.maps.services.Status.OK) {
        setPlaces(data);
      } else {
        setPlaces([]);
      }
    });
  };

  useEffect(() => {
    if (!mapInstance.current || !window.kakao) return;
    clearMarkers();
    if (!places.length) return;

    const bounds = new window.kakao.maps.LatLngBounds();
    places.forEach((place, idx) => {
      const position = new window.kakao.maps.LatLng(place.y, place.x);
      const marker = new window.kakao.maps.Marker({ position });
      marker.setMap(mapInstance.current);
      bounds.extend(position);
      markersRef.current.push(marker);

      window.kakao.maps.event.addListener(marker, "mouseover", () => {
        infoRef.current.setContent(
          `<div style="padding:6px 8px;font-size:12px;">${place.place_name}</div>`
        );
        infoRef.current.open(mapInstance.current, marker);
      });
      window.kakao.maps.event.addListener(marker, "mouseout", () => {
        infoRef.current.close();
      });

      if (idx === 0) {
        mapInstance.current.setCenter(position);
      }
    });
    mapInstance.current.setBounds(bounds);
  }, [places]);

  return (
    <section className="page">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Counseling Map</p>
          <h1>상담 센터를 가까운 곳에서 찾아요</h1>
          <p>키워드를 입력하면 주변 상담 기관을 지도에서 바로 확인할 수 있어요.</p>
        </div>
        <div className="map-layout">
          <div className="map-panel">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                searchPlaces();
              }}
              className="map-search"
            >
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="예: 강남 상담센터"
              />
              <button className="button" type="submit">
                검색
              </button>
            </form>
            {loading && <p className="muted">검색 중...</p>}
            <ul className="place-list">
              {places.map((place) => (
                <li key={place.id}>
                  <strong>{place.place_name}</strong>
                  <span>{place.road_address_name || place.address_name}</span>
                  <span className="muted">{place.phone || "전화번호 정보 없음"}</span>
                </li>
              ))}
              {!loading && places.length === 0 && (
                <li className="muted">검색 결과가 없습니다.</li>
              )}
            </ul>
          </div>
          <div className="map-frame" ref={mapRef} />
        </div>
      </div>
    </section>
  );
}
