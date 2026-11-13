import React from 'react';
import { View } from 'react-native';
import { TRIP_STATUS, TripStatus } from '../../../constants/trip';
import { T } from '../../../ui/T';
import { F, R, S } from '../../../ui/tokens';

/** Nhãn trạng thái chuyến đi (đang lên kế hoạch / đã hoàn thành). */
export function TripStatusBadge({ status }: { status: TripStatus }) {
  const { label, background, color } = TRIP_STATUS[status];
  return (
    <View
      style={{
        backgroundColor: background,
        borderRadius: R.pill,
        paddingHorizontal: S.md,
        paddingVertical: 4,
      }}
    >
      <T size={F.caption} bold color={color}>
        {label}
      </T>
    </View>
  );
}
