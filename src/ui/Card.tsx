import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { C } from './tokens';

/** Thẻ trắng viền mảnh, bo 20, cắt nội dung theo góc bo. */
export function Card({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          backgroundColor: C.white,
          borderWidth: 1,
          borderColor: C.line,
          borderRadius: 20,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
