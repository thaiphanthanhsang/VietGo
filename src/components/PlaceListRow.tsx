import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { PlaceImage } from './PlaceImage';
import { colors, fontSize, radius, spacing } from '../theme';
import type { PlacePhoto } from '../types/place';
import type { PlaceholderInput } from '../utils/placePlaceholder';

type PlaceListRowProps = {
  photo: PlacePhoto;
  /** Loại địa điểm, để khung thay thế (khi chưa có ảnh thật) có biểu tượng và màu đúng loại. */
  placeholder?: PlaceholderInput;
  title: string;
  subtitle: string;
  /** Chữ nhỏ bên phải, thường là khoảng cách. */
  trailing?: string;
  onPress: () => void;
};

/** Một dòng trong danh sách địa điểm: ảnh nhỏ, tên, mô tả ngắn và (tuỳ chọn) khoảng cách. */
export function PlaceListRow({
  photo,
  placeholder,
  title,
  subtitle,
  trailing,
  onPress,
}: PlaceListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={styles.row}
    >
      <PlaceImage
        photo={photo}
        placeholder={placeholder}
        style={styles.image}
      />
      <View style={styles.text}>
        <AppText bold color={colors.navy} numberOfLines={1}>
          {title}
        </AppText>
        <AppText size={fontSize.caption} color={colors.muted} numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      {trailing ? (
        <AppText size={fontSize.caption} color={colors.muted}>
          {trailing}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  image: { width: 56, height: 56, borderRadius: radius.small },
  text: { flex: 1, gap: 2 },
});
