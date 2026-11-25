import { useCallback, useEffect, useState } from 'react';
import { setTripLiked, subscribeToMyLikes } from '../services/tripService';
import { getFirestoreErrorMessage } from '../utils/firestoreErrors';
import { useAuth } from './useAuth';
import { feedback } from '../feedback/feedback';

/**
 * Các chuyến đi người dùng đã thích (cập nhật theo thời gian thực) và hàm thích/bỏ thích.
 * `isLiked(id)` đổi ngay khi ghi xong, các thẻ dùng chung kết quả này tự đổi theo.
 */
export function useTripLikes() {
  const { user } = useAuth();
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const uid = user?.uid;

  useEffect(() => {
    if (!uid) return;
    return subscribeToMyLikes(uid, setLikedIds, () => setLikedIds(new Set()));
  }, [uid]);

  const isLiked = useCallback(
    (tripId: string) => likedIds.has(tripId),
    [likedIds],
  );

  const toggleLike = useCallback(
    /** Thích hoặc bỏ thích. Trả về `true` nếu ghi thành công. */
    async (tripId: string) => {
      if (!uid) return false;
      try {
        await setTripLiked(
          uid,
          tripId,
          !likedIds.has(tripId),
          user?.displayName || 'Một người dùng',
        );
        return true;
      } catch (error) {
        feedback.error('Không thực hiện được', getFirestoreErrorMessage(error));
        return false;
      }
    },
    [uid, likedIds, user?.displayName],
  );

  return { isLiked, toggleLike };
}
