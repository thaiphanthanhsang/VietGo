import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { MIN_TOUCH_SIZE, colors, fontSize, radius, spacing } from '../theme';

/** Thanh tìm kiếm dạng nút: bấm để mở màn tìm kiếm. */
export function SearchBarButton({
  placeholder,
  onPress,
}: {
  placeholder: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Mở tìm kiếm"
      onPress={onPress}
      style={styles.container}
    >
      <Icon name="search" color={colors.navy} />
      <AppText
        size={fontSize.small}
        color={colors.muted}
        numberOfLines={1}
        style={styles.placeholder}
      >
        {placeholder}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 14,
    borderRadius: radius.large,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  placeholder: { flex: 1, paddingRight: spacing.md },
});
