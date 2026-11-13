import { useEffect, useState } from 'react';
import { subscribeToPublicTrips } from '../services/tripService';
import type { Trip } from '../types/trip';
import { getFirestoreErrorMessage } from '../utils/firestoreErrors';

type PublicTripsState =
  | { status: 'loading' }
  | { status: 'ready'; trips: Trip[] }
  | { status: 'error'; message: string };

/**
 * Các chuyến đi công khai của một tỉnh (lịch trình cộng đồng), cập nhật theo thời gian thực.
 * Tự huỷ lắng nghe khi màn hình đóng hoặc đổi tỉnh.
 */
export function usePublicTrips(provinceId: string): PublicTripsState {
  const [state, setState] = useState<PublicTripsState>({ status: 'loading' });

  useEffect(() => {
    setState({ status: 'loading' });
    return subscribeToPublicTrips(
      provinceId,
      trips => setState({ status: 'ready', trips }),
      error =>
        setState({ status: 'error', message: getFirestoreErrorMessage(error) }),
    );
  }, [provinceId]);

  return state;
}
