import { useCallback, useRef, useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

/** Cuộn xuống quá đoạn này (dp) thì nút "lên đầu trang" mới hiện. */
const SHOW_AFTER_DP = 400;
/**
 * Phải cuộn ngược về dưới mức này mới ẩn. Thấp hơn ngưỡng hiện một đoạn để khi ngón tay dừng quanh ngưỡng
 * nút không hiện rồi ẩn liên tục (nhấp nháy).
 */
const HIDE_BELOW_DP = 340;

/** Cả `ScrollView` và `FlatList` đều có một trong hai hàm này. */
type Scrollable = {
  scrollTo?: (options: { y: number; animated: boolean }) => void;
  scrollToOffset?: (options: { offset: number; animated: boolean }) => void;
};

/**
 * Nút "lên đầu trang" cho danh sách cuộn dài. Gắn `ref` và `onScroll` vào `ScrollView`/`FlatList`,
 * rồi truyền `isVisible` và `scrollToTop` cho `ScrollTopButton`.
 */
export function useScrollToTop() {
  // `any`: ref của ScrollView và FlatList có kiểu khác nhau, nhưng ở đây chỉ cần hai hàm cuộn ở trên.
  const ref = useRef<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const visibleRef = useRef(false);

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = event.nativeEvent.contentOffset.y;
      const shouldShow = visibleRef.current
        ? offset > HIDE_BELOW_DP
        : offset > SHOW_AFTER_DP;
      // Chỉ đặt lại state khi thật sự đổi, để cuộn không làm vẽ lại màn hình liên tục.
      if (shouldShow !== visibleRef.current) {
        visibleRef.current = shouldShow;
        setIsVisible(shouldShow);
      }
    },
    [],
  );

  const scrollToTop = useCallback(() => {
    const list = ref.current as Scrollable | null;
    if (list?.scrollToOffset)
      list.scrollToOffset({ offset: 0, animated: true });
    else list?.scrollTo?.({ y: 0, animated: true });
  }, []);

  return { ref, onScroll, isVisible, scrollToTop };
}
