import type { NearbyPlace, TravelPlace } from '../../types/place';
import { distanceInMeters } from '../../utils/distance';
import { removeAccents } from '../../utils/text';
import { tourismAround } from '../nearby/tourismAround';
import { measure } from '../performance';
import { fetchWikidataAttractions } from './wikidataAttractions';

const DEFAULT_RADIUS_KM = 25;
const MAX_PLACES = 25;
const SAME_PLACE_DISTANCE_M = 400;

type Loaded = {
  /** Điểm từ OpenStreetMap: nhanh (một lời gọi), về trước để hiện sớm. */
  quick: Promise<TravelPlace[]>;
  /** Danh sách đầy đủ sau khi ghép Wikidata và OpenStreetMap. */
  full: Promise<TravelPlace[]>;
};

const cache = new Map<string, Loaded>();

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
function mergePlaces(wikidata: TravelPlace[], osm: TravelPlace[]) {
  const places = [...wikidata];
  for (const candidate of osm) {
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

function load(lat: number, lng: number, radiusKm: number): Loaded {
  // Hai nguồn chạy song song, mỗi nguồn có trace riêng để biết nguồn nào chậm trên Performance Monitoring.
  const wikidata = measure('attractions_wikidata', () =>
    fetchWikidataAttractions(lat, lng, radiusKm),
  );
  const osm = measure('attractions_osm', () =>
    tourismAround(lat, lng, radiusKm * 1000),
  ).then(places => places.map(osmToTravelPlace));

  // Tránh cảnh báo "unhandled rejection" khi một nguồn lỗi mà nhánh kia vẫn dùng được.
  wikidata.catch(() => undefined);
  osm.catch(() => undefined);

  const full = Promise.allSettled([wikidata, osm]).then(([w, o]) => {
    if (w.status === 'rejected' && o.status === 'rejected') throw w.reason;
    return mergePlaces(
      w.status === 'fulfilled' ? w.value : [],
      o.status === 'fulfilled' ? o.value : [],
    );
  });
  return { quick: osm, full };
}

/**
 * Điểm du lịch quanh tâm một tỉnh (bán kính mặc định 25 km để ít tràn sang tỉnh bên cạnh).
 * Lưu tạm trong phiên theo `cacheKey` (thường là mã tỉnh). `quick` có sớm hơn `full`
 * nên màn hình hiện danh sách OpenStreetMap trước, rồi thay bằng bản đầy đủ khi Wikidata xong.
 */
export function attractionsNear(
  cacheKey: string,
  lat: number,
  lng: number,
  radiusKm = DEFAULT_RADIUS_KM,
): Loaded {
  let loaded = cache.get(cacheKey);
  if (!loaded) {
    loaded = load(lat, lng, radiusKm);
    const current = loaded;
    // Lỗi cả hai nguồn: bỏ khỏi cache để lần sau thử lại.
    current.full.catch(() => {
      if (cache.get(cacheKey) === current) cache.delete(cacheKey);
    });
    cache.set(cacheKey, loaded);
  }
  return loaded;
}
