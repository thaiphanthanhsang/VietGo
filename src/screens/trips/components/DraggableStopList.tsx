import React, { useRef, useState } from 'react';
import { Animated } from 'react-native';
import type { TripStop } from '../../../types/trip';
import { DraggableStopItem } from './DraggableStopItem';

type DraggableStopListProps = {
  stops: TripStop[];
  onStopPress: (stop: TripStop) => void;
  /** Gọi khi thả: danh sách điểm dừng theo thứ tự mới (chỉ khi vị trí thật sự đổi). */
  onReorder: (next: TripStop[]) => void;
  /** Báo bắt đầu/kết thúc kéo để màn hình tắt/bật cuộn dọc trong lúc kéo. */
  onDraggingChange: (isDragging: boolean) => void;
};

/**
 * Danh sách điểm dừng trong một ngày, kéo ≡ để đổi thứ tự. Tự viết bằng `PanResponder` và `Animated`
 * nên không cần thư viện native: hàng đang kéo đi theo ngón tay, các hàng còn lại nhường chỗ.
 */
export function DraggableStopList({
  stops,
  onStopPress,
  onReorder,
  onDraggingChange,
}: DraggableStopListProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState(0);
  const dy = useRef(new Animated.Value(0)).current;
  const heights = useRef<Record<string, number>>({});
  // Chỉ số đích mới nhất, đọc lúc thả mà không phải chờ state cập nhật.
  const overRef = useRef(0);

  const heightAt = (index: number) => heights.current[stops[index].id] ?? 0;

  const handleStart = (index: number) => {
    dy.setValue(0);
    overRef.current = index;
    setOverIndex(index);
    setDragIndex(index);
    onDraggingChange(true);
  };

  const handleMove = (from: number, delta: number) => {
    dy.setValue(delta);
    // Tâm hàng đang kéo rơi vào hàng nào thì chèn vào vị trí đó.
    let top = 0;
    for (let i = 0; i < from; i++) top += heightAt(i);
    const center = top + delta + heightAt(from) / 2;
    let cursor = 0;
    let target = stops.length - 1;
    for (let i = 0; i < stops.length; i++) {
      cursor += heightAt(i);
      if (center < cursor) {
        target = i;
        break;
      }
    }
    if (target !== overRef.current) {
      overRef.current = target;
      setOverIndex(target);
    }
  };

  const handleEnd = (from: number) => {
    const to = overRef.current;
    setDragIndex(null);
    dy.setValue(0);
    onDraggingChange(false);
    if (to === from) return;
    const next = [...stops];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onReorder(next);
  };

  /** Hàng khác nhường chỗ: dịch lên/xuống đúng bằng chiều cao hàng đang kéo. */
  const shiftFor = (index: number) => {
    if (dragIndex === null || index === dragIndex) return 0;
    const size = heightAt(dragIndex);
    if (dragIndex < overIndex && index > dragIndex && index <= overIndex) {
      return -size;
    }
    if (dragIndex > overIndex && index >= overIndex && index < dragIndex) {
      return size;
    }
    return 0;
  };

  return (
    <>
      {stops.map((stop, index) => (
        <DraggableStopItem
          key={stop.id}
          stop={stop}
          isFirst={index === 0}
          isLast={index === stops.length - 1}
          isDragging={dragIndex === index}
          translateY={dragIndex === index ? dy : shiftFor(index)}
          onPress={() => onStopPress(stop)}
          onLayoutHeight={height => {
            heights.current[stop.id] = height;
          }}
          onDragStart={() => handleStart(index)}
          onDragMove={delta => handleMove(index, delta)}
          onDragEnd={() => handleEnd(index)}
        />
      ))}
    </>
  );
}
