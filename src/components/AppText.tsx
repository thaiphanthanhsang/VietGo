import React from 'react';
import { Text, TextProps } from 'react-native';
import { colors, fontSize } from '../theme';

type AppTextProps = TextProps & {
  size?: number;
  bold?: boolean;
  color?: string;
};

/** Text dùng chung của app: mặc định cỡ chữ và màu chữ thân bài. */
export function AppText({
  size = fontSize.body,
  bold = false,
  color = colors.text,
  style,
  ...textProps
}: AppTextProps) {
  return (
    <Text
      style={[
        { fontSize: size, color, fontWeight: bold ? '700' : '400' },
        style,
      ]}
      {...textProps}
    />
  );
}
