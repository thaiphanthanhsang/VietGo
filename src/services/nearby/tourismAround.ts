import type { NearbyPlace } from '../../types/place';
import { fetchPlaceFeatures } from '../geoapify/placesApi';
import { parsePlaces } from './parsePlaces';

const TOURISM_CATEGORIES = [
  'tourism.attraction',
  'tourism.sights',
  'beach',
  'national_park',
  'natural',
  'leisure.park',
  'entertainment.theme_park',
  'entertainment.zoo',
  'entertainment.aquarium',
];
// Lấy dư (nhiều mục bị loại vì không tên, tượng đài/tưởng niệm hoặc trùng với Wikidata) để sau khi lọc vẫn đủ điểm.
const TOURISM_LIMIT = 80;

/** Điểm tham quan, thiên nhiên, công viên quanh (lat, lng) trong bán kính `radius` mét (OpenStreetMap qua Geoapify). */
export async function tourismAround(
  lat: number,
  lng: number,
  radius: number,
): Promise<NearbyPlace[]> {
  const features = await fetchPlaceFeatures(
    TOURISM_CATEGORIES,
    TOURISM_LIMIT,
    lat,
    lng,
    radius,
  );
  return parsePlaces(features, 'checkin', lat, lng, new Set());
}
