import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';

/** Một câu hỏi thường gặp: bấm để mở/đóng câu trả lời. */
export function FaqItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View style={{ borderBottomWidth: 1, borderColor: C.line }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen(open => !open)}
        style={{ paddingVertical: S.md }}
      >
        <X style={{ gap: S.md }}>
          <T bold size={F.body} color={C.navy} style={{ flex: 1 }}>
            {question}
          </T>
          <Ic
            name={isOpen ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={C.muted}
          />
        </X>
      </Pressable>
      {isOpen ? (
        <T
          size={F.body}
          color={C.muted}
          style={{ paddingBottom: S.md, lineHeight: F.body * 1.5 }}
        >
          {answer}
        </T>
      ) : null}
    </View>
  );
}
