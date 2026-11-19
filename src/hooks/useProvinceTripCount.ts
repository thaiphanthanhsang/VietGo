import { useEffect, useState } from 'react';
import { countPublicTrips } from '../services/tripService';

/** Tổng số lịch trình công khai của một tỉnh (phép đếm gộp); `null` khi chưa đếm xong hoặc lỗi. */
export function useProvinceTripCount(provinceId: string): number | null {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setCount(null);
    countPublicTrips(provinceId)
      .then(total => {
        if (!cancelled) setCount(total);
      })
      .catch(error => console.warn('[Province] Không đếm được:', error));
    return () => {
      cancelled = true;
    };
  }, [provinceId]);

  return count;
}
