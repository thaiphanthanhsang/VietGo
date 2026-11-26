import { useEffect, useMemo, useState } from 'react';
import { hasRealPhoto } from '../data/noPhoto';
import { placePhotoKey } from '../services/placePhotos/placePhotoKey';
import { resolvePlacePhotos } from '../services/placePhotos/placePhotoResolver';
import type { PhotoSubject } from '../services/placePhotos/types';
import type { PlacePhoto } from '../types/place';

/**
 * Trả về `items` với ảnh thật được điền dần cho địa điểm chưa có ảnh: lấy từ Firestore (đã có người tìm trước, không
 * tốn lượt SerpApi), hoặc tìm mới cho địa điểm lần đầu xuất hiện (Google Maps qua SerpApi) rồi lưu lại cho người sau.
 * Không có ảnh thì giữ nguyên (khung trống). `readOnly` chỉ dùng ảnh đã lưu, không tìm mới (cho danh sách tạm
 * như kết quả tìm kiếm).
 */
export function usePlacePhotos<T extends PhotoSubject>(
  items: T[],
  options: { readOnly?: boolean } = {},
): T[] {
  const { readOnly } = options;
  const [found, setFound] = useState<Record<string, PlacePhoto>>({});
  // Chạy lại khi danh sách địa điểm (theo mã) đổi, không chạy lại chỉ vì mảng được tạo lại.
  const idsKey = items
    .filter(item => !hasRealPhoto(item.photo))
    .map(item => item.id)
    .join('|');

  useEffect(() => {
    if (!idsKey) return;
    let cancelled = false;
    resolvePlacePhotos(
      items,
      (key, photo) => {
        if (!cancelled) setFound(previous => ({ ...previous, [key]: photo }));
      },
      () => cancelled,
      { readOnly },
    ).catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // `items` chỉ đọc khi `idsKey` đổi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, readOnly]);

  return useMemo(
    () =>
      items.map(item => {
        const key = placePhotoKey(item.id);
        const photo = key ? found[key] : undefined;
        return photo && !hasRealPhoto(item.photo) ? { ...item, photo } : item;
      }),
    [items, found],
  );
}
