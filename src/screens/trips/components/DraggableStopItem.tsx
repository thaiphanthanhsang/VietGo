import React, { useEffect, useRef } from 'react';
import { Animated, Easing, PanResponder, View } from 'react-native';
import type { TripStop } from '../../../types/trip';
import { StopRow } from './StopRow';

const LIFT_DURATION_MS = 120;
const LIFT_SCALE = 1.02;
const LIFT_OPACITY = 0.95;

type DraggableStopItemProps = {
  stop: TripStop;
  isFirst: boolean;
  isLast: boolean;
  /** Thẻ được nhấc lên (phóng nhẹ, hơi mờ): bật lúc bắt đầu kéo, tắt ngay khi thả. */
  isLifted: boolean;
  /** Thẻ nằm trên các thẻ khác: giữ tới khi thẻ trượt xong vào chỗ để không bị che giữa chừng. */
  isRaised: boolean;
  /** Độ dịch dọc của thẻ này; danh sách điều khiển trực tiếp (không qua state) để kéo không bị giật. */
  offset: Animated.Value;
  onPress: () => void;
  onLayoutHeight: (height: number) => void;
  onDragStart: () => void;
  onDragMove: (dy: number) => void;
  onDragEnd: () => void;
};

/** Một hàng điểm dừng kéo được: chạm giữ biểu tượng ≡ rồi kéo lên/xuống để đổi thứ tự. */
export function DraggableStopItem({
  stop,
  isFirst,
  isLast,
  isLifted,
  isRaised,
  offset,
  onPress,
  onLayoutHeight,
  onDragStart,
  onDragMove,
  onDragEnd,
}: DraggableStopItemProps) {
  // Chuyển giá trị sang chạy trên luồng native ngay từ đầu: cập nhật vị trí không phải qua JS mỗi khung hình.
  useEffect(() => {
    Animated.timing(offset, {
      toValue: 0,
      duration: 0,
      useNativeDriver: true,
    }).start();
  }, [offset]);

  // Nhấc lên/đặt xuống có hoạt ảnh, không đổi đột ngột (đổi đột ngột là chỗ gây giật khi thả).
  const lift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(lift, {
      toValue: isLifted ? 1 : 0,
      duration: LIFT_DURATION_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [isLifted, lift]);

  // Ghi nhớ callback mới nhất: PanResponder chỉ tạo một lần nên không được giữ bản cũ.
  const handlers = useRef({ onDragStart, onDragMove, onDragEnd });
  handlers.current = { onDragStart, onDragMove, onDragEnd };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Đã kéo thì không nhường cho ScrollView giành lại.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => handlers.current.onDragStart(),
      onPanResponderMove: (_, g) => handlers.current.onDragMove(g.dy),
      onPanResponderRelease: () => handlers.current.onDragEnd(),
      onPanResponderTerminate: () => handlers.current.onDragEnd(),
    }),
  ).current;

  return (
    <Animated.View
      onLayout={e => onLayoutHeight(e.nativeEvent.layout.height)}
      style={{
        zIndex: isRaised ? 10 : 0,
        elevation: isRaised ? 8 : 0,
        opacity: lift.interpolate({
          inputRange: [0, 1],
          outputRange: [1, LIFT_OPACITY],
        }),
        transform: [
          { translateY: offset },
          {
            scale: lift.interpolate({
              inputRange: [0, 1],
              outputRange: [1, LIFT_SCALE],
            }),
          },
        ],
      }}
    >
      <View>
        <StopRow
          stop={stop}
          isFirst={isFirst}
          isLast={isLast}
          onPress={onPress}
          handleProps={pan.panHandlers}
        />
      </View>
    </Animated.View>
  );
}
