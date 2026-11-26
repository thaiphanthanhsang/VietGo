import React from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { useMascotMotion } from '../../../hooks/useMascotMotion';
import { useMascotWave } from '../../../hooks/useMascotWave';
import { useReduceMotion } from '../../../hooks/useReduceMotion';

const FRAMES = {
  wave1: require('../../../assets/mascot/wave1.png'),
  wave2: require('../../../assets/mascot/wave2.png'),
  blink: require('../../../assets/mascot/blink.png'),
  thinking: require('../../../assets/mascot/thinking.png'),
  sorry: require('../../../assets/mascot/sorry.png'),
  happy: require('../../../assets/mascot/happy.png'),
};
type Frame = keyof typeof FRAMES;

/**
 * - `idle`: đứng chớp mắt, xoay nhẹ, thỉnh thoảng vẫy tay.
 * - `greeting`: vẫy tay liên tục (khi có lời chào).
 * - `thinking`: AI đang xử lý, lắc lư chậm.
 * - `happy`: thành công, nảy lên.
 * - `sorry`: lỗi, lắc đầu nhẹ.
 * - `avatar`: ảnh tĩnh nhỏ cạnh bong bóng chat (không có bộ đếm giờ).
 */
export type MascotState =
  | 'idle'
  | 'greeting'
  | 'thinking'
  | 'happy'
  | 'sorry'
  | 'avatar';

export function ChatbotMascot({
  size = 64,
  state = 'idle',
  pressed = false,
  lifted = false,
}: {
  size?: number;
  state?: MascotState;
  /** Đang chạm giữ: nhân vật bị ép xuống, thả ra thì nảy co giãn. */
  pressed?: boolean;
  /** Đang được kéo: nhân vật to lên một chút, bóng xa ra. */
  lifted?: boolean;
}) {
  const reduceMotion = useReduceMotion();
  const animated = !reduceMotion && state !== 'avatar';
  const waveFrame = useMascotWave(
    state === 'greeting',
    animated && (state === 'idle' || state === 'greeting'),
  );
  const { body, shadow } = useMascotMotion(state, animated, pressed, lifted);
  const frame: Frame =
    state === 'thinking' || state === 'sorry' || state === 'happy'
      ? state
      : state === 'avatar'
      ? 'wave1'
      : waveFrame;
  // Kích thước điểm ảnh cố định, không dùng phần trăm: trên iOS (Expo Go) ảnh trong khung có phép biến đổi từng bị cắt mất
  // một nửa khi dùng `width: '100%'`.
  const box = {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    width: size,
    height: size,
  };
  // Xếp chồng các khung và đổi độ mờ thay vì đổi nguồn ảnh, để Android không nháy khi chuyển khung.
  const stacked: Frame[] =
    state === 'idle' || state === 'greeting'
      ? ['wave1', 'wave2', 'blink']
      : [frame];
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
    >
      {state === 'avatar' ? null : (
        <Animated.View
          style={[
            styles.shadow,
            { width: size * 0.5, height: Math.max(4, size * 0.07) },
            shadow,
          ]}
        />
      )}
      <Animated.View style={[box, body]}>
        {stacked.map(name => (
          <Image
            key={name}
            source={FRAMES[name]}
            resizeMode="contain"
            style={name === frame ? box : [box, styles.invisible]}
          />
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  invisible: { opacity: 0 },
  // Bóng elip mềm dưới chân (ảnh đã căn chân sát đáy khung).
  shadow: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 0,
    borderRadius: 999,
    backgroundColor: 'rgba(23, 62, 71, 0.16)',
  },
});
