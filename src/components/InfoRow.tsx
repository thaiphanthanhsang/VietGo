import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';
import { colors, fontSize, spacing } from '../theme';

type InfoRowProps = {
  icon: IconName;
  text: string;
  /** Có thì dòng này là liên kết bấm được (chữ teal). */
  onPress?: () => void;
};

/** Một dòng thông tin có icon bên trái: địa chỉ, giờ mở cửa, liên kết... */
export function InfoRow({ icon, text, onPress }: InfoRowProps) {
  const isLink = !!onPress;
  return (
    <Pressable
      accessibilityRole={isLink ? 'link' : undefined}
      disabled={!isLink}
      onPress={onPress}
      style={styles.row}
    >
      <Icon
        name={icon}
        size={17}
        color={isLink ? colors.primary : colors.muted}
      />
      <AppText
        size={fontSize.body}
        color={isLink ? colors.primary : colors.muted}
        bold={isLink}
        style={styles.text}
      >
        {text}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  text: { flex: 1 },
});
