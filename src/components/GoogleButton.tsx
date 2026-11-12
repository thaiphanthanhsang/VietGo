import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { colors, fontSize, radius, spacing } from '../theme';

type GoogleButtonProps = {
  label?: string;
  onPress: () => void;
  loading?: boolean;
};

/** Nút "Tiếp tục với Google": nền trắng, viền mảnh, icon Google. */
export function GoogleButton({
  label = 'Tiếp tục với Google',
  onPress,
  loading = false,
}: GoogleButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: loading, busy: loading }}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { opacity: loading ? 0.55 : pressed ? 0.85 : 1 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.navy} />
      ) : (
        <Icon name="logo-google" size={20} color="#4285F4" />
      )}
      <AppText bold size={fontSize.title} color={colors.navy}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1.4,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
});
