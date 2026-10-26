import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { colors, fontSize } from '../theme';

type TextLinkProps = {
  label: string;
  onPress: () => void;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Chữ teal đậm bấm được, dùng cho "Đăng ký", "Quên mật khẩu?"... */
export function TextLink({
  label,
  onPress,
  size = fontSize.body,
  style,
}: TextLinkProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={style}>
      <AppText bold size={size} color={colors.primary}>
        {label}
      </AppText>
    </Pressable>
  );
}
