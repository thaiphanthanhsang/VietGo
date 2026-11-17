import React from 'react';
import { Pressable, View } from 'react-native';
import { getProvinceById } from '../../../data/provinces';
import type { Trip } from '../../../types/trip';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';

/** Một dòng trong danh sách xếp hạng lịch trình: số thứ tự, tên, tỉnh · tác giả và lượt thích. */
export function TripRankRow({
  rank,
  trip,
  onPress,
}: {
  rank: number;
  trip: Trip;
  onPress: () => void;
}) {
  const provinceName = getProvinceById(trip.provinceId)?.name ?? '';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: S.md,
        paddingVertical: S.md,
        borderBottomWidth: 1,
        borderColor: C.line,
      }}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: rank === 1 ? C.coral : C.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <T bold size={F.small} color={rank === 1 ? C.white : C.primary}>
          {rank}
        </T>
      </View>
      <View style={{ flex: 1 }}>
        <T bold size={F.body} color={C.navy} lines={1}>
          {trip.title}
        </T>
        <T size={F.small} color={C.muted} lines={1}>
          {provinceName} · {trip.ownerName}
        </T>
      </View>
      <X style={{ gap: 3 }}>
        <Ic name="heart" size={13} color={C.coral} />
        <T bold size={F.small} color={C.navy}>
          {trip.likeCount}
        </T>
      </X>
    </Pressable>
  );
}
