import { useEffect, useRef, useState } from 'react';
import { getProvinceById, provinces } from '../data/provinces';
import { measure } from '../services/performance';
import {
  countPublicTripsByProvince,
  fetchCommunityTotals,
  subscribeToTopPublicTrips,
} from '../services/tripService';
import type { Trip } from '../types/trip';
import type { ProvinceBar } from '../screens/stats/components/ProvinceBars';
import { getFirestoreErrorMessage } from '../utils/firestoreErrors';

const TOP_PROVINCES = 5;
const TOP_TRIPS = 3;
/** Gom các thay đổi dồn dập (hai danh sách cùng báo một lúc) thành một lần đếm lại. */
const RECOUNT_DELAY = 500;

export type CommunityStats = {
  planCount: number;
  likeCount: number;
  likedPlanCount: number;
  provinceCount: number;
  bars: ProvinceBar[];
  topLiked: Trip[];
  recent: Trip[];
};

type CommunityStatsState =
  | { status: 'loading' }
  | { status: 'ready'; stats: CommunityStats }
  | { status: 'error'; message: string };

type Aggregates = Pick<
  CommunityStats,
  'planCount' | 'likeCount' | 'likedPlanCount' | 'provinceCount' | 'bars'
>;

async function loadAggregates(): Promise<Aggregates> {
  const [totals, byProvince] = await measure('community_stats', () =>
    Promise.all([
      fetchCommunityTotals(),
      countPublicTripsByProvince(provinces.map(province => province.id)),
    ]),
  );
  const withPlans = Object.keys(byProvince).filter(id => byProvince[id] > 0);
  const bars: ProvinceBar[] = withPlans
    .map(id => ({
      id,
      name: getProvinceById(id)?.name ?? id,
      count: byProvince[id],
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_PROVINCES);
  return { ...totals, provinceCount: withPlans.length, bars };
}

/**
 * Số liệu thống kê cộng đồng. Hai bảng xếp hạng (được thích nhiều nhất, mới đăng) nghe thời gian
 * thực chỉ vài tài liệu mỗi bảng; các số tổng hợp dùng phép đếm/cộng gộp của Firestore
 * và được đếm lại mỗi khi một trong hai bảng đổi (có người đăng hoặc thích).
 */
export function useCommunityStats(): CommunityStatsState {
  const [state, setState] = useState<CommunityStatsState>({
    status: 'loading',
  });
  const topLikedRef = useRef<Trip[] | null>(null);
  const recentRef = useRef<Trip[] | null>(null);
  const aggregatesRef = useRef<Aggregates | null>(null);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const publish = () => {
      const aggregates = aggregatesRef.current;
      const topLiked = topLikedRef.current;
      const recent = recentRef.current;
      if (!active || !aggregates || !topLiked || !recent) return;
      setState({
        status: 'ready',
        stats: {
          ...aggregates,
          topLiked: topLiked.filter(trip => trip.likeCount > 0),
          recent,
        },
      });
    };

    const recount = () => {
      loadAggregates()
        .then(aggregates => {
          aggregatesRef.current = aggregates;
          publish();
        })
        .catch(error => {
          console.warn('[Stats] Không tổng hợp được:', error);
          if (active) {
            setState({
              status: 'error',
              message: getFirestoreErrorMessage(error),
            });
          }
        });
    };

    const scheduleRecount = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(recount, RECOUNT_DELAY);
    };

    const onError = (error: Error) => {
      console.warn('[Stats] Không nghe được bảng xếp hạng:', error);
      if (active) {
        setState({ status: 'error', message: getFirestoreErrorMessage(error) });
      }
    };

    const stopLiked = subscribeToTopPublicTrips(
      'likeCount',
      TOP_TRIPS,
      trips => {
        topLikedRef.current = trips;
        scheduleRecount();
        publish();
      },
      onError,
    );
    const stopRecent = subscribeToTopPublicTrips(
      'postedAt',
      TOP_TRIPS,
      trips => {
        recentRef.current = trips;
        scheduleRecount();
        publish();
      },
      onError,
    );

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      stopLiked();
      stopRecent();
    };
  }, []);

  return state;
}
