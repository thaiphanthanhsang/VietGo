import React from 'react';
import { View } from 'react-native';
import { IconName } from '../../../components';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, R, S, shadow } from '../../../ui/tokens';

/** Ô số liệu lớn của màn thống kê: icon, con số và nhãn. */
export function StatTile({
  icon,
  value,
  label,
}: {
  icon: IconName;
  value: number;
  label: string;
}) {
  return (
    <View
      style={{
        width: '48.5%',
        backgroundColor: C.white,
        borderRadius: R.card,
        borderWidth: 1,
        borderColor: C.line,
        padding: S.md,
        gap: S.xs,
        ...shadow,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: C.aqua,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ic name={icon} size={18} color={C.primary} />
      </View>
      <T bold size={F.h1} color={C.navy}>
        {value}
      </T>
      <T size={F.small} color={C.muted}>
        {label}
      </T>
    </View>
  );
}
