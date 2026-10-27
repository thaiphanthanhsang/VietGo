import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Icon, PlaceImage } from '../../../components';
import { provincePhoto } from '../../../data/provincePhotos';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { Province } from '../../../types/province';

/** Một dòng tỉnh thành trong kết quả tìm kiếm, kèm ảnh đại diện của tỉnh. */
export function ProvinceResultRow({
  province,
  onPress,
}: {
  province: Province;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={province.name}
      onPress={onPress}
      style={styles.row}
    >
      <PlaceImage
        photo={provincePhoto(province.name)}
        showIllustrativeBadge={false}
        style={styles.image}
      />
      <View style={styles.text}>
        <AppText bold color={colors.navy}>
          {province.name}
        </AppText>
        <AppText size={fontSize.caption} color={colors.muted}>
          Miền {province.region} · xem trên bản đồ
        </AppText>
      </View>
      <Icon name="chevron-forward" size={17} color={colors.muted} />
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
  text: { flex: 1 },
});
