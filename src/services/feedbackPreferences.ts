// Tuỳ chọn "Âm thanh và rung khi có thông báo", lưu trên máy (không đồng bộ giữa các thiết bị). Mặc định bật.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'vietgo.soundHaptics.v1';
let enabled = true;
let loading: Promise<void> | null = null;
const listeners = new Set<(value: boolean) => void>();

/** Đọc tuỳ chọn đã lưu (chỉ đọc một lần). Lỗi đọc thì giữ mặc định (bật). */
export function loadSoundHapticsPreference() {
  loading ??= AsyncStorage.getItem(KEY)
    .then(value => {
      if (value === 'off') enabled = false;
      listeners.forEach(listener => listener(enabled));
    })
    .catch(() => undefined);
  return loading;
}

/** Giá trị hiện tại (đồng bộ, dùng ngay lúc phát thông báo). */
export const isSoundHapticsEnabled = () => enabled;

/** Đổi và lưu tuỳ chọn; báo cho các màn hình đang hiện công tắc. */
export function setSoundHapticsEnabled(value: boolean) {
  enabled = value;
  listeners.forEach(listener => listener(value));
  AsyncStorage.setItem(KEY, value ? 'on' : 'off').catch(() => undefined);
}

export function subscribeSoundHaptics(listener: (value: boolean) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
