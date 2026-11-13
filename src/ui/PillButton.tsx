import React from 'react';
import { Pressable } from 'react-native';
import { IconName } from '../components/Icon';
import { Ic } from './Ic';
import { T } from './T';
import { C, F, HIT, R } from './tokens';

type PillButtonProps = {
  label: string;
  icon?: IconName;
  onPress: () => void;
  /** Nền teal đặc; mặc định nền teal nhạt. */
  primary?: boolean;
};

/** Nút dạng pill cao 44, chia đều chiều ngang với nút cạnh nó. */
export function PillButton({
  label,
  icon,
  onPress,
  primary = false,
}: PillButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: HIT,
        borderRadius: R.pill,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: primary ? C.primary : C.primarySoft,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {icon ? (
        <Ic name={icon} size={16} color={primary ? C.white : C.primary} />
      ) : null}
      <T bold size={F.small} color={primary ? C.white : C.primary}>
        {label}
      </T>
    </Pressable>
  );
}
