import type { MapPoint } from '../map/mapTypes';
import { PLACE_GROUPS } from '../services/nearby';
import { colors } from '../theme';
import type { SearchHit } from '../types/search';

/**
 * Kết quả → pin trên bản đồ. Có ảnh thật thì pin là ảnh tròn; ảnh minh hoạ không phải ảnh của chính
 * địa điểm nên pin chỉ là chấm màu theo loại (Ăn uống / Vui chơi / Check-in).
 */
export function hitToMapPoint(hit: SearchHit): MapPoint {
  return {
    id: hit.id,
    name: hit.name,
    lat: hit.lat,
    lng: hit.lng,
    image: hit.photo.illustrative ? undefined : hit.photo.uri,
    color: hit.group ? PLACE_GROUPS[hit.group].color : colors.primary,
  };
}
