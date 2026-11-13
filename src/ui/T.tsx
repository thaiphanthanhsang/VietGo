import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import { C } from './tokens';

type TProps = {
  children?: React.ReactNode;
  size?: number;
  bold?: boolean;
  color?: string;
  style?: StyleProp<TextStyle>;
  lines?: number;
};

/** Chữ của luồng chuyến đi: cỡ chữ mặc định 14, giãn dòng 1,42 lần như bản cũ. */
export function T({
  children,
  size = 14,
  bold = false,
  color = C.text,
  style,
  lines,
}: TProps) {
  return (
    <Text
      numberOfLines={lines}
      style={[
        {
          fontSize: size,
          color,
          fontWeight: bold ? '700' : '400',
          lineHeight: size * 1.42,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
