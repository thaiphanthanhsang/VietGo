import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable } from 'react-native';
import { Ic } from '../ui/Ic';
import { C, S, shadow } from '../ui/tokens';

const SIZE = 46;
/** Nút nằm thấp hơn vị trí cuối bấy nhiêu dp lúc ẩn, rồi trồi lên. */
const HIDDEN_OFFSET = 20;
const SHOW_MS = 140;
const HIDE_MS = 100;

type ScrollTopButtonProps = {
  visible: boolean;
  onPress: () => void;
  /** Cách đáy khung chứa bao nhiêu dp; tăng lên khi màn có nút cố định ở đáy. */
  bottom?: number;
};

/**
 * Nút tròn "lên đầu trang" nổi ở góc dưới bên phải.
 * - Hiện (0,14 giây): trồi từ dưới lên, phóng to và hiện rõ, nảy rất nhẹ lúc dừng.
 * - Ẩn (0,1 giây): chìm xuống, thu nhỏ và mờ đi, không nảy.
 * - Nhấn: thu nhỏ nhẹ để có cảm giác bấm.
 * Đặt trong khung có `flex: 1` cùng cấp với danh sách (nằm đè lên danh sách).
 */
export function ScrollTopButton({
  visible,
  onPress,
  bottom = S.lg,
}: ScrollTopButtonProps) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(progress, {
        toValue: 1,
        duration: SHOW_MS,
        // `back` vượt quá đích một chút rồi về: độ nảy nhẹ mà không kéo dài như lò xo.
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: HIDE_MS,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [visible, progress]);

  return (
    <Animated.View
      // Khi ẩn thì không nhận chạm để không chặn thao tác bên dưới.
      pointerEvents={visible ? 'auto' : 'none'}
      style={{
        position: 'absolute',
        right: S.lg,
        bottom,
        zIndex: 20,
        // Hiện rõ ngay từ nửa đầu chuyển động.
        opacity: progress.interpolate({
          inputRange: [0, 0.4],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        }),
        transform: [
          {
            // `progress` vượt quá 1 một chút nên nút nhô lên rồi hạ về chỗ: tạo độ nảy.
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [HIDDEN_OFFSET, 0],
            }),
          },
          {
            scale: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.6, 1],
            }),
          },
        ],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Lên đầu trang"
        onPress={onPress}
        style={({ pressed }) => ({
          width: SIZE,
          height: SIZE,
          borderRadius: SIZE / 2,
          backgroundColor: C.primary,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: pressed ? 0.9 : 1 }],
          ...shadow,
          shadowOpacity: 0.22,
          elevation: 6,
        })}
      >
        <Ic name="arrow-up" size={22} color={C.white} />
      </Pressable>
    </Animated.View>
  );
}
