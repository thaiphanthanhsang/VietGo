import React from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';

/** Tiêu đề viết hoa nhỏ của một nhóm kết quả, kèm số lượng nếu có. */
export function ResultSectionTitle({
  title,
  count,
}: {
  title: string;
  count?: number;
}) {
  return (
    <AppText
      bold
      size={fontSize.small}
      color={colors.muted}
      style={styles.title}
    >
      {(count != null ? `${title} (${count})` : title).toUpperCase()}
    </AppText>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg, letterSpacing: 0.5 },
});
