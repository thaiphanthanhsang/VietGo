import React from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { IconName } from '../../../components';
import { Ic } from '../../../ui/Ic';
import { C, fieldBox } from '../../../ui/tokens';

type SelectBoxProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  hasError?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

/** Ô nền xám bấm để mở bảng chọn: icon teal bên trái, nội dung ở giữa, mũi tên bên phải. */
export function SelectBox({
  icon,
  accessibilityLabel,
  onPress,
  hasError = false,
  style,
  children,
}: SelectBoxProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[
        fieldBox,
        hasError ? { borderWidth: 1, borderColor: C.red } : null,
        style,
      ]}
    >
      <Ic name={icon} size={20} color={C.primary} />
      <View style={{ flex: 1 }}>{children}</View>
      <Ic name="chevron-forward" size={18} color={C.muted} />
    </Pressable>
  );
}
