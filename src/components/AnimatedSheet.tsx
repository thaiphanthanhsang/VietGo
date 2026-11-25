import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardLift } from '../hooks/useKeyboardLift';
import { useSuppressMascot } from '../hooks/useMascotSuppression';
import { cardShadow, colors, radius, spacing } from '../theme';

const SPRING = {
  damping: 22,
  stiffness: 190,
  mass: 0.9,
  useNativeDriver: true,
} as const;
const CLOSE_DURATION_MS = 220;
const SCRIM_COLOR = 'rgba(22,46,58,0.28)';
const CLOSE_DRAG_RATIO = 0.25;
const CLOSE_DRAG_VELOCITY = 1.1;

type AnimatedSheetProps = {
  visible: boolean;
  /**
   * Chặn chạm vào phần phía sau (kể cả ô nhập) và đóng bàn phím; chạm ra ngoài sẽ đóng sheet.
   * Không dùng khi cần thao tác bản đồ phía sau.
   */
  modal?: boolean;
  height: number;
  onClose: () => void;
  /** Chiều cao phần giao diện nằm dưới sheet (thanh tab), để tính độ nâng khi bàn phím mở. */
  bottomOffset?: number;
  children: React.ReactNode;
};

/**
 * Bottom sheet trượt lên bằng lò xo (native driver), kéo tay cầm xuống để đóng.
 * Đặt trong View cha có `flex: 1`; tự tháo khỏi cây giao diện sau khi trượt xuống xong.
 */
export function AnimatedSheet({
  visible,
  modal = false,
  height,
  onClose,
  bottomOffset = 0,
  children,
}: AnimatedSheetProps) {
  const offset = useRef(new Animated.Value(height)).current;
  // iOS: nâng bảng theo bàn phím nhưng chặn trần để đỉnh bảng không ra khỏi màn hình (bảng cao cộng bàn phím cao
  // dễ vượt chiều cao màn hình). Thanh tab cũng được tính vào độ nâng (`bottomOffset`).
  const { height: windowHeight } = useWindowDimensions();
  const { top: topInset } = useSafeAreaInsets();
  const maxRaise = Math.max(
    0,
    windowHeight - bottomOffset - height - topInset - spacing.md,
  );
  const lift = useKeyboardLift(bottomOffset, visible, { maxLift: maxRaise });
  const [isMounted, setIsMounted] = useState(visible);
  useSuppressMascot(isMounted);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const heightRef = useRef(height);
  heightRef.current = height;

  useEffect(() => {
    if (visible) {
      if (modal) Keyboard.dismiss();
      setIsMounted(true);
      Animated.spring(offset, { toValue: 0, ...SPRING }).start();
    } else {
      Animated.timing(offset, {
        toValue: heightRef.current,
        duration: CLOSE_DURATION_MS,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setIsMounted(false);
      });
    }
  }, [visible, offset]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) offset.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (
          g.dy > heightRef.current * CLOSE_DRAG_RATIO ||
          g.vy > CLOSE_DRAG_VELOCITY
        ) {
          onCloseRef.current();
        } else {
          Animated.spring(offset, { toValue: 0, ...SPRING }).start();
        }
      },
    }),
  ).current;

  if (!isMounted) return null;
  return (
    <>
      {modal ? (
        <Animated.View
          style={[
            styles.scrim,
            {
              opacity: offset.interpolate({
                inputRange: [0, Math.max(1, height)],
                outputRange: [1, 0],
                extrapolate: 'clamp',
              }),
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng"
            onPress={() => {
              Keyboard.dismiss();
              onCloseRef.current();
            }}
            style={styles.fill}
          />
        </Animated.View>
      ) : null}
      <Animated.View
        style={[
          styles.sheet,
          {
            height,
            transform: [{ translateY: Animated.subtract(offset, lift) }],
          },
        ]}
      >
        <View
          {...pan.panHandlers}
          accessibilityLabel="Kéo xuống để đóng"
          style={styles.handleArea}
        >
          <View style={styles.handle} />
        </View>
        {children}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: SCRIM_COLOR },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.cream,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    ...cardShadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    elevation: 12,
  },
  handleArea: { paddingVertical: spacing.md, alignItems: 'center' },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
  },
});
