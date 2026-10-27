import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Icon, IconName } from './Icon';
import { MIN_TOUCH_SIZE, colors, radius } from '../theme';

type IconButtonProps = {
  icon: IconName;
  /** Mô tả nút cho trình đọc màn hình, ví dụ "Quay lại". */
  label: string;
  onPress: () => void;
};

/** Nút tròn viền mảnh chứa một icon (quay lại, thông báo...). */
export function IconButton({ icon, label, onPress }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.button}
    >
      <Icon name={icon} size={22} color={colors.navy} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
