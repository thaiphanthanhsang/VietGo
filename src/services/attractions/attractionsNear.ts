import type { NearbyPlace, TravelPlace } from '../../types/place';
import { distanceInMeters } from '../../utils/distance';
import { removeAccents } from '../../utils/text';
import { tourismAround } from '../nearby/tourismAround';
import { measure } from '../performance';
import {
  readCachedAttractions,
  writeCachedAttractions,
} from './attractionsCache';
import { fetchMapsAttractions } from './mapsAttractions';
import { fetchWikidataAttractions } from './wikidataAttractions';

const DEFAULT_RADIUS_KM = 25;
// Tối đa điểm trong danh sách một tỉnh (Google Maps trước, rồi Wikidata, rồi OpenStreetMap bổ sung). Giữ ≤ 60 để khớp quy tắc Firestore.
// 45 để OpenStreetMap còn chỗ sau khi Google Maps và Wikidata chiếm tối đa 20 mỗi nguồn: OSM xếp theo khoảng cách tới tâm tỉnh nên nhiều điểm
// đáng xem (ví dụ Phố Sách Hà Nội, thứ 27 trong 40 điểm gần tâm) bị cắt nếu chỉ giữ 25.
const MAX_PLACES = 45;
const SAME_PLACE_DISTANCE_M = 400;

/** Danh sách lấy từ đâu: bộ nhớ đệm Firestore còn hạn, bản Firestore đã hết hạn (dùng tạm), hay gọi API mới. */
export type AttractionsSource = 'firestore' | 'firestore_stale' | 'network';

type Loaded = {
  /** Điểm hiện sớm: từ Firestore nếu có, không thì từ OpenStreetMap (nhanh, một lời gọi). */
  quick: Promise<TravelPlace[]>;
  /** Danh sách đầy đủ (bản Firestore, hoặc ghép Wikidata và OpenStreetMap). */
  full: Promise<TravelPlace[]>;
  /** Nguồn của `full`, dùng để gắn vào trace Performance. */
  source: Promise<AttractionsSource>;
};

