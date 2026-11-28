// Rung và âm thanh đi kèm thông báo trong app. Hàm thuần (không gọi thư viện nào) để dùng chung cho React Native và Expo.
import type { FeedbackType } from './feedback';

export type AlertPlan = {
  /** Thời gian rung (mili giây) hoặc mẫu rung: [chờ, rung, chờ, rung...]. iPhone chỉ rung một nhịp cố định. */
  vibration: number | number[];
  /** Âm thanh phát kèm (cùng tên với loại thông báo). */
  sound: FeedbackType;
};

/** Mỗi loại thông báo một kiểu: thành công nhẹ, lỗi hai nhịp trầm, thích hai nốt vui. */
const PLANS: Record<FeedbackType, AlertPlan> = {
  success: { vibration: 40, sound: 'success' },
  info: { vibration: 30, sound: 'info' },
  warning: { vibration: [0, 60, 70, 60], sound: 'warning' },
  error: { vibration: [0, 80, 70, 140], sound: 'error' },
  like: { vibration: [0, 40, 50, 40], sound: 'like' },
};

export const alertPlanFor = (type: FeedbackType): AlertPlan => PLANS[type];

/** Khoảng cách tối thiểu giữa hai lần phát: nhiều thông báo liên tiếp không được kêu và rung dồn dập. */
export const SOUND_GAP_MS = 1500;
export const VIBRATION_GAP_MS = 500;

/**
 * Cổng giới hạn tần suất: `pass()` trả `true` (và ghi nhận lượt) nếu đã qua `gapMs` kể từ lượt được phép trước,
 * ngược lại `false`.
 */
export function createGate(gapMs: number, now: () => number = Date.now) {
  let last = -Infinity;
  return () => {
    const time = now();
    if (time - last < gapMs) return false;
    last = time;
    return true;
  };
}
