import React from 'react';
import { View } from 'react-native';
import { Card } from '../../../ui/Card';
import { Empty } from '../../../ui/Empty';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, S } from '../../../ui/tokens';

/** Tab "Kinh nghiệm": các mẹo tác giả chia sẻ. */
export function PlanTipsTab({ tips }: { tips: string[] }) {
  if (!tips.length) {
    return (
      <View style={{ marginTop: S.md }}>
        <Empty title="Tác giả chưa chia sẻ kinh nghiệm" />
      </View>
    );
  }
  return (
    <View style={{ marginTop: S.md, gap: S.sm }}>
      {tips.map((tip, index) => (
        <Card
          key={index}
          style={{ padding: S.md, flexDirection: 'row', gap: S.sm }}
        >
          <Ic name="bulb-outline" size={18} color="#F2B705" />
          <T
            size={F.body}
            color={C.text}
            style={{ flex: 1, lineHeight: F.body * 1.5 }}
          >
            {tip}
          </T>
        </Card>
      ))}
    </View>
  );
}
