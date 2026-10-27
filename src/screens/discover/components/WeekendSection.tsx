import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { AppText, SectionHeader } from '../../../components';
import { WEEKEND_PROVINCE_IDS, getProvinceById } from '../../../data/provinces';
import { colors, spacing } from '../../../theme';
import type { Province } from '../../../types/province';
import { ProvinceCard } from './ProvinceCard';

const weekendProvinces = WEEKEND_PROVINCE_IDS.map(getProvinceById).filter(
  (province): province is Province => !!province,
);

/** Mục "Đi đâu cuối tuần?": danh sách tỉnh gợi ý, cuộn ngang. */
export function WeekendSection({
  onProvincePress,
  onSeeMapPress,
}: {
  onProvincePress: (province: Province) => void;
  onSeeMapPress: () => void;
}) {
  return (
    <>
      <SectionHeader
        title="Đi đâu cuối tuần?"
        linkLabel="Xem bản đồ"
        onLinkPress={onSeeMapPress}
      />
      <FlatList
        horizontal
        data={weekendProvinces}
        keyExtractor={province => province.id}
        renderItem={({ item }) => (
          <ProvinceCard province={item} onPress={() => onProvincePress(item)} />
        )}
        ItemSeparatorComponent={Gap}
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.listContent}
      />
      <AppText size={10} color={colors.muted} style={styles.credit}>
        Ảnh tỉnh: Wikimedia Commons
      </AppText>
    </>
  );
}

const Gap = () => <View style={{ width: spacing.md }} />;

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -spacing.gutter },
  listContent: { paddingHorizontal: spacing.gutter },
  credit: { marginTop: spacing.xs },
});
