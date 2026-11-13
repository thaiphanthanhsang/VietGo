import React from 'react';
import { Pressable, View } from 'react-native';
import { IconName } from '../../../components';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, R, S } from '../../../ui/tokens';

type VisibilityOptionProps = {
  icon: IconName;
  title: string;
  note: string;
  selected: boolean;
  onPress: () => void;
};

/** Một lựa chọn chế độ xem (riêng tư / công khai), dạng nút radio có mô tả. */
export function VisibilityOption({
  icon,
  title,
  note,
  selected,
  onPress,
}: VisibilityOptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: S.md,
        padding: S.md,
        borderRadius: R.l,
        borderWidth: 1.5,
        borderColor: selected ? C.primary : C.line,
        backgroundColor: selected ? C.primarySoft : C.white,
        marginBottom: S.sm,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: selected ? C.primary : '#F2F4F2',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ic name={icon} size={20} color={selected ? C.white : C.muted} />
      </View>
      <View style={{ flex: 1 }}>
        <T bold size={F.body} color={C.navy}>
          {title}
        </T>
        <T size={F.small} color={C.muted}>
          {note}
        </T>
      </View>
      <Ic
        name={selected ? 'radio-button-on' : 'radio-button-off'}
        size={22}
        color={selected ? C.primary : C.muted}
      />
    </Pressable>
  );
}
