import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { colors, fontSize, spacing } from '../theme';

/** Màn tạm cho tab chưa làm; sẽ được thay bằng màn thật ở các bước sau. */
export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.content}>
        <AppText bold size={fontSize.heading1} color={colors.navy}>
          {title}
        </AppText>
        <AppText color={colors.muted} style={styles.note}>
          Màn hình này sẽ được làm ở bước tiếp theo.
        </AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.cream },
  content: { padding: spacing.gutter },
  note: { marginTop: spacing.sm },
});
