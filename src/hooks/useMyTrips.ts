import { useEffect, useState } from 'react';
import { subscribeToMyTrips } from '../services/tripService';
import type { Trip } from '../types/trip';
import { getFirestoreErrorMessage } from '../utils/firestoreErrors';
import { useAuth } from './useAuth';

type MyTripsState =
  | { status: 'loading' }
  | { status: 'ready'; trips: Trip[] }
  | { status: 'error'; message: string };

/**
 * Các chuyến đi của người dùng đang đăng nhập, cập nhật theo thời gian thực
 * (thêm/sửa/xoá ở đâu, danh sách này tự đổi theo). Tự huỷ lắng nghe khi màn hình đóng.
 */
export function useMyTrips(): MyTripsState {
  const { user } = useAuth();
  const [state, setState] = useState<MyTripsState>({ status: 'loading' });
  const userId = user?.uid;

  useEffect(() => {
    if (!userId) return;
    setState({ status: 'loading' });
    return subscribeToMyTrips(
      userId,
      trips => setState({ status: 'ready', trips }),
      error =>
        setState({ status: 'error', message: getFirestoreErrorMessage(error) }),
    );
  }, [userId]);

  return state;
}
