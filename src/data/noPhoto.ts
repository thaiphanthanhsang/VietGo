import type { PlacePhoto } from '../types/place';

/**
 * Địa điểm chưa có ảnh thật. `PlaceImage` hiện khung trống cho giá trị này; hook `usePlacePhotos` sẽ tìm ảnh của
 * chính địa điểm rồi thay vào. Giữ `illustrative: true` để dữ liệu cũ đã lưu (kể cả ảnh minh hoạ trước đây) cũng được
 * coi là "chưa có ảnh".
 */
export const NO_PHOTO: PlacePhoto = { uri: '', illustrative: true };

/** `true` khi là ảnh thật của chính địa điểm (có đường dẫn và không phải ảnh minh hoạ cũ). */
export const hasRealPhoto = (photo?: PlacePhoto): photo is PlacePhoto =>
  !!photo?.uri && !photo.illustrative;
