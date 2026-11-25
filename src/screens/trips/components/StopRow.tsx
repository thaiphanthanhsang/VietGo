import React from 'react';
import { GestureResponderHandlers, Pressable, View } from 'react-native';
import { PlaceImage } from '../../../components';
import type { TripStop } from '../../../types/trip';
import { Card } from '../../../ui/Card';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S, shadow } from '../../../ui/tokens';
import { formatMoney } from '../../../utils/money';
import { formatDuration } from '../../../utils/tripStops';

type StopRowProps = {
  stop: TripStop;
  isFirst: boolean;
  isLast: boolean;
  onPress: () => void;
  /** Bộ xử lý chạm của nút kéo ≡ (từ `PanResponder`); bỏ trống thì chỉ là biểu tượng. */
  handleProps?: GestureResponderHandlers;
  showHandle?: boolean;
};

/** Một điểm dừng trên đường thời gian: giờ, chấm nối và thẻ địa điểm; bấm để sửa, kéo ≡ để đổi thứ tự. */
export function StopRow({
  stop,
  isFirst,
  isLast,
  onPress,
  handleProps,
  showHandle = true,
}: StopRowProps) {
  return (
    <View style={{ flexDirection: 'row', gap: S.sm }}>
      <T
        bold
        size={F.small}
        color={C.navy}
        style={{ width: 44, marginTop: 22 }}
      >
        {stop.time}
      </T>
      <View style={{ width: 14, alignItems: 'center' }}>
        <View
          style={{
            width: 2,
            flex: 1,
            backgroundColor: isFirst ? 'transparent' : C.aqua,
          }}
        />
        <View
          style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: C.primary,
            borderWidth: 2,
            borderColor: C.white,
          }}
        />
        <View
          style={{
            width: 2,
            flex: 4,
            backgroundColor: isLast ? 'transparent' : C.aqua,
          }}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Sửa ${stop.name}`}
        onPress={onPress}
        style={{ flex: 1, marginBottom: S.md }}
      >
        <Card
          style={{
            borderRadius: R.card,
            padding: S.sm,
            flexDirection: 'row',
            gap: S.md,
            alignItems: 'center',
            ...shadow,
          }}
        >
          <PlaceImage
            photo={stop.photo}
            showIllustrativeBadge={false}
            style={{ width: 68, height: 68, borderRadius: 12 }}
          />
          <View style={{ flex: 1, gap: 2 }}>
            <T bold size={F.body} color={C.navy} lines={1}>
              {stop.name}
            </T>
            <T size={F.small} color={C.muted} lines={1}>
              {stop.note || stop.kind || 'Điểm dừng'}
            </T>
            <X style={{ gap: S.md, marginTop: 2 }}>
              <X style={{ gap: 3 }}>
                <Ic name="time-outline" size={13} color={C.muted} />
                <T size={F.caption} color={C.muted}>
                  {formatDuration(stop.durationMin)}
                </T>
              </X>
              <X style={{ gap: 3 }}>
                <Ic name="wallet-outline" size={13} color={C.muted} />
                <T size={F.caption} color={C.muted}>
                  {stop.cost
                    ? `~${formatMoney(stop.cost)}/người`
                    : 'Chưa nhập chi phí'}
                </T>
              </X>
            </X>
          </View>
          {showHandle ? (
            <View
              {...handleProps}
              accessibilityLabel={`Kéo để đổi thứ tự ${stop.name}`}
              // Vùng chạm rộng hơn biểu tượng để dễ nắm bằng ngón tay.
              style={{ padding: S.md, margin: -S.md }}
            >
              <Ic name="reorder-three" size={20} color={C.subtle} />
            </View>
          ) : null}
        </Card>
      </Pressable>
    </View>
  );
}
