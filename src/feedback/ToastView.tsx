import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ic } from '../ui/Ic';
import { T } from '../ui/T';
import { C, F, S } from '../ui/tokens';
import type { ToastOptions } from './feedback';
import { FEEDBACK_STYLE } from './feedbackStyle';

const HIDDEN_OFFSET = -160;
const DEFAULT_DURATION_MS = 3000;
const SLIDE_OUT_MS = 200;

export type ToastData = ToastOptions & { id: number };

type ToastViewProps = {
  /** Thông báo cần hiện; `null` thì ẩn. Mỗi thông báo mới có `id` khác nhau. */
  toast: ToastData | null;
  onDismiss: () => void;
};

/**
 * Thông báo nhỏ trượt xuống từ đầu màn hình, tự biến mất sau vài giây; chạm vào để tắt ngay.
 * Không chặn thao tác bên dưới, nên hợp với báo "đã lưu", "đã sao chép", lỗi nhẹ.
 */
export function ToastView({ toast, onDismiss }: ToastViewProps) {
  const insets = useSafeAreaInsets();
  const slide = useRef(new Animated.Value(HIDDEN_OFFSET)).current;
  const fade = useRef(new Animated.Value(0)).current;
  // Giữ nội dung lần cuối để còn hiện trong lúc trượt ra.
  const [shown, setShown] = useState<ToastData | null>(null);

  useEffect(() => {
    if (toast) {
      setShown(toast);
      slide.setValue(HIDDEN_OFFSET);
      fade.setValue(0);
      Animated.parallel([
        Animated.spring(slide, {
          toValue: 0,
          damping: 18,
          stiffness: 200,
          mass: 0.8,
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: 1,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start();
      const timer = setTimeout(
        onDismiss,
        toast.duration ?? DEFAULT_DURATION_MS,
      );
      return () => clearTimeout(timer);
    }
    if (shown) {
      Animated.parallel([
        Animated.timing(slide, {
          toValue: HIDDEN_OFFSET,
          duration: SLIDE_OUT_MS,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: 0,
          duration: SLIDE_OUT_MS,
          useNativeDriver: true,
        }),
      ]).start(() => setShown(null));
    }
  }, [toast?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!shown) return null;
  const style = FEEDBACK_STYLE[shown.type ?? 'info'];
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: insets.top + S.sm,
        left: S.lg,
        right: S.lg,
        zIndex: 1000,
        elevation: 24,
        opacity: fade,
        transform: [{ translateY: slide }],
      }}
    >
      <Pressable
        accessibilityRole="alert"
        accessibilityLabel={`${shown.title}. ${shown.message ?? ''}`}
        onPress={onDismiss}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: S.md,
          padding: S.md,
          borderRadius: 18,
          backgroundColor: C.white,
          borderWidth: 1,
          borderColor: C.line,
          shadowColor: '#173E47',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.16,
          shadowRadius: 20,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: style.soft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ic name={style.icon} size={24} color={style.color} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T bold size={F.title} color={C.navy}>
            {shown.title}
          </T>
          {shown.message ? (
            <T size={F.small} color={C.muted} lines={3}>
              {shown.message}
            </T>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}
