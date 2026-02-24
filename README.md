# Travel

React + Google Maps API 연동 예제입니다.

## 실행 방법

```bash
npm install
npm run dev
```

기본적으로 코드에 제공하신 API 키가 설정되어 있습니다.
원하면 `.env` 파일에서 아래 값을 덮어쓸 수 있습니다.

```bash
VITE_GOOGLE_MAPS_API_KEY=YOUR_KEY
```

## 기능

- Google Maps JavaScript API 로딩
- 입력한 여행지 주소 Geocoding
- 검색 결과 좌표/주소 표시
- 지도의 마커 위치 업데이트
