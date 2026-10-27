import type { Coordinates } from '../../types/location';
import type { SearchHit } from '../../types/search';
import { distanceInMeters } from '../../utils/distance';
import { createNameMatcher, removeAccents } from '../../utils/text';
import { fetchAutocomplete } from '../geoapify/autocompleteApi';
import { autocompleteToSearchHit } from './toSearchHit';

const PLACES_LIMIT = 8;
const GENERAL_LIMIT = 6;
const DUPLICATE_DISTANCE_M = 100;
const FALLBACK_RESULT_COUNT = 5;

const cache = new Map<string, Promise<SearchHit[]>>();

const toHits = (
  results: Awaited<ReturnType<typeof fetchAutocomplete>>,
  near?: Coordinates,
) =>
  results
    .map(result => autocompleteToSearchHit(result, near))
    .filter((hit): hit is SearchHit => hit !== null);

async function load(text: string, near?: Coordinates): Promise<SearchHit[]> {
  // Hai truy vấn song song: chỉ địa điểm kinh doanh (bắt tên quán tốt hơn) và chung (thành phố, đường, phường).
  const [places, general] = await Promise.allSettled([
    fetchAutocomplete(text, near, true, PLACES_LIMIT),
    fetchAutocomplete(text, near, false, GENERAL_LIMIT),
  ]);
  if (places.status === 'rejected' && general.status === 'rejected') {
    throw places.reason;
  }
  const placeHits =
    places.status === 'fulfilled' ? toHits(places.value, near) : [];
  const generalHits =
    general.status === 'fulfilled' ? toHits(general.value, near) : [];

  // Khu vực hành chính trước ("đà lạt" ra thành phố Đà Lạt trước khách sạn), rồi địa điểm, rồi đường/toà nhà.
  const ordered = [
    ...generalHits.filter(hit => hit.isArea),
    ...placeHits,
    ...generalHits.filter(hit => !hit.isArea),
  ];
  const unique: SearchHit[] = [];
  for (const hit of ordered) {
    const isDuplicate = unique.some(
      other =>
        other.name === hit.name &&
        distanceInMeters(other.lat, other.lng, hit.lat, hit.lng) <
          DUPLICATE_DISTANCE_M,
    );
    if (!isDuplicate) unique.push(hit);
  }

  // Máy chủ tìm gần đúng ("phở" ra "Phong Phú"): giữ kết quả chứa đúng từ khoá;
  // không có kết quả nào thì chỉ lấy vài địa điểm gần đúng nhất.
  const matches = createNameMatcher(text);
  const exact = unique.filter(
    hit =>
      matches(hit.name) ||
      (!hit.isArea && !!hit.address && matches(hit.address)),
  );
  return exact.length
    ? exact
    : unique.filter(hit => !hit.isArea).slice(0, FALLBACK_RESULT_COUNT);
}

/** Tìm địa điểm khắp Việt Nam theo từ khoá, ưu tiên gần `near`. Lưu tạm theo từ khoá. */
export function searchEverywhere(text: string, near?: Coordinates) {
  const keyword = text.trim();
  const nearKey = near ? `${near.lat.toFixed(2)},${near.lng.toFixed(2)}` : '';
  const cacheKey = `${removeAccents(keyword)}|${nearKey}`;
  if (!cache.has(cacheKey)) {
    cache.set(
      cacheKey,
      load(keyword, near).catch(error => {
        cache.delete(cacheKey);
        throw error;
      }),
    );
  }
  return cache.get(cacheKey)!;
}
