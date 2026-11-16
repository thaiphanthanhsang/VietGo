import React from 'react';
import { View } from 'react-native';
import { PlaceImage } from '../../../components';
import type { TripStop } from '../../../types/trip';
import { Card } from '../../../ui/Card';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S, shadow } from '../../../ui/tokens';
import { formatMoney } from '../../../utils/money';
import { formatDuration } from '../../../utils/tripStops';

const KIND_COLORS: Record<string, { bg: string; fg: string }> = {
  'Quán cà phê': { bg: '#FFF0E0', fg: '#D9771C' },
  'Cà phê': { bg: '#FFF0E0', fg: '#D9771C' },
  'Ăn uống': { bg: '#FFE8E3', fg: '#E8574A' },
  'Check-in': { bg: '#FFF4D6', fg: '#B98500' },
  Biển: { bg: '#E1F6FB', fg: '#1B8BA8' },
  'Thiên nhiên': { bg: '#DDF5EA', fg: '#16865F' },
  'Vui chơi': { bg: '#FFF0DE', fg: '#C46A00' },
};

/** Thẻ một điểm dừng trong chi tiết lịch trình: ảnh, tên, loại, ghi chú, thời lượng và chi phí. */
export function PlanStopCard({ stop }: { stop: TripStop }) {
  const kindColor = KIND_COLORS[stop.kind] ?? {
    bg: C.primarySoft,
    fg: C.primary,
  };
  return (
    <View style={{ flex: 1, marginBottom: S.md }}>
      <Card
        style={{
          borderRadius: R.card,
          padding: S.sm,
          flexDirection: 'row',
          gap: S.md,
          ...shadow,
        }}
      >
        <PlaceImage
          photo={stop.photo}
          showIllustrativeBadge={false}
          style={{ width: 76, height: 76, borderRadius: 12 }}
        />
        <View style={{ flex: 1, gap: 3 }}>
          <T bold size={F.body} color={C.navy} lines={1}>
            {stop.name}
          </T>
          {stop.kind ? (
            <View
              style={{
                alignSelf: 'flex-start',
                backgroundColor: kindColor.bg,
                borderRadius: R.pill,
                paddingHorizontal: S.sm,
                paddingVertical: 2,
              }}
            >
              <T size={F.caption} bold color={kindColor.fg}>
                {stop.kind}
              </T>
            </View>
          ) : null}
          {stop.note ? (
            <T size={F.small} color={C.muted} lines={1}>
              {stop.note}
            </T>
          ) : null}
          <X style={{ gap: S.md }}>
            <X style={{ gap: 3 }}>
              <Ic name="time-outline" size={12} color={C.muted} />
              <T size={F.caption} color={C.muted}>
                {formatDuration(stop.durationMin)}
              </T>
            </X>
            <X style={{ gap: 3 }}>
              <Ic name="wallet-outline" size={12} color={C.muted} />
              <T size={F.caption} color={C.muted}>
                {stop.cost
                  ? `~${formatMoney(stop.cost)}`
                  : 'Miễn phí / chưa tính'}
              </T>
            </X>
          </X>
        </View>
      </Card>
    </View>
  );
}
