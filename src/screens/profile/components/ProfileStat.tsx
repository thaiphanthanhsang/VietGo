import React from 'react';
import { View } from 'react-native';
import { T } from '../../../ui/T';
import { C, F, R, S } from '../../../ui/tokens';

/** Ô số liệu trên trang cá nhân: con số lớn và nhãn nhỏ bên dưới. */
export function ProfileStat({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: C.white,
        borderRadius: R.m,
        padding: S.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: C.line,
      }}
    >
      <T bold color={C.navy} size={F.h2}>
        {value}
      </T>
      <T size={F.caption} color={C.muted} style={{ textAlign: 'center' }}>
        {label}
      </T>
    </View>
  );
}
