import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsKeyboardOpen } from '../../../components/KeyboardAvoidingRoot';
import { TAB_BAR_HEIGHT } from '../../../navigation/tabBarLayout';
import {
  readMascotPlacement,
  saveMascotPlacement,
} from '../../../services/mascotPreferences';
import {
  clampMascot,
  DEFAULT_MASCOT,
  isMascotTap,
  mascotPoint,
  MASCOT_HOLD_MS,
  MASCOT_SLOP,
  snapMascot,
  type MascotPlacement,
} from '../../../utils/mascotPosition';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, HIT, R, S, shadow } from '../../../ui/tokens';
import { ChatbotMascot } from './ChatbotMascot';
import { useMascotSuppressed } from '../../../hooks/useMascotSuppression';

/** One persistent overlay, above safe browsing screens only. No per-frame React state. */
export function ChatbotLauncher({
  active,
  hasTabs,
  onPress,
}: {
  active: boolean;
  hasTabs: boolean;
  onPress: () => void;
}) {
  const insets = useSafeAreaInsets();
  const keyboard = useIsKeyboardOpen();
  const suppressed = useMascotSuppressed();
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [placement, setPlacement] = useState<MascotPlacement>(DEFAULT_MASCOT);
  const [ready, setReady] = useState(false);
  const [speech, setSpeech] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [foreground, setForeground] = useState(
    AppState.currentState === 'active',
  );
  const pan = useRef(new Animated.ValueXY()).current;
  const bob = useRef(new Animated.Value(0)).current;
  const entrance = useRef(new Animated.Value(0)).current;
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gesture = useRef({
    started: 0,
    held: false,
    moved: false,
    cancelled: false,
    origin: { x: 0, y: 0 },
    point: { x: 0, y: 0 },
  });
  const size = placement.mode === 'full' ? 88 : 56;
  const top = insets.top + 72;
  const bounds = useMemo(
    () => ({
      left: insets.left + S.sm,
      right: Math.max(
        insets.left + S.sm,
        frame.width - insets.right - size - S.sm,
      ),
      top,
      bottom: Math.max(
        top,
        frame.height -
          insets.bottom -
          (hasTabs ? TAB_BAR_HEIGHT + S.lg : 0) -
          96 -
          size,
      ),
    }),
    [
      insets.left,
      insets.right,
      insets.bottom,
      frame.width,
      frame.height,
      size,
      top,
      hasTabs,
    ],
  );
  const speechWidth = Math.min(
    172,
    frame.width - insets.left - insets.right - size - S.lg,
  );
  const visible =
    active &&
    !suppressed &&
    !keyboard &&
    foreground &&
    ready &&
    frame.width >= 240 &&
    frame.height >= 360;
  const clearHold = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };
  const commit = (next: MascotPlacement) => {
    setPlacement(next);
    saveMascotPlacement(next);
  };
  const latest = useRef({ bounds, placement, onPress, commit });
  latest.current = { bounds, placement, onPress, commit };

  useEffect(() => {
    let alive = true;
    readMascotPlacement().then(saved => {
      if (alive) {
        setPlacement(saved);
        setReady(true);
      }
    });
    AccessibilityInfo.isReduceMotionEnabled()
      .then(value => {
        if (alive) setReduceMotion(value);
      })
      .catch(() => {});
    const motion = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    const app = AppState.addEventListener('change', state =>
      setForeground(state === 'active'),
    );
    return () => {
      alive = false;
      clearHold();
      motion.remove();
      app.remove();
      pan.stopAnimation();
    };
  }, [pan]);

  useEffect(() => {
    clearHold();
    gesture.current.cancelled = true;
    setDragging(false);
    const point = mascotPoint(placement, bounds);
    gesture.current.point = point;
    const animation = Animated.spring(pan, {
      toValue: point,
      useNativeDriver: true,
      speed: 20,
      bounciness: 0,
      isInteraction: false,
    });
    if (reduceMotion || !visible) pan.setValue(point);
    else animation.start();
    return () => animation.stop();
    // Frame/insets may change on rotation or keyboard dismissal: re-clamp safely.
  }, [pan, placement, bounds, reduceMotion, visible]);

  useEffect(() => {
    entrance.setValue(0);
    if (!visible) {
      clearHold();
      return;
    }
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: reduceMotion ? 0 : 180,
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [entrance, visible, reduceMotion]);

  useEffect(() => {
    bob.setValue(0);
    if (!visible || reduceMotion || dragging || placement.mode === 'hidden')
      return;
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: -3,
          duration: 1400,
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [bob, visible, reduceMotion, dragging, placement.mode]);

  useEffect(() => {
    if (!speech || !visible) return;
    const timer = setTimeout(() => setSpeech(false), 7000);
    return () => clearTimeout(timer);
  }, [speech, visible]);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        clearHold();
        const g = gesture.current;
        g.started = Date.now();
        g.held = false;
        g.moved = false;
        g.cancelled = false;
        g.origin = { ...g.point };
        pan.stopAnimation(point => {
          g.origin = point;
          g.point = point;
        });
        holdTimer.current = setTimeout(() => {
          if (!g.cancelled) {
            g.held = true;
            setDragging(true);
            setSpeech(false);
          }
        }, MASCOT_HOLD_MS);
      },
      onPanResponderMove: (_, state) => {
        const g = gesture.current;
        if (state.numberActiveTouches > 1) {
          g.cancelled = true;
          clearHold();
          return;
        }
        if (Math.hypot(state.dx, state.dy) > MASCOT_SLOP) g.moved = true;
        if (!g.held || g.cancelled) return;
        const point = clampMascot(
          { x: g.origin.x + state.dx, y: g.origin.y + state.dy },
          latest.current.bounds,
        );
        g.point = point;
        pan.setValue(point);
      },
      onPanResponderRelease: () => {
        clearHold();
        setDragging(false);
        const g = gesture.current;
        const current = latest.current;
        if (isMascotTap(Date.now() - g.started, g.moved, g.cancelled))
          current.onPress();
        else if (g.held && g.moved && !g.cancelled)
          current.commit(
            snapMascot(g.point, current.bounds, current.placement.mode),
          );
        else {
          pan.setValue(mascotPoint(current.placement, current.bounds));
          if (!g.cancelled) setSpeech(true);
        }
        g.cancelled = true;
      },
      onPanResponderTerminate: () => {
        clearHold();
        setDragging(false);
        gesture.current.cancelled = true;
        const current = latest.current;
        current.commit(
          snapMascot(
            gesture.current.point,
            current.bounds,
            current.placement.mode,
          ),
        );
      },
      onPanResponderTerminationRequest: () => true,
    }),
  ).current;

  const mode = (next: MascotPlacement['mode']) => {
    commit({ ...placement, mode: next });
    setSpeech(next === 'full');
  };
  return (
    <View
      pointerEvents="box-none"
      style={StyleSheet.absoluteFill}
      onLayout={event => setFrame(event.nativeEvent.layout)}
    >
      {visible && placement.mode !== 'hidden' && speech && !dragging ? (
        <Animated.View
          style={[
            styles.speech,
            {
              width: speechWidth,
              left: placement.edge === 'right' ? -speechWidth : size,
              opacity: entrance,
              transform: pan.getTranslateTransform(),
            },
          ]}
        >
          <T bold size={F.body} color={C.primary}>
            Bạn gọi mình hả?
          </T>
          <T size={F.caption} color={C.muted}>
            Chạm để chat · Giữ để kéo
          </T>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                placement.mode === 'compact'
                  ? 'Phóng to mascot'
                  : 'Thu gọn mascot'
              }
              onPress={() =>
                mode(placement.mode === 'compact' ? 'full' : 'compact')
              }
              style={styles.action}
            >
              <Ic
                name={
                  placement.mode === 'compact'
                    ? 'expand-outline'
                    : 'contract-outline'
                }
                size={18}
                color={C.primary}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ẩn mascot"
              onPress={() => mode('hidden')}
              style={styles.action}
            >
              <Ic name="eye-off-outline" size={18} color={C.muted} />
            </Pressable>
          </View>
        </Animated.View>
      ) : null}
      {visible ? (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.position,
            {
              width: size,
              height: size,
              opacity: entrance,
              transform: pan.getTranslateTransform(),
            },
          ]}
        >
          {placement.mode === 'hidden' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hiện lại mascot VietGo"
              onPress={() => mode('full')}
              style={styles.restore}
            >
              <T bold size={F.caption} color={C.primary}>
                VietGo
              </T>
              <Ic name="chevron-up" size={16} color={C.primary} />
            </Pressable>
          ) : (
            <>
              <Animated.View style={{ transform: [{ translateY: bob }] }}>
                <View
                  {...responder.panHandlers}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="Chatbot VietGo"
                  accessibilityHint="Chạm để mở chat. Giữ rồi kéo để di chuyển. Giữ và thả để mở tùy chọn."
                  accessibilityActions={[
                    { name: 'activate', label: 'Mở chat' },
                    { name: 'longpress', label: 'Tùy chọn mascot' },
                    { name: 'hide', label: 'Ẩn mascot' },
                    { name: 'compact', label: 'Thu gọn mascot' },
                  ]}
                  onAccessibilityAction={event => {
                    const action = event.nativeEvent.actionName;
                    if (action === 'activate') onPress();
                    else if (action === 'hide') mode('hidden');
                    else if (action === 'compact') mode('compact');
                    else setSpeech(true);
                  }}
                >
                  <ChatbotMascot
                    size={size}
                    state={speech ? 'greeting' : 'idle'}
                  />
                </View>
              </Animated.View>
            </>
          )}
        </Animated.View>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  position: { position: 'absolute', left: 0, top: 0 },
  speech: {
    position: 'absolute',
    top: 0,
    width: 172,
    padding: S.md,
    backgroundColor: C.white,
    borderRadius: R.l,
    ...shadow,
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  action: {
    width: HIT,
    height: HIT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restore: {
    minHeight: HIT,
    backgroundColor: C.primarySoft,
    borderRadius: R.s,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
});
