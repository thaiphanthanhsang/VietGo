import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from '../../../components';
import type { IconName } from '../../../components';
import { spacing } from '../../../theme';
import type { SearchFilter } from '../../../types/search';

export const SEARCH_FILTERS: {
  key: SearchFilter;
  label: string;
  icon?: IconName;
}[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'cafe', label: 'Cà phê', icon: 'cafe' },
  { key: 'food', label: 'Ăn uống', icon: 'restaurant' },
  { key: 'fun', label: 'Vui chơi', icon: 'happy' },
  { key: 'checkin', label: 'Check-in', icon: 'camera' },
];

/** Hàng chip lọc loại kết quả, cuộn ngang. */
export function SearchFilterBar({
  selected,
  onSelect,
}: {
  selected: SearchFilter;
  onSelect: (filter: SearchFilter) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {SEARCH_FILTERS.map(filter => (
        <Chip
          key={filter.key}
          label={filter.label}
          icon={filter.icon}
          active={selected === filter.key}
          onPress={() => onSelect(filter.key)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingRight: spacing.gutter },
});
