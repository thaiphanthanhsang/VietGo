import type { SearchHit } from '../types/search';

/** Bộ lọc của màn "Thêm địa điểm". */
export type AddPlaceFilter = 'all' | 'cafe' | 'food' | 'checkin';

/** Địa điểm có thuộc bộ lọc đang chọn không ("Tất cả" nhận mọi địa điểm). */
export function matchesAddPlaceFilter(
  hit: SearchHit,
  filter: AddPlaceFilter,
): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'cafe':
      return hit.isCafe;
    case 'food':
      return hit.group === 'food' && !hit.isCafe;
    default:
      return hit.group === filter;
  }
}
