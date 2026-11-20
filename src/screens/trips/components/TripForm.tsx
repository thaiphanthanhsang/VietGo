import React, { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { ProvincePickerModal } from '../../../components';
import { BUDGET_OPTIONS } from '../../../constants/trip';
import { getProvinceById } from '../../../data/provinces';
import type { Trip, TripInput } from '../../../types/trip';
import { Chip } from '../../../ui/Chip';
import { ChipScroll } from '../../../ui/ChipScroll';
import { FieldLabel } from '../../../ui/FieldLabel';
import { Ic } from '../../../ui/Ic';
import { Steps } from '../../../ui/Steps';
import { T } from '../../../ui/T';
import { C, F, R, S, fieldBox, shadow } from '../../../ui/tokens';
import {
  addDays,
  formatDMY,
  formatDaysLabel,
  formatTripRange,
  parseIsoDate,
  toIsoDate,
} from '../../../utils/tripDates';
import { useTabBarSpace } from '../../../navigation/tabBarLayout';
import { PeopleStepper } from './PeopleStepper';
import { PurposeChips } from './PurposeChips';
import { SelectBox } from './SelectBox';
import { TripDatesSheet } from './TripDatesSheet';

/** Ngày đi gợi ý khi tạo mới: sau hôm nay bấy nhiêu ngày. */
const DEFAULT_LEAD_DAYS = 14;
const DEFAULT_DAY_COUNT = 3;
const DEFAULT_PEOPLE = 2;
const MAX_DESCRIPTION_LENGTH = 400;

type Sheet = 'province' | 'dates' | null;
type FormErrors = { title?: string; province?: string };

type TripFormProps = {
  /** Có thì form ở chế độ sửa và điền sẵn từ chuyến đi này. */
  initialTrip?: Trip;
  /** Điểm đến điền sẵn khi tạo mới (ví dụ từ màn chi tiết tỉnh). */
  defaultProvinceId?: string | null;
  /** Hiện thanh 3 bước ở đầu form (luồng tạo mới). */
  showSteps: boolean;
  submitLabel: string;
  /** Chiều cao màn hình chứa form, để tính chiều cao các bảng trượt. */
  screenHeight: number;
  /** Số ngày lớn nhất đang có địa điểm; rút ngắn dưới mức này sẽ cảnh báo. */
  lastStopDayNumber?: number;
  isSubmitting: boolean;
  submitError: string;
  onSubmit: (input: TripInput) => void;
};

/**
 * Biểu mẫu thông tin chung của chuyến đi, dùng cho cả tạo mới và sửa.
 * Trả về phần cuộn của form cùng các bảng trượt; đặt trong View cha có `flex: 1`.
 */
export function TripForm({
  initialTrip,
  defaultProvinceId = null,
  showSteps,
  submitLabel,
  screenHeight,
  lastStopDayNumber = 0,
  isSubmitting,
  submitError,
  onSubmit,
}: TripFormProps) {
  const [title, setTitle] = useState(initialTrip?.title ?? '');
  const [provinceId, setProvinceId] = useState<string | null>(
    initialTrip?.provinceId ?? defaultProvinceId,
  );
  const [start, setStart] = useState<Date>(
    initialTrip
      ? parseIsoDate(initialTrip.startDate)
      : addDays(new Date(), DEFAULT_LEAD_DAYS),
  );
  const [dayCount, setDayCount] = useState(
    initialTrip?.dayCount ?? DEFAULT_DAY_COUNT,
  );
  const [people, setPeople] = useState(initialTrip?.people ?? DEFAULT_PEOPLE);
  const [budget, setBudget] = useState(
    initialTrip?.budgetPerPerson ?? BUDGET_OPTIONS[1].value,
  );
  const [purposes, setPurposes] = useState<string[]>(
    initialTrip?.purposes ?? [],
  );
  const [description, setDescription] = useState(
    initialTrip?.description ?? '',
  );
  const [sheet, setSheet] = useState<Sheet>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const province = provinceId ? getProvinceById(provinceId) : undefined;
  const tabBarSpace = useTabBarSpace();

  const togglePurpose = (key: string) =>
    setPurposes(current =>
      current.includes(key)
        ? current.filter(k => k !== key)
        : [...current, key],
    );

  const handleSubmit = () => {
    const nextErrors: FormErrors = {};
    if (!title.trim()) nextErrors.title = 'Hãy đặt tên chuyến đi';
    if (!provinceId) nextErrors.province = 'Hãy chọn điểm đến';
    setErrors(nextErrors);
    if (nextErrors.title || nextErrors.province || !provinceId) return;

    onSubmit({
      title: title.trim(),
      provinceId,
      startDate: toIsoDate(start),
      dayCount,
      people,
      budgetPerPerson: budget,
      purposes,
      description: description.trim(),
      tips: initialTrip?.tips ?? [],
    });
  };

  const errorBorder = { borderWidth: 1, borderColor: C.red };

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: tabBarSpace + S.lg,
        }}
      >
        {showSteps ? <Steps current={1} /> : null}

        <FieldLabel>Tên chuyến đi</FieldLabel>
        <View style={[fieldBox, errors.title ? errorBorder : null]}>
          <TextInput
            accessibilityLabel="Tên chuyến đi"
            value={title}
            onChangeText={setTitle}
            placeholder="Ví dụ: Đà Lạt cuối tuần chill"
            placeholderTextColor={C.subtle}
            style={{ flex: 1, fontSize: F.body, color: C.text }}
          />
          {title ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Xoá tên"
              onPress={() => setTitle('')}
              hitSlop={10}
            >
              <Ic name="close" size={18} color={C.muted} />
            </Pressable>
          ) : null}
        </View>
        {errors.title ? (
          <T size={F.caption} color={C.red} style={{ marginTop: 4 }}>
            {errors.title}
          </T>
        ) : null}

        <FieldLabel>Điểm đến</FieldLabel>
        <SelectBox
          icon="location"
          accessibilityLabel="Chọn điểm đến"
          hasError={!!errors.province}
          onPress={() => setSheet('province')}
        >
          <T size={F.body} color={province ? C.text : C.subtle}>
            {province
              ? province.city && province.city !== province.name
                ? `${province.city}, ${province.name}`
                : province.name
              : 'Chọn tỉnh/thành'}
          </T>
        </SelectBox>
        {errors.province ? (
          <T size={F.caption} color={C.red} style={{ marginTop: 4 }}>
            {errors.province}
          </T>
        ) : null}

        <FieldLabel>Thời gian</FieldLabel>
        <SelectBox
          icon="calendar-outline"
          accessibilityLabel="Chọn thời gian"
          style={{ minHeight: 60 }}
          onPress={() => setSheet('dates')}
        >
          <T bold size={F.body} color={C.navy}>
            {formatDaysLabel(dayCount)}
          </T>
          <T size={F.small} color={C.muted}>
            {formatTripRange(toIsoDate(start), dayCount)}
          </T>
        </SelectBox>

        <FieldLabel>Số người</FieldLabel>
        <PeopleStepper value={people} onChange={setPeople} />

        <FieldLabel>Ngân sách (mỗi người)</FieldLabel>
        <ChipScroll>
          {BUDGET_OPTIONS.map(option => (
            <Chip
              key={option.value}
              label={option.label}
              active={budget === option.value}
              onPress={() => setBudget(option.value)}
            />
          ))}
        </ChipScroll>

        <FieldLabel>Mục đích chuyến đi</FieldLabel>
        <PurposeChips selected={purposes} onToggle={togglePurpose} />

        <FieldLabel>
          Giới thiệu chuyến đi (hiện trên bài đăng cộng đồng)
        </FieldLabel>
        <TextInput
          accessibilityLabel="Giới thiệu chuyến đi"
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={MAX_DESCRIPTION_LENGTH}
          placeholder="Chuyến đi này dành cho ai, điểm nổi bật là gì..."
          placeholderTextColor={C.subtle}
          style={[
            fieldBox,
            {
              minHeight: 90,
              paddingTop: S.md,
              textAlignVertical: 'top',
              fontSize: F.body,
              color: C.text,
            },
          ]}
        />
        <T
          size={F.caption}
          color={C.muted}
          style={{ textAlign: 'right', marginTop: 2 }}
        >
          {description.length}/{MAX_DESCRIPTION_LENGTH}
        </T>

        {submitError ? (
          <T size={F.small} color={C.red} style={{ marginTop: S.md }}>
            {submitError}
          </T>
        ) : null}
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={handleSubmit}
          style={({ pressed }) => ({
            marginTop: S.xl,
            minHeight: 54,
            borderRadius: R.pill,
            backgroundColor: C.coral,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: S.sm,
            opacity: isSubmitting ? 0.6 : pressed ? 0.85 : 1,
            ...shadow,
          })}
        >
          <T bold size={F.title} color={C.white}>
            {submitLabel}
          </T>
          {showSteps ? (
            <Ic name="arrow-forward" size={20} color={C.white} />
          ) : null}
        </Pressable>
      </ScrollView>

      <ProvincePickerModal
        visible={sheet === 'province'}
        height={Math.round(screenHeight * 0.7)}
        selectedId={provinceId}
        onClose={() => setSheet(null)}
        onSelect={selected => {
          setProvinceId(selected.id);
          setErrors(current => ({ ...current, province: undefined }));
        }}
      />
      <TripDatesSheet
        visible={sheet === 'dates'}
        height={Math.round(screenHeight * 0.52)}
        onClose={() => setSheet(null)}
        start={start}
        dayCount={dayCount}
        onChangeStart={setStart}
        onChangeDayCount={setDayCount}
        warnBelowDayCount={lastStopDayNumber}
      />
    </>
  );
}
