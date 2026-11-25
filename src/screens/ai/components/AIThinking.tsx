import React from 'react';
import { StyleSheet, View } from 'react-native';
import { T } from '../../../ui/T';
import { C, F, R, S } from '../../../ui/tokens';
import { ChatbotMascot } from './ChatbotMascot';
import { SpeechBubble } from './SpeechBubble';
import { TypingDots } from './TypingDots';

/** Indeterminate progress: do not invent completion percentages or backend stages. */
export function AIThinking({
  planner = false,
  label,
}: {
  planner?: boolean;
  label?: string;
}) {
  return (
    <View
      style={[styles.container, planner && styles.planner]}
      accessibilityLiveRegion="polite"
    >
      <ChatbotMascot state="thinking" size={planner ? 80 : 56} />
      {planner ? (
        <View style={styles.copy}>
          <T bold color={C.navy} size={F.h3}>
            {label ?? 'Đang sắp xếp chuyến đi của bạn'}
          </T>
          <T size={F.body} color={C.muted}>
            Tìm địa điểm và xây dựng lịch trình phù hợp. Bạn có thể xem lại,
            chỉnh sửa trước khi lưu.
          </T>
        </View>
      ) : (
        <SpeechBubble tail="left" style={styles.bubble}>
          <TypingDots />
          <T size={F.small} color={C.muted}>
            {label ?? 'VietGo đang chuẩn bị câu trả lời…'}
          </T>
        </SpeechBubble>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    paddingVertical: S.lg,
  },
  planner: {
    backgroundColor: C.primarySoft,
    borderRadius: R.l,
    padding: S.xl,
    marginTop: S.lg,
  },
  copy: { flex: 1, gap: S.sm },
  bubble: { flex: 1, gap: S.sm },
});
