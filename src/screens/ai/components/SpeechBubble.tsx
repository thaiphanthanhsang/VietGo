import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type ViewStyle } from 'react-native';
import { useReduceMotion } from '../../../hooks/useReduceMotion';
import { C, R, S, shadow } from '../../../ui/tokens';

/**
 * Bong bóng lời thoại của mascot: nền kem, viền san hô, đuôi tròn trỏ về phía nhân vật.
 * Bật ra bằng lò xo (nhỏ → hơi lố → chốt) từ phía đuôi, rồi trôi nhẹ lên xuống.
 */
export function SpeechBubble({
  children,
  tail = 'left',
  width,
  style,
}: {
  children: React.ReactNode;
  /** Đuôi nằm bên nào của bong bóng (phía có mascot); `none` thì không có đuôi. */
  tail?: 'left' | 'right' | 'none';
  width?: number;
  style?: ViewStyle;
}) {
  const reduceMotion = useReduceMotion();
  const pop = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      pop.setValue(1);
      float.setValue(0);
      return;
    }
    pop.setValue(0);
    const popIn = Animated.spring(pop, {
      toValue: 1,
      useNativeDriver: true,
      speed: 16,
      bounciness: 12,
      isInteraction: false,
    });
    const drift = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: -2.5,
          duration: 1700,
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 1700,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    popIn.start();
    drift.start();
    return () => {
      popIn.stop();
      drift.stop();
    };
  }, [pop, float, reduceMotion]);

  return (
    <Animated.View
      style={[
        styles.bubble,
        tail === 'right' ? styles.originRight : styles.originLeft,
        { width },
        {
          opacity: pop.interpolate({
            inputRange: [0, 0.4, 1],
            outputRange: [0, 1, 1],
            extrapolate: 'clamp',
          }),
          transform: [
            { translateY: float },
            {
              scale: pop.interpolate({
                inputRange: [0, 1],
                outputRange: [0.5, 1],
              }),
            },
          ],
        },
        style,
      ]}
    >
      {tail === 'none' ? null : (
        <View
          style={[
            styles.tail,
            tail === 'right' ? styles.tailRight : styles.tailLeft,
          ]}
        />
      )}
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    padding: S.md,
    backgroundColor: C.cream,
    borderRadius: R.l,
    borderWidth: 2,
    borderColor: C.coral,
    ...shadow,
  },
  // Bong bóng bật ra từ phía đuôi (nơi mascot đứng).
  originLeft: { transformOrigin: 'left 28px' },
  originRight: { transformOrigin: 'right 28px' },
  // Đuôi: hình vuông bo tròn xoay 45°, viền chỉ ở hai cạnh ngoài để liền với viền bong bóng.
  tail: {
    position: 'absolute',
    top: 22,
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: C.cream,
    borderColor: C.coral,
    transform: [{ rotate: '45deg' }],
  },
  tailLeft: { left: -8, borderLeftWidth: 2, borderBottomWidth: 2 },
  tailRight: { right: -8, borderRightWidth: 2, borderTopWidth: 2 },
});
