import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, fontSize, spacing } from '../theme';

type SectionHeaderProps = {
  title: string;
  /** Có cả `linkLabel` và `onLinkPress` thì hiện liên kết "Xem thêm ›" bên phải. */
  linkLabel?: string;
  onLinkPress?: () => void;
};

export function SectionHeader({
  title,
  linkLabel,
  onLinkPress,
}: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <AppText bold size={fontSize.heading3} color={colors.navy}>
        {title}
      </AppText>
      {linkLabel && onLinkPress ? (
        <Pressable accessibilityRole="button" onPress={onLinkPress} hitSlop={8}>
          <AppText bold size={fontSize.small} color={colors.primary}>
            {linkLabel} ›
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
});
