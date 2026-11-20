import React, { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { T } from '../ui/T';
import { C, S, shadow } from '../ui/tokens';
import { tabBarBottomOffset } from './tabBarLayout';

const ICON_SIZE = 22;
const BAR_CORNER = 24;
const SIDE_MARGIN = 16;
const LABEL_SIZE = 10;
const BLUR_AMOUNT = 20;
/** Lớp phủ trắng trong suốt trên nền mờ: giữ chữ đọc được khi nội dung bên dưới sặc sỡ. */
const GLASS_TINT = 'rgba(255,255,255,0.62)';

/** `true` khi bàn phím đang mở: thanh tab ẩn đi để không chiếm chỗ của form. */
function useKeyboardVisible() {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () =>
      setIsVisible(true),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      setIsVisible(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return isVisible;
}

/**
 * Thanh tab "kính mờ" nổi: nền mờ lớp nội dung phía sau, phủ trắng trong suốt, bo tròn lớn, viền mảnh
 * và cách mép màn hình. Tab đang chọn dùng icon đặc, chữ teal đậm; tab còn lại icon viền, chữ xám.
 * Thanh nằm đè lên nội dung (position absolute), nên màn hình dùng `useTabBarSpace` để chừa chỗ cuối trang.
 */
export function FloatingTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardVisible();
  if (isKeyboardVisible) return null;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: SIDE_MARGIN,
        right: SIDE_MARGIN,
        bottom: tabBarBottomOffset(insets.bottom),
      }}
    >
      <View
        style={[
          {
            borderRadius: BAR_CORNER,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.7)',
            overflow: 'hidden',
          },
          // Bóng đổ trên Android cần nền đặc; nền kính trong suốt nên bỏ bóng, giữ viền sáng.
          { ...shadow, elevation: 0 },
        ]}
      >
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="light"
          blurAmount={BLUR_AMOUNT}
          overlayColor={GLASS_TINT}
          reducedTransparencyFallbackColor={C.white}
        />
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: S.sm,
            paddingVertical: S.sm,
          }}
        >
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const color = isFocused ? C.primary : C.muted;
            const label = options.title ?? route.name;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            };

            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: isFocused }}
                onPress={onPress}
                onLongPress={() =>
                  navigation.emit({ type: 'tabLongPress', target: route.key })
                }
                style={{
                  flex: 1,
                  minHeight: 48,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                }}
              >
                {options.tabBarIcon?.({
                  focused: isFocused,
                  color,
                  size: ICON_SIZE,
                })}
                <T size={LABEL_SIZE} bold={isFocused} color={color} lines={1}>
                  {label}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
