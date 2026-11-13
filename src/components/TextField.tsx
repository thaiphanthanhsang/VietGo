import React from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { AppText } from './AppText';
import { MIN_TOUCH_SIZE, colors, fontSize, radius, spacing } from '../theme';

type TextFieldProps = TextInputProps & {
  label: string;
  /** Có lỗi thì viền đổi sang đỏ và hiện dòng lỗi dưới ô. */
  error?: string;
};

/** Ô nhập có nhãn phía trên và dòng báo lỗi phía dưới. */
export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  return (
    <View style={styles.container}>
      <AppText
        bold
        size={fontSize.small}
        color={colors.navy}
        style={styles.label}
      >
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.subtle}
        autoCapitalize="none"
        {...inputProps}
        style={[
          styles.input,
          inputProps.multiline ? styles.multiline : null,
          error ? styles.inputError : null,
        ]}
      />
      {error ? (
        <AppText
          size={fontSize.caption}
          color={colors.red}
          style={styles.error}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { marginBottom: 6 },
  input: {
    minHeight: MIN_TOUCH_SIZE + 6,
    borderRadius: radius.large,
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.line,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.body,
    color: colors.text,
  },
  multiline: {
    minHeight: 96,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  inputError: { borderColor: colors.red },
  error: { marginTop: spacing.xs },
});
