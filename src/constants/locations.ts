import type { Coordinates } from '../types/location';

/**
 * Vị trí MẪU (trung tâm Quận 1, TP. Hồ Chí Minh) để xem thử gợi ý khi không lấy được vị trí thật,
 * ví dụ trên giả lập chưa đặt GPS. Luôn hiển thị kèm nhãn "vị trí mẫu", không giả làm vị trí của người dùng.
 */
export const SAMPLE_LOCATION: Coordinates & { label: string } = {
  lat: 10.7769,
  lng: 106.7009,
  label: 'Quận 1, TP. Hồ Chí Minh',
};
