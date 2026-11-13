import type { IconName } from '../components/Icon';
import { colors } from '../theme';

/** Mức ngân sách mỗi người; `value` là số đại diện (VND) lưu vào Firestore. */
export const BUDGET_OPTIONS = [
  { label: 'Dưới 1 triệu', value: 700000 },
  { label: '1 - 2 triệu', value: 1500000 },
  { label: '2 - 4 triệu', value: 3000000 },
  { label: 'Trên 4 triệu', value: 5000000 },
];

/** Nhãn ngân sách ứng với một giá trị đã lưu; không khớp mức nào thì trả `null`. */
export const getBudgetLabel = (value: number) =>
  BUDGET_OPTIONS.find(option => option.value === value)?.label ?? null;

/** Mục đích chuyến đi: `key` lưu vào Firestore, phần còn lại để hiển thị. */
export const TRIP_PURPOSES: {
  key: string;
  label: string;
  icon: IconName;
  color: string;
}[] = [
  { key: 'checkin', label: 'Check-in', icon: 'camera', color: colors.coral },
  { key: 'food', label: 'Ăn uống', icon: 'restaurant', color: colors.orange },
  { key: 'nature', label: 'Thiên nhiên', icon: 'leaf', color: colors.green },
  { key: 'chill', label: 'Chill', icon: 'sunny', color: '#F2B705' },
  {
    key: 'other',
    label: 'Khác',
    icon: 'ellipsis-horizontal',
    color: colors.muted,
  },
];

export const MIN_TRIP_DAYS = 1;
export const MAX_TRIP_DAYS = 14;
export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 30;
/** Số điểm dừng tối đa mỗi ngày, để một tài liệu Firestore không quá lớn. */
export const MAX_STOPS_PER_DAY = 20;

/** Trạng thái hiển thị của chuyến đi: đang lên kế hoạch hoặc đã hoàn thành (do người dùng tự đánh dấu). */
export type TripStatus = 'planning' | 'done';

export const TRIP_STATUS: Record<
  TripStatus,
  { label: string; background: string; color: string }
> = {
  planning: {
    label: 'Đang lên kế hoạch',
    background: '#FFE8E3',
    color: '#E8574A',
  },
  done: { label: 'Đã hoàn thành', background: '#DDF5EA', color: '#16865F' },
};

/** Ba bước của luồng tạo chuyến đi (thanh tiến trình). */
export const TRIP_STEPS = ['Thông tin', 'Thêm địa điểm', 'Hoàn thành'];

/** Số mẹo (kinh nghiệm chia sẻ) tối đa của một chuyến đi. */
export const MAX_TIPS = 8;
