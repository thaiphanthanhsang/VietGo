import React from 'react';
import { Chip } from '../../../ui/Chip';
import { ChipScroll } from '../../../ui/ChipScroll';

export type TripFilter = 'all' | 'planning' | 'done' | 'public';

const FILTERS: { key: TripFilter; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'planning', label: 'Đang lên kế hoạch' },
  { key: 'done', label: 'Đã hoàn thành' },
  { key: 'public', label: 'Đã đăng' },
];

/** Hàng chip lọc danh sách chuyến đi. */
export function TripFilterBar({
  value,
  onChange,
}: {
  value: TripFilter;
  onChange: (filter: TripFilter) => void;
}) {
  return (
    <ChipScroll>
      {FILTERS.map(filter => (
        <Chip
          key={filter.key}
          label={filter.label}
          active={value === filter.key}
          onPress={() => onChange(filter.key)}
        />
      ))}
    </ChipScroll>
  );
}
