import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Icon } from './Icon';
import { MIN_TOUCH_SIZE, colors, fontSize, radius } from '../theme';

type SearchInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  autoFocus?: boolean;
};

/** Ô nhập tìm kiếm có icon kính lúp và nút xoá nhanh. */
export function SearchInput({
  value,
  onChangeText,
  placeholder,
  autoFocus = false,
}: SearchInputProps) {
  return (
    <View style={styles.container}>
      <Icon name="search" color={colors.navy} />
      <TextInput
        accessibilityLabel="Tìm kiếm"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        autoFocus={autoFocus}
        returnKeyType="search"
        style={styles.input}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xoá nội dung tìm kiếm"
          onPress={() => onChangeText('')}
          hitSlop={8}
        >
          <Icon name="close-circle" size={20} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.large,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    fontSize: fontSize.body,
    color: colors.text,
  },
});
