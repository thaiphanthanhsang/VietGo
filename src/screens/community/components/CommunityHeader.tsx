import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, HIT, R, S } from '../../../ui/tokens';

type CommunityHeaderProps = {
  provinceName: string;
  isSearching: boolean;
  query: string;
  onChangeQuery: (text: string) => void;
  onOpenProvince: () => void;
  onStartSearch: () => void;
  onCloseSearch: () => void;
};

/** Đầu trang Cộng đồng: chọn tỉnh và nút tìm kiếm; bấm tìm kiếm thì đổi thành ô nhập. */
export function CommunityHeader({
  provinceName,
  isSearching,
  query,
  onChangeQuery,
  onOpenProvince,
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Đổi tỉnh, đang chọn ${provinceName}`}
            onPress={onOpenProvince}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: S.sm,
            }}
          >
            <Ic name="location" size={26} color={C.primary} />
            <View style={{ flex: 1 }}>
              <T bold size={F.h3} color={C.navy} lines={1}>
                Lịch trình cộng đồng
              </T>
              <T size={F.small} color={C.primary} lines={1}>
                {provinceName} ▾
              </T>
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tìm lịch trình"
            onPress={onStartSearch}
            style={{
              width: HIT,
              height: HIT,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ic name="search" size={22} color={C.navy} />
          </Pressable>
        </>
      )}
    </X>
  );
}
