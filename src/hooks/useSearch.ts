import { useEffect, useRef, useState } from 'react';
import { measure } from '../services/performance';
import { searchEverywhere, searchNearby } from '../services/search';
import type { Coordinates } from '../types/location';
import type { SearchHit } from '../types/search';
import { distanceInMeters } from '../utils/distance';
import { removeAccents } from '../utils/text';
import { usePlacePhotos } from './usePlacePhotos';

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 350;
const MAX_NEARBY_RESULTS = 30;
const SAME_PLACE_DISTANCE_M = 200;

type SearchState = {
  status: 'idle' | 'loading' | 'ok' | 'error';
  /** Kết quả quanh người dùng (lọc theo tên trên máy). */
  nearbyHits: SearchHit[];
  /** Kết quả khắp Việt Nam từ máy chủ, đã bỏ những điểm trùng với `nearbyHits`. */
  everywhereHits: SearchHit[];
  error?: string;
};

const IDLE: SearchState = {
  status: 'idle',
  nearbyHits: [],
  everywhereHits: [],
};

/**
 * Tìm địa điểm theo từ khoá. Đợi người dùng ngừng gõ 350 ms mới tìm, và bỏ kết quả
 * của lần gõ cũ nếu về muộn hơn lần gõ mới.
 */
export function useSearch(query: string, near: Coordinates | null) {
  const [state, setState] = useState<SearchState>(IDLE);
  const latestRequest = useRef(0);
  const keyword = query.trim();

  useEffect(() => {
    if (keyword.length < MIN_QUERY_LENGTH) {
      latestRequest.current += 1;
      setState(IDLE);
      return;
    }
    const requestId = ++latestRequest.current;
    setState(previous => ({ ...previous, status: 'loading' }));

    const timer = setTimeout(async () => {
      const [nearby, everywhere] = await measure(
        'search_places',
        () =>
          Promise.allSettled([
            near
              ? searchNearby(keyword, near)
              : Promise.resolve([] as SearchHit[]),
            searchEverywhere(keyword, near ?? undefined),
          ]),
        { hasLocation: near ? 'yes' : 'no' },
      );
      if (requestId !== latestRequest.current) return;

      if (nearby.status === 'rejected' && everywhere.status === 'rejected') {
        setState({
          status: 'error',
          nearbyHits: [],
          everywhereHits: [],
          error: (everywhere.reason as Error).message,
        });
        return;
      }
      const nearbyHits = nearby.status === 'fulfilled' ? nearby.value : [];
      const everywhereHits = (
        everywhere.status === 'fulfilled' ? everywhere.value : []
      ).filter(
        hit =>
          !nearbyHits.some(
            other =>
              removeAccents(other.name) === removeAccents(hit.name) &&
              distanceInMeters(other.lat, other.lng, hit.lat, hit.lng) <
                SAME_PLACE_DISTANCE_M,
          ),
      );
      setState({
        status: 'ok',
        nearbyHits: nearbyHits.slice(0, MAX_NEARBY_RESULTS),
        everywhereHits,
      });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [keyword, near?.lat, near?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  // Kết quả tìm kiếm chỉ dùng ảnh đã có trên Firestore (không tìm mới cho kết quả tạm).
  const nearbyHits = usePlacePhotos(state.nearbyHits, { readOnly: true });
  const everywhereHits = usePlacePhotos(state.everywhereHits, {
    readOnly: true,
  });

  return {
    ...state,
    nearbyHits,
    everywhereHits,
    isSearching: keyword.length >= MIN_QUERY_LENGTH,
  };
}
