import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { AnimatedSheet, PlaceImage } from '../../../components';
import { provincePhoto } from '../../../data/provincePhotos';
import { provinces } from '../../../data/provinces';
import type { Province } from '../../../types/province';
import { Ic } from '../../../ui/Ic';
import { Circle } from '../../../ui/Circle';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';

/** Tên lựa chọn "mọi tỉnh", cũng dùng làm tiêu đề ở đầu trang Cộng đồng. */
export const ALL_PROVINCES_LABEL = 'Tất cả tỉnh';

type CommunityProvinceSheetProps = {
  visible: boolean;
  height: number;
  /** Số lịch trình công khai của từng tỉnh (mã tỉnh → số lượng); rỗng khi đang đếm. */
  counts: Record<string, number>;
  /** Tỉnh đang chọn; `null` là "Tất cả tỉnh". */
  selectedId: string | null;
  onClose: () => void;
  /** `null` nghĩa là người dùng chọn "Tất cả tỉnh". */
  onSelect: (province: Province | null) => void;
};

/** Bảng "Chọn tỉnh" của trang Cộng đồng: tỉnh có nhiều lịch trình xếp trước, kèm số lịch trình. */
export function CommunityProvinceSheet({
  visible,
  height,
  counts,
  selectedId,
  onClose,
  onSelect,
}: CommunityProvinceSheetProps) {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const sorted = useMemo(
    () =>
      [...provinces].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0)),
    [counts],
  );

  return (
    <AnimatedSheet modal visible={visible} height={height} onClose={onClose}>
      <X style={{ paddingHorizontal: S.gutter, marginBottom: S.sm }}>
        <T bold size={F.h3} color={C.navy} style={{ flex: 1 }}>
          Chọn tỉnh
        </T>
        <Circle name="close" small label="Đóng" onPress={onClose} />
      </X>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: S.xl,
        }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => onSelect(null)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: S.md,
            paddingVertical: S.sm,
            borderBottomWidth: 1,
            borderColor: C.line,
          }}
        >
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: C.aqua,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ic name="earth" size={24} color={C.primary} />
          </View>
          <T bold size={F.body} color={C.navy} style={{ flex: 1 }}>
            {ALL_PROVINCES_LABEL}
          </T>
          <T size={F.small} color={total ? C.primary : C.muted}>
            {total ? `${total} lịch trình` : 'Chưa có'}
          </T>
          {selectedId === null ? (
            <Ic name="checkmark-circle" size={20} color={C.primary} />
          ) : null}
        </Pressable>
        {sorted.map(province => {
          const count = counts[province.id] ?? 0;
          return (
            <Pressable
              key={province.id}
              accessibilityRole="button"
              onPress={() => onSelect(province)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: S.md,
                paddingVertical: S.sm,
                borderBottomWidth: 1,
                borderColor: C.line,
              }}
            >
              <PlaceImage
                photo={provincePhoto(province.name)}
                showIllustrativeBadge={false}
                style={{ width: 48, height: 48, borderRadius: 12 }}
              />
              <T bold size={F.body} color={C.navy} style={{ flex: 1 }}>
                {province.name}
              </T>
              <T size={F.small} color={count ? C.primary : C.muted}>
                {count ? `${count} lịch trình` : 'Chưa có'}
              </T>
              {selectedId === province.id ? (
                <Ic name="checkmark-circle" size={20} color={C.primary} />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </AnimatedSheet>
  );
}
