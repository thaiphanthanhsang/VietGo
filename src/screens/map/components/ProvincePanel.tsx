import React, { useMemo } from 'react';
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
import type { PlaceDetailData, TravelPlace } from '../../../types/place';
import type { Province } from '../../../types/province';
import { usePageSlice } from '../../../hooks/usePageSlice';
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
  const allPlaces = useMemo<TravelPlace[]>(
    () => (attractions.status === 'ready' ? attractions.places : []),
    [attractions],
  );
  // Hiện từng 10 điểm, bấm "Tải thêm" để xem tiếp.
  const page = usePageSlice(allPlaces, province.id);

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
          ? page.visible.map(place => (
              <PlaceListRow
                key={place.id}
                photo={place.photo}
                placeholder={{
                  kind: place.kind,
                  seed: place.id,
                  name: place.name,
                }}
                title={place.name}
                subtitle={place.kind}
                onPress={() => onPlacePress(place)}
              />
            ))
          : null}

        {attractions.status === 'ready' && page.hasMore ? (
          <Button
            label={`Tải thêm (${page.visible.length}/${page.total})`}
            variant="outline"
            onPress={page.loadMore}
          />
        ) : null}

        {attractions.status === 'ready' && attractions.isRefining ? (
          <AppText size={fontSize.caption} color={colors.muted}>
            Đang bổ sung thêm ảnh và mô tả...
          </AppText>
        ) : null}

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
