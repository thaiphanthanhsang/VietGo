import React from 'react';
import { Icon, IconName } from '../components/Icon';
import { C } from './tokens';

/** Icon của luồng chuyến đi: cỡ 19, màu navy mặc định như bản cũ. */
export function Ic({
  name,
  size = 19,
  color = C.navy,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <Icon name={name} size={size} color={color} />;
}
