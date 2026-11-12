import type { Region } from '../types/province';
import type { MapBounds, MapLabel } from './mapTypes';

export type RegionKey = 'all' | Region;

/** Các miền hiển thị ở thanh chọn miền của màn Bản đồ; `bounds` là khung nhìn [tây, nam, đông, bắc]. */
export const MAP_REGIONS: {
  key: RegionKey;
  label: string;
  bounds: MapBounds;
}[] = [
  { key: 'all', label: 'Cả nước', bounds: [102.1, 8.4, 109.8, 23.4] },
  { key: 'Bắc', label: 'Bắc', bounds: [102.1, 19.9, 108.1, 23.4] },
  { key: 'Trung', label: 'Trung', bounds: [104.4, 11.3, 109.6, 20.2] },
  { key: 'Nam', label: 'Nam', bounds: [104.3, 8.5, 108.3, 11.9] },
];

export const getRegionBounds = (key: RegionKey) =>
  MAP_REGIONS.find(region => region.key === key)!.bounds;

/** Các tỉnh nổi bật (chấm coral, luôn hiện tên) trên bản đồ. */
export const MAJOR_PROVINCE_IDS = [
  'hcm',
  'lamdong',
  'hanoi',
  'danang',
  'angiang',
  'quangninh',
];

// Nhãn của app (vị trí nhãn gần đúng, không vẽ hình đảo). Cần được duyệt trước khi phát hành.
export const VIETNAM_MAP_LABELS: MapLabel[] = [
  {
    name: 'Quần đảo Hoàng Sa (Việt Nam)',
    lat: 16.5,
    lng: 112.0,
    kind: 'island',
  },
  {
    name: 'Quần đảo Trường Sa (Việt Nam)',
    lat: 10.0,
    lng: 114.3,
    kind: 'island',
  },
  { name: 'Biển Đông', lat: 13.6, lng: 111.2, kind: 'sea' },
  { name: 'Vịnh Bắc Bộ', lat: 19.8, lng: 108.7, kind: 'sea' },
  { name: 'Vịnh Thái Lan', lat: 9.6, lng: 102.9, kind: 'sea' },
];
