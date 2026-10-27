import { useEffect, useState } from 'react';
import { listNearbyHits } from '../services/search';
import type { Coordinates } from '../types/location';
import type { SearchHit } from '../types/search';

/** Danh sách địa điểm quanh người dùng; `null` khi đang tải hoặc chưa biết vị trí. */
export function useNearbyHits(near: Coordinates | null) {
  const [hits, setHits] = useState<SearchHit[] | null>(null);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    listNearbyHits(near)
      .then(result => !cancelled && setHits(result))
      .catch(() => !cancelled && setHits([]));
    return () => {
      cancelled = true;
    };
  }, [near]);

  return hits;
}
