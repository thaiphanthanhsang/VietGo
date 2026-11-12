import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

const SPRING = {
  damping: 22,
  stiffness: 190,
  mass: 0.9,
  useNativeDriver: true,
} as const;

type BottomPanelProps = {
  visible: boolean;
  height: number;
  children: React.ReactNode;
};

/**
 * Bảng thông tin trượt lên từ đáy của màn hình (không chặn phần phía trên, để vẫn thao tác được bản đồ).
 * Đặt trong View cha có `flex: 1`; tự tháo khỏi cây giao diện sau khi trượt xuống xong.
 */
export function BottomPanel({ visible, height, children }: BottomPanelProps) {
  const offset = useRef(new Animated.Value(height)).current;
  const [isMounted, setIsMounted] = useState(visible);
  const heightRef = useRef(height);
  heightRef.current = height;

  useEffect(() => {
    if (visible) {
      setIsMounted(true);
      Animated.spring(offset, { toValue: 0, ...SPRING }).start();
    } else {
      Animated.timing(offset, {
        toValue: heightRef.current,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => finished && setIsMounted(false));
    }
  }, [visible, offset]);

  if (!isMounted) return null;
  return (
    <Animated.View
      style={[styles.panel, { height, transform: [{ translateY: offset }] }]}
    >
      <View style={styles.handle} />
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.cream,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    shadowColor: '#173E47',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 12,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    marginVertical: spacing.md,
    backgroundColor: colors.line,
  },
});
