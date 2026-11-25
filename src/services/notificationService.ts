// Thông báo của người dùng: users/{uid}/notifications/{notificationId}
// Hiện chỉ có thông báo "có người thích lịch trình của bạn". Thông báo do chính người thích ghi cùng lúc với
// lượt thích (xem `setTripLiked`), nên không cần máy chủ; người nhận chỉ đọc và đánh dấu đã đọc.
import {
  collection,
  doc,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  writeBatch,
} from '@react-native-firebase/firestore';
import type { AppNotification } from '../types/notification';

const MAX_NOTIFICATIONS = 50;

const db = () => getFirestore();

/**
 * Tham chiếu thông báo "thích" của một người trên một lịch trình. Mã cố định theo (lịch trình, người thích)
 * nên thích, bỏ thích rồi thích lại không tạo thêm thông báo trùng.
 */
export const likeNotificationRef = (
  ownerId: string,
  tripId: string,
  actorId: string,
) => doc(db(), 'users', ownerId, 'notifications', `like-${tripId}-${actorId}`);

type RawDoc = { id: string; data: () => Record<string, any> | undefined };

function toNotification(snapshot: RawDoc): AppNotification {
  const data = snapshot.data() ?? {};
  return {
    id: snapshot.id,
    type: 'like',
    tripId: data.tripId ?? '',
    tripTitle: data.tripTitle ?? '',
    actorName: data.actorName ?? 'Một người dùng',
    createdAt:
      data.createdAt && typeof data.createdAt.toMillis === 'function'
        ? data.createdAt.toMillis()
        : null,
    read: data.read === true,
  };
}

/**
 * Lắng nghe thời gian thực thông báo của một người, mới nhất trước (tối đa 50).
 * Trả về hàm huỷ lắng nghe.
 */
export function subscribeToMyNotifications(
  uid: string,
  onItems: (items: AppNotification[]) => void,
  onError: (error: Error) => void,
) {
  const latest = query(
    collection(db(), 'users', uid, 'notifications'),
    orderBy('createdAt', 'desc'),
    limit(MAX_NOTIFICATIONS),
  );
  return onSnapshot(
    latest,
    snapshot => onItems(snapshot.docs.map(toNotification)),
    onError,
  );
}

/** Đánh dấu đã đọc một loạt thông báo trong cùng một lần ghi. */
export async function markNotificationsRead(uid: string, ids: string[]) {
  if (!ids.length) return;
  const batch = writeBatch(db());
  ids.forEach(id =>
    batch.update(doc(db(), 'users', uid, 'notifications', id), { read: true }),
  );
  await batch.commit();
}
