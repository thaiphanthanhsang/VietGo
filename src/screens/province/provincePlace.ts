import type {
  PlaceDetailData,
  PlacePhoto,
  TravelPlace,
} from '../../types/place';
import type { SearchHit } from '../../types/search';
import { distanceInMeters } from '../../utils/distance';
import { searchHitToDetail } from '../../utils/toPlaceDetail';

/** Một địa điểm hiển thị trong các tab của trang tỉnh, dù đến từ điểm du lịch hay quán xá quanh tỉnh. */
export type ProvincePlace = {
  id: string;
  name: string;
  kind: string;
  photo: PlacePhoto;
  /** Khoảng cách từ trung tâm tỉnh (mét). */
  distance?: number;
  /** Dữ liệu để mở màn chi tiết địa điểm khi bấm vào. */
  detail: PlaceDetailData;
};

type Center = { lat: number; lng: number };

export const attractionToProvincePlace = (
  place: TravelPlace,
  center: Center,
): ProvincePlace => ({
  id: place.id,
  name: place.name,
  kind: place.kind,
  photo: place.photo,
  distance: distanceInMeters(center.lat, center.lng, place.lat, place.lng),
  detail: place,
});

export const hitToProvincePlace = (hit: SearchHit): ProvincePlace => ({
  id: hit.id,
  name: hit.name,
  kind: hit.label,
  photo: hit.photo,
  distance: hit.distance,
  detail: searchHitToDetail(hit),
});
