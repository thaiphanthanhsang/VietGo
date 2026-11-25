import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useReduceMotion } from '../../../hooks/useReduceMotion';
import { C } from '../../../ui/tokens';

const DOTS = 3;
const STEP_MS = 180;

/** Ba chấm nảy lần lượt, báo hiệu "đang gõ/đang nghĩ". Đứng yên khi bật giảm chuyển động. */
export function TypingDots({ color = C.primary }: { color?: string }) {
  const reduceMotion = useReduceMotion();
  const dots = useRef(
    Array.from({ length: DOTS }, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    if (reduceMotion) {
      dots.forEach(dot => dot.setValue(0));
      return;
    }
    const animation = Animated.loop(
      Animated.stagger(STEP_MS, [
        ...dots.map(dot =>
          Animated.sequence([
            Animated.timing(dot, {
              toValue: -5,
              duration: 220,
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.timing(dot, {
              toValue: 0,
              duration: 220,
              useNativeDriver: true,
              isInteraction: false,
            }),
          ]),
        ),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [dots, reduceMotion]);

  return (
    <View style={styles.row} accessible={false}>
      {dots.map((dot, index) => (
        <Animated.View
          key={index}
          style={[
            styles.dot,
            { backgroundColor: color, transform: [{ translateY: dot }] },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 14 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
