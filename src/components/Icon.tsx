import React, { ComponentProps } from 'react';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { colors } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Icon của app (bộ Ionicons). Tên icon xem tại ionic.io/ionicons. */
export function Icon({
  name,
  size = 20,
  color = colors.text,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <Ionicons name={name} size={size} color={color} />;
}
