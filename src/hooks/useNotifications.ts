import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  markNotificationsRead,
  subscribeToMyNotifications,
} from '../services/notificationService';
import type { AppNotification } from '../types/notification';
import { useAuth } from './useAuth';

type NotificationsState =
  | { status: 'loading' }
  | { status: 'ready'; items: AppNotification[] }
  | { status: 'error'; message: string };

/**
 * Thông báo của người đang đăng nhập (thời gian thực), số thông báo chưa đọc và hàm đánh dấu đã đọc.
 * Dùng ở màn Thông báo và ở chấm đỏ trên chuông.
 */
export function useNotifications() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [state, setState] = useState<NotificationsState>({ status: 'loading' });

  useEffect(() => {
    if (!uid) return;
    setState({ status: 'loading' });
    return subscribeToMyNotifications(
      uid,
      items => setState({ status: 'ready', items }),
      error => setState({ status: 'error', message: error.message }),
    );
  }, [uid]);

  const items = useMemo(
    () => (state.status === 'ready' ? state.items : []),
    [state],
  );
  const unreadCount = items.filter(item => !item.read).length;

  const markAllRead = useCallback(async () => {
    if (!uid) return;
    const unread = items.filter(item => !item.read).map(item => item.id);
    try {
      await markNotificationsRead(uid, unread);
    } catch {
      // Đánh dấu đã đọc lỗi (ví dụ mất mạng) không quan trọng: lần mở sau sẽ thử lại.
    }
  }, [uid, items]);

  return { state, items, unreadCount, markAllRead };
}
