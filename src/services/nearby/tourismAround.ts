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
const TOURISM_LIMIT = 40;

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
