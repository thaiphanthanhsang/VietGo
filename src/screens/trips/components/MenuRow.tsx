import React from 'react';
import { Pressable, View } from 'react-native';
import { IconName } from '../../../components';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, S } from '../../../ui/tokens';

type MenuRowProps = {
  icon: IconName;
  label: string;
  /** Dòng giải thích nhỏ dưới nhãn. */
  note?: string;
  /** Hành động nguy hiểm (xoá): hiện màu đỏ. */
  danger?: boolean;
  onPress: () => void;
};

/** Một dòng thao tác trong bảng menu: icon, nhãn và (tuỳ chọn) ghi chú. */
export function MenuRow({
  icon,
  label,
  note,
  danger = false,
  onPress,
}: MenuRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 54,
        flexDirection: 'row',
        alignItems: 'center',
        gap: S.md,
        borderBottomWidth: 1,
        borderColor: C.line,
      }}
    >
      <Ic name={icon} size={20} color={danger ? C.red : C.primary} />
      <View style={{ flex: 1 }}>
        <T bold size={F.body} color={danger ? C.red : C.navy}>
          {label}
        </T>
        {note ? (
          <T size={F.caption} color={C.muted}>
            {note}
          </T>
        ) : null}
      </View>
    </Pressable>
  );
}
