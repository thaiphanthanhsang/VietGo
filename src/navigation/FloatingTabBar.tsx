import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Pressable,
  View,
  useWindowDimensions,
} from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { T } from '../ui/T';
import { C, shadow } from '../ui/tokens';
import { TAB_BAR_HEIGHT } from './tabBarLayout';

const ICON_SIZE = 22;
const LABEL_SIZE = 10;
/** Nút tròn gồm cả viền trắng; nhô lên khỏi mép trên thanh một chút. */
const BUBBLE = 56;
const BUBBLE_BORDER = 4;
const BUBBLE_RISE = 12;
const BAR_COLOR = '#FFFFFF';
const BAR_STROKE = 'rgba(15,23,42,0.10)';
const INACTIVE_COLOR = '#5B6B73';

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
 * Thanh tab sát đáy, nền trắng. Tab đang chọn là nút tròn teal viền trắng nhô lên nhẹ khỏi mép trên,
 * nút trượt tới tab mới khi chuyển tab. Tab còn lại hiện icon viền và nhãn xám.
 * Thanh nằm trong luồng bố cục nên nội dung các tab dừng ngay phía trên.
 */
export function FloatingTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isKeyboardVisible = useKeyboardVisible();

  const tabWidth = width / state.routes.length;
  const targetX = tabWidth * (state.index + 0.5);

  // Tâm nút tròn: lần đầu đặt ngay, các lần sau trượt bằng spring (native driver).
  const centerX = useRef(new Animated.Value(targetX)).current;
  const isFirstRun = useRef(true);
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    Animated.spring(centerX, {
      toValue: targetX,
      useNativeDriver: true,
      speed: 14,
      bounciness: 6,
    }).start();
  }, [centerX, targetX]);

  if (isKeyboardVisible) return null;

  const activeOptions = descriptors[state.routes[state.index].key].options;

  return (
    <View
      style={{
        height: TAB_BAR_HEIGHT + insets.bottom,
        backgroundColor: BAR_COLOR,
        borderTopWidth: 1,
        borderTopColor: BAR_STROKE,
        ...shadow,
        shadowOpacity: 0.1,
        elevation: 10,
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -BUBBLE_RISE,
          left: -BUBBLE / 2,
          width: BUBBLE,
          height: BUBBLE,
          borderRadius: BUBBLE / 2,
          borderWidth: BUBBLE_BORDER,
          borderColor: BAR_COLOR,
          backgroundColor: C.primary,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ translateX: centerX }],
          ...shadow,
          shadowOpacity: 0.22,
          elevation: 12,
        }}
      >
        {activeOptions.tabBarIcon?.({
          focused: true,
          color: C.white,
          size: ICON_SIZE + 2,
        })}
      </Animated.View>

      <View style={{ height: TAB_BAR_HEIGHT, flexDirection: 'row' }}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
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
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
              }}
            >
              {/* Tab đang chọn chỉ hiện icon trong nút tròn, không lặp lại ở đây. */}
              {isFocused ? null : (
                <>
                  {options.tabBarIcon?.({
                    focused: false,
                    color: INACTIVE_COLOR,
                    size: ICON_SIZE,
                  })}
                  <T size={LABEL_SIZE} color={INACTIVE_COLOR} lines={1}>
                    {label}
                  </T>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
