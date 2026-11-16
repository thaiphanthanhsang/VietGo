import { useEffect, useState } from 'react';
import { subscribeToAllPublicTrips } from '../services/tripService';
import type { Trip } from '../types/trip';
import { getFirestoreErrorMessage } from '../utils/firestoreErrors';

type AllPublicTripsState =
  | { status: 'loading' }
  | { status: 'ready'; trips: Trip[] }
  | { status: 'error'; message: string };

/** Mọi chuyến đi công khai (lịch trình cộng đồng), cập nhật theo thời gian thực. */
export function useAllPublicTrips(): AllPublicTripsState {
  const [state, setState] = useState<AllPublicTripsState>({
    status: 'loading',
  });

  useEffect(
    () =>
      subscribeToAllPublicTrips(
        trips => setState({ status: 'ready', trips }),
        error =>
          setState({
            status: 'error',
            message: getFirestoreErrorMessage(error),
          }),
      ),
    [],
  );

  return state;
}
