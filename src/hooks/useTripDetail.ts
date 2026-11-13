import { useEffect, useState } from 'react';
import { subscribeToTrip, subscribeToTripDays } from '../services/tripService';
import type { Trip, TripDay } from '../types/trip';
import { getFirestoreErrorMessage } from '../utils/firestoreErrors';

export type TripDetailState =
  /** Chưa có `tripId` (ví dụ form đang ở chế độ tạo mới): không tải gì. */
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'error'; message: string }
  | { status: 'ready'; trip: Trip; days: TripDay[] };

/**
 * Một chuyến đi cùng các ngày của nó, cập nhật theo thời gian thực
 * (thêm/xoá điểm dừng ở đâu, màn hình này tự đổi theo). Tự huỷ lắng nghe khi màn hình đóng.
 */
export function useTripDetail(tripId?: string): TripDetailState {
  const [trip, setTrip] = useState<Trip | null | undefined>(undefined);
  const [days, setDays] = useState<TripDay[] | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tripId) return;
    setTrip(undefined);
    setDays(undefined);
    setError(null);
    const onError = (e: Error) => setError(getFirestoreErrorMessage(e));
    const stopTrip = subscribeToTrip(tripId, setTrip, onError);
    const stopDays = subscribeToTripDays(tripId, setDays, onError);
    return () => {
      stopTrip();
      stopDays();
    };
  }, [tripId]);

  if (!tripId) return { status: 'idle' };
  if (error) return { status: 'error', message: error };
  if (trip === null) return { status: 'missing' };
  if (trip === undefined || days === undefined) return { status: 'loading' };
  return { status: 'ready', trip, days };
}
