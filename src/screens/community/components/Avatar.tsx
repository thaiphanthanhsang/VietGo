import React from 'react';
import { View } from 'react-native';
import { T } from '../../../ui/T';
import { C } from '../../../ui/tokens';

/** Avatar chữ cái đầu của tên (app chưa có ảnh đại diện người dùng). */
export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: C.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <T bold size={size * 0.45} color={C.primary}>
        {name.trim().charAt(0).toUpperCase()}
      </T>
    </View>
  );
}
