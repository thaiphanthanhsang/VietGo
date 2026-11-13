import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import { IconName } from '../components/Icon';
import { Ic } from './Ic';
import { T } from './T';
import { C } from './tokens';

type BtnProps = {
  label: string;
  onPress: () => void;
  outline?: boolean;
  /** Nền teal nhạt, chữ teal. */
  light?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
};

/** Nút chữ bo 16: teal đặc (mặc định), viền teal (`outline`) hoặc nền teal nhạt (`light`). */
export function Btn({
  label,
  onPress,
  outline = false,
  light = false,
  icon,
  style,
  disabled = false,
}: BtnProps) {
  const isPlain = outline || light;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          backgroundColor: isPlain
            ? light
              ? C.primarySoft
              : C.white
            : C.primary,
          borderRadius: 16,
          borderColor: outline ? C.primary : '#FFFFFF00',
          borderWidth: outline ? 1.3 : 0,
          minHeight: 48,
          paddingHorizontal: 17,
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
          gap: 9,
          opacity: disabled ? 0.5 : pressed ? 0.78 : 1,
        },
        style,
      ]}
    >
      {icon ? <Ic name={icon} color={isPlain ? C.primary : C.white} /> : null}
      <T bold color={isPlain ? C.primary : C.white} size={13}>
        {label}
      </T>
    </Pressable>
  );
}
