import React from 'react';
import { Image, View } from 'react-native';
import { T } from './T';
import { C } from './tokens';

type AvatarProps = {
  name: string;
  size?: number;
  /** Ảnh đại diện (data URI hoặc URL); không có thì hiện chữ cái đầu của tên. */
  photoUri?: string | null;
};

/** Avatar tròn: ảnh đại diện nếu có, không thì chữ cái đầu của tên trên nền teal nhạt. */
export function Avatar({ name, size = 28, photoUri }: AvatarProps) {
  if (photoUri) {
    return (
      <Image
        accessibilityLabel={`Ảnh đại diện của ${name}`}
        source={{ uri: photoUri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: C.primarySoft,
        }}
      />
    );
  }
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
