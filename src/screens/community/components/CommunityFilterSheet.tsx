import React from 'react';
import { ScrollView, View } from 'react-native';
import { AnimatedSheet } from '../../../components';
import { Btn } from '../../../ui/Btn';
import { Chip } from '../../../ui/Chip';
import { Circle } from '../../../ui/Circle';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';
import { BUDGET_FILTERS, DAY_FILTERS } from '../../../utils/communityFilters';

type CommunityFilterSheetProps = {
  visible: boolean;
  height: number;
  dayFilter: number;
  budgetFilter: number;
  /** Số lịch trình đang khớp bộ lọc, hiện trên nút "Xem N lịch trình". */
  resultCount: number;
  onChangeDay: (index: number) => void;
  onChangeBudget: (index: number) => void;
  onReset: () => void;
  onClose: () => void;
};

const chipRow = { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm } as const;

/** Bảng "Bộ lọc" của trang Cộng đồng: lọc theo số ngày và ngân sách mỗi người. */
export function CommunityFilterSheet({
  visible,
  height,
  dayFilter,
  budgetFilter,
  resultCount,
  onChangeDay,
  onChangeBudget,
  onReset,
  onClose,
}: CommunityFilterSheetProps) {
  return (
    <AnimatedSheet modal visible={visible} height={height} onClose={onClose}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: S.xl,
        }}
      >
        <X style={{ marginBottom: S.md }}>
          <T bold size={F.h3} color={C.navy} style={{ flex: 1 }}>
            Bộ lọc
          </T>
          <Circle name="close" small label="Đóng" onPress={onClose} />
        </X>
        <T bold size={F.small} color={C.muted} style={{ marginBottom: S.sm }}>
          SỐ NGÀY
        </T>
        <View style={chipRow}>
          {DAY_FILTERS.map((filter, index) => (
            <Chip
              key={filter.label}
              label={filter.label}
              active={dayFilter === index}
              onPress={() => onChangeDay(index)}
            />
          ))}
        </View>
        <T
          bold
          size={F.small}
          color={C.muted}
          style={{ marginTop: S.lg, marginBottom: S.sm }}
        >
          NGÂN SÁCH MỖI NGƯỜI
        </T>
        <View style={chipRow}>
          {BUDGET_FILTERS.map((filter, index) => (
            <Chip
              key={filter.label}
              label={filter.label}
              active={budgetFilter === index}
              onPress={() => onChangeBudget(index)}
            />
          ))}
        </View>
        <X style={{ gap: S.sm, marginTop: S.xl }}>
          <View style={{ flex: 1 }}>
            <Btn outline label="Đặt lại" onPress={onReset} />
          </View>
          <View style={{ flex: 1 }}>
            <Btn label={`Xem ${resultCount} lịch trình`} onPress={onClose} />
          </View>
        </X>
      </ScrollView>
    </AnimatedSheet>
  );
}
