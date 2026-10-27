import type { NearbyPlace } from '../../types/place';
import { fetchPlaceFeatures } from '../geoapify/placesApi';
import { PLACE_GROUPS, PLACE_GROUP_KEYS } from './placeGroups';
import { parsePlaces } from './parsePlaces';
import { withTimeout } from '../../utils/withTimeout';

const WIDE_RADIUS_M = 3000;
const MIN_PLACES_PER_GROUP = 5;
const TOTAL_TIMEOUT_MS = 30000;

const cache = new Map<string, Promise<NearbyPlace[]>>();

async function loadPlaces(lat: number, lng: number, radius: number) {
  console.log(
    `[VietGo] Tải địa điểm quanh ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
  );
  const fetchGroup = (group: (typeof PLACE_GROUP_KEYS)[number], r: number) =>
    fetchPlaceFeatures(
      PLACE_GROUPS[group].categories,
      PLACE_GROUPS[group].limit,
      lat,
      lng,
      r,
    );

  const results = await Promise.allSettled(
    PLACE_GROUP_KEYS.map(group => fetchGroup(group, radius)),
  );
  // Một nhóm lỗi thì vẫn hiển thị các nhóm còn lại; chỉ báo lỗi khi tất cả đều lỗi.
  if (results.every(r => r.status === 'rejected')) {
    throw (results[0] as PromiseRejectedResult).reason;
  }

  const seen = new Set<string>();
  let places: NearbyPlace[] = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      places = places.concat(
        parsePlaces(result.value, PLACE_GROUP_KEYS[index], lat, lng, seen),
      );
    }
  });

  // Nhóm nào quá ít điểm thì tìm lại riêng nhóm đó với bán kính rộng hơn.
  const sparseGroups =
    radius < WIDE_RADIUS_M
      ? PLACE_GROUP_KEYS.filter(
          group =>
            places.filter(p => p.group === group).length < MIN_PLACES_PER_GROUP,
        )
      : [];
  const widerResults = await Promise.allSettled(
    sparseGroups.map(group => fetchGroup(group, WIDE_RADIUS_M)),
  );
  widerResults.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      places = places.concat(
        parsePlaces(result.value, sparseGroups[index], lat, lng, seen),
      );
    }
  });

  places.sort((a, b) => a.distance - b.distance);
  console.log(`[VietGo] Có ${places.length} địa điểm`);
  return places;
}

/** Địa điểm quanh (lat, lng) trong bán kính `radius` mét; lưu tạm theo vị trí làm tròn ~100 m. */
export function placesAround(lat: number, lng: number, radius = 1500) {
  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)},${radius}`;
  if (!cache.has(cacheKey)) {
    const request = withTimeout(
      loadPlaces(lat, lng, radius),
      TOTAL_TIMEOUT_MS,
      'Hết thời gian chờ tải địa điểm',
    ).catch(error => {
      cache.delete(cacheKey); // lỗi thì không nhớ, lần sau thử lại
      throw error;
    });
    cache.set(cacheKey, request);
  }
  return cache.get(cacheKey)!;
}
