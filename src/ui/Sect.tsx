import React from 'react';
import { Pressable, View } from 'react-native';
import { T } from './T';
import { X } from './X';
import { C, F } from './tokens';

type SectProps = {
  title: string;
  /** Có cả `link` và `onLink` thì hiện liên kết "Xem tất cả ›" bên phải. */
  link?: string;
  onLink?: () => void;
  subtitle?: string;
};

/** Tiêu đề một mục: chữ đậm bên trái, liên kết nhỏ màu teal bên phải. */
export function Sect({ title, link, onLink, subtitle }: SectProps) {
  return (
    <View style={{ marginTop: 22, marginBottom: 12 }}>
      <X style={{ justifyContent: 'space-between' }}>
        <T size={17} bold color={C.navy}>
          {title}
        </T>
        {link && onLink ? (
          <Pressable accessibilityRole="button" onPress={onLink}>
            <T size={11} bold color={C.primary}>
              {link} ›
            </T>
          </Pressable>
        ) : null}
      </X>
      {subtitle ? (
        <T color={C.muted} size={F.caption}>
          {subtitle}
        </T>
      ) : null}
    </View>
  );
}
