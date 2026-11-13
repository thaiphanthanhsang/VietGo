import React from 'react';
import { T } from './T';
import { C, F, S } from './tokens';

/** Nhãn đậm phía trên một mục của form. */
export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <T
      bold
      size={F.body}
      color={C.navy}
      style={{ marginTop: S.lg, marginBottom: S.sm }}
    >
      {children}
    </T>
  );
}