type Network = {
  quick: Promise<TravelPlace[]>;
  full: Promise<TravelPlace[]>;
  /** `true` khi cả hai nguồn đều trả được dữ liệu. Thiếu một nguồn thì không ghi lên Firestore để khỏi lưu bản nghèo. */
  isComplete: Promise<boolean>;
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
 * Ghép ba nguồn: Google Maps trước (nổi tiếng nhất, có ảnh thật), rồi Wikidata (có ảnh và mô tả), OpenStreetMap bổ sung
 * các điểm còn thiếu (Wikidata thiếu dữ liệu ở nhiều tỉnh). Bỏ điểm trùng tên hoặc cách nhau dưới 400 m.
 */
function mergePlaces(
  maps: TravelPlace[],
  wikidata: TravelPlace[],
  osm: TravelPlace[],
) {
  const places: TravelPlace[] = [];
  for (const candidate of [...maps, ...wikidata, ...osm]) {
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

/** Gọi API thật (Google Maps + Wikidata + OpenStreetMap), chậm nên chỉ dùng khi Firestore chưa có bản còn hạn. */
function loadFromNetwork(
  lat: number,
  lng: number,
  radiusKm: number,
  provinceName?: string,
): Network {
  // Ba nguồn chạy song song, mỗi nguồn có trace riêng để biết nguồn nào chậm trên Performance Monitoring.
  // Google Maps chỉ chạy khi biết tên tỉnh; lỗi hay hết lượt thì bỏ nguồn này, hai nguồn kia vẫn dùng được.
  const maps = measure('attractions_maps', async () =>
    provinceName ? fetchMapsAttractions(provinceName, lat, lng) : [],
  );
  const wikidata = measure('attractions_wikidata', () =>
    fetchWikidataAttractions(lat, lng, radiusKm),
  );
  const osm = measure('attractions_osm', () =>
    tourismAround(lat, lng, radiusKm * 1000),
  ).then(places => places.map(osmToTravelPlace));

  // Tránh cảnh báo "unhandled rejection" khi một nguồn lỗi mà nhánh kia vẫn dùng được.
  wikidata.catch(() => undefined);
  osm.catch(() => undefined);
  maps.catch(() => undefined);

  const settled = Promise.allSettled([wikidata, osm, maps]);
  // Thiếu một trong ba nguồn thì không lưu Firestore (bản thiếu sẽ bị dùng suốt thời hạn lưu).
  const isComplete = settled.then(results =>
    results.every(result => result.status === 'fulfilled'),
  );
  const full = settled.then(([w, o, m]) => {
    if (w.status === 'rejected' && o.status === 'rejected') throw w.reason;
    return mergePlaces(
      m.status === 'fulfilled' ? m.value : [],
      w.status === 'fulfilled' ? w.value : [],
      o.status === 'fulfilled' ? o.value : [],
    );
  });
  return { quick: osm, full, isComplete };
}

/**
 * Đọc Firestore trước. Có bản còn hạn thì dùng luôn (không gọi API). Chưa có hoặc hết hạn thì gọi API,
 * rồi ghi kết quả lên Firestore cho người sau. Gọi API lỗi mà còn bản cũ thì dùng bản cũ.
 */
function load(
  provinceId: string,
  lat: number,
  lng: number,
  radiusKm: number,
  provinceName?: string,
): Loaded {
  const plan = measure('attractions_firestore_read', async setAttribute => {
    const cached = await readCachedAttractions(provinceId);
    setAttribute('result', !cached ? 'miss' : cached.isFresh ? 'hit' : 'stale');
    return cached;
  }).then(cached => {
    if (cached?.isFresh) return { cached, network: null };
    return {
      cached,
      network: loadFromNetwork(lat, lng, radiusKm, provinceName),
    };
  });

  const quick = plan.then(({ cached, network }) =>
    network ? cached?.places ?? network.quick : cached!.places,
  );

  const outcome = plan.then(async ({ cached, network }) => {
    if (!network) {
      return { places: cached!.places, source: 'firestore' as const };
    }
    try {
      const places = await network.full;
      // Chỉ lưu bản đầy đủ: một nguồn chậm/lỗi một lần không được làm cả tỉnh kẹt với danh sách nghèo.
      // Không đợi ghi xong: người dùng đã có dữ liệu để xem.
      if (await network.isComplete) writeCachedAttractions(provinceId, places);
      return { places, source: 'network' as const };
    } catch (error) {
      if (cached) {
        return { places: cached.places, source: 'firestore_stale' as const };
      }
      throw error;
    }
  });

  const full = outcome.then(result => result.places);
  const source = outcome.then(result => result.source);
  return { quick, full, source };
}

/**
 * Điểm du lịch quanh tâm một tỉnh (bán kính mặc định 25 km để ít tràn sang tỉnh bên cạnh).
 * `cacheKey` là mã tỉnh, dùng cho cả bộ nhớ trong phiên lẫn tài liệu Firestore. `quick` có sớm hơn `full`
 * nên màn hình hiện danh sách OpenStreetMap trước, rồi thay bằng bản đầy đủ khi Wikidata xong.
 */
export function attractionsNear(
  cacheKey: string,
  lat: number,
  lng: number,
  radiusKm = DEFAULT_RADIUS_KM,
  /** Tên tỉnh: có thì thêm điểm nổi tiếng từ Google Maps (cần khoá SerpApi). */
  provinceName?: string,
): Loaded {
  let loaded = cache.get(cacheKey);
  if (!loaded) {
    loaded = load(cacheKey, lat, lng, radiusKm, provinceName);
    const current = loaded;
    // Lỗi cả hai nguồn: bỏ khỏi cache để lần sau thử lại.
    current.full.catch(() => {
      if (cache.get(cacheKey) === current) cache.delete(cacheKey);
    });
    cache.set(cacheKey, loaded);
  }
  return loaded;
}
