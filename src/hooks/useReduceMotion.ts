import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** `true` khi người dùng bật "Giảm chuyển động" trong cài đặt hệ thống; mặc định `true` cho tới khi biết chắc. */
export function useReduceMotion() {
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(value => {
        if (alive) setReduce(value);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduce,
    );
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}
