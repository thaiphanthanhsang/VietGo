import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';
import { colors, fontSize, radius, spacing } from '../theme';

type ChipProps = {
  label: string;
  onPress: () => void;
  /** Đang được chọn: nền teal, chữ trắng. */
  active?: boolean;
  icon?: IconName;
};

/** Nhãn bấm được dạng viên thuốc, dùng làm bộ lọc hoặc lối tắt. */
export function Chip({ label, onPress, active = false, icon }: ChipProps) {
  const contentColor = active ? colors.white : colors.navy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active ? styles.active : styles.inactive]}
    >
      {icon ? <Icon name={icon} size={15} color={contentColor} /> : null}
      <AppText bold={active} size={fontSize.small} color={contentColor}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  inactive: { backgroundColor: colors.white, borderColor: colors.line },
});
