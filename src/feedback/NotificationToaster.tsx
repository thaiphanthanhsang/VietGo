import { useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { feedback } from './feedback';

/**
 * Hiện thông báo nhỏ (toast) ngay khi có người thích lịch trình của bạn lúc đang mở app:
 * "Minh Anh đã thích lịch trình của bạn" kèm tên lịch trình. Không hiện lại các thông báo đã có sẵn
 * khi mở app (lần tải đầu chỉ ghi nhớ), cũng không hiện thông báo đã đọc.
 * Không vẽ gì ra màn hình; đặt một lần ở gốc ứng dụng, trong `AuthProvider`.
 */
export function NotificationToaster() {
  const { user } = useAuth();
  const { state, items } = useNotifications();
  // Mã các thông báo đã biết; `null` nghĩa là chưa có lần tải đầu của tài khoản này.
  const seen = useRef<Set<string> | null>(null);
  const uid = user?.uid;

  // Đổi tài khoản thì coi như bắt đầu lại.
  useEffect(() => {
    seen.current = null;
  }, [uid]);

  useEffect(() => {
    if (state.status !== 'ready') return;
    if (seen.current === null) {
      seen.current = new Set(items.map(item => item.id));
      return;
    }
    const known = seen.current;
    // Cũ nhất trước để thông báo mới nhất hiện sau cùng (toast sau thay toast trước).
    [...items].reverse().forEach(item => {
      if (known.has(item.id)) return;
      known.add(item.id);
      if (!item.read) {
        feedback.like(
          `${item.actorName} đã thích lịch trình của bạn`,
          `"${item.tripTitle}"`,
        );
      }
    });
  }, [state, items]);

  return null;
}
