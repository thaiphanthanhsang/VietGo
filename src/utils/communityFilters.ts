import type { Trip } from '../types/trip';

export const SORTS = ['Phổ biến', 'Mới nhất'] as const;
export type CommunitySort = (typeof SORTS)[number];

/** Cách mỗi kiểu sắp xếp được Firestore thực hiện: trường để sắp xếp và chiều. */
export const SORT_QUERY: Record<
  CommunitySort,
  { field: string; direction: 'asc' | 'desc' }
> = {
  'Phổ biến': { field: 'likeCount', direction: 'desc' },
  'Mới nhất': { field: 'postedAt', direction: 'desc' },
};

export const DAY_FILTERS = [
  { label: 'Tất cả', ok: (_days: number) => true },
  { label: '1 ngày', ok: (days: number) => days === 1 },
  { label: '2 - 3 ngày', ok: (days: number) => days >= 2 && days <= 3 },
  { label: 'Từ 4 ngày', ok: (days: number) => days >= 4 },
];

export const BUDGET_FILTERS = [
  { label: 'Tất cả', min: 0, max: Infinity },
  { label: 'Dưới 1 triệu', min: 0, max: 1e6 },
  { label: '1 - 2 triệu', min: 1e6, max: 2e6 },
  { label: '2 - 4 triệu', min: 2e6, max: 4e6 },
  { label: 'Trên 4 triệu', min: 4e6, max: Infinity },
];

/** Từ ngần này lượt thích trở lên, lịch trình được thích nhiều nhất của tỉnh mới có nhãn "Top yêu thích". */
const TOP_LIKE_COUNT = 10;

/** Mã lịch trình được thích nhiều nhất trong danh sách, nếu đủ lượt thích để gọi là "Top yêu thích". */
export function topTripId(trips: Trip[]): string | undefined {
  const top = [...trips].sort((a, b) => b.likeCount - a.likeCount)[0];
  return top && top.likeCount >= TOP_LIKE_COUNT ? top.id : undefined;
}
