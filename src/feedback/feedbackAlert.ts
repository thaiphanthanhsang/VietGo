// Rung và âm thanh mỗi khi hiện thông báo (bản React Native).
// - Rung: `Vibration` có sẵn (Android theo mẫu rung; iPhone một nhịp cố định). Cần quyền VIBRATE trong AndroidManifest.
// - Âm thanh: `react-native-sound` (module native: phải build lại app sau khi cài). Chưa build lại thì không có tiếng
//   nhưng app không lỗi. Âm theo công tắc im lặng của điện thoại.
// Có công tắc tắt trong Cài đặt (xem `feedbackPreferences`). Bản Expo có tệp riêng cùng tên.
import { Vibration } from 'react-native';
import {
  isSoundHapticsEnabled,
  loadSoundHapticsPreference,
} from '../services/feedbackPreferences';
import {
  alertPlanFor,
  createGate,
  SOUND_GAP_MS,
  VIBRATION_GAP_MS,
} from './alertPlan';
import type { FeedbackType } from './feedback';

type SoundHandle = {
  stop: (callback?: () => void) => unknown;
  play: (callback?: (success: boolean) => void) => unknown;
  setVolume: (volume: number) => unknown;
};
type SoundModule = {
  new (source: number, onError?: (error: unknown) => void): SoundHandle;
  setCategory: (category: string, mixWithOthers?: boolean) => void;
};

const SOURCES: Record<FeedbackType, number> = {
  success: require('../assets/sounds/success.wav'),
  info: require('../assets/sounds/info.wav'),
  warning: require('../assets/sounds/warning.wav'),
  error: require('../assets/sounds/error.wav'),
  like: require('../assets/sounds/like.wav'),
};

const canVibrate = createGate(VIBRATION_GAP_MS);
const canPlay = createGate(SOUND_GAP_MS);
const handles = new Map<FeedbackType, SoundHandle>();
let soundModule: SoundModule | null | undefined;

void loadSoundHapticsPreference();

/** Nạp `react-native-sound` một lần; chưa có phần native (chưa build lại) thì trả `null` thay vì làm app lỗi. */
function loadSoundModule() {
  if (soundModule !== undefined) return soundModule;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Sound = require('react-native-sound') as SoundModule;
    // 'Ambient': theo công tắc im lặng và không ngắt nhạc đang phát của người dùng.
    Sound.setCategory('Ambient', true);
    soundModule = Sound;
  } catch {
    soundModule = null;
  }
  return soundModule;
}

function playSound(type: FeedbackType) {
  const Sound = loadSoundModule();
  if (!Sound) return;
  try {
    let handle = handles.get(type);
    if (!handle) {
      handle = new Sound(SOURCES[type], error => {
        // Không nạp được tệp âm thanh: bỏ cache để lần sau thử lại, không báo lỗi cho người dùng.
        if (error) handles.delete(type);
      });
      handle.setVolume(0.9);
      handles.set(type, handle);
    }
    // Dừng bản đang phát (nếu có) rồi phát lại từ đầu.
    handle.stop(() => handle?.play());
  } catch {
    // Âm thanh chỉ là phần thêm: lỗi thì im lặng.
  }
}

/** Rung và phát âm thanh cho một thông báo thuộc loại `type`. Tôn trọng công tắc trong Cài đặt và giới hạn tần suất. */
export function alertFeedback(type: FeedbackType) {
  if (!isSoundHapticsEnabled()) return;
  const plan = alertPlanFor(type);
  if (canVibrate()) Vibration.vibrate(plan.vibration);
  if (canPlay()) playSound(plan.sound);
}
