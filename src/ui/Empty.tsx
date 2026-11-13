import React from 'react';
import { View } from 'react-native';
import { Btn } from './Btn';
import { Ic } from './Ic';
import { T } from './T';
import { C } from './tokens';

type EmptyProps = {
  title: string;
  detail?: string;
  /** Có cả `cta` và `onPress` thì hiện nút gợi ý hành động. */
  cta?: string;
  onPress?: () => void;
};

/** Khối thông báo khi danh sách trống: icon tròn, tiêu đề, mô tả và nút gợi ý. */
export function Empty({ title, detail, cta, onPress }: EmptyProps) {
  return (
    <View
      style={{
        padding: 30,
        alignItems: 'center',
        gap: 12,
        backgroundColor: C.white,
        borderRadius: 22,
        borderColor: C.line,
        borderWidth: 1,
      }}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 50,
          backgroundColor: C.primarySoft,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Ic name="compass-outline" size={30} color={C.primary} />
      </View>
      <T bold size={15}>
        {title}
      </T>
      {detail ? (
        <T size={12} color={C.muted} style={{ textAlign: 'center' }}>
          {detail}
        </T>
      ) : null}
      {cta && onPress ? <Btn label={cta} onPress={onPress} light /> : null}
    </View>
  );
}
