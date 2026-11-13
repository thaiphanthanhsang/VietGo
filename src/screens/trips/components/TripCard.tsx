import React from 'react';
import { Pressable, View } from 'react-native';
import { PlaceImage } from '../../../components';
import { getBudgetLabel } from '../../../constants/trip';
import { provincePhoto } from '../../../data/provincePhotos';
import { getProvinceById } from '../../../data/provinces';
import type { Trip } from '../../../types/trip';
import { Card } from '../../../ui/Card';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S, shadow } from '../../../ui/tokens';
import { formatMoney } from '../../../utils/money';
import { formatTripRange } from '../../../utils/tripDates';
import { TripStatusBadge } from './TripStatusBadge';

type TripCardProps = {
  trip: Trip;
  onPress?: () => void;
  /** Không truyền thì ẩn nút "…" (ví dụ khi dùng làm thẻ tóm tắt). */
  onMenuPress?: () => void;
};

/** Thẻ chuyến đi: ảnh tỉnh có nhãn trạng thái và nút "…", tên, thời gian, số điểm đến và ngân sách. */
export function TripCard({ trip, onPress, onMenuPress }: TripCardProps) {
  const province = getProvinceById(trip.provinceId);
  const budget =
    getBudgetLabel(trip.budgetPerPerson) ??
    `~${formatMoney(trip.budgetPerPerson)}`;

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={trip.title}
      onPress={onPress}
      style={{ marginBottom: S.lg }}
    >
      <Card style={{ borderRadius: R.card, ...shadow }}>
        <PlaceImage
          photo={province ? provincePhoto(province.name) : undefined}
          showIllustrativeBadge={false}
          style={{ height: 150 }}
        >
          <X style={{ position: 'absolute', top: S.md, left: S.md, gap: S.xs }}>
            <TripStatusBadge status={trip.completed ? 'done' : 'planning'} />
            {trip.visibility === 'public' ? (
              <View
                style={{
                  backgroundColor: '#FFFFFFE6',
                  borderRadius: R.pill,
                  paddingHorizontal: S.sm,
                  paddingVertical: 4,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <Ic name="globe-outline" size={12} color={C.primary} />
                <T size={F.caption} bold color={C.primary}>
                  Đã đăng
                </T>
              </View>
            ) : null}
          </X>
          {onMenuPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Tuỳ chọn ${trip.title}`}
              onPress={onMenuPress}
              hitSlop={6}
              style={{
                position: 'absolute',
                top: S.md,
                right: S.md,
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: '#FFFFFFE6',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ic name="ellipsis-horizontal" size={18} color={C.navy} />
            </Pressable>
          ) : null}
        </PlaceImage>
        <View style={{ padding: S.lg, gap: 4 }}>
          <T bold size={F.h3} color={C.navy} lines={1}>
            {trip.title}
          </T>
          <T size={F.small} color={C.muted}>
            {formatTripRange(trip.startDate, trip.dayCount)} · {trip.people}{' '}
            người
          </T>
          <X style={{ gap: S.lg, marginTop: 4 }}>
            <X style={{ gap: 4 }}>
              <Ic name="location" size={15} color={C.coral} />
              <T size={F.small} color={C.text}>
                {trip.stopCount} điểm đến
              </T>
            </X>
            <X style={{ gap: 4 }}>
              <Ic name="wallet-outline" size={15} color={C.coral} />
              <T size={F.small} color={C.text}>
                {budget}/người
              </T>
            </X>
          </X>
        </View>
      </Card>
    </Pressable>
  );
}
