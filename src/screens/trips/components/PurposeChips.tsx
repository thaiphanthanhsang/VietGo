import React from 'react';
import { Pressable, View } from 'react-native';
import { TRIP_PURPOSES } from '../../../constants/trip';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, R, S } from '../../../ui/tokens';

/** Các mục đích chuyến đi (chọn nhiều): ô vuông màu có icon, viền màu khi được chọn. */
export function PurposeChips({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (key: string) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
      {TRIP_PURPOSES.map(purpose => {
        const isOn = selected.includes(purpose.key);
        return (
          <Pressable
            key={purpose.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isOn }}
            onPress={() => onToggle(purpose.key)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              minHeight: 40,
              paddingHorizontal: S.md,
              borderRadius: R.l,
              backgroundColor: isOn ? `${purpose.color}22` : '#F2F4F2',
              borderWidth: 1.5,
              borderColor: isOn ? purpose.color : 'transparent',
            }}
          >
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 7,
                backgroundColor: purpose.color,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ic name={purpose.icon} size={14} color={C.white} />
            </View>
            <T size={F.small} bold={isOn} color={C.navy}>
              {purpose.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
