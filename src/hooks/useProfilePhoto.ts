import { useEffect, useState } from 'react';
import {
  getCachedProfilePhoto,
  loadProfilePhoto,
  subscribeToProfilePhotos,
} from '../services/profileService';

/**
 * Ảnh đại diện (data URI) của một người dùng; `null` khi chưa tải xong hoặc người đó chưa đặt ảnh.
 * Tự tải lần đầu và tự vẽ lại khi ảnh đổi (ví dụ bạn vừa lưu ảnh mới).
 */
export function useProfilePhoto(uid?: string | null): string | null {
  const [, setVersion] = useState(0);

  useEffect(
    () => subscribeToProfilePhotos(() => setVersion(version => version + 1)),
    [],
  );

  useEffect(() => {
    if (uid) loadProfilePhoto(uid);
  }, [uid]);

  return uid ? getCachedProfilePhoto(uid) ?? null : null;
}
