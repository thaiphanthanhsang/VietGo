import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Chiều cao của "viên thuốc" thanh tab: hàng icon cao 48 cộng đệm trên dưới và viền. */
export const TAB_BAR_HEIGHT = 66;
/** Khoảng cách tối thiểu từ thanh tab tới mép dưới màn hình. */
const MIN_BOTTOM_GAP = 8;
const EXTRA_BOTTOM_GAP = 4;

/** Khoảng cách từ mép dưới màn hình tới đáy thanh tab, tính theo vùng an toàn (thanh điều hướng của máy). */
export const tabBarBottomOffset = (insetBottom: number) =>
  Math.max(insetBottom, MIN_BOTTOM_GAP) + EXTRA_BOTTOM_GAP;

/**
 * Chiều cao mà thanh tab nổi chiếm ở đáy màn hình (cả khoảng cách tới mép).
 * Thanh tab nằm đè lên nội dung, nên màn nào có nút cố định ở đáy hoặc danh sách cuộn
 * cần chừa đúng khoảng này để phần cuối không bị che.
 */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return TAB_BAR_HEIGHT + tabBarBottomOffset(insets.bottom);
}
