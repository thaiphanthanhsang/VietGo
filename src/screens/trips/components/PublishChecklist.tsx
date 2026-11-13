import React from 'react';
import { Card } from '../../../ui/Card';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';

type ChecklistItem = {
  done: boolean;
  /** Bắt buộc phải có mới đăng được. */
  required?: boolean;
  text: string;
};

/** Danh sách "Bài đăng sẽ hiển thị": những gì đã có (✓) và nên bổ sung trước khi đăng. */
export function PublishChecklist({ items }: { items: ChecklistItem[] }) {
  return (
    <Card style={{ padding: S.lg, marginTop: S.lg, gap: S.sm }}>
      <T bold size={F.body} color={C.navy}>
        Bài đăng sẽ hiển thị
      </T>
      {items.map(item => (
        <X key={item.text} style={{ gap: S.sm }}>
          <Ic
            name={
              item.done
                ? 'checkmark-circle'
                : item.required
                ? 'alert-circle'
                : 'ellipse-outline'
            }
            size={18}
            color={item.done ? C.green : item.required ? C.red : C.muted}
          />
          <T size={F.small} color={item.done ? C.text : C.muted}>
            {item.text}
            {!item.done && !item.required ? ' (nên có)' : ''}
          </T>
        </X>
      ))}
    </Card>
  );
}
