import React, { useEffect, useState } from 'react';
import { Keyboard, Pressable, ScrollView, TextInput, View } from 'react-native';
import { AnimatedSheet, PlaceImage } from '../../../components';
import { photoCredit } from '../../../data/illustrations';
import type { TripStop } from '../../../types/trip';
import { Circle } from '../../../ui/Circle';
import { Ic } from '../../../ui/Ic';
import { PillButton } from '../../../ui/PillButton';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, HIT, R, S, fieldBox } from '../../../ui/tokens';
import {
  formatDuration,
  isValidTime,
  normalizeTime,
} from '../../../utils/tripStops';
import { feedback } from '../../../feedback/feedback';

const DURATION_STEP_MIN = 30;
const MIN_DURATION_MIN = 30;
const MAX_DURATION_MIN = 600;

type StopEditSheetProps = {
  /** Điểm dừng đang sửa; `null` thì đóng bảng. */
  stop: TripStop | null;
  /** Chiều cao bảng, thường là 66% chiều cao màn hình chứa nó. */
  height: number;
  onClose: () => void;
  onSave: (stop: TripStop) => void;
  /** -1: lên trước, 1: xuống sau. */
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
};

const inputStyle = {
  ...fieldBox,
  marginTop: 6,
  fontSize: F.body,
  color: C.text,
};

/**
 * Bảng sửa một điểm dừng: giờ đến, chi phí, thời lượng, ghi chú; đổi thứ tự hoặc xoá.
 * Đặt trong View cha có `flex: 1` (xem `AnimatedSheet`).
 */
export function StopEditSheet({
  stop,
  height,
  onClose,
  onSave,
  onMove,
  onRemove,
}: StopEditSheetProps) {
  const [time, setTime] = useState('');
  const [costText, setCostText] = useState('');
  const [duration, setDuration] = useState(60);
  const [note, setNote] = useState('');

  // Nạp lại các ô mỗi khi mở một điểm dừng khác.
  useEffect(() => {
    if (!stop) return;
    setTime(stop.time);
    setCostText(stop.cost ? String(stop.cost) : '');
    setDuration(stop.durationMin);
    setNote(stop.note);
  }, [stop]);

  const close = () => {
    Keyboard.dismiss();
    onClose();
  };

  const handleSave = () => {
    if (!stop) return;
    if (!isValidTime(time)) {
      feedback.warning('Giờ chưa hợp lệ', 'Nhập giờ dạng 08:30.');
      return;
    }
    onSave({
      ...stop,
      time: normalizeTime(time),
      durationMin: duration,
      cost: Number(costText.replace(/[.,\s]/g, '')) || 0,
      note,
    });
  };

  return (
    <AnimatedSheet modal visible={!!stop} height={height} onClose={close}>
      {stop ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: S.gutter,
            paddingBottom: S.xl,
          }}
        >
          <X style={{ gap: S.md, marginBottom: S.md }}>
            <PlaceImage
              photo={stop.photo}
              showIllustrativeBadge={false}
              style={{ width: 52, height: 52, borderRadius: 12 }}
            />
            <View style={{ flex: 1 }}>
              <T bold size={F.title} color={C.navy} lines={2}>
                {stop.name}
              </T>
              <T size={F.caption} color={C.muted} lines={1}>
                {photoCredit(stop.photo)}
              </T>
            </View>
            <Circle name="close" small label="Đóng" onPress={close} />
          </X>
          <X style={{ gap: S.md }}>
            <View style={{ flex: 1 }}>
              <T bold size={F.small} color={C.muted}>
                GIỜ ĐẾN
              </T>
              <TextInput
                accessibilityLabel="Giờ đến"
                value={time}
                onChangeText={setTime}
                placeholder="08:30"
                placeholderTextColor={C.subtle}
                keyboardType="numbers-and-punctuation"
                style={inputStyle}
              />
            </View>
            <View style={{ flex: 1 }}>
              <T bold size={F.small} color={C.muted}>
                CHI PHÍ / NGƯỜI (VND)
              </T>
              <TextInput
                accessibilityLabel="Chi phí mỗi người"
                value={costText}
                onChangeText={setCostText}
                placeholder="0"
                placeholderTextColor={C.subtle}
                keyboardType="numeric"
                style={inputStyle}
              />
            </View>
          </X>
          <T bold size={F.small} color={C.muted} style={{ marginTop: S.md }}>
            THỜI LƯỢNG
          </T>
          <X style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <Circle
              name="remove"
              small
              label="Bớt 30 phút"
              onPress={() =>
                setDuration(v =>
                  Math.max(MIN_DURATION_MIN, v - DURATION_STEP_MIN),
                )
              }
            />
            <T bold size={F.title} color={C.navy}>
              {formatDuration(duration)}
            </T>
            <Circle
              name="add"
              small
              label="Thêm 30 phút"
              onPress={() =>
                setDuration(v =>
                  Math.min(MAX_DURATION_MIN, v + DURATION_STEP_MIN),
                )
              }
            />
          </X>
          <T bold size={F.small} color={C.muted} style={{ marginTop: S.md }}>
            GHI CHÚ
          </T>
          <TextInput
            accessibilityLabel="Ghi chú"
            value={note}
            onChangeText={setNote}
            placeholder="Ví dụ: Ăn sáng, ngắm đồi thông"
            placeholderTextColor={C.subtle}
            style={inputStyle}
          />
          <X style={{ gap: S.sm, marginTop: S.lg }}>
            <PillButton
              icon="arrow-up"
              label="Lên trước"
              onPress={() => onMove(-1)}
            />
            <PillButton
              icon="arrow-down"
              label="Xuống sau"
              onPress={() => onMove(1)}
            />
          </X>
          <X style={{ gap: S.sm, marginTop: S.sm }}>
            <Pressable
              accessibilityRole="button"
              onPress={onRemove}
              style={{
                flex: 1,
                minHeight: HIT,
                borderRadius: R.pill,
                borderWidth: 1.3,
                borderColor: C.red,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 6,
              }}
            >
              <Ic name="trash-outline" size={16} color={C.red} />
              <T bold size={F.small} color={C.red}>
                Xoá
              </T>
            </Pressable>
            <PillButton
              primary
              icon="checkmark"
              label="Lưu"
              onPress={handleSave}
            />
          </X>
        </ScrollView>
      ) : null}
    </AnimatedSheet>
  );
}
