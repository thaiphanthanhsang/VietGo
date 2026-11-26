import type { MapPoint } from '../map/mapTypes';
import { PLACE_GROUPS } from '../services/nearby';
import { colors } from '../theme';
import { hasRealPhoto } from '../data/noPhoto';
import type { SearchHit } from '../types/search';

/**
 * Kết quả → pin trên bản đồ. Có ảnh thật thì pin là ảnh tròn; chưa có ảnh thì pin chỉ là chấm màu theo loại
 * (Ăn uống / Vui chơi / Check-in).
 */
export function hitToMapPoint(hit: SearchHit): MapPoint {
  return {
    id: hit.id,
    name: hit.name,
    lat: hit.lat,
    lng: hit.lng,
    image: hasRealPhoto(hit.photo) ? hit.photo.uri : undefined,
    color: hit.group ? PLACE_GROUPS[hit.group].color : colors.primary,
  };
}
