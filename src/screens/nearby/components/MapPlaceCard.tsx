import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, PlaceImage } from '../../../components';
import { cardShadow, colors, fontSize, radius, spacing } from '../../../theme';
import type { SearchHit } from '../../../types/search';
import { formatDistance } from '../../../utils/distance';

export const MAP_PLACE_CARD_WIDTH = 168;

/** Thẻ địa điểm trong dải cuộn ngang ở đáy bản đồ; thẻ đang chọn có viền teal. */
export function MapPlaceCard({
  hit,
  selected,
  onPress,
}: {
  hit: SearchHit;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={hit.name}
      onPress={onPress}
      style={[styles.card, selected ? styles.selected : null]}
    >
      <PlaceImage
        photo={hit.photo}
        placeholder={{
          group: hit.group,
          kind: hit.label,
          seed: hit.id,
          name: hit.name,
        }}
        style={styles.image}
      />
      <View style={styles.body}>
        <AppText bold color={colors.navy} numberOfLines={1}>
          {hit.name}
        </AppText>
        <AppText size={fontSize.caption} color={colors.muted} numberOfLines={1}>
          {hit.label}
          {hit.distance != null ? ` · ${formatDistance(hit.distance)}` : ''}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: MAP_PLACE_CARD_WIDTH,
    borderRadius: radius.card,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
    ...cardShadow,
  },
  selected: { borderColor: colors.primary },
  image: { height: 72 },
  body: { padding: spacing.sm, gap: 2 },
});
