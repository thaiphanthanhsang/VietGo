import React from 'react';
import { Pressable } from 'react-native';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';

const PLAN_TABS = ['Lịch trình', 'Chi phí', 'Kinh nghiệm', 'Đánh giá'] as const;
export type PlanTab = (typeof PLAN_TABS)[number];

/** Hàng 4 tab của trang chi tiết lịch trình; tab đang chọn có gạch chân teal. */
export function PlanTabBar({
  selected,
  onSelect,
}: {
  selected: PlanTab;
  onSelect: (tab: PlanTab) => void;
}) {
  return (
    <X
      style={{
        marginTop: S.lg,
        borderBottomWidth: 1,
        borderColor: C.line,
      }}
    >
      {PLAN_TABS.map(tab => (
        <Pressable
          key={tab}
          accessibilityRole="tab"
          accessibilityState={{ selected: selected === tab }}
          onPress={() => onSelect(tab)}
          style={{
            flex: 1,
            alignItems: 'center',
            paddingVertical: S.md,
            borderBottomWidth: 2.5,
            borderColor: selected === tab ? C.primary : 'transparent',
            marginBottom: -1,
          }}
        >
          <T
            size={F.small}
            bold={selected === tab}
            color={selected === tab ? C.primary : C.muted}
          >
            {tab}
          </T>
        </Pressable>
      ))}
    </X>
  );
}
