import React from 'react';
import { Pressable, View } from 'react-native';
import { IconName } from '../../../components';
import { MAX_PEOPLE, MIN_PEOPLE } from '../../../constants/trip';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, fieldBox } from '../../../ui/tokens';

function RoundButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: IconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={{
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: C.line,
        backgroundColor: C.white,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Ic name={icon} size={18} color={C.navy} />
    </Pressable>
  );
}

/** Bộ chọn số người bằng hai nút − và +, trong ô nền xám. */
export function PeopleStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <View style={[fieldBox, { justifyContent: 'space-between' }]}>
      <RoundButton
        icon="remove"
        label="Giảm số người"
        disabled={value <= MIN_PEOPLE}
        onPress={() => onChange(Math.max(MIN_PEOPLE, value - 1))}
      />
      <T bold size={F.title} color={C.navy}>
        {value} người
      </T>
      <RoundButton
        icon="add"
        label="Tăng số người"
        disabled={value >= MAX_PEOPLE}
        onPress={() => onChange(Math.min(MAX_PEOPLE, value + 1))}
      />
    </View>
  );
}
