import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import type { TripStop } from '../../../types/trip';
import { DraggableStopItem } from './DraggableStopItem';

const SHIFT_DURATION_MS = 150;
/** Thả tay mà dữ liệu chưa về sau chừng này thì bỏ thứ tự tạm, dùng lại dữ liệu thật. */
const PENDING_TIMEOUT_MS = 1500;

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
 * nên không cần thư viện native.
 *
 * Điểm mấu chốt để không giật: THỨ TỰ VẼ CỦA REACT KHÔNG BAO GIỜ ĐỔI khi kéo hay thả. Các thẻ luôn nằm
 * theo "thứ tự gốc", còn vị trí nhìn thấy do độ dịch dọc (`Animated.Value`, native driver) quyết định:
 * độ dịch = (đầu thẻ ở thứ tự mới) - (đầu thẻ ở thứ tự gốc). Nhờ vậy lúc thả chỉ có hoạt ảnh, không có
 * hai thay đổi (bố cục React và độ dịch native) lệch khung hình nhau.
 */
export function DraggableStopList({
  stops,
  onStopPress,
  onReorder,
  onDraggingChange,
}: DraggableStopListProps) {
  const propsIds = stops.map(stop => stop.id);
  const propsOrderKey = propsIds.join('|');
  const propsSetKey = [...propsIds].sort().join('|');
  const byId = new Map(stops.map(stop => [stop.id, stop]));

  // Thứ tự vẽ (gốc): chỉ đặt lại khi thêm/xoá điểm dừng, lúc đó các độ dịch cũng về 0.
  const baseIds = useRef(propsIds);
  const baseSetKey = useRef(propsSetKey);
  if (baseSetKey.current !== propsSetKey) {
    baseIds.current = propsIds;
    baseSetKey.current = propsSetKey;
  }

  // Thứ tự nhìn thấy: thứ tự tạm sau khi thả (đợi dữ liệu thật về), không có thì theo dữ liệu thật.
  const [pendingIds, setPendingIds] = useState<string[] | null>(null);
  const slotIds =
    pendingIds && [...pendingIds].sort().join('|') === propsSetKey
      ? pendingIds
      : propsIds;
  const slotKey = slotIds.join('|');

  const [liftedId, setLiftedId] = useState<string | null>(null);
  const [raisedId, setRaisedId] = useState<string | null>(null);

  const offsets = useRef<Record<string, Animated.Value>>({});
  const heights = useRef<Record<string, number>>({});
  const slotRef = useRef(slotIds);
  slotRef.current = slotIds;
  const raisedRef = useRef(raisedId);
  raisedRef.current = raisedId;
  const overRef = useRef(0);
  const fromRef = useRef(0);
  const lastDelta = useRef(0);

  const offsetOf = (id: string) => {
    if (!offsets.current[id]) offsets.current[id] = new Animated.Value(0);
    return offsets.current[id];
  };
  const heightOf = (id: string) => heights.current[id] ?? 0;
  /** Tổng chiều cao các thẻ đứng trước `id` trong thứ tự `order`. */
  const topIn = (order: string[], id: string) => {
    let top = 0;
    for (const other of order) {
      if (other === id) break;
      top += heightOf(other);
    }
    return top;
  };
  /** Độ dịch để thẻ nằm đúng chỗ của nó trong `order`, khi React vẽ theo thứ tự gốc. */
  const restOffset = (order: string[], id: string) =>
    topIn(order, id) - topIn(baseIds.current, id);

  const animateTo = (value: Animated.Value, to: number, onDone?: () => void) =>
    Animated.timing(value, {
      toValue: to,
      duration: SHIFT_DURATION_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(onDone);

  // Đặt lại thứ tự gốc (thêm/xoá điểm dừng): bố cục vừa đổi nên bỏ mọi độ dịch trước khi vẽ.
  useLayoutEffect(() => {
    Object.values(offsets.current).forEach(value => value.setValue(0));
  }, [propsSetKey]);

  // Thứ tự nhìn thấy đổi (vừa thả, hoặc dữ liệu thật về khác thứ tự tạm): các thẻ trượt tới chỗ mới.
  useEffect(() => {
    slotRef.current.forEach(id => {
      const to = restOffset(slotRef.current, id);
      animateTo(
        offsetOf(id),
        to,
        id === raisedRef.current ? () => setRaisedId(null) : undefined,
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotKey]);

  // Dữ liệu thật đã về: bỏ thứ tự tạm (thứ tự nhìn thấy không đổi nếu hai bên khớp nhau).
  useEffect(() => {
    setPendingIds(null);
  }, [propsOrderKey]);

  /** Thẻ khác nhường chỗ: dịch lên/xuống đúng bằng chiều cao thẻ đang kéo. */
  const shiftFor = (index: number, from: number, to: number, size: number) => {
    if (from < to && index > from && index <= to) return -size;
    if (from > to && index >= to && index < from) return size;
    return 0;
  };

  const handleStart = (id: string) => {
    const index = slotRef.current.indexOf(id);
    fromRef.current = index;
    overRef.current = index;
    lastDelta.current = 0;
    setLiftedId(id);
    setRaisedId(id);
    onDraggingChange(true);
  };

  const handleMove = (delta: number) => {
    const order = slotRef.current;
    const from = fromRef.current;
    const draggedId = order[from];
    lastDelta.current = delta;
    offsetOf(draggedId).setValue(restOffset(order, draggedId) + delta);

    // Tâm thẻ đang kéo rơi vào thẻ nào thì chèn vào vị trí đó.
    const center = topIn(order, draggedId) + delta + heightOf(draggedId) / 2;
    let cursor = 0;
    let target = order.length - 1;
    for (let i = 0; i < order.length; i++) {
      cursor += heightOf(order[i]);
      if (center < cursor) {
        target = i;
        break;
      }
    }
    if (target === overRef.current) return;
    overRef.current = target;
    const size = heightOf(draggedId);
    order.forEach((id, index) => {
      if (id !== draggedId) {
        animateTo(
          offsetOf(id),
          restOffset(order, id) + shiftFor(index, from, target, size),
        );
      }
    });
  };

  const handleEnd = () => {
    const order = slotRef.current;
    const from = fromRef.current;
    const to = overRef.current;
    const movedId = order[from];
    onDraggingChange(false);
    setLiftedId(null);

    if (to === from) {
      // Không đổi chỗ: thẻ trượt về vị trí cũ.
      animateTo(offsetOf(movedId), restOffset(order, movedId), () =>
        setRaisedId(null),
      );
      return;
    }

    const nextIds = [...order];
    nextIds.splice(from, 1);
    nextIds.splice(to, 0, movedId);
    // Đổi thứ tự nhìn thấy; hiệu ứng trượt vào chỗ do effect theo `slotKey` làm, bố cục React không đổi.
    setPendingIds(nextIds);
    onReorder(
      nextIds
        .map(id => byId.get(id))
        .filter((stop): stop is TripStop => !!stop),
    );

    // Dữ liệu thật không về (lưu lỗi): bỏ thứ tự tạm để màn hình khớp với dữ liệu.
    setTimeout(() => {
      setPendingIds(ids => (ids === nextIds ? null : ids));
    }, PENDING_TIMEOUT_MS);
  };

  return (
    <>
      {baseIds.current.map(id => {
        const stop = byId.get(id);
        if (!stop) return null;
        const slot = slotIds.indexOf(id);
        return (
          <DraggableStopItem
            key={id}
            stop={stop}
            isFirst={slot === 0}
            isLast={slot === slotIds.length - 1}
            isLifted={liftedId === id}
            isRaised={raisedId === id}
            offset={offsetOf(id)}
            onPress={() => onStopPress(stop)}
            onLayoutHeight={height => {
              heights.current[id] = height;
            }}
            onDragStart={() => handleStart(id)}
            onDragMove={handleMove}
            onDragEnd={handleEnd}
          />
        );
      })}
    </>
  );
}
