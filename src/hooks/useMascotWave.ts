import { useEffect, useState } from 'react';

export type MascotWaveFrame = 'wave1' | 'wave2' | 'blink';

const WAVE_STEP_MS = 320;
const BLINK_MS = 140;
const IDLE_WAVE_EVERY_MS = 9000;
const IDLE_WAVE_FOR_MS = 1800;

/**
 * Khung hình theo thời gian cho mascot đang đứng/chào: chớp mắt ngẫu nhiên, vẫy tay xen kẽ hai khung.
 * `waving` vẫy liên tục (có lời chào); ngược lại chỉ thỉnh thoảng vẫy. `enabled = false` giữ khung đứng yên.
 */
export function useMascotWave(
  waving: boolean,
  enabled: boolean,
): MascotWaveFrame {
  const [frame, setFrame] = useState<MascotWaveFrame>('wave1');
  useEffect(() => {
    if (!enabled) {
      setFrame('wave1');
      return;
    }
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const later = (fn: () => void, ms: number) => {
      timer = setTimeout(() => alive && fn(), ms);
    };
    const wave = (durationMs: number, done: () => void) => {
      const startedAt = Date.now();
      let toggle = false;
      const step = () => {
        if (Date.now() - startedAt >= durationMs) {
          setFrame('wave1');
          done();
          return;
        }
        toggle = !toggle;
        setFrame(toggle ? 'wave2' : 'wave1');
        later(step, WAVE_STEP_MS);
      };
      step();
    };
    const blink = (done: () => void) => {
      setFrame('blink');
      later(() => {
        setFrame('wave1');
        done();
      }, BLINK_MS);
    };
    const rest = (sinceWave: number) => {
      const wait = waving ? 400 : 2600 + Math.random() * 2400;
      later(() => {
        if (waving) wave(1600, () => blink(() => rest(0)));
        else if (sinceWave + wait >= IDLE_WAVE_EVERY_MS)
          wave(IDLE_WAVE_FOR_MS, () => rest(0));
        else blink(() => rest(sinceWave + wait));
      }, wait);
    };
    if (waving) wave(2200, () => rest(0));
    else rest(0);
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [waving, enabled]);
  return frame;
}
