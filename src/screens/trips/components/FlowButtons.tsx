import React from 'react';
import { Pressable } from 'react-native';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S } from '../../../ui/tokens';

/** Hàng "Quay lại" (viền teal) và "Tiếp tục" (coral) ở cuối mỗi bước của luồng tạo chuyến đi. */
export function FlowButtons({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <X style={{ gap: S.sm, marginTop: S.lg }}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={{
          minHeight: 54,
          paddingHorizontal: S.lg,
          borderRadius: R.pill,
          borderWidth: 1.3,
          borderColor: C.primary,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Ic name="arrow-back" size={18} color={C.primary} />
        <T bold size={F.body} color={C.primary}>
          Quay lại
        </T>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onNext}
        style={({ pressed }) => ({
          flex: 1,
          minHeight: 54,
          borderRadius: R.pill,
          backgroundColor: C.coral,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: S.sm,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <T bold size={F.title} color={C.white}>
          Tiếp tục
        </T>
        <Ic name="arrow-forward" size={20} color={C.white} />
      </Pressable>
    </X>
  );
}
