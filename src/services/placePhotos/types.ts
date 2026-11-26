import type { PlacePhoto } from '../../types/place';

/** Phần của một địa điểm cần để tìm ảnh. `NearbyPlace`, `TravelPlace`, `SearchHit` đều thoả kiểu này. */
export type PhotoSubject = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  photo?: PlacePhoto;
};

/** Kết quả đã lưu cho một địa điểm trên Firestore (`placePhotos/{key}`). */
export type StoredPlacePhoto =
  | { status: 'found'; photo: PlacePhoto }
  | { status: 'none'; checkedAtMs: number };
