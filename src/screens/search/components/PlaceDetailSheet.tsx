import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  AppText,
  Button,
  Icon,
  IconButton,
  PlaceImage,
} from '../../../components';
import { photoCredit } from '../../../data/illustrations';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { SearchHit } from '../../../types/search';
import { openDirections } from '../../../utils/directions';
import { formatDistance } from '../../../utils/distance';

/** Bảng trượt từ dưới lên hiển thị thông tin một địa điểm đã chọn. `hit = null` thì ẩn. */
export function PlaceDetailSheet({
  hit,
  onClose,
}: {
  hit: SearchHit | null;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={!!hit}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Đóng"
        style={styles.backdrop}
        onPress={onClose}
      />
      {hit ? (
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView contentContainerStyle={styles.content}>
            <PlaceImage photo={hit.photo} style={styles.photo} />
            <AppText
              size={fontSize.caption}
              color={colors.muted}
              numberOfLines={1}
              style={styles.credit}
            >
              {photoCredit(hit.photo)}
            </AppText>

            <View style={styles.titleRow}>
              <View style={styles.titleText}>
                <AppText bold size={fontSize.caption} color={colors.primary}>
                  {hit.label}
                  {hit.distance != null
                    ? ` · cách ${formatDistance(hit.distance)}`
                    : ''}
                </AppText>
                <AppText
                  bold
                  size={fontSize.heading3}
                  color={colors.navy}
                  numberOfLines={2}
                >
                  {hit.name}
                </AppText>
              </View>
              <IconButton icon="close" label="Đóng" onPress={onClose} />
            </View>

            {hit.address ? (
              <View style={styles.addressRow}>
                <Icon name="location-outline" size={17} color={colors.muted} />
                <AppText color={colors.muted} style={styles.addressText}>
                  {hit.address}
                </AppText>
              </View>
            ) : null}

            <Button
              label="Chỉ đường"
              onPress={() => openDirections(hit.lat, hit.lng)}
              style={styles.directions}
            />
            <AppText
              size={fontSize.caption}
              color={colors.muted}
              style={styles.note}
            >
              Khoảng cách là đường chim bay. Chưa có ảnh và đánh giá của địa
              điểm: nguồn dữ liệu mở không cung cấp.
            </AppText>
          </ScrollView>
        </View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim },
  sheet: {
    maxHeight: '75%',
    backgroundColor: colors.cream,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
  },
  content: { padding: spacing.gutter, paddingBottom: spacing.xl },
  photo: { height: 150, borderRadius: radius.card },
  credit: { marginTop: spacing.xs, marginBottom: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  titleText: { flex: 1 },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  addressText: { flex: 1 },
  directions: { marginTop: spacing.lg },
  note: { marginTop: spacing.md },
});
