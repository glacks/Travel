import { useEffect, useMemo, useRef, useState } from 'react';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

function loadGoogleMaps(apiKey) {
  if (window.google?.maps) {
    return Promise.resolve(window.google);
  }

  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[data-google-maps="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.google));
      existingScript.addEventListener('error', reject);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMaps = 'true';

    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error('Google Maps 스크립트를 불러오지 못했습니다.'));

    document.head.appendChild(script);
  });
}

export default function App() {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const geocoderRef = useRef(null);

  const [query, setQuery] = useState('Seoul Station');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const missingApiKey = useMemo(() => !GOOGLE_MAPS_API_KEY, []);

  useEffect(() => {
    let mounted = true;

    async function initializeMap() {
      if (missingApiKey) {
        setError('VITE_GOOGLE_MAPS_API_KEY가 설정되지 않았습니다. .env 파일을 확인해주세요.');
        return;
      }

      try {
        const google = await loadGoogleMaps(GOOGLE_MAPS_API_KEY);
        if (!mounted || !mapContainerRef.current) {
          return;
        }

        const defaultLocation = { lat: 37.5665, lng: 126.978 };
        mapRef.current = new google.maps.Map(mapContainerRef.current, {
          center: defaultLocation,
          zoom: 11,
        });

        markerRef.current = new google.maps.Marker({
          position: defaultLocation,
          map: mapRef.current,
          title: 'Seoul',
        });

        geocoderRef.current = new google.maps.Geocoder();
      } catch (scriptError) {
        setError(scriptError.message);
      }
    }

    initializeMap();
    return () => {
      mounted = false;
    };
  }, [missingApiKey]);

  const handleSearch = async (event) => {
    event.preventDefault();
    if (missingApiKey || !geocoderRef.current || !mapRef.current || !query.trim()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await geocoderRef.current.geocode({ address: query });
      const location = response.results[0]?.geometry?.location;
      const formattedAddress = response.results[0]?.formatted_address;

      if (!location) {
        throw new Error('검색 결과가 없습니다.');
      }

      const latLng = { lat: location.lat(), lng: location.lng() };

      mapRef.current.setCenter(latLng);
      mapRef.current.setZoom(14);
      markerRef.current?.setMap(null);

      markerRef.current = new window.google.maps.Marker({
        position: latLng,
        map: mapRef.current,
        title: formattedAddress,
      });

      setResult({
        formattedAddress,
        lat: latLng.lat.toFixed(6),
        lng: latLng.lng.toFixed(6),
      });
    } catch (geocodeError) {
      setError(geocodeError.message || '장소 검색 중 오류가 발생했습니다.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app">
      <h1>Google API + React 여행 위치 검색</h1>
      <p>입력한 여행지를 Google Geocoding API로 조회해 지도에 표시합니다.</p>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="예: Busan, Jeju, Tokyo Tower"
          disabled={missingApiKey}
        />
        <button type="submit" disabled={loading || missingApiKey}>
          {loading ? '검색 중...' : '검색'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <section className="result-card">
          <h2>검색 결과</h2>
          <p>
            <strong>주소:</strong> {result.formattedAddress}
          </p>
          <p>
            <strong>위도:</strong> {result.lat}
          </p>
          <p>
            <strong>경도:</strong> {result.lng}
          </p>
        </section>
      )}

      <div className="map" ref={mapContainerRef} />
    </main>
  );
}
