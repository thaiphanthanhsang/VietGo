import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { AppText, Button, MessageCard } from '../../../components';
import { useNearbyPlaces } from '../../../hooks/useNearbyPlaces';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { NearbyPlace } from '../../../types/place';
import { mixPlaceGroups } from '../../../utils/mixPlaceGroups';
import { NearbyPlaceCard, PLACE_CARD_WIDTH } from './NearbyPlaceCard';

const SUGGESTION_COUNT = 9;

/** Mục "Gợi ý gần bạn": thể hiện đủ các trạng thái xin quyền, đang tải, lỗi, trống và có dữ liệu. */
export function NearbySection({
  onPlacePress,
}: {
  onPlacePress: (place: NearbyPlace) => void;
}) {
  const { status, places, message, enableLocation, retry } = useNearbyPlaces();

  if (status === 'checking' || status === 'loading') {
    return (
      <LoadingRow
        label={
          status === 'checking'
            ? 'Đang kiểm tra vị trí…'
            : 'Đang tìm địa điểm quanh bạn…'
        }
      />
    );
  }

  if (status === 'needPermission') {
    return (
      <MessageCard>
        <AppText bold color={colors.navy}>
          Bật vị trí để xem quán ăn, chỗ chơi quanh bạn
        </AppText>
        <AppText size={fontSize.small} color={colors.muted}>
          VietGo chỉ dùng vị trí khi bạn đang mở app để tìm địa điểm gần đây.
        </AppText>
        <Button label="Bật vị trí" onPress={enableLocation} />
      </MessageCard>
    );
  }

  if (status === 'error') {
    return (
      <MessageCard>
        <AppText size={fontSize.small} color={colors.navy}>
          {message}
        </AppText>
        <Button label="Thử lại" variant="outline" onPress={retry} />
      </MessageCard>
    );
  }

  const suggestions = mixPlaceGroups(places, SUGGESTION_COUNT);
  if (!suggestions.length) {
    return (
      <MessageCard>
        <AppText size={fontSize.small} color={colors.muted}>
          Chưa có địa điểm nào quanh bạn trong dữ liệu.
        </AppText>
      </MessageCard>
    );
  }

  return (
    <>
      <FlatList
        horizontal
        data={suggestions}
        keyExtractor={place => place.id}
        renderItem={({ item }) => (
          <NearbyPlaceCard place={item} onPress={() => onPlacePress(item)} />
        )}
        ItemSeparatorComponent={Gap}
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.listContent}
      />
      <AppText size={10} color={colors.muted} style={styles.credit}>
        Powered by Geoapify · © OpenStreetMap contributors
      </AppText>
    </>
  );
}

const Gap = () => <View style={{ width: spacing.md }} />;

function LoadingRow({ label }: { label: string }) {
  return (
    <View>
      <View style={styles.loadingRow}>
        {[0, 1, 2].map(index => (
          <View key={index} style={styles.skeleton} />
        ))}
      </View>
      <AppText size={fontSize.small} color={colors.muted} style={styles.credit}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  // Cho danh sách cuộn ngang tràn ra sát mép màn hình thay vì cắt ở lề.
  bleed: { marginHorizontal: -spacing.gutter },
  listContent: { paddingHorizontal: spacing.gutter, paddingBottom: spacing.sm },
  credit: { marginTop: spacing.xs },
  loadingRow: { flexDirection: 'row', gap: spacing.md },
  skeleton: {
    width: PLACE_CARD_WIDTH,
    height: 180,
    borderRadius: radius.card,
    backgroundColor: colors.aqua,
  },
});
