import React from 'react';
import { Text } from 'react-native';
import { colors, fontSize } from '../theme';

/** Logo chữ "VietGo": Viet màu teal, Go màu coral. */
export function Logo({ size = fontSize.logo }: { size?: number }) {
  return (
    <Text style={{ fontSize: size, fontWeight: '700', color: colors.primary }}>
      Viet<Text style={{ color: colors.coral }}>Go</Text>
    </Text>
  );
}
