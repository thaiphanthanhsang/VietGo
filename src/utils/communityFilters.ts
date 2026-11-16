import type { Trip } from '../types/trip';

export const SORTS = [
  'Phổ biến',
  'Mới nhất',
  'Ngân sách',
  'Thời gian',
] as const;
export type CommunitySort = (typeof SORTS)[number];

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

/** Sắp xếp lịch trình theo tiêu chí đã chọn (không đổi mảng gốc). */
export function sortTrips(trips: Trip[], sort: CommunitySort): Trip[] {
  const list = [...trips];
  switch (sort) {
    case 'Phổ biến':
      return list.sort((a, b) => b.likeCount - a.likeCount);
    case 'Mới nhất':
      return list.sort(
        (a, b) => (b.postedAt ?? b.createdAt) - (a.postedAt ?? a.createdAt),
      );
    case 'Ngân sách':
      return list.sort((a, b) => a.budgetPerPerson - b.budgetPerPerson);
    default:
      return list.sort((a, b) => a.dayCount - b.dayCount);
  }
}

/** Mã lịch trình được thích nhiều nhất trong danh sách, nếu đủ lượt thích để gọi là "Top yêu thích". */
export function topTripId(trips: Trip[]): string | undefined {
  const top = [...trips].sort((a, b) => b.likeCount - a.likeCount)[0];
  return top && top.likeCount >= TOP_LIKE_COUNT ? top.id : undefined;
}
