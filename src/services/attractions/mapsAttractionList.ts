// Chuyển kết quả Google Maps (SerpApi) thành danh sách điểm du lịch của tỉnh. Hàm thuần, không gọi mạng (để test được).
import type { TravelPlace } from '../../types/place';
import { mapsPlaceToPhoto, type MapsPlace } from '../../utils/serpMaps';
import { removeAccents } from '../../utils/text';
import { isExcludedName } from '../nearby/exclusions';

export const MAX_MAPS_PLACES = 20;
/** Địa điểm ít lượt đánh giá thường là điểm nhỏ hoặc nhập nhằng: bỏ khi đã biết số lượt. */
const MIN_REVIEWS = 20;
/** Loại địa điểm ngoài phạm vi sản phẩm (bảo tàng, tưởng niệm, nghĩa trang...), thêm vào các tên đã loại ở `exclusions`. */
const EXCLUDED_TYPES = /bao tang|tuong niem|nghia trang|lang |dai tuong/;

/**
 * Danh sách điểm du lịch từ kết quả Maps: bỏ trùng, bỏ điểm không ảnh, ít đánh giá hoặc ngoài phạm vi sản phẩm; xếp theo
 * số lượt đánh giá giảm dần; tối đa `limit` điểm.
 */
export function mapsPlacesToAttractions(
  places: MapsPlace[],
  limit = MAX_MAPS_PLACES,
): TravelPlace[] {
  const seen = new Set<string>();
  const kept: MapsPlace[] = [];
  for (const place of places) {
    if (!place.placeId || seen.has(place.placeId)) continue;
    if (!place.thumbnail && !place.serpThumbnail) continue;
    if (place.reviews != null && place.reviews < MIN_REVIEWS) continue;
    if (isExcludedName(place.title)) continue;
    if (place.type && EXCLUDED_TYPES.test(removeAccents(place.type) + ' '))
      continue;
    seen.add(place.placeId);
    kept.push(place);
  }
  return kept
    .sort((a, b) => (b.reviews ?? 0) - (a.reviews ?? 0))
    .slice(0, limit)
    .map(place => ({
      id: `gm:${place.placeId}`,
      name: place.title,
      lat: place.lat,
      lng: place.lng,
      kind: place.type ?? 'Điểm tham quan',
      photo: mapsPlaceToPhoto(place),
      address: place.address,
      popularity: place.reviews ?? 0,
      sourceLabel: 'Google Maps',
    }));
}
