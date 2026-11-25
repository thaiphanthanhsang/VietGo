import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_MASCOT,
  parseMascotPlacement,
  type MascotPlacement,
} from '../utils/mascotPosition';

const KEY = 'vietgo.mascot.v1';
let writes = Promise.resolve();

export async function readMascotPlacement(): Promise<MascotPlacement> {
  try {
    const value = await AsyncStorage.getItem(KEY);
    return value
      ? parseMascotPlacement(JSON.parse(value))
      : { ...DEFAULT_MASCOT };
  } catch {
    if (__DEV__)
      console.warn(
        '[VietGo mascot] Cannot read local placement; using default.',
      );
    return { ...DEFAULT_MASCOT };
  }
}

/** Persist only on release/mode change, never every gesture frame. */
export function saveMascotPlacement(value: MascotPlacement) {
  writes = writes
    .then(() => AsyncStorage.setItem(KEY, JSON.stringify(value)))
    .catch(() => {
      if (__DEV__)
        console.warn('[VietGo mascot] Cannot persist local placement.');
    });
  return writes;
}
