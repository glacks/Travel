# Travel

React + Google Maps API 연동 예제입니다.

## 실행 방법

```bash
npm install
cp .env.example .env
npm run dev
```

`.env`에 Google Maps API 키를 넣어주세요.

```bash
VITE_GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
```

## 기능

- Google Maps JavaScript API 로딩
- 입력한 여행지 주소 Geocoding
- 검색 결과 좌표/주소 표시
- 지도의 마커 위치 업데이트

## 보안 메모

- API 키는 코드에 하드코딩하지 않고 환경 변수로만 주입합니다.
- Google Cloud Console에서 HTTP referrer 제한을 반드시 설정하세요.
