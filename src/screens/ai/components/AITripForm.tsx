import React, { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  Keyboard,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { ProvincePickerModal } from '../../../components';
import { getProvinceById } from '../../../data/provinces';
import type { AITripRequest } from '../../../types/ai';
import { Btn } from '../../../ui/Btn';
import { T } from '../../../ui/T';
import { C, F, R, S, fieldBox } from '../../../ui/tokens';
import {
  addDays,
  formatDaysLabel,
  formatTripRange,
  parseIsoDate,
  toIsoDate,
} from '../../../utils/tripDates';
import { BUDGET_OPTIONS } from '../../../constants/trip';
import { AI_MAX_DAYS } from '../../../constants/ai';
import { FieldLabel } from '../../../ui/FieldLabel';
import { Chip } from '../../../ui/Chip';
import { ChipScroll } from '../../../ui/ChipScroll';
import { SelectBox } from '../../trips/components/SelectBox';
import { TripDatesSheet } from '../../trips/components/TripDatesSheet';
import { AIThinking } from './AIThinking';
import { ChatbotMascot } from './ChatbotMascot';
import { PeopleStepper } from '../../trips/components/PeopleStepper';
import { PurposeChips } from '../../trips/components/PurposeChips';

type Props = {
  busy: boolean;
  error: string;
  onSubmit: (request: AITripRequest) => void;
  initialRequest?: AITripRequest | null;
};
export function AITripForm({ busy, error, onSubmit, initialRequest }: Props) {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    if (busy) scroll.current?.scrollTo({ y: 0, animated: true });
  }, [busy]);
  const { height } = useWindowDimensions();
  const [datesVisible, setDatesVisible] = useState(false);
  const [provinceId, setProvinceId] = useState(
    initialRequest?.provinceId ?? '',
  );
  const [picker, setPicker] = useState(false);
  const [start, setStart] = useState(
    initialRequest
      ? parseIsoDate(initialRequest.startDate)
      : addDays(new Date(), 14),
  );
  const [days, setDays] = useState(initialRequest?.dayCount ?? 3);
  const [people, setPeople] = useState(initialRequest?.people ?? 2);
  const [budget, setBudget] = useState(
    String(initialRequest?.budgetPerPerson ?? 1500000),
  );
  const [purposes, setPurposes] = useState<string[]>(
    initialRequest?.purposes ?? [],
  );
  const submit = () => {
    Keyboard.dismiss();
    onSubmit({
      provinceId,
      startDate: toIsoDate(start),
      dayCount: days,
      people,
      budgetPerPerson: Number(budget),
      purposes,
    });
  };
  return (
    <>
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <T bold size={F.h1} color={C.navy}>
          Chuyến đi theo cách của bạn
        </T>
        <T color={C.muted}>
          Chọn điều bạn thích, VietGo gợi ý lịch trình. Bạn quyết định từng điểm
          dừng trước khi lưu.
        </T>
        {busy ? <AIThinking planner /> : null}
        <View
          pointerEvents={busy ? 'none' : 'auto'}
          accessibilityElementsHidden={busy}
          importantForAccessibility={busy ? 'no-hide-descendants' : 'auto'}
        >
          <FieldLabel>Điểm đến</FieldLabel>
          <SelectBox
            icon="location"
            accessibilityLabel="Chọn điểm đến"
            onPress={() => setPicker(true)}
          >
            <T size={F.body} color={provinceId ? C.text : C.subtle}>
              {getProvinceById(provinceId)?.name ?? 'Chọn tỉnh/thành'}
            </T>
          </SelectBox>
          <FieldLabel>Thời gian</FieldLabel>
          <SelectBox
            icon="calendar-outline"
            accessibilityLabel="Chọn thời gian"
            onPress={() => setDatesVisible(true)}
          >
            <T bold size={F.body} color={C.navy}>
              {formatDaysLabel(days)}
            </T>
            <T size={F.small} color={C.muted}>
              {formatTripRange(toIsoDate(start), days)}
            </T>
          </SelectBox>
          <T size={F.caption} color={C.muted} style={styles.note}>
            Lịch trình AI hỗ trợ từ 1 đến {AI_MAX_DAYS} ngày.
          </T>
          <FieldLabel>Số người</FieldLabel>
          <PeopleStepper value={people} onChange={setPeople} />
          <FieldLabel>Ngân sách cả chuyến (mỗi người)</FieldLabel>
          <ChipScroll>
            {BUDGET_OPTIONS.map(option => (
              <Chip
                key={option.value}
                label={option.label}
                active={Number(budget) === option.value}
                onPress={() => setBudget(String(option.value))}
              />
            ))}
          </ChipScroll>
          <View style={styles.budget}>
            <TextInput
              accessibilityLabel="Ngân sách mỗi người"
              value={budget}
              onChangeText={setBudget}
              maxLength={9}
              keyboardType="number-pad"
              style={styles.input}
            />
            <T size={F.body} color={C.muted}>
              VND / người
            </T>
          </View>
          <FieldLabel>Mục đích chuyến đi</FieldLabel>
          <PurposeChips
            selected={purposes}
            onToggle={key =>
              setPurposes(current =>
                current.includes(key)
                  ? current.filter(p => p !== key)
                  : [...current, key],
              )
            }
          />
        </View>
        {error ? (
          <View style={styles.errorRow}>
            <ChatbotMascot state="sorry" size={64} />
            <T color={C.red} style={styles.errorText}>
              {error}
            </T>
          </View>
        ) : null}
        <Btn
          label={
            busy
              ? 'Đang tìm địa điểm và tạo lịch…'
              : error
              ? 'Thử tạo lại bằng AI'
              : 'Tạo bản xem trước bằng AI'
          }
          icon="sparkles"
          style={styles.submit}
          disabled={busy}
          onPress={submit}
        />
        <T color={C.muted}>
          Chỉ thông tin biểu mẫu và địa điểm công khai được gửi tới Gemini.
          Chuyến đi chỉ được lưu sau khi bạn xác nhận.
        </T>
      </ScrollView>
      <TripDatesSheet
        visible={datesVisible}
        height={Math.round(height * 0.58)}
        onClose={() => setDatesVisible(false)}
        start={start}
        dayCount={days}
        onChangeStart={setStart}
        onChangeDayCount={value => setDays(Math.min(AI_MAX_DAYS, value))}
      />
      <ProvincePickerModal
        visible={picker}
        selectedId={provinceId}
        onClose={() => setPicker(false)}
        onSelect={province => {
          setProvinceId(province.id);
          setPicker(false);
        }}
      />
    </>
  );
}
const styles = StyleSheet.create({
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  errorText: { flex: 1 },
  content: { padding: S.gutter, gap: S.lg },
  note: { marginTop: S.sm },
  budget: { ...fieldBox, marginTop: S.md },
  input: { flex: 1, color: C.text, fontSize: F.body },
  submit: { backgroundColor: C.coral, borderRadius: R.pill, marginTop: S.sm },
});
