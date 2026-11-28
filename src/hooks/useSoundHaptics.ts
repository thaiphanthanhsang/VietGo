import { useEffect, useState } from 'react';
import {
  isSoundHapticsEnabled,
  loadSoundHapticsPreference,
  setSoundHapticsEnabled,
  subscribeSoundHaptics,
} from '../services/feedbackPreferences';

/** Tuỳ chọn âm thanh và rung khi có thông báo: `[đang bật, đổi]`. */
export function useSoundHaptics() {
  const [enabled, setEnabled] = useState(isSoundHapticsEnabled());
  useEffect(() => {
    const unsubscribe = subscribeSoundHaptics(setEnabled);
    loadSoundHapticsPreference().then(() =>
      setEnabled(isSoundHapticsEnabled()),
    );
    return unsubscribe;
  }, []);
  return [enabled, setSoundHapticsEnabled] as const;
}
