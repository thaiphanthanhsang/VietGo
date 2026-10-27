import type { IconName } from '../../components/Icon';
import type { PlaceGroup } from '../../types/place';

type GroupInfo = {
  label: string;
  icon: IconName;
  color: string;
  /** Mã phân loại Geoapify dùng khi truy vấn nhóm này. */
  categories: string[];
  /** Số địa điểm tối đa mỗi lần tải, để quán ăn (rất nhiều) không lấn hết nhóm khác. */
  limit: number;
  /** Bộ ảnh minh hoạ mặc định khi không nhận ra loại cụ thể. */
  fallbackPhotoSet: string;
};

export const PLACE_GROUPS: Record<PlaceGroup, GroupInfo> = {
  food: {
    label: 'Ăn uống',
    icon: 'restaurant',
    color: '#FF7164',
    categories: [
      'catering.restaurant',
      'catering.cafe',
      'catering.fast_food',
      'catering.food_court',
    ],
    limit: 40,
    fallbackPhotoSet: 'food',
  },
  fun: {
    label: 'Vui chơi',
    icon: 'happy',
    color: '#008D9B',
    categories: [
      'entertainment',
      'leisure.park',
      'catering.bar',
      'catering.pub',
      'commercial.shopping_mall',
    ],
    limit: 25,
    fallbackPhotoSet: 'park',
  },
  checkin: {
    label: 'Check-in',
    icon: 'camera',
    color: '#FF9D39',
    categories: ['tourism.attraction', 'tourism.sights'],
    limit: 25,
    fallbackPhotoSet: 'sights',
  },
};

export const PLACE_GROUP_KEYS = Object.keys(PLACE_GROUPS) as PlaceGroup[];

// Mã cụ thể đứng trước mã chung vì tìm theo thứ tự đầu tiên khớp.
const KIND_LABELS: [string, string][] = [
  ['catering.cafe', 'Quán cà phê'],
  ['catering.fast_food', 'Đồ ăn nhanh'],
  ['catering.food_court', 'Khu ẩm thực'],
  ['catering.restaurant', 'Nhà hàng / quán ăn'],
  ['entertainment.cinema', 'Rạp phim'],
  ['entertainment.theme_park', 'Khu vui chơi'],
  ['entertainment.zoo', 'Vườn thú'],
  ['entertainment.museum', 'Bảo tàng'],
  ['adult.nightclub', 'Hộp đêm, karaoke'],
  ['catering.bar', 'Quán bar'],
  ['catering.pub', 'Pub'],
  ['commercial.shopping_mall', 'Trung tâm thương mại'],
  ['entertainment.aquarium', 'Thủy cung'],
  ['entertainment', 'Giải trí'],
  ['leisure.park', 'Công viên'],
  ['beach', 'Bãi biển'],
  ['national_park', 'Vườn quốc gia'],
  ['natural', 'Thiên nhiên'],
  ['tourism.sights.place_of_worship', 'Đền, chùa, nhà thờ'],
  ['tourism.sights', 'Điểm tham quan'],
  ['tourism.attraction.viewpoint', 'Điểm ngắm cảnh'],
  ['tourism.attraction', 'Điểm tham quan'],
];

const hasCategory = (categories: string[], prefix: string) =>
  categories.some(c => c === prefix || c.startsWith(`${prefix}.`));

/** Nhãn tiếng Việt của loại địa điểm theo mã phân loại Geoapify. */
export function getKindLabel(categories: string[], fallback: string) {
  return (
    KIND_LABELS.find(([prefix]) => hasCategory(categories, prefix))?.[1] ??
    fallback
  );
}

/** Xếp địa điểm vào nhóm Ăn uống / Vui chơi / Check-in theo mã phân loại. */
export function getPlaceGroup(categories: string[]): PlaceGroup {
  const isFun = [
    'adult.nightclub',
    'catering.bar',
    'catering.pub',
    'entertainment',
    'leisure',
    'commercial.shopping_mall',
  ].some(prefix => hasCategory(categories, prefix));
  if (isFun) return 'fun';
  if (hasCategory(categories, 'catering')) return 'food';
  return 'checkin';
}
