import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, HIT, R, S } from '../../../ui/tokens';
import { SquareButton } from './SquareButton';

type CommunityHeaderProps = {
  provinceName: string;
  isSearching: boolean;
  query: string;
  /** Có bộ lọc ngày/ngân sách đang bật: nút lọc đổi sang teal đặc. */
  isFiltered: boolean;
  onChangeQuery: (text: string) => void;
  onOpenProvince: () => void;
  onOpenFilter: () => void;
  onStartSearch: () => void;
  onCloseSearch: () => void;
};

/**
 * Đầu trang Cộng đồng: dòng chọn tỉnh nhỏ phía trên, tiêu đề lớn, nút tìm kiếm và bộ lọc bên phải.
 * Bấm tìm kiếm thì cả hàng đổi thành ô nhập.
 */
export function CommunityHeader({
  provinceName,
  isSearching,
  query,
  isFiltered,
  onChangeQuery,
  onOpenProvince,
  onOpenFilter,
  onStartSearch,
  onCloseSearch,
}: CommunityHeaderProps) {
  return (
    <X
      style={{
        paddingHorizontal: S.gutter,
        paddingTop: S.sm,
        paddingBottom: S.md,
        gap: S.sm,
      }}
    >
      {isSearching ? (
        <View
          style={{
            flex: 1,
            height: HIT,
            borderRadius: R.l,
            backgroundColor: C.white,
            borderWidth: 1,
            borderColor: C.line,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: S.md,
            gap: S.sm,
          }}
        >
          <Ic name="search" size={18} color={C.navy} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={onChangeQuery}
            placeholder="Tìm lịch trình, tác giả..."
            placeholderTextColor={C.subtle}
            accessibilityLabel="Tìm lịch trình"
            style={{ flex: 1, fontSize: F.body, color: C.text }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng tìm kiếm"
            onPress={onCloseSearch}
            hitSlop={10}
          >
            <Ic name="close" size={18} color={C.muted} />
          </Pressable>
        </View>
      ) : (
        <>
          <View style={{ flex: 1 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Đổi tỉnh, đang chọn ${provinceName}`}
              onPress={onOpenProvince}
              hitSlop={8}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'flex-start',
                gap: 6,
              }}
            >
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: C.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ic name="location" size={12} color={C.primary} />
              </View>
              <T bold size={F.small} color={C.primary} lines={1}>
                {provinceName}
              </T>
              <Ic name="chevron-down" size={13} color={C.primary} />
            </Pressable>
            <T bold size={F.h1} color={C.navy} lines={1}>
              Lịch trình cộng đồng
            </T>
          </View>
          <SquareButton
            icon="search"
            label="Tìm lịch trình"
            onPress={onStartSearch}
          />
          <SquareButton
            icon="options-outline"
            label="Bộ lọc"
            filled
            badge={isFiltered}
            onPress={onOpenFilter}
          />
        </>
      )}
    </X>
  );
}
