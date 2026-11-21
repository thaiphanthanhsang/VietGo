import React, { useRef } from 'react';
import { Animated, PanResponder, View } from 'react-native';
import type { TripStop } from '../../../types/trip';
import { StopRow } from './StopRow';

type DraggableStopItemProps = {
  stop: TripStop;
  isFirst: boolean;
  isLast: boolean;
  isDragging: boolean;
  /** Dịch chuyển dọc: theo ngón tay (hàng đang kéo) hoặc nhường chỗ (hàng khác). */
  translateY: Animated.Value | Animated.AnimatedInterpolation<number> | number;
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
  isDragging,
  translateY,
  onPress,
  onLayoutHeight,
  onDragStart,
  onDragMove,
  onDragEnd,
}: DraggableStopItemProps) {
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
        zIndex: isDragging ? 10 : 0,
        elevation: isDragging ? 8 : 0,
        opacity: isDragging ? 0.95 : 1,
        transform: [{ translateY }, { scale: isDragging ? 1.02 : 1 }],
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
