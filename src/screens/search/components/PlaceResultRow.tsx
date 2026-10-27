import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, PlaceImage } from '../../../components';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { SearchHit } from '../../../types/search';
import { formatDistance } from '../../../utils/distance';

/** Một dòng kết quả: ảnh nhỏ, tên, loại · địa chỉ và khoảng cách (nếu biết). */
export function PlaceResultRow({
  hit,
  onPress,
}: {
  hit: SearchHit;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hit.name}
      onPress={onPress}
      style={styles.row}
    >
      <PlaceImage photo={hit.photo} style={styles.image} />
      <View style={styles.text}>
        <AppText bold color={colors.navy} numberOfLines={1}>
          {hit.name}
        </AppText>
        <AppText size={fontSize.caption} color={colors.muted} numberOfLines={1}>
          {hit.address ? `${hit.label} · ${hit.address}` : hit.label}
        </AppText>
      </View>
      {hit.distance != null ? (
        <AppText size={fontSize.caption} color={colors.muted}>
          {formatDistance(hit.distance)}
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
