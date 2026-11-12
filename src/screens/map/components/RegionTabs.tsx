import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components';
import { MAP_REGIONS, RegionKey } from '../../../map/regions';
import { cardShadow, colors, fontSize, radius } from '../../../theme';

/** Thanh chọn miền (Cả nước / Bắc / Trung / Nam) nổi ở đáy bản đồ. */
export function RegionTabs({
  selected,
  onSelect,
}: {
  selected: RegionKey;
  onSelect: (region: RegionKey) => void;
}) {
  return (
    <View style={styles.container}>
      {MAP_REGIONS.map(region => {
        const isSelected = region.key === selected;
        return (
          <Pressable
            key={region.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(region.key)}
            style={[styles.tab, isSelected ? styles.tabSelected : null]}
          >
            <AppText
              bold={isSelected}
              size={fontSize.small}
              color={isSelected ? colors.white : colors.navy}
            >
              {region.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    ...cardShadow,
  },
  tab: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  tabSelected: { backgroundColor: colors.primary },
});
