import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';
import { colors, fontSize, radius, spacing } from '../theme';

/** Nút danh mục dạng viên thuốc có icon (Cà phê, Ăn uống, Check-in...). */
export function CategoryPill({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.pill}>
      <Icon name={icon} size={18} color={colors.primary} />
      <AppText bold size={fontSize.small} color={colors.navy}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
});
