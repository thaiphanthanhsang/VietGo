import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

export type MascotMotionState =
  | 'idle'
  | 'greeting'
  | 'thinking'
  | 'happy'
  | 'sorry'
  | 'avatar';

const PERSPECTIVE = 520;
const MAX_LIFT = 8;

const timing = (value: Animated.Value, toValue: number, duration: number) =>
  Animated.timing(value, {
    toValue,
    duration,
    useNativeDriver: true,
    isInteraction: false,
  });

/** Lò xo cho các thao tác chạm: lố nhẹ rồi chốt, tạo cảm giác co giãn như đất sét. */
const spring = (value: Animated.Value, toValue: number) =>
  Animated.spring(value, {
    toValue,
    useNativeDriver: true,
    speed: 28,
    bounciness: 14,
    isInteraction: false,
  });

/**
 * Chuyển động 3D giả cho mascot (ảnh phẳng): nhún, xoay trục dọc có phối cảnh, nghiêng, co giãn khi chạm,
 * nhấc lên khi kéo, kèm bóng đổ dưới chân. Toàn bộ chạy bằng native driver, không render lại React.
 * - `pressed`: đang chạm giữ (ép xuống). Khi thả, lò xo bật lại tạo nảy co giãn.
 * - `lifted`: đang kéo (to hơn, bóng xa ra).
 * - `enabled = false`: đặt thẳng về tư thế nghỉ, không chạy hiệu ứng (giảm chuyển động).
 */
export function useMascotMotion(
  state: MascotMotionState,
  enabled: boolean,
  pressed: boolean,
  lifted: boolean,
) {
  const lift = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(0)).current;
  const turn = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(0)).current;
  const raise = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    lift.setValue(0);
    tilt.setValue(0);
    turn.setValue(0);
    if (!enabled) return;
    let animation: Animated.CompositeAnimation | undefined;
    const sway = (amplitude: number, halfMs: number) =>
      Animated.loop(
        Animated.sequence([
          timing(turn, amplitude, halfMs),
          timing(turn, -amplitude, halfMs * 2),
          timing(turn, 0, halfMs),
        ]),
      );
    if (state === 'thinking') {
      animation = Animated.parallel([
        Animated.loop(
          Animated.sequence([
            timing(tilt, 1, 900),
            timing(tilt, -1, 1800),
            timing(tilt, 0, 900),
          ]),
        ),
        sway(0.5, 1100),
      ]);
    } else if (state === 'happy') {
      animation = Animated.parallel([
        Animated.loop(
          Animated.sequence([
            timing(lift, -MAX_LIFT, 260),
            timing(lift, 0, 260),
            Animated.delay(500),
          ]),
        ),
        sway(0.4, 520),
      ]);
    } else if (state === 'sorry') {
      animation = Animated.loop(
        Animated.sequence([
          timing(tilt, 1, 160),
          timing(tilt, -1, 320),
          timing(tilt, 0, 160),
          Animated.delay(1400),
        ]),
      );
    } else if (state === 'greeting') {
      animation = Animated.parallel([
        Animated.loop(
          Animated.sequence([timing(lift, -3, 650), timing(lift, 0, 650)]),
        ),
        sway(1, 900),
      ]);
    } else if (state === 'idle') {
      animation = Animated.parallel([
        Animated.loop(
          Animated.sequence([timing(lift, -2.5, 1300), timing(lift, 0, 1300)]),
        ),
        sway(0.6, 2200),
      ]);
    }
    animation?.start();
    return () => animation?.stop();
  }, [state, enabled, lift, tilt, turn]);

  useEffect(() => {
    if (!enabled) {
      press.setValue(0);
      return;
    }
    const animation = spring(press, pressed ? 1 : 0);
    animation.start();
    return () => animation.stop();
  }, [pressed, enabled, press]);

  useEffect(() => {
    if (!enabled) {
      raise.setValue(0);
      return;
    }
    const animation = spring(raise, lifted ? 1 : 0);
    animation.start();
    return () => animation.stop();
  }, [lifted, enabled, raise]);

  const body = {
    transform: [
      { perspective: PERSPECTIVE },
      { translateY: lift },
      {
        rotateY: turn.interpolate({
          inputRange: [-1, 1],
          outputRange: ['-12deg', '12deg'],
        }),
      },
      {
        rotate: tilt.interpolate({
          inputRange: [-1, 1],
          outputRange: ['-4deg', '4deg'],
        }),
      },
      {
        scale: raise.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }),
      },
      // Ép xuống: bè ngang, thấp đi. Thả ra lò xo lố qua giá trị 0 thành vươn cao rồi mới chốt.
      {
        scaleX: press.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.07],
        }),
      },
      {
        scaleY: press.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0.92],
        }),
      },
    ],
  };

  const shadow = {
    opacity: Animated.multiply(
      lift.interpolate({ inputRange: [-MAX_LIFT, 0], outputRange: [0.55, 1] }),
      raise.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }),
    ),
    transform: [
      {
        scaleX: lift.interpolate({
          inputRange: [-MAX_LIFT, 0],
          outputRange: [0.8, 1],
        }),
      },
      {
        scaleX: raise.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0.78],
        }),
      },
      {
        translateY: raise.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 5],
        }),
      },
    ],
  };

  return { body, shadow };
}
