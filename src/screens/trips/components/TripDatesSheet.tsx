import React, { useState } from 'react';
import { Keyboard, ScrollView, TextInput, View } from 'react-native';
import { AnimatedSheet } from '../../../components';
import { MAX_TRIP_DAYS, MIN_TRIP_DAYS } from '../../../constants/trip';
import { Btn } from '../../../ui/Btn';
import { Card } from '../../../ui/Card';
import { Circle } from '../../../ui/Circle';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S, fieldBox } from '../../../ui/tokens';
import {
  addDays,
  formatDMY,
  formatDaysLabel,
  parseDMY,
} from '../../../utils/tripDates';

type TripDatesSheetProps = {
  visible: boolean;
  height: number;
  onClose: () => void;
  start: Date;
  dayCount: number;
  onChangeStart: (start: Date) => void;
  onChangeDayCount: (dayCount: number) => void;
  /** Rút ngắn dưới mức này sẽ cắt mất ngày đang có địa điểm: hiện cảnh báo. */
  warnBelowDayCount?: number;
};

/** Bảng "Thời gian": chọn ngày đi (gõ hoặc lùi/tiến từng ngày) và số ngày. */
export function TripDatesSheet({
  visible,
  height,
  onClose,
  start,
  dayCount,
  onChangeStart,
  onChangeDayCount,
  warnBelowDayCount = 0,
}: TripDatesSheetProps) {
  const [dateText, setDateText] = useState(formatDMY(start));
  const end = addDays(start, dayCount - 1);

  const close = () => {
    Keyboard.dismiss();
    onClose();
  };
  const shiftStart = (days: number) => {
    const next = addDays(start, days);
    onChangeStart(next);
    setDateText(formatDMY(next));
  };
  const handleDateText = (text: string) => {
    setDateText(text);
    const parsed = parseDMY(text);
    if (parsed) onChangeStart(parsed);
  };

  return (
    <AnimatedSheet modal visible={visible} height={height} onClose={close}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: S.xl,
        }}
      >
        <X style={{ marginBottom: S.md }}>
          <T bold size={F.h3} color={C.navy} style={{ flex: 1 }}>
            Thời gian
          </T>
          <Circle name="close" small label="Đóng" onPress={close} />
        </X>
        <T bold size={F.small} color={C.muted}>
          NGÀY ĐI
        </T>
        <X style={{ gap: S.sm, marginTop: S.sm }}>
          <Circle
            name="chevron-back"
            small
            label="Lùi một ngày"
            onPress={() => shiftStart(-1)}
          />
          <View style={[fieldBox, { flex: 1, minHeight: 46 }]}>
            <Ic name="calendar-outline" size={18} color={C.primary} />
            <TextInput
              accessibilityLabel="Ngày đi (dd/mm/yyyy)"
              value={dateText}
              onChangeText={handleDateText}
              placeholder="dd/mm/yyyy"
              placeholderTextColor={C.subtle}
              keyboardType="numbers-and-punctuation"
              style={{ flex: 1, fontSize: F.body, color: C.text }}
            />
          </View>
          <Circle
            name="chevron-forward"
            small
            label="Tiến một ngày"
            onPress={() => shiftStart(1)}
          />
        </X>
        {!parseDMY(dateText) ? (
          <T size={F.caption} color={C.red} style={{ marginTop: 4 }}>
            Ngày chưa hợp lệ, đang giữ {formatDMY(start)}
          </T>
        ) : null}
        <T bold size={F.small} color={C.muted} style={{ marginTop: S.lg }}>
          SỐ NGÀY
        </T>
        <X style={{ justifyContent: 'space-between', marginTop: S.sm }}>
          <Circle
            name="remove"
            small
            label="Bớt một ngày"
            onPress={() =>
              onChangeDayCount(Math.max(MIN_TRIP_DAYS, dayCount - 1))
            }
          />
          <T bold size={F.h3} color={C.navy}>
            {formatDaysLabel(dayCount)}
          </T>
          <Circle
            name="add"
            small
            label="Thêm một ngày"
            onPress={() =>
              onChangeDayCount(Math.min(MAX_TRIP_DAYS, dayCount + 1))
            }
          />
        </X>
        <Card
          style={{
            padding: S.md,
            marginTop: S.lg,
            flexDirection: 'row',
            alignItems: 'center',
            gap: S.sm,
          }}
        >
          <Ic name="time-outline" size={18} color={C.primary} />
          <T size={F.body} color={C.navy}>
            {formatDMY(start)} → {formatDMY(end)}
          </T>
        </Card>
        {dayCount < warnBelowDayCount ? (
          <T size={F.caption} color={C.orange} style={{ marginTop: S.sm }}>
            Rút ngắn sẽ bỏ các điểm dừng ở ngày bị cắt khi lưu.
          </T>
        ) : null}
        <Btn label="Xong" style={{ marginTop: S.lg }} onPress={close} />
      </ScrollView>
    </AnimatedSheet>
  );
}
