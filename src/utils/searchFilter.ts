import type { SearchFilter, SearchHit } from '../types/search';

/** Kết quả có thuộc bộ lọc đang chọn không ("Tất cả" nhận mọi kết quả). */
export function matchesFilter(hit: SearchHit, filter: SearchFilter) {
  if (filter === 'all') return true;
  if (filter === 'cafe') return hit.isCafe;
  return hit.group === filter;
}
