import React from 'react';
import { Pressable } from 'react-native';
import { IconName } from '../components/Icon';
import { Ic } from './Ic';
import { HIT, C } from './tokens';

type CircleProps = {
  name: IconName;
  onPress: () => void;
  small?: boolean;
  /** Nền trắng mờ, dùng khi đặt lên ảnh. */
  white?: boolean;
  label?: string;
};

/** Nút tròn viền mảnh chứa một icon (quay lại, đóng, tăng/giảm...). */
export function Circle({
  name,
  onPress,
  small = false,
  white = false,
  label,
}: CircleProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? name}
      hitSlop={small ? (HIT - 34) / 2 : 0}
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: small ? 34 : 42,
          height: small ? 34 : 42,
          backgroundColor: white ? '#FFFFFFE8' : C.white,
          borderRadius: 24,
          justifyContent: 'center',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: C.line,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Ic name={name} size={small ? 18 : 21} color={C.navy} />
    </Pressable>
  );
}
