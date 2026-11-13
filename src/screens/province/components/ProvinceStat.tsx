import React from 'react';
import { View } from 'react-native';
import { IconName } from '../../../components';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';

/** Một số liệu của tỉnh: icon tròn nền aqua, con số đậm và nhãn nhỏ. */
export function ProvinceStat({
  icon,
  value,
  label,
}: {
  icon: IconName;
  value: number;
  label: string;
}) {
  return (
    <X style={{ flex: 1, gap: S.sm }}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: C.aqua,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ic name={icon} size={19} color={C.primary} />
      </View>
      <View>
        <T bold size={F.h3} color={C.navy}>
          {value}
        </T>
        <T size={F.caption} color={C.muted}>
          {label}
        </T>
      </View>
    </X>
  );
}
