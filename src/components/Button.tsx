import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { AppText } from './AppText';
import { colors, fontSize, radius, spacing } from '../theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** `primary`: nền coral, `outline`: viền teal, nền trong suốt. */
  variant?: 'primary' | 'outline';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const isOutline = variant === 'outline';
  const isInactive = disabled || loading;
  const contentColor = isOutline ? colors.primary : colors.white;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isInactive, busy: loading }}
      disabled={isInactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isOutline ? styles.outline : styles.primary,
        { opacity: isInactive ? 0.55 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={contentColor} /> : null}
      <AppText bold size={fontSize.title} color={contentColor}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  primary: { backgroundColor: colors.coral },
  outline: {
    borderWidth: 1.4,
    borderColor: colors.primary,
    backgroundColor: 'transparent',
  },
});
