import React from 'react';
import { Pressable, View } from 'react-native';
import { IconName } from '../../../components';
import { Ic } from '../../../ui/Ic';
import { C, HIT, shadow } from '../../../ui/tokens';

const CORNER = 14;

/** Nút icon vuông bo góc ở đầu trang Cộng đồng: trắng viền mảnh, hoặc teal đặc khi `filled`. */
export function SquareButton({
  icon,
  label,
  filled = false,
  badge = false,
  onPress,
}: {
  icon: IconName;
  label: string;
  filled?: boolean;
  /** Chấm coral ở góc: báo có bộ lọc đang bật. */
  badge?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        {
          width: HIT,
          height: HIT,
          borderRadius: CORNER,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: filled ? C.primary : C.white,
          borderWidth: 1,
          borderColor: filled ? C.primary : C.line,
        },
        shadow,
      ]}
    >
      <Ic name={icon} size={20} color={filled ? C.white : C.navy} />
      {badge ? (
        <View
          style={{
            position: 'absolute',
            top: -3,
            right: -3,
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: C.coral,
            borderWidth: 2,
            borderColor: C.bg,
          }}
        />
      ) : null}
    </Pressable>
  );
}
