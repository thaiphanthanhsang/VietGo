import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Chiều cao bàn phím đang mở (0 khi đóng), chỉ dùng trên iOS. Danh sách trong bảng trượt cần đệm dưới
 * bằng số này: iOS không co khung nên bàn phím phủ lên phần dưới của bảng.
 */
export function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    const show = Keyboard.addListener('keyboardWillShow', e =>
      setHeight(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener('keyboardWillHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}
