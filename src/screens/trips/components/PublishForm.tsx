import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { PlaceImage } from '../../../components';
import { MAX_TIPS, getBudgetLabel } from '../../../constants/trip';
import { provincePhoto } from '../../../data/provincePhotos';
import { getProvinceById } from '../../../data/provinces';
import { setTripVisibility, updateTrip } from '../../../services/tripService';
import type { Trip, TripDay, TripVisibility } from '../../../types/trip';
import { Card } from '../../../ui/Card';
import { FieldLabel } from '../../../ui/FieldLabel';
import { Ic } from '../../../ui/Ic';
import { PillButton } from '../../../ui/PillButton';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S, fieldBox, shadow } from '../../../ui/tokens';
import { showComingSoon } from '../../../utils/comingSoon';
import { getFirestoreErrorMessage } from '../../../utils/firestoreErrors';
import { formatMoney } from '../../../utils/money';
import { formatTripRange } from '../../../utils/tripDates';
import { PublishChecklist } from './PublishChecklist';
import { VisibilityOption } from './VisibilityOption';
import { feedback } from '../../../feedback/feedback';

type PublishFormProps = {
  trip: Trip;
  days: TripDay[];
  /**
   * Chế độ chọn sẵn khi mở màn. Vào từ "Đăng lên cộng đồng" thì chọn sẵn "Công khai";
   * trong luồng tạo chuyến đi thì giữ chế độ hiện tại (mặc định riêng tư).
   */
  defaultVisibility: TripVisibility;
  onBack: () => void;
  /** Gọi sau khi lưu xong. */
  onDone: () => void;
};

const textAreaStyle = {
  ...fieldBox,
  paddingTop: S.md,
  textAlignVertical: 'top' as const,
  fontSize: F.body,
  color: C.text,
};

/** Nội dung bước "Hoàn thành": chọn riêng tư/công khai, viết giới thiệu và kinh nghiệm rồi lưu. */
export function PublishForm({
  trip,
  days,
  defaultVisibility,
  onBack,
  onDone,
}: PublishFormProps) {
  const [visibility, setVisibility] =
    useState<TripVisibility>(defaultVisibility);
  const [description, setDescription] = useState(trip.description);
  const [tipsText, setTipsText] = useState(trip.tips.join('\n'));
  const [isSaving, setIsSaving] = useState(false);

  const province = getProvinceById(trip.provinceId);
  const stopCount = days.reduce((sum, day) => sum + day.stops.length, 0);
  const themedDays = days.filter(day => day.theme.trim()).length;
  const tips = tipsText
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .slice(0, MAX_TIPS);
  const isPublic = visibility === 'public';
  const budget =
    getBudgetLabel(trip.budgetPerPerson) ??
    `~${formatMoney(trip.budgetPerPerson)}`;

  const finish = async () => {
    if (isPublic && stopCount === 0) {
      feedback.warning(
        'Chưa thể đăng',
        'Cần ít nhất một địa điểm để đăng công khai.',
      );
      return;
    }
    setIsSaving(true);
    try {
      await updateTrip(trip.id, { description: description.trim(), tips });
      if (visibility !== trip.visibility) {
        await setTripVisibility(trip.id, visibility);
      }
      onDone();
    } catch (error) {
      feedback.error('Không lưu được', getFirestoreErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const finishLabel = isPublic
    ? trip.visibility === 'public'
      ? 'Cập nhật bài đăng'
      : 'Đăng công khai'
    : trip.visibility === 'public'
    ? 'Chuyển về riêng tư'
    : 'Lưu riêng tư';

  return (
    <>
      <Card style={{ borderRadius: R.card, ...shadow }}>
        <PlaceImage
          photo={province ? provincePhoto(province.name) : undefined}
          showIllustrativeBadge={false}
          style={{ height: 120 }}
        />
        <View style={{ padding: S.lg, gap: 4 }}>
          <T bold size={F.h3} color={C.navy}>
            {trip.title}
          </T>
          <T size={F.small} color={C.muted}>
            {province?.name} · {formatTripRange(trip.startDate, trip.dayCount)}{' '}
            · {trip.people} người · {budget}/người
          </T>
          <T size={F.small} color={C.text}>
            {stopCount} điểm đến trong {days.length} ngày
          </T>
        </View>
      </Card>

      <FieldLabel>Ai xem được chuyến đi này?</FieldLabel>
      <VisibilityOption
        icon="lock-closed-outline"
        title="Riêng tư"
        note='Chỉ mình bạn thấy trong "Chuyến đi của tôi"'
        selected={!isPublic}
        onPress={() => setVisibility('private')}
      />
      <VisibilityOption
        icon="globe-outline"
        title="Công khai"
        note={`Hiện trong Cộng đồng · ${
          province?.name ?? ''
        } để người khác xem và dùng lại`}
        selected={isPublic}
        onPress={() => setVisibility('public')}
      />

      {isPublic ? (
        <>
          <FieldLabel>Giới thiệu</FieldLabel>
          <TextInput
            accessibilityLabel="Giới thiệu"
            value={description}
            onChangeText={setDescription}
            multiline
            maxLength={400}
            placeholder="Chuyến đi này dành cho ai, điểm nổi bật là gì..."
            placeholderTextColor={C.subtle}
            style={[textAreaStyle, { minHeight: 90 }]}
          />

          <FieldLabel>Kinh nghiệm chia sẻ (mỗi dòng một mẹo)</FieldLabel>
          <TextInput
            accessibilityLabel="Kinh nghiệm"
            value={tipsText}
            onChangeText={setTipsText}
            multiline
            placeholder={'Ví dụ:\nNên đi sớm để tránh đông\nMang áo khoác mỏng'}
            placeholderTextColor={C.subtle}
            style={[textAreaStyle, { minHeight: 110 }]}
          />
          <T size={F.caption} color={C.muted} style={{ marginTop: 4 }}>
            Tối đa {MAX_TIPS} mẹo. Chủ đề từng ngày sửa trong màn Lịch trình.
          </T>

          <PublishChecklist
            items={[
              {
                done: stopCount > 0,
                required: true,
                text: `Có địa điểm (${stopCount})`,
              },
              {
                done: description.trim().length > 0,
                text: 'Có phần giới thiệu',
              },
              {
                done: themedDays === days.length,
                text: `Có chủ đề cho mỗi ngày (${themedDays}/${days.length})`,
              },
              { done: tips.length > 0, text: 'Có kinh nghiệm chia sẻ' },
            ]}
          />
        </>
      ) : null}

      <X style={{ gap: S.sm, marginTop: S.lg }}>
        <PillButton icon="chevron-back" label="Quay lại" onPress={onBack} />
        <PillButton
          icon="eye-outline"
          label="Xem trước"
          onPress={() => showComingSoon('Xem trước bài đăng')}
        />
      </X>
      <Pressable
        accessibilityRole="button"
        disabled={isSaving}
        onPress={finish}
        style={({ pressed }) => ({
          marginTop: S.md,
          minHeight: 54,
          borderRadius: R.pill,
          backgroundColor: C.coral,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: S.sm,
          opacity: isSaving ? 0.6 : pressed ? 0.85 : 1,
          ...shadow,
        })}
      >
        <Ic
          name={isPublic ? 'globe-outline' : 'lock-closed-outline'}
          size={20}
          color={C.white}
        />
        <T bold size={F.title} color={C.white}>
          {finishLabel}
        </T>
      </Pressable>
    </>
  );
}
