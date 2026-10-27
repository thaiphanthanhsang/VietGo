import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, fontSize, spacing } from '../theme';

/** Thông báo khi danh sách trống (không có kết quả, chưa có dữ liệu...). */
export function EmptyState({
  title,
  detail,
}: {
  title: string;
  detail?: string;
}) {
  return (
    <View style={styles.container}>
      <AppText bold size={fontSize.title} color={colors.navy}>
        {title}
      </AppText>
      {detail ? (
        <AppText
          size={fontSize.small}
          color={colors.muted}
          style={styles.detail}
        >
          {detail}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: spacing.xl },
  detail: { marginTop: spacing.xs, textAlign: 'center' },
});
