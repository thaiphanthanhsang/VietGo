import React from 'react';
import { IconName } from '../../../components';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S, fieldBox } from '../../../ui/tokens';

/** Ô thông tin nhỏ trên thẻ lịch trình: icon teal và một dòng chữ (số ngày, số điểm, ngân sách). */
export function MetaPill({ icon, text }: { icon: IconName; text: string }) {
  return (
    <X
      style={{
        flex: 1,
        gap: 6,
        padding: S.sm,
        borderRadius: 12,
        backgroundColor: fieldBox.backgroundColor,
      }}
    >
      <Ic name={icon} size={14} color={C.primary} />
      <T bold size={F.caption} color={C.text} lines={1} style={{ flexShrink: 1 }}>
        {text}
      </T>
    </X>
  );
}
