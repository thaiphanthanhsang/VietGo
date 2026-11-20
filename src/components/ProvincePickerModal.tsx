import React, { useState } from 'react';
import { Keyboard, Pressable, ScrollView, View } from 'react-native';
import { provincePhoto } from '../data/provincePhotos';
import { provinces } from '../data/provinces';
import type { Province } from '../types/province';
import { Circle } from '../ui/Circle';
import { Empty } from '../ui/Empty';
import { Ic } from '../ui/Ic';
import { Searchbar } from '../ui/Searchbar';
import { T } from '../ui/T';
import { X } from '../ui/X';
import { C, F, S } from '../ui/tokens';
import { createNameMatcher } from '../utils/text';
import { AnimatedSheet } from './AnimatedSheet';
import { useKeyboardInset } from './KeyboardAvoidingRoot';
import { PlaceImage } from './PlaceImage';

type ProvincePickerModalProps = {
  visible: boolean;
  /** Chiều cao bảng; thường là 70% chiều cao màn hình chứa nó. */
  height: number;
  onClose: () => void;
  onSelect: (province: Province) => void;
  /** Tỉnh đang được chọn: hiện dấu tích bên phải. */
  selectedId?: string | null;
};

/**
 * Bảng "Chọn điểm đến" trượt từ dưới lên: ô tìm kiếm và danh sách 34 tỉnh có ảnh.
 * Đặt trong View cha có `flex: 1` (xem `AnimatedSheet`).
 */
export function ProvincePickerModal({
  visible,
  height,
  onClose,
  onSelect,
  selectedId,
}: ProvincePickerModalProps) {
  const [query, setQuery] = useState('');
  const keyboardInset = useKeyboardInset();
  const matches = createNameMatcher(query);
  const items = query.trim()
    ? provinces.filter(p => matches(p.name) || (!!p.city && matches(p.city)))
    : provinces;

  const close = () => {
    Keyboard.dismiss();
    onClose();
  };

  return (
    <AnimatedSheet
      modal
      keepRaised
      backgroundColor={C.bg}
      visible={visible}
      height={height}
      onClose={close}
    >
      <View style={{ flex: 1 }}>
        <X style={{ paddingHorizontal: S.gutter, marginBottom: S.sm }}>
          <T bold size={F.h3} color={C.navy} style={{ flex: 1 }}>
            Chọn điểm đến
          </T>
          <Circle name="close" small label="Đóng" onPress={close} />
        </X>
        <View style={{ paddingHorizontal: S.gutter }}>
          <Searchbar
            value={query}
            onChange={setQuery}
            onClear={() => setQuery('')}
            placeholder="Tìm tỉnh thành..."
          />
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{
            paddingHorizontal: S.gutter,
            // Bàn phím phủ lên phần dưới bảng: chừa chỗ để vẫn cuộn tới mục cuối.
            paddingBottom: S.xl + keyboardInset,
          }}
        >
          {items.map(province => (
            <Pressable
              key={province.id}
              accessibilityRole="button"
              onPress={() => {
                close();
                onSelect(province);
              }}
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
                style={{ width: 52, height: 52, borderRadius: 12 }}
              />
              <View style={{ flex: 1 }}>
                <T bold size={F.body} color={C.navy}>
                  {province.name}
                </T>
                <T size={F.caption} color={C.muted}>
                  Miền {province.region}
                  {province.city && province.city !== province.name
                    ? ` · ${province.city}`
                    : ''}
                </T>
              </View>
              {province.id === selectedId ? (
                <Ic name="checkmark-circle" size={22} color={C.primary} />
              ) : null}
            </Pressable>
          ))}
          {!items.length ? <Empty title="Không tìm thấy tỉnh thành" /> : null}
        </ScrollView>
      </View>
    </AnimatedSheet>
  );
}
