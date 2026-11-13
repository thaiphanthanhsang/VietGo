import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ic } from './Ic';
import { C, F, HIT, R } from './tokens';

type SearchbarProps = {
  value: string;
  onChange: (text: string) => void;
  onClear: () => void;
  placeholder?: string;
};

/** Ô tìm kiếm: kính lúp, ô nhập và nút xoá nhanh. */
export function Searchbar({
  value,
  onChange,
  onClear,
  placeholder = 'Tìm địa điểm, tỉnh thành, quán ăn...',
}: SearchbarProps) {
  return (
    <View
      style={{
        borderRadius: R.l,
        backgroundColor: C.white,
        borderWidth: 1,
        borderColor: C.line,
        paddingLeft: 14,
        height: HIT,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <Ic name="search" color={C.navy} />
      <TextInput
        accessibilityLabel="Tìm kiếm"
        placeholder={placeholder}
        placeholderTextColor={C.subtle}
        style={{ fontSize: F.body, color: C.text, flex: 1 }}
        value={value}
        onChangeText={onChange}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xóa từ khóa"
          onPress={onClear}
          style={{
            width: HIT,
            height: HIT,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ic name="close" size={20} color={C.navy} />
        </Pressable>
      ) : (
        <View style={{ width: 6 }} />
      )}
    </View>
  );
}
