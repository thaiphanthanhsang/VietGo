import React, { createContext, useContext, useEffect, useState } from 'react';
import { Keyboard, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const KeyboardInsetContext = createContext(0);

/** Số dp khung gốc đang đệm vì bàn phím (0 khi bàn phím đóng hoặc trên iOS). */
export const useKeyboardInset = () => useContext(KeyboardInsetContext);

/**
 * Co vùng nội dung lại khi bàn phím mở để ô nhập không bị che (chỉ Android).
 *
 * App chạy edge-to-edge nên `adjustResize` không còn tự co cửa sổ. React Native báo chiều cao bàn phím
 * đã trừ thanh điều hướng (`ime - systemBars`), nên phải cộng lại phần inset dưới để đệm đủ.
 * Cả màn hình lẫn bottom sheet đều nằm trong khung này nên tự nâng lên cùng lúc.
 */
export function KeyboardAvoidingRoot({
  children,
}: {
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const show = Keyboard.addListener('keyboardDidShow', e =>
      setKeyboardHeight(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardHeight(0),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const padding = keyboardHeight > 0 ? keyboardHeight + insets.bottom : 0;
  return (
    <View style={[styles.fill, { paddingBottom: padding }]}>{children}</View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
