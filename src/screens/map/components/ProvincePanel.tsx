import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  AppText,
  Button,
  EmptyState,
  IconButton,
  MessageCard,
  PlaceListRow,
} from '../../../components';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { PlaceDetailData } from '../../../types/place';
import type { Province } from '../../../types/province';
import { useProvinceAttractions } from '../../../hooks/useProvinceAttractions';

type ProvincePanelProps = {
  province: Province;
  /** Danh sách điểm du lịch đã tải (dùng chung với bản đồ để đặt pin). */
  attractions: ReturnType<typeof useProvinceAttractions>;
  onClose: () => void;
  onOpenProvince: () => void;
  onPlacePress: (place: PlaceDetailData) => void;
};

/** Nội dung bảng thông tin khi chạm một tỉnh trên bản đồ: tên, các điểm du lịch và nút xem chi tiết. */
export function ProvincePanel({
  province,
  attractions,
  onClose,
  onOpenProvince,
  onPlacePress,
}: ProvincePanelProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.title}>
          <AppText bold size={fontSize.caption} color={colors.primary}>
            Miền {province.region}
          </AppText>
          <AppText
            bold
            size={fontSize.heading2}
            color={colors.navy}
            numberOfLines={2}
          >
            {province.name}
          </AppText>
        </View>
        <IconButton icon="close" label="Đóng" onPress={onClose} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AppText color={colors.muted}>{province.tagline}</AppText>

        {attractions.status === 'loading' ? (
          <View style={styles.skeletons}>
            {[0, 1, 2].map(index => (
              <View key={index} style={styles.skeleton} />
            ))}
          </View>
        ) : null}

        {attractions.status === 'error' ? (
          <View style={styles.block}>
            <MessageCard>
              <AppText size={fontSize.small} color={colors.navy}>
                {attractions.message}
              </AppText>
              <Button
                label="Thử lại"
                variant="outline"
                onPress={attractions.reload}
              />
            </MessageCard>
          </View>
        ) : null}

        {attractions.status === 'ready' && !attractions.places.length ? (
          <EmptyState title="Chưa có dữ liệu điểm du lịch" />
        ) : null}

        {attractions.status === 'ready'
          ? attractions.places
              .slice(0, 8)
              .map(place => (
                <PlaceListRow
                  key={place.id}
                  photo={place.photo}
                  title={place.name}
                  subtitle={place.kind}
                  onPress={() => onPlacePress(place)}
                />
              ))
          : null}

        <Button
          label="Xem chi tiết tỉnh"
          onPress={onOpenProvince}
          style={styles.detailButton}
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
  block: { marginTop: spacing.md },
  skeletons: { gap: spacing.md, marginTop: spacing.md },
  skeleton: {
    height: 56,
    borderRadius: radius.small,
    backgroundColor: colors.aqua,
  },
  detailButton: { marginTop: spacing.lg },
});
