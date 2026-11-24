import React, { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Pressable, View } from 'react-native';
import { Ic } from '../ui/Ic';
import { T } from '../ui/T';
import { C, F, R, S } from '../ui/tokens';
import type { DialogAction, DialogOptions } from './feedback';
import { FEEDBACK_STYLE } from './feedbackStyle';

const OPEN_MS = 200;
const CLOSE_MS = 150;
const DEFAULT_ACTIONS: DialogAction[] = [
  { label: 'Đã hiểu', style: 'primary' },
];

export type DialogData = DialogOptions & { id: number };

type DialogViewProps = {
  /** Hộp thoại cần hiện; `null` thì ẩn. */
  dialog: DialogData | null;
  /** Gọi khi hộp thoại đã chọn xong (đã bấm một nút hoặc bị đóng). */
  onClose: () => void;
};

/**
 * Hộp thoại ở giữa màn hình: biểu tượng theo loại, tiêu đề, nội dung và các nút. Phủ nền mờ phía sau.
 * Nút Back của máy hoặc chạm vùng mờ bên ngoài chạy như bấm nút "huỷ" (nếu có), nếu không thì chỉ đóng.
 */
export function DialogView({ dialog, onClose }: DialogViewProps) {
  const open = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState<DialogData | null>(null);
  const isClosing = useRef(false);

  useEffect(() => {
    if (dialog) {
      isClosing.current = false;
      setShown(dialog);
      open.setValue(0);
      Animated.timing(open, {
        toValue: 1,
        duration: OPEN_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else if (shown) {
      Animated.timing(open, {
        toValue: 0,
        duration: CLOSE_MS,
        useNativeDriver: true,
      }).start(() => setShown(null));
    }
  }, [dialog?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const actions = shown?.actions?.length ? shown.actions : DEFAULT_ACTIONS;
  const cancelAction = actions.find(action => action.style === 'cancel');

  /** Chạy hành động rồi đóng; mỗi hộp thoại chỉ chọn được một lần. */
  const choose = (action?: DialogAction) => {
    if (isClosing.current) return;
    isClosing.current = true;
    onClose();
    action?.onPress?.();
  };

  useEffect(() => {
    if (!dialog) return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        choose(cancelAction);
        return true;
      },
    );
    return () => subscription.remove();
  }, [dialog?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!shown) return null;
  const style = FEEDBACK_STYLE[shown.type ?? 'info'];
  const isRow = actions.length <= 2;

  const buttonColors = (action: DialogAction) => {
    if (action.style === 'destructive') {
      return { backgroundColor: C.coral, color: C.white };
    }
    if (action.style === 'cancel') {
      return { backgroundColor: '#F2F4F2', color: C.navy };
    }
    return { backgroundColor: C.primary, color: C.white };
  };

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 1100,
        elevation: 30,
        opacity: open,
        alignItems: 'center',
        justifyContent: 'center',
        padding: S.xl,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Đóng thông báo"
        onPress={() => choose(cancelAction)}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: 'rgba(22,46,58,0.45)',
        }}
      />
      <Animated.View
        accessibilityRole="alert"
        style={{
          width: '100%',
          maxWidth: 340,
          borderRadius: 24,
          backgroundColor: C.white,
          paddingHorizontal: S.xl,
          paddingTop: S.xl,
          paddingBottom: S.lg,
          alignItems: 'center',
          shadowColor: '#173E47',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.25,
          shadowRadius: 28,
          transform: [
            {
              scale: open.interpolate({
                inputRange: [0, 1],
                outputRange: [0.92, 1],
              }),
            },
          ],
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: style.soft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: S.lg,
          }}
        >
          <Ic name={style.icon} size={34} color={style.color} />
        </View>
        <T
          bold
          size={F.h3}
          color={C.navy}
          style={{ textAlign: 'center', marginBottom: S.sm }}
        >
          {shown.title}
        </T>
        {shown.message ? (
          <T
            size={F.title}
            color={C.muted}
            style={{ textAlign: 'center', marginBottom: S.lg }}
          >
            {shown.message}
          </T>
        ) : (
          <View style={{ height: S.sm }} />
        )}
        <View
          style={{
            alignSelf: 'stretch',
            flexDirection: isRow ? 'row' : 'column',
            gap: S.sm,
          }}
        >
          {actions.map((action, index) => {
            const colors = buttonColors(action);
            return (
              <Pressable
                key={`${action.label}-${index}`}
                accessibilityRole="button"
                onPress={() => choose(action)}
                style={({ pressed }) => ({
                  flex: isRow ? 1 : undefined,
                  minHeight: 48,
                  borderRadius: R.l - 8,
                  backgroundColor: colors.backgroundColor,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: S.md,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <T bold size={F.title} color={colors.color}>
                  {action.label}
                </T>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
    </Animated.View>
  );
}
