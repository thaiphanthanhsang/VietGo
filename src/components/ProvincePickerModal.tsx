import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Easing,
  Keyboard,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { provincePhoto } from '../data/provincePhotos';
import { provinces } from '../data/provinces';
import { useKeyboardHeight } from '../hooks/useKeyboardHeight';
import type { Province } from '../types/province';
import { Circle } from '../ui/Circle';
import { Empty } from '../ui/Empty';
import { Ic } from '../ui/Ic';
import { Searchbar } from '../ui/Searchbar';
import { T } from '../ui/T';
import { X } from '../ui/X';
import { C, F, S } from '../ui/tokens';
import { createNameMatcher } from '../utils/text';
import { PlaceImage } from './PlaceImage';

// Trang trượt lên bằng lò xo (có độ nảy nhẹ lúc dừng) kèm hiện dần; đóng thì trượt xuống nhanh và mờ đi.
const SPRING = {
  damping: 20,
  stiffness: 180,
  mass: 0.9,
  useNativeDriver: true,
} as const;
const FADE_IN_MS = 180;
const SLIDE_OUT_MS = 200;

type ProvincePickerModalProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (province: Province) => void;
  /** Tỉnh đang được chọn: hiện dấu tích bên phải. */
  selectedId?: string | null;
  /**
   * `true` khi màn chứa trang này kéo dài xuống dưới thanh trạng thái (như màn Bản đồ): trang chừa chỗ ở đầu.
   * Mặc định `false` (màn đã nằm dưới thanh trạng thái).
   */
  extendsUnderStatusBar?: boolean;
};

/**
 * Trang "Chọn điểm đến" phủ kín màn hình chứa nó, trượt lên từ dưới: tiêu đề kèm nút X, ô tìm kiếm và danh sách
 * 34 tỉnh có ảnh. Dùng trang đầy đủ thay cho bảng trượt nửa màn hình: ô tìm kiếm luôn ở đầu trang nên bàn phím
 * mở hay tắt thì phần đầu trang không hề dịch chuyển, chỉ danh sách bên dưới co lại, nên không còn lỗi nhảy vị
 * trí. Đóng bằng nút X hoặc nút Back của máy. Đặt trong View cha có `flex: 1` (nằm đè lên các thành phần khác).
 */
export function ProvincePickerModal({
  visible,
  onClose,
  onSelect,
  selectedId,
  extendsUnderStatusBar = false,
}: ProvincePickerModalProps) {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();

  const [query, setQuery] = useState('');
  const [isMounted, setIsMounted] = useState(visible);
  const slide = useRef(new Animated.Value(windowHeight)).current;
  const fade = useRef(new Animated.Value(0)).current;

  const close = () => {
    Keyboard.dismiss();
    onClose();
  };

  // Mở: gắn trang vào cây giao diện trước, rồi mới chạy hoạt ảnh (chạy khi trang chưa được gắn thì không thấy gì).
  useEffect(() => {
    if (visible) {
      setQuery('');
      setIsMounted(true);
    }
  }, [visible]);

  useEffect(() => {
    if (visible && isMounted) {
      slide.setValue(windowHeight);
      fade.setValue(0);
      Animated.parallel([
        Animated.spring(slide, { toValue: 0, ...SPRING }),
        Animated.timing(fade, {
          toValue: 1,
          duration: FADE_IN_MS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    } else if (!visible && isMounted) {
      Animated.parallel([
        Animated.timing(slide, {
          toValue: windowHeight,
          duration: SLIDE_OUT_MS,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: 0,
          duration: SLIDE_OUT_MS,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setIsMounted(false);
      });
    }
  }, [visible, isMounted]); // eslint-disable-line react-hooks/exhaustive-deps

  // Nút Back của máy đóng trang thay vì thoát màn hình bên dưới.
  useEffect(() => {
    if (!visible) return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        close();
        return true;
      },
    );
    return () => subscription.remove();
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const matches = createNameMatcher(query);
  const items = query.trim()
    ? provinces.filter(p => matches(p.name) || (!!p.city && matches(p.city)))
    : provinces;

  if (!isMounted) return null;
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 30,
        elevation: 30,
        backgroundColor: C.bg,
        paddingTop: extendsUnderStatusBar ? insets.top : 0,
        opacity: fade,
        transform: [{ translateY: slide }],
      }}
    >
      <X
        style={{
          paddingHorizontal: S.gutter,
          paddingTop: S.md,
          marginBottom: S.sm,
        }}
      >
        <T bold size={F.h2} color={C.navy} style={{ flex: 1 }}>
          Chọn điểm đến
        </T>
        <Circle name="close" small label="Đóng" onPress={close} />
      </X>
      <View style={{ paddingHorizontal: S.gutter, marginBottom: S.sm }}>
        <Searchbar
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          placeholder="Tìm tỉnh thành..."
        />
      </View>
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          // iOS: bàn phím phủ lên cuối danh sách nên chừa chỗ; Android: khung gốc đã co lại sẵn.
          paddingBottom: S.xl + keyboardHeight,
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
    </Animated.View>
  );
}
