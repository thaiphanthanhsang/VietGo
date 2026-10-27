import type { NearbyPlace } from '../../types/place';
import { fetchPlaceFeatures } from '../geoapify/placesApi';
import { parsePlaces } from './parsePlaces';

const FOOD_CATEGORIES = ['catering'];
const OTHER_CATEGORIES = [
  'entertainment',
  'adult.nightclub',
  'leisure.park',
  'commercial.shopping_mall',
  'commercial.marketplace',
  'tourism',
  'natural',
  'beach',
];
const FOOD_LIMIT = 200;
const OTHER_LIMIT = 150;
const FOOD_MAX_RADIUS_M = 3000;

const cache = new Map<string, Promise<NearbyPlace[]>>();

async function loadPool(lat: number, lng: number, radius: number) {
  const [food, other] = await Promise.allSettled([
    fetchPlaceFeatures(
      FOOD_CATEGORIES,
      FOOD_LIMIT,
      lat,
      lng,
      Math.min(radius, FOOD_MAX_RADIUS_M),
    ),
    fetchPlaceFeatures(OTHER_CATEGORIES, OTHER_LIMIT, lat, lng, radius),
  ]);
  if (food.status === 'rejected' && other.status === 'rejected')
    throw food.reason;

  const seen = new Set<string>();
  return [food, other]
    .flatMap(result =>
      result.status === 'fulfilled'
        ? parsePlaces(result.value, 'auto', lat, lng, seen)
        : [],
    )
    .sort((a, b) => a.distance - b.distance);
}

/**
 * Kho địa điểm quanh vị trí để tìm theo tên ngay trên máy: tối đa 200 quán ăn/uống trong 3 km
 * và 150 địa điểm khác trong `radius`. Lưu tạm theo vị trí làm tròn ~1 km.
 */
export function placesPoolAround(lat: number, lng: number, radius = 5000) {
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)},${radius}`;
  if (!cache.has(cacheKey)) {
    cache.set(
      cacheKey,
      loadPool(lat, lng, radius).catch(error => {
        cache.delete(cacheKey);
        throw error;
      }),
    );
  }
  return cache.get(cacheKey)!;
}
