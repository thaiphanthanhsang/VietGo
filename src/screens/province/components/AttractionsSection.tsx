import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Button,
  EmptyState,
  MessageCard,
  PlaceListRow,
  SectionHeader,
} from '../../../components';
import { useProvinceAttractions } from '../../../hooks/useProvinceAttractions';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { PlaceDetailData } from '../../../types/place';
import type { Province } from '../../../types/province';

/** Mục "Điểm du lịch nổi bật" của tỉnh: đang tải, lỗi, trống hoặc danh sách điểm (Wikidata + OpenStreetMap). */
export function AttractionsSection({
  province,
  onPlacePress,
}: {
  province: Province;
  onPlacePress: (place: PlaceDetailData) => void;
}) {
  const attractions = useProvinceAttractions(province);

  return (
    <>
      <SectionHeader title="Điểm du lịch nổi bật" />
      {attractions.status === 'loading' ? (
        <View style={styles.skeletons}>
          {[0, 1, 2, 3].map(index => (
            <View key={index} style={styles.skeleton} />
          ))}
        </View>
      ) : null}

      {attractions.status === 'error' ? (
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
      ) : null}

      {attractions.status === 'ready' && !attractions.places.length ? (
        <EmptyState
          title="Chưa có dữ liệu điểm du lịch"
          detail="Nguồn dữ liệu mở chưa có điểm nào quanh khu vực này."
        />
      ) : null}

      {attractions.status === 'ready'
        ? attractions.places.map(place => (
            <PlaceListRow
              key={place.id}
              photo={place.photo}
              title={place.name}
              subtitle={place.kind}
              onPress={() => onPlacePress(place)}
            />
          ))
        : null}

      {attractions.status === 'ready' && attractions.places.length ? (
        <AppText size={10} color={colors.muted} style={styles.credit}>
          Dữ liệu: Wikidata (CC0), © OpenStreetMap contributors · Powered by
          Geoapify · Ảnh: Wikimedia Commons
        </AppText>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  skeletons: { gap: spacing.md },
  skeleton: {
    height: 56,
    borderRadius: radius.small,
    backgroundColor: colors.aqua,
  },
  credit: { marginTop: spacing.md },
});
