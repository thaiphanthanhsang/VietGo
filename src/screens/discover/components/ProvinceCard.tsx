import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, PlaceImage } from '../../../components';
import { provincePhoto } from '../../../data/provincePhotos';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { Province } from '../../../types/province';

export const PROVINCE_CARD_WIDTH = 172;

/** Thẻ điểm đến theo tỉnh: ảnh nền và tên + câu giới thiệu phủ ở đáy ảnh. */
export function ProvinceCard({
  province,
  onPress,
}: {
  province: Province;
  onPress: () => void;
}) {
  const title = province.city ?? province.name;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={title}
      onPress={onPress}
      style={styles.card}
    >
      <PlaceImage
        photo={provincePhoto(province.name)}
        showIllustrativeBadge={false}
        style={styles.image}
      >
        <View style={styles.label}>
          <AppText
            bold
            size={fontSize.title}
            color={colors.white}
            numberOfLines={1}
          >
            {title}
          </AppText>
          <AppText
            size={fontSize.caption}
            color={colors.white}
            numberOfLines={1}
          >
            {province.tagline}
          </AppText>
        </View>
      </PlaceImage>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: PROVINCE_CARD_WIDTH },
  image: { height: 122, borderRadius: radius.card, justifyContent: 'flex-end' },
  label: {
    backgroundColor: colors.scrim,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
