import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Icon, PlaceImage } from '../../../components';
import { PLACE_GROUPS } from '../../../services/nearby';
import { cardShadow, colors, fontSize, radius, spacing } from '../../../theme';
import type { NearbyPlace } from '../../../types/place';
import { formatDistance } from '../../../utils/distance';

export const PLACE_CARD_WIDTH = 172;

/** Thẻ gợi ý một địa điểm gần bạn: ảnh, tên, loại và khoảng cách. */
export function NearbyPlaceCard({
  place,
  onPress,
}: {
  place: NearbyPlace;
  onPress: () => void;
}) {
  const group = PLACE_GROUPS[place.group];
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={place.name}
      onPress={onPress}
      style={styles.card}
    >
      <PlaceImage
        photo={place.photo}
        placeholder={{
          group: place.group,
          kind: place.kind,
          seed: place.id,
          name: place.name,
        }}
        style={styles.image}
      >
        <View style={[styles.groupBadge, { backgroundColor: group.color }]}>
          <Icon name={group.icon} size={14} color={colors.white} />
        </View>
      </PlaceImage>
      <View style={styles.body}>
        <AppText
          bold
          size={fontSize.title}
          color={colors.navy}
          numberOfLines={1}
        >
          {place.name}
        </AppText>
        <AppText size={fontSize.small} color={colors.muted} numberOfLines={1}>
          {place.kind}
        </AppText>
        <View style={styles.distanceRow}>
          <Icon name="location-outline" size={13} color={colors.muted} />
          <AppText size={fontSize.small} color={colors.muted}>
            {formatDistance(place.distance)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: PLACE_CARD_WIDTH,
    borderRadius: radius.card,
    backgroundColor: colors.white,
    overflow: 'hidden',
    ...cardShadow,
  },
  image: { height: 96 },
  groupBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: spacing.md, gap: 2 },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: spacing.xs,
  },
});
