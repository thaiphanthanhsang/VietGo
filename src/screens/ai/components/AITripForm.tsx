import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ProvincePickerModal, TextField } from '../../../components';
import { getProvinceById } from '../../../data/provinces';
import type { AITripRequest } from '../../../types/ai';
import { Btn } from '../../../ui/Btn';
import { T } from '../../../ui/T';
import { C, S } from '../../../ui/tokens';
import {
  addDays,
  formatDMY,
  parseDMY,
  toIsoDate,
} from '../../../utils/tripDates';
import { PeopleStepper } from '../../trips/components/PeopleStepper';
import { PurposeChips } from '../../trips/components/PurposeChips';

type Props = {
  busy: boolean;
  error: string;
  onSubmit: (request: AITripRequest) => void;
  initialRequest?: AITripRequest | null;
};
export function AITripForm({ busy, error, onSubmit, initialRequest }: Props) {
  const [provinceId, setProvinceId] = useState(
    initialRequest?.provinceId ?? '',
  );
  const [picker, setPicker] = useState(false);
  const [date, setDate] = useState(
    initialRequest
      ? initialRequest.startDate.split('-').reverse().join('/')
      : formatDMY(addDays(new Date(), 14)),
  );
  const [days, setDays] = useState(String(initialRequest?.dayCount ?? 3));
  const [people, setPeople] = useState(initialRequest?.people ?? 2);
  const [budget, setBudget] = useState(
    String(initialRequest?.budgetPerPerson ?? 1500000),
  );
  const [purposes, setPurposes] = useState<string[]>(
    initialRequest?.purposes ?? [],
  );
  const submit = () => {
    const start = parseDMY(date);
    onSubmit({
      provinceId,
      startDate: start ? toIsoDate(start) : '',
      dayCount: Number(days),
      people,
      budgetPerPerson: Number(budget),
      purposes,
    });
  };
  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <T color={C.muted}>
          Chọn điểm đến và sở thích. AI sẽ sắp xếp địa điểm thật quanh trung tâm
          tỉnh (khoảng 30 km). Chi phí là ước tính, tính theo mỗi người.
        </T>
        <View pointerEvents={busy ? 'none' : 'auto'} style={styles.fields}>
          <T bold>Điểm đến</T>
          <Btn
            label={getProvinceById(provinceId)?.name ?? 'Chọn tỉnh/thành'}
            light
            onPress={() => setPicker(true)}
          />
          <TextField
            label="Ngày đi (dd/mm/yyyy)"
            value={date}
            onChangeText={setDate}
            maxLength={10}
            keyboardType="numbers-and-punctuation"
          />
          <TextField
            label="Số ngày (1–7)"
            value={days}
            onChangeText={setDays}
            maxLength={1}
            keyboardType="number-pad"
          />
          <T bold>Số người</T>
          <PeopleStepper value={people} onChange={setPeople} />
          <TextField
            label="Ngân sách cả chuyến / người (VND)"
            value={budget}
            onChangeText={setBudget}
            maxLength={9}
            keyboardType="number-pad"
          />
          <T bold>Sở thích</T>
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
        {error ? <T color={C.red}>{error}</T> : null}
        <Btn
          label={
            busy
              ? 'Đang tìm địa điểm và tạo lịch…'
              : error
              ? 'Thử tạo lại bằng AI'
              : 'Tạo bản xem trước bằng AI'
          }
          icon="sparkles"
          disabled={busy}
          onPress={submit}
        />
        <T color={C.muted}>
          Chỉ thông tin biểu mẫu và địa điểm công khai được gửi tới Gemini.
          Chuyến đi chỉ được lưu sau khi bạn xác nhận.
        </T>
      </ScrollView>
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
  content: { padding: S.gutter, gap: S.lg },
  fields: { gap: S.md },
});
