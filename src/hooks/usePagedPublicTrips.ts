import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getCachedPublicTrips,
  patchCachedLikeCount,
  publicTripsKey,
  setCachedPublicTrips,
  type TripCursor,
} from '../services/publicTripsCache';
import { measure } from '../services/performance';
import { fetchPublicTripsPage } from '../services/tripService';
import type { Trip } from '../types/trip';
import { CommunitySort, SORT_QUERY } from '../utils/communityFilters';
import { getFirestoreErrorMessage } from '../utils/firestoreErrors';

/** Số lịch trình tải mỗi lần (một trang). */
const PAGE_SIZE = 10;

type PagedState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ready';
      trips: Trip[];
      hasMore: boolean;
      isLoadingMore: boolean;
      isRefreshing: boolean;
    };

/**
 * Lịch trình công khai tải theo từng trang (cuộn gần cuối mới tải trang kế), có bản lưu tạm
 * theo (tỉnh, kiểu sắp xếp) để quay lại màn hình không phải tải lại.
 */
export function usePagedPublicTrips(
  provinceId: string | null,
  sort: CommunitySort,
) {
  const [state, setState] = useState<PagedState>({ status: 'loading' });
  const key = publicTripsKey(provinceId, sort);
  const cursorRef = useRef<TripCursor | null>(null);
  // Mỗi lần đổi cách xem hoặc làm mới thì tăng số này; kết quả trả về muộn của lần cũ bị bỏ.
  const requestRef = useRef(0);

  const loadFirstPage = useCallback(
    async (isRefresh: boolean) => {
      const request = ++requestRef.current;
      if (isRefresh) {
        setState(prev =>
          prev.status === 'ready' ? { ...prev, isRefreshing: true } : prev,
        );
      } else {
        setState({ status: 'loading' });
      }
      try {
        const { field, direction } = SORT_QUERY[sort];
        const page = await measure(
          'community_first_page',
          () =>
            fetchPublicTripsPage({
              provinceId,
              sortField: field,
              sortDirection: direction,
              pageSize: PAGE_SIZE,
            }),
          {
            scope: provinceId ? 'province' : 'all',
            sort: String(sort),
            source: 'network',
          },
        );
        if (request !== requestRef.current) return;
        cursorRef.current = page.cursor;
        setCachedPublicTrips(key, { ...page, fetchedAt: Date.now() });
        setState({
          status: 'ready',
          trips: page.trips,
          hasMore: page.hasMore,
          isLoadingMore: false,
          isRefreshing: false,
        });
      } catch (error) {
        if (request !== requestRef.current) return;
        // Lỗi thiếu chỉ mục kèm đường dẫn tạo chỉ mục trong nội dung lỗi gốc.
        console.warn('[Community] Không tải được trang đầu:', error);
        setState({ status: 'error', message: getFirestoreErrorMessage(error) });
      }
    },
    [key, provinceId, sort],
  );

  useEffect(() => {
    const cached = getCachedPublicTrips(key);
    if (cached) {
      // Ghi một lần đo gần như 0 ms để so với lần tải qua mạng trên Console.
      measure('community_first_page', async () => undefined, {
        scope: provinceId ? 'province' : 'all',
        sort: String(sort),
        source: 'cache',
      });
      requestRef.current++;
      cursorRef.current = cached.cursor;
      setState({
        status: 'ready',
        trips: cached.trips,
        hasMore: cached.hasMore,
        isLoadingMore: false,
        isRefreshing: false,
      });
    } else {
      loadFirstPage(false);
    }
  }, [key, loadFirstPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = useCallback(async () => {
    if (state.status !== 'ready' || !state.hasMore || state.isLoadingMore) {
      return;
    }
    const request = requestRef.current;
    setState({ ...state, isLoadingMore: true });
    try {
      const { field, direction } = SORT_QUERY[sort];
      const page = await measure(
        'community_next_page',
        () =>
          fetchPublicTripsPage({
            provinceId,
            sortField: field,
            sortDirection: direction,
            pageSize: PAGE_SIZE,
            after: cursorRef.current,
          }),
        { scope: provinceId ? 'province' : 'all', sort: String(sort) },
      );
      if (request !== requestRef.current) return;
      cursorRef.current = page.cursor;
      const trips = [...state.trips, ...page.trips];
      setCachedPublicTrips(key, {
        trips,
        cursor: page.cursor,
        hasMore: page.hasMore,
        fetchedAt: Date.now(),
      });
      setState({
        status: 'ready',
        trips,
        hasMore: page.hasMore,
        isLoadingMore: false,
        isRefreshing: false,
      });
    } catch {
      if (request !== requestRef.current) return;
      // Giữ nguyên danh sách đã có; người dùng bấm "Tải thêm" để thử lại.
      setState({ ...state, isLoadingMore: false });
    }
  }, [key, provinceId, sort, state]);

  const refresh = useCallback(() => loadFirstPage(true), [loadFirstPage]);

  /** Cập nhật ngay số lượt thích hiển thị sau khi thích/bỏ thích (không cần tải lại cả trang). */
  const patchLikeCount = useCallback((tripId: string, delta: number) => {
    patchCachedLikeCount(tripId, delta);
    setState(prev =>
      prev.status === 'ready'
        ? {
            ...prev,
            trips: prev.trips.map(trip =>
              trip.id === tripId
                ? { ...trip, likeCount: Math.max(0, trip.likeCount + delta) }
                : trip,
            ),
          }
        : prev,
    );
  }, []);

  return { state, loadMore, refresh, patchLikeCount };
}
