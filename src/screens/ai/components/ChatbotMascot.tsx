import React from 'react';
import { Image } from 'react-native';

const idle = require('../../../assets/mascot/idle.png');
/** Only idle.png is available. Use explicit fallbacks, not invented animation frames. */
const assets = {
  idle,
  greeting: idle,
  thinking: idle,
  happy: idle,
  avatar: idle,
};

export function ChatbotMascot({
  size = 64,
  state = 'idle',
}: {
  size?: number;
  state?: keyof typeof assets;
}) {
  return (
    <Image
      source={assets[state]}
      resizeMode="contain"
      accessible={false}
      style={{ width: size, height: size }}
    />
  );
}
