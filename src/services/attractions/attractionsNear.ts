import type { NearbyPlace, TravelPlace } from '../../types/place';
import { distanceInMeters } from '../../utils/distance';
import { removeAccents } from '../../utils/text';
import { tourismAround } from '../nearby/tourismAround';
import { fetchWikidataAttractions } from './wikidataAttractions';

const DEFAULT_RADIUS_KM = 25;
const MAX_PLACES = 25;
const SAME_PLACE_DISTANCE_M = 400;

const cache = new Map<string, Promise<TravelPlace[]>>();

const osmToTravelPlace = (place: NearbyPlace): TravelPlace => ({
  id: `osm:${place.id}`,
  name: place.name,
  lat: place.lat,
  lng: place.lng,
  kind: place.kind,
  photo: place.photo,
  address: place.address,
  openingHours: place.openingHours,
  website: place.website,
  wikidataId: place.wikidataId,
  popularity: 0,
  sourceLabel: 'OpenStreetMap qua Geoapify',
});

/**
 * Ghép hai nguồn: Wikidata trước (có ảnh và mô tả), OpenStreetMap bổ sung các điểm Wikidata chưa có
 * (Wikidata thiếu dữ liệu ở nhiều tỉnh). Bỏ điểm trùng tên hoặc cách nhau dưới 400 m.
 */
async function loadAttractions(lat: number, lng: number, radiusKm: number) {
  const [wikidata, osm] = await Promise.allSettled([
    fetchWikidataAttractions(lat, lng, radiusKm),
    tourismAround(lat, lng, radiusKm * 1000),
  ]);
  if (wikidata.status === 'rejected' && osm.status === 'rejected') {
    throw wikidata.reason;
  }

  const places: TravelPlace[] =
    wikidata.status === 'fulfilled' ? [...wikidata.value] : [];
  const osmPlaces = osm.status === 'fulfilled' ? osm.value : [];
  for (const candidate of osmPlaces.map(osmToTravelPlace)) {
    if (places.length >= MAX_PLACES) break;
    const isDuplicate = places.some(
      existing =>
        removeAccents(existing.name) === removeAccents(candidate.name) ||
        distanceInMeters(
          existing.lat,
          existing.lng,
          candidate.lat,
          candidate.lng,
        ) < SAME_PLACE_DISTANCE_M,
    );
    if (!isDuplicate) places.push(candidate);
  }
  return places;
}

/**
 * Điểm du lịch quanh tâm một tỉnh (bán kính mặc định 25 km để ít tràn sang tỉnh bên cạnh).
 * Lưu tạm trong phiên theo `cacheKey` (thường là mã tỉnh).
 */
export function attractionsNear(
  cacheKey: string,
  lat: number,
  lng: number,
  radiusKm = DEFAULT_RADIUS_KM,
) {
  if (!cache.has(cacheKey)) {
    cache.set(
      cacheKey,
      loadAttractions(lat, lng, radiusKm).catch(error => {
        cache.delete(cacheKey);
        throw error;
      }),
    );
  }
  return cache.get(cacheKey)!;
}
