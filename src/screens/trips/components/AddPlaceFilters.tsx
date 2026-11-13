import React from 'react';
import { View } from 'react-native';
import { Chip } from '../../../ui/Chip';
import { ChipScroll } from '../../../ui/ChipScroll';
import { S } from '../../../ui/tokens';
import type { AddPlaceFilter } from '../../../utils/addPlaceFilter';

const CHIPS: { key: AddPlaceFilter; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'cafe', label: 'Cà phê' },
  { key: 'food', label: 'Ăn uống' },
  { key: 'checkin', label: 'Check-in' },
];

type AddPlaceFiltersProps = {
  selected: AddPlaceFilter;
  onSelect: (filter: AddPlaceFilter) => void;
};

/** Hàng chip lọc loại địa điểm: Tất cả, Cà phê, Ăn uống, Check-in. */
export function AddPlaceFilters({ selected, onSelect }: AddPlaceFiltersProps) {
  return (
    <View style={{ marginTop: S.md }}>
      <ChipScroll>
        {CHIPS.map(chip => (
          <Chip
            key={chip.key}
            label={chip.label}
            active={selected === chip.key}
            onPress={() => onSelect(chip.key)}
          />
        ))}
      </ChipScroll>
    </View>
  );
}
