import { useEffect, useState } from 'react';
import { listNearbyHits } from '../services/search';
import type { Coordinates } from '../types/location';
import type { SearchHit } from '../types/search';
import { usePlacePhotos } from './usePlacePhotos';

/** Danh sách địa điểm quanh người dùng; `null` khi đang tải hoặc chưa biết vị trí. */
export function useNearbyHits(near: Coordinates | null) {
  const [hits, setHits] = useState<SearchHit[] | null>(null);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    listNearbyHits(near)
      .then(result => !cancelled && setHits(result))
      .catch(error => {
        console.warn(
          '[VietGo] Không tải được địa điểm quanh điểm đến:',
          (error as Error).message,
        );
        if (!cancelled) setHits([]);
      });
    return () => {
      cancelled = true;
    };
  }, [near]);

  // Danh sách này chỉ dùng ảnh đã có trên Firestore; ảnh mới do các màn hình chính (tỉnh, gần bạn) tìm.
  const resolved = usePlacePhotos(hits ?? NO_HITS, { readOnly: true });
  return hits ? resolved : null;
}

const NO_HITS: SearchHit[] = [];
