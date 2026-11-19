import { useEffect, useState } from 'react';
import { provinces } from '../data/provinces';
import {
  getCachedProvinceCounts,
  setCachedProvinceCounts,
} from '../services/publicTripsCache';
import { countPublicTripsByProvince } from '../services/tripService';

const NO_COUNTS: Record<string, number> = {};

/**
 * Số lịch trình công khai của từng tỉnh, chỉ đếm khi `enabled` (bảng chọn tỉnh đang mở)
 * và dùng lại kết quả đã đếm trong vài phút. Chưa đếm xong hoặc lỗi thì trả về rỗng.
 */
export function useProvinceCounts(enabled: boolean) {
  const [counts, setCounts] = useState(NO_COUNTS);

  useEffect(() => {
    if (!enabled) return;
    const cached = getCachedProvinceCounts();
    if (cached) {
      setCounts(cached);
      return;
    }
    let cancelled = false;
    countPublicTripsByProvince(provinces.map(province => province.id))
      .then(result => {
        setCachedProvinceCounts(result);
        if (!cancelled) setCounts(result);
      })
      .catch(error => console.warn('[Community] Không đếm được tỉnh:', error));
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return counts;
}
