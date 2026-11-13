import React from 'react';
import { View } from 'react-native';
import { Circle } from './Circle';
import { T } from './T';
import { X } from './X';
import { C, F, HIT, S } from './tokens';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
};

/** Đầu màn hình: nút quay lại bên trái, tiêu đề (và phụ đề) ở giữa, nút phụ bên phải. */
export function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
}: ScreenHeaderProps) {
  return (
    <X
      style={{
        paddingHorizontal: S.gutter,
        paddingTop: S.sm,
        paddingBottom: S.md,
        gap: S.sm,
      }}
    >
      <View style={{ width: HIT }}>
        {onBack ? (
          <Circle name="chevron-back" small label="Quay lại" onPress={onBack} />
        ) : null}
      </View>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <T bold size={F.h3} color={C.navy} lines={1}>
          {title}
        </T>
        {subtitle ? (
          <T size={F.small} color={C.muted} lines={1}>
            {subtitle}
          </T>
        ) : null}
      </View>
      <View style={{ width: HIT, alignItems: 'flex-end' }}>{right}</View>
    </X>
  );
}
