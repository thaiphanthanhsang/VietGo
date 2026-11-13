import React from 'react';
import { Pressable } from 'react-native';
import { T } from './T';
import { C } from './tokens';

/** Chip bộ lọc: nền teal khi đang chọn, trắng viền mảnh khi không. */
export function Chip({
  label,
  active = false,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        borderRadius: 25,
        paddingHorizontal: 13,
        paddingVertical: 9,
        backgroundColor: active ? C.primary : C.white,
        borderWidth: 1,
        borderColor: active ? C.primary : C.line,
        marginRight: 7,
        marginBottom: 5,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
      }}
    >
      <T size={12} bold={active} color={active ? C.white : C.muted}>
        {label}
      </T>
    </Pressable>
  );
}
