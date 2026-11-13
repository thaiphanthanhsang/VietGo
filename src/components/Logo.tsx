import React from 'react';
import { Text, View } from 'react-native';
import { colors, fontSize } from '../theme';
import { Icon } from './Icon';

const PLANE_SIZE = 16;
const LINE_HEIGHT_RATIO = 1.42;

type LogoProps = {
  size?: number;
  /** Thêm biểu tượng máy bay giấy cạnh chữ (dùng ở đầu các tab chính). */
  withPlane?: boolean;
};

/** Logo chữ "VietGo": Viet màu teal, Go màu coral. */
export function Logo({ size = fontSize.logo, withPlane = false }: LogoProps) {
  const text = (
    <Text
      style={{
        fontSize: size,
        lineHeight: size * LINE_HEIGHT_RATIO,
        fontWeight: '700',
        color: colors.primary,
      }}
    >
      Viet<Text style={{ color: colors.coral }}>Go</Text>
    </Text>
  );
  if (!withPlane) return text;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
      {text}
      <Icon name="paper-plane" size={PLANE_SIZE} color={colors.primary} />
    </View>
  );
}
