import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button } from '../../../components';
import { cardShadow, colors, fontSize, radius, spacing } from '../../../theme';
import type { SearchHit } from '../../../types/search';
import { formatDistance } from '../../../utils/distance';

/** Thanh thông tin địa điểm đang chọn, nằm trên dải thẻ: tên, loại, khoảng cách và hai nút hành động. */
export function SelectedPlaceBar({
  hit,
  onOpenDetail,
  onDirections,
}: {
  hit: SearchHit;
  onOpenDetail: () => void;
  onDirections: () => void;
}) {
  return (
    <View style={styles.bar}>
      <AppText bold size={fontSize.caption} color={colors.primary}>
        {hit.label}
        {hit.distance != null ? ` · cách ${formatDistance(hit.distance)}` : ''}
      </AppText>
      <AppText bold size={fontSize.title} color={colors.navy} numberOfLines={1}>
        {hit.name}
      </AppText>
      {hit.address ? (
        <AppText size={fontSize.caption} color={colors.muted} numberOfLines={1}>
          {hit.address}
        </AppText>
      ) : null}
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label="Chi tiết"
            variant="outline"
            onPress={onOpenDetail}
            style={styles.button}
          />
        </View>
        <View style={styles.action}>
          <Button
            label="Chỉ đường"
            onPress={onDirections}
            style={styles.button}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: spacing.gutter,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.white,
    gap: 2,
    ...cardShadow,
  },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  action: { flex: 1 },
  button: { minHeight: 44 },
});
