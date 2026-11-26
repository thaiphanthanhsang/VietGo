// Khung thay thế khi địa điểm chưa có ảnh thật: (1) bộ ảnh minh hoạ chọn theo loại địa điểm, (2) nếu ảnh minh hoạ không
// tải được thì khung màu kèm biểu tượng đúng loại. Hàm thuần.
import type { IconName } from '../components/Icon';
import type { PlaceGroup } from '../types/place';

export type PlaceholderInput = {
  /** Nhóm địa điểm (Ăn uống / Vui chơi / Check-in), nếu biết. */
  group?: PlaceGroup;
  /** Nhãn loại địa điểm bằng tiếng Việt, ví dụ "Quán cà phê", "Công viên". */
  kind?: string;
  /** Mã địa điểm: để mỗi địa điểm luôn ra cùng một ảnh minh hoạ trong bộ (không phải quán nào cũng giống nhau). */
  seed?: string;
  /** Tên địa điểm (tên có chữ "phở" thì dùng ảnh phở). */
  name?: string;
};

export type PlaceholderStyle = { icon: IconName; color: string };

// Màu cùng bộ với nhóm địa điểm trong app (xem PLACE_GROUPS).
const GROUP_COLOR: Record<PlaceGroup, string> = {
  food: '#FF7164',
  fun: '#008D9B',
  checkin: '#FF9D39',
};
const GROUP_ICON: Record<PlaceGroup, IconName> = {
  food: 'restaurant',
  fun: 'happy',
  checkin: 'camera',
};
const DEFAULT_STYLE: PlaceholderStyle = { icon: 'location', color: '#008D9B' };

// Từ khoá trong nhãn loại (đã bỏ dấu, chữ thường) → biểu tượng. Mục cụ thể đứng trước mục chung.
const KIND_ICONS: [RegExp, IconName][] = [
  [/ca phe|coffee|tra sua/, 'cafe'],
  [/bar|pub|quan nhau|bia/, 'beer'],
  [/rap phim|cinema/, 'film'],
  [/nha hang|quan an|do an|am thuc|an uong/, 'restaurant'],
  [/bai bien|bien|dao|vinh|ho |song|thac|suoi/, 'water'],
  [/cong vien|vuon|rung|nui|thien nhien|khu bao ton/, 'leaf'],
  [/khach san|homestay|nghi duong|resort|luu tru/, 'bed'],
  [/vui choi|giai tri|thu|cong vien nuoc/, 'happy'],
  [/cho |sieu thi|trung tam thuong mai/, 'storefront'],
  [
    /chua|den |dinh|nha tho|thanh duong|di tich|tuong dai|bao tang|cau /,
    'flag',
  ],
];

// Từ khoá trong nhãn loại → bộ ảnh minh hoạ (khoá của ILLUSTRATION_SETS). Mục cụ thể đứng trước mục chung.
const KIND_SETS: [RegExp, string][] = [
  [/ca phe|coffee|tra sua/, 'cafe'],
  [/karaoke|hop dem|nightclub/, 'karaoke'],
  [/\bbar\b|pub|quan nhau|bia /, 'night'],
  [/do an nhanh|banh mi|fast food/, 'banhmi'],
  [/nha hang|quan an|am thuc|an uong/, 'food'],
  [/rap phim|cinema/, 'cinema'],
  [/bai bien|\bbien\b/, 'beach'],
  [/cong vien nuoc|vui choi|giai tri|vuon thu|thu /, 'park'],
  [/nui|thac|\bho |dao|vinh|thien nhien|rung|suoi|khu bao ton/, 'nature'],
  [/cong vien|vuon/, 'park'],
  [/khach san|homestay|nghi duong|resort|luu tru/, 'hotel'],
  [/trung tam thuong mai|sieu thi/, 'night'],
];
const GROUP_SET: Record<PlaceGroup, string> = {
  food: 'food',
  fun: 'park',
  checkin: 'sights',
};

const stripAccents = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

/**
 * Bộ ảnh minh hoạ cho một địa điểm: tên có chữ "phở" thì bộ phở; rồi theo từ khoá loại; rồi theo nhóm; cuối cùng là
 * bộ điểm tham quan.
 */
export function illustrationSetKey(input?: PlaceholderInput) {
  const name = input?.name ? stripAccents(input.name) : '';
  if (/\bpho\b/.test(name) && !/pho (co|ba)/.test(name)) return 'pho';
  const kind = input?.kind ? stripAccents(input.kind) + ' ' : '';
  const byKind = kind
    ? KIND_SETS.find(([pattern]) => pattern.test(kind))?.[1]
    : undefined;
  if (byKind) return byKind;
  return input?.group ? GROUP_SET[input.group] : 'sights';
}

/** Biểu tượng và màu cho khung thay thế: theo từ khoá loại trước, rồi theo nhóm, cuối cùng là mặc định. */
export function placeholderFor(input?: PlaceholderInput): PlaceholderStyle {
  const kind = input?.kind ? stripAccents(input.kind) + ' ' : '';
  const color = input?.group ? GROUP_COLOR[input.group] : DEFAULT_STYLE.color;
  const byKind = kind
    ? KIND_ICONS.find(([pattern]) => pattern.test(kind))?.[1]
    : undefined;
  if (byKind) return { icon: byKind, color };
  if (input?.group) return { icon: GROUP_ICON[input.group], color };
  return DEFAULT_STYLE;
}
