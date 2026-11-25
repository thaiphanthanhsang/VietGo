import React from 'react';
import {
  AccessibilityInfo,
  AppState,
  PanResponder,
  type PanResponderCallbacks,
  View,
} from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ChatbotLauncher } from '../src/screens/ai/components/ChatbotLauncher';
import {
  readMascotPlacement,
  saveMascotPlacement,
} from '../src/services/mascotPreferences';
import { useIsKeyboardOpen } from '../src/components/KeyboardAvoidingRoot';
import { DEFAULT_MASCOT } from '../src/utils/mascotPosition';

jest.mock('../src/services/mascotPreferences', () => ({
  readMascotPlacement: jest.fn(),
  saveMascotPlacement: jest.fn(),
}));
jest.mock('../src/components/KeyboardAvoidingRoot', () => ({
  useIsKeyboardOpen: jest.fn(() => false),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 20, left: 0, right: 0 }),
}));
jest.mock('../src/ui/Ic', () => ({ Ic: () => null }));

let tree: ReactTestRenderer;
let callbacks: PanResponderCallbacks;
const open = jest.fn();
const event = {} as never;
const gesture = { dx: 0, dy: 0, numberActiveTouches: 1 } as never;
beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  AppState.currentState = 'active';
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(true);
  const createResponder = PanResponder.create;
  jest.spyOn(PanResponder, 'create').mockImplementation(config => {
    callbacks = config;
    return createResponder(config);
  });
  jest.mocked(readMascotPlacement).mockResolvedValue(DEFAULT_MASCOT);
  jest.mocked(useIsKeyboardOpen).mockReturnValue(false);
  await act(async () => {
    tree = create(<ChatbotLauncher active hasTabs onPress={open} />);
  });
  await act(async () => {
    tree.root
      .findAllByType(View)
      .find(node => node.props.onLayout)!
      .props.onLayout({ nativeEvent: { layout: { width: 400, height: 800 } } });
  });
});
afterEach(async () => {
  await act(async () => tree.unmount());
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('quick tap opens chat exactly once', async () => {
  await act(async () => {
    callbacks.onPanResponderGrant?.(event, gesture);
    jest.advanceTimersByTime(100);
    callbacks.onPanResponderRelease?.(event, gesture);
  });
  expect(open).toHaveBeenCalledTimes(1);
  expect(saveMascotPlacement).not.toHaveBeenCalled();
});
test('hold and drag snaps left and persists without opening chat', async () => {
  await act(async () => {
    callbacks.onPanResponderGrant?.(event, gesture);
    jest.advanceTimersByTime(300);
  });
  await act(async () => {
    callbacks.onPanResponderMove?.(event, {
      dx: -500,
      dy: -40,
      numberActiveTouches: 1,
    } as never);
    callbacks.onPanResponderRelease?.(event, gesture);
  });
  expect(open).not.toHaveBeenCalled();
  expect(saveMascotPlacement).toHaveBeenCalledWith(
    expect.objectContaining({ edge: 'left', mode: 'full' }),
  );
});
test('a swipe before the hold threshold is not mistaken for a tap', async () => {
  await act(async () => {
    callbacks.onPanResponderGrant?.(event, gesture);
    callbacks.onPanResponderMove?.(event, {
      dx: 30,
      dy: 0,
      numberActiveTouches: 1,
    } as never);
    callbacks.onPanResponderRelease?.(event, gesture);
  });
  expect(open).not.toHaveBeenCalled();
});
test('hidden mode has a restore control and does not open chat when restored', async () => {
  await act(async () =>
    tree.root.findByProps({ accessibilityLabel: 'Ẩn mascot' }).props.onPress(),
  );
  expect(saveMascotPlacement).toHaveBeenCalledWith(
    expect.objectContaining({ mode: 'hidden' }),
  );
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: 'Hiện lại mascot VietGo' })
      .props.onPress(),
  );
  expect(saveMascotPlacement).toHaveBeenLastCalledWith(
    expect.objectContaining({ mode: 'full' }),
  );
  expect(open).not.toHaveBeenCalled();
});
test('inactive screen or keyboard removes touch targets', async () => {
  await act(async () =>
    tree.update(<ChatbotLauncher active={false} hasTabs onPress={open} />),
  );
  expect(
    tree.root.findAllByProps({ accessibilityLabel: 'Chatbot VietGo' }),
  ).toHaveLength(0);
  jest.mocked(useIsKeyboardOpen).mockReturnValue(true);
  await act(async () =>
    tree.update(<ChatbotLauncher active hasTabs onPress={open} />),
  );
  expect(
    tree.root.findAllByProps({ accessibilityLabel: 'Chatbot VietGo' }),
  ).toHaveLength(0);
});
