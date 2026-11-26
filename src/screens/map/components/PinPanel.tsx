import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  AppText,
  Button,
  IconButton,
  InfoRow,
  PlaceImage,
} from '../../../components';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { PlaceDetailData } from '../../../types/place';

type PinPanelProps = {
  place: PlaceDetailData;
  onClose: () => void;
  onOpenDetail: () => void;
};

/** Nội dung bảng thông tin khi ghim một địa điểm lên bản đồ (từ màn chi tiết địa điểm). */
export function PinPanel({ place, onClose, onOpenDetail }: PinPanelProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.title}>
          <AppText bold size={fontSize.caption} color={colors.primary}>
            {place.kind}
          </AppText>
          <AppText
            bold
            size={fontSize.heading2}
            color={colors.navy}
            numberOfLines={2}
          >
            {place.name}
          </AppText>
        </View>
        <IconButton icon="close" label="Đóng" onPress={onClose} />
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <PlaceImage
          photo={place.photo}
          placeholder={{ kind: place.kind, seed: place.id, name: place.name }}
          style={styles.photo}
        />
        {place.address ? (
          <InfoRow icon="location-outline" text={place.address} />
        ) : null}
        <Button
          label="Xem chi tiết địa điểm"
          onPress={onOpenDetail}
          style={styles.button}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.gutter,
  },
  title: { flex: 1 },
  content: { padding: spacing.gutter, paddingBottom: spacing.xl },
  photo: { height: 120, borderRadius: radius.card },
  button: { marginTop: spacing.lg },
});
