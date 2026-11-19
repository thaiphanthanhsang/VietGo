import type { Trip } from '../types/trip';

/** Con trỏ của trang kế tiếp (tài liệu cuối của trang trước); kiểu thật do Firestore quản lý. */
export type TripCursor = unknown;

/** Một danh sách lịch trình công khai đã tải (một hoặc nhiều trang) cho một cách xem. */
export type PublicTripsEntry = {
  trips: Trip[];
  cursor: TripCursor | null;
  hasMore: boolean;
  fetchedAt: number;
};

/** Danh sách cũ hơn mức này (ms) thì tải lại thay vì dùng bản lưu. */
const CACHE_TTL = 2 * 60 * 1000;

const entries = new Map<string, PublicTripsEntry>();
let provinceCounts: { counts: Record<string, number>; fetchedAt: number } | null =
  null;

/** Số lịch trình công khai của từng tỉnh đã đếm, nếu còn mới. */
export function getCachedProvinceCounts() {
  return provinceCounts && Date.now() - provinceCounts.fetchedAt < CACHE_TTL
    ? provinceCounts.counts
    : undefined;
}

export function setCachedProvinceCounts(counts: Record<string, number>) {
  provinceCounts = { counts, fetchedAt: Date.now() };
}

export const publicTripsKey = (provinceId: string | null, sort: string) =>
  `${provinceId ?? 'all'}|${sort}`;

/** Bản lưu còn mới của một cách xem, hoặc `undefined` nếu chưa có / đã cũ. */
export function getCachedPublicTrips(key: string) {
  const entry = entries.get(key);
  return entry && Date.now() - entry.fetchedAt < CACHE_TTL ? entry : undefined;
}

export function setCachedPublicTrips(key: string, entry: PublicTripsEntry) {
  entries.set(key, entry);
}

/** Đổi số lượt thích của một chuyến đi trong mọi bản lưu (cập nhật ngay, không chờ tải lại). */
export function patchCachedLikeCount(tripId: string, delta: number) {
  entries.forEach((entry, key) => {
    entries.set(key, {
      ...entry,
      trips: entry.trips.map(trip =>
        trip.id === tripId
          ? { ...trip, likeCount: Math.max(0, trip.likeCount + delta) }
          : trip,
      ),
    });
  });
}

/** Xoá mọi bản lưu. Gọi khi dữ liệu công khai đổi (đăng, gỡ, sửa, xoá chuyến đi). */
export function clearPublicTripsCache() {
  entries.clear();
  provinceCounts = null;
}
