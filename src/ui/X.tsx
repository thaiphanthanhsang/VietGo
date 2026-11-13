import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

/** Hàng ngang căn giữa theo chiều dọc. */
export function X({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>
      {children}
    </View>
  );
}
