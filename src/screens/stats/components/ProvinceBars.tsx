import React from 'react';
import { View } from 'react-native';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';

export type ProvinceBar = { id: string; name: string; count: number };

const LABEL_WIDTH = 92;
const BAR_HEIGHT = 12;

/** Biểu đồ cột ngang: số lịch trình công khai của từng tỉnh, thanh dài nhất ứng với tỉnh nhiều nhất. */
export function ProvinceBars({ bars }: { bars: ProvinceBar[] }) {
  const max = Math.max(1, ...bars.map(bar => bar.count));
  return (
    <View style={{ gap: S.sm }}>
      {bars.map(bar => (
        <X key={bar.id} style={{ gap: S.sm }}>
          <T
            size={F.small}
            color={C.navy}
            lines={1}
            style={{ width: LABEL_WIDTH }}
          >
            {bar.name}
          </T>
          <View
            style={{
              flex: 1,
              height: BAR_HEIGHT,
              borderRadius: BAR_HEIGHT / 2,
              backgroundColor: C.aqua,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: `${(bar.count / max) * 100}%`,
                height: BAR_HEIGHT,
                borderRadius: BAR_HEIGHT / 2,
                backgroundColor: C.primary,
              }}
            />
          </View>
          <T bold size={F.small} color={C.navy} style={{ width: 24 }}>
            {bar.count}
          </T>
        </X>
      ))}
    </View>
  );
}
