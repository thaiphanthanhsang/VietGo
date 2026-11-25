import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { T } from '../../../ui/T';
import { C, F, R, S } from '../../../ui/tokens';
import { ChatbotMascot } from './ChatbotMascot';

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
      {!planner ? <ChatbotMascot state="thinking" size={48} /> : null}
      <ActivityIndicator color={C.primary} size={planner ? 'large' : 'small'} />
      <View style={styles.copy}>
        <T bold color={C.navy} size={planner ? F.h3 : F.body}>
          {label ??
            (planner
              ? 'Đang sắp xếp chuyến đi của bạn'
              : 'VietGo đang chuẩn bị câu trả lời…')}
        </T>
        {planner ? (
          <T size={F.body} color={C.muted}>
            Tìm địa điểm và xây dựng lịch trình phù hợp. Bạn có thể xem lại,
            chỉnh sửa trước khi lưu.
          </T>
        ) : null}
      </View>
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
});
