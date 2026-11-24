import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Keyboard, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type KeyboardState = {
  /**
   * `true` từ lúc bàn phím mở cho tới khi đóng VÀ khung gốc đã trả lại chỗ. Thanh tab dùng giá trị này để
   * ẩn: nếu hiện lại ngay lúc đóng thì có một khung hình thanh tab đã hiện mà khung chưa giãn ra (thanh nằm
   * lơ lửng phía trên rồi trượt xuống).
   */
  isOpen: boolean;
};

/** Đợi khung gốc giãn ra xong rồi mới cho thanh tab hiện lại. */
const TAB_BAR_RETURN_DELAY_MS = 120;

const KeyboardContext = createContext<KeyboardState>({ isOpen: false });

/**
 * Bàn phím có đang mở không. Thanh tab và khung gốc dùng chung giá trị này nên đổi trạng thái cùng một
 * lần vẽ, không bên nào chạy trước bên nào.
 */
export const useIsKeyboardOpen = () => useContext(KeyboardContext).isOpen;

/**
 * Co vùng nội dung lại khi bàn phím mở để ô nhập không bị che (chỉ Android).
 *
 * App chạy edge-to-edge nên `adjustResize` không còn tự co cửa sổ. React Native báo chiều cao bàn phím
 * đã trừ thanh điều hướng (`ime - systemBars`), nên phải cộng lại phần inset dưới để đệm đủ.
 * Phần đệm đổi tức thì (đã thử hoạt ảnh bằng `Animated` và `LayoutAnimation` nhưng cả hai làm bố cục
 * kẹt ở mức đệm cũ sau khi bàn phím tắt). Cả màn hình lẫn bottom sheet đều nằm trong khung này.
 */
export function KeyboardAvoidingRoot({
  children,
}: {
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isTabBarHidden, setIsTabBarHidden] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', e => {
      setKeyboardHeight(e.endCoordinates.height);
      setIsOpen(true);
      setIsTabBarHidden(true);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
      setIsOpen(false);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const padding =
    Platform.OS === 'android' && keyboardHeight > 0
      ? keyboardHeight + insets.bottom
      : 0;

  // Thanh tab hiện lại chậm một nhịp so với lúc khung gốc giãn ra.
  useEffect(() => {
    if (isOpen) return;
    const timer = setTimeout(
      () => setIsTabBarHidden(false),
      TAB_BAR_RETURN_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [isOpen]);

  const value = useMemo(() => ({ isOpen: isTabBarHidden }), [isTabBarHidden]);
  return (
    <KeyboardContext.Provider value={value}>
      <View style={[styles.fill, { paddingBottom: padding }]}>{children}</View>
    </KeyboardContext.Provider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
