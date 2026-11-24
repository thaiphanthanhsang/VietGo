import { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, Keyboard, Platform } from 'react-native';

type KeyboardLiftOptions = {
  /** Nâng tối đa bấy nhiêu px, để đỉnh bảng không tràn ra khỏi màn hình khi bàn phím rất cao. */
  maxLift?: number;
};

/**
 * Số pixel cần nâng một sheet bám đáy để không bị bàn phím che, kèm hiệu ứng khớp với bàn phím.
 * `bottomOffset` là chiều cao phần giao diện nằm dưới sheet (ví dụ thanh tab) vì bàn phím phủ lên cả phần đó.
 * Chỉ áp dụng trên iOS: Android tự co khung khi bàn phím mở (xem `KeyboardAvoidingRoot`), nâng thêm sẽ bị đôi.
 */
export function useKeyboardLift(
  bottomOffset = 0,
  enabled = true,
  { maxLift = Infinity }: KeyboardLiftOptions = {},
) {
  const lift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled || Platform.OS !== 'ios') return;
    const run = (to: number, duration?: number) =>
      Animated.timing(lift, {
        toValue: to,
        duration: duration || 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    const change = Keyboard.addListener('keyboardWillChangeFrame', e => {
      const covered = Math.max(
        0,
        Dimensions.get('window').height - e.endCoordinates.screenY,
      );
      const wanted = Math.max(0, covered - bottomOffset);
      run(Math.min(wanted, maxLift), e.duration);
    });
    const hide = Keyboard.addListener('keyboardWillHide', e =>
      run(0, e.duration),
    );
    return () => {
      change.remove();
      hide.remove();
      lift.setValue(0);
    };
  }, [bottomOffset, enabled, lift, maxLift]);
  return lift;
}
