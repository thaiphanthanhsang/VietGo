import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, fontSize, spacing } from '../theme';

/** Đường kẻ ngang có chữ "hoặc" ở giữa, ngăn cách hai cách đăng nhập. */
export function OrDivider({ label = 'hoặc' }: { label?: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <AppText size={fontSize.small} color={colors.muted}>
        {label}
      </AppText>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.lg,
  },
  line: { flex: 1, height: 1, backgroundColor: colors.line },
});
