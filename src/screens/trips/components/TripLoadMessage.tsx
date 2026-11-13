import React from 'react';
import { View } from 'react-native';
import type { TripDetailState } from '../../../hooks/useTripDetail';
import { Empty } from '../../../ui/Empty';
import { T } from '../../../ui/T';
import { C, S } from '../../../ui/tokens';

/** Nội dung thay thế khi chuyến đi chưa sẵn sàng: đang tải, đã bị xoá hoặc lỗi. */
export function TripLoadMessage({
  state,
}: {
  state: Exclude<TripDetailState, { status: 'ready' }>;
}) {
  return (
    <View style={{ padding: S.gutter }}>
      {state.status === 'missing' ? (
        <Empty
          title="Không tìm thấy chuyến đi"
          detail="Chuyến đi có thể đã bị xoá."
        />
      ) : state.status === 'error' ? (
        <Empty title="Không tải được chuyến đi" detail={state.message} />
      ) : (
        <T color={C.muted}>Đang tải chuyến đi...</T>
      )}
    </View>
  );
}
