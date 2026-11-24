import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView } from 'react-native';
import { AnimatedSheet } from '../../../components';
import { getProvinceById } from '../../../data/provinces';
import {
  deleteTrip,
  setTripCompleted,
  setTripVisibility,
} from '../../../services/tripService';
import type { Trip } from '../../../types/trip';
import { Card } from '../../../ui/Card';
import { PillButton } from '../../../ui/PillButton';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, HIT, R, S } from '../../../ui/tokens';
import { getFirestoreErrorMessage } from '../../../utils/firestoreErrors';
import { formatTripRange } from '../../../utils/tripDates';
import { MenuRow } from './MenuRow';
import { feedback } from '../../../feedback/feedback';

type TripActionSheetProps = {
  /** Chuyến đi đang thao tác; `null` thì đóng bảng. */
  trip: Trip | null;
  /** Chiều cao bảng, thường là một nửa chiều cao màn hình chứa nó. */
  height: number;
  onClose: () => void;
  /** Có thì hiện dòng "Xem lịch trình" (danh sách chuyến đi cần, màn lịch trình thì không). */
  onViewItinerary?: () => void;
  onEdit: () => void;
  onPublish: () => void;
  /** Gọi sau khi xoá xong, để màn đang mở chuyến đó tự thoát. */
  onDeleted?: () => void;
};

/**
 * Menu thao tác với một chuyến đi: xem, sửa, đánh dấu hoàn thành, đăng/gỡ cộng đồng, xoá (có xác nhận).
 * Đặt trong View cha có `flex: 1` (xem `AnimatedSheet`).
 */
export function TripActionSheet({
  trip,
  height,
  onClose,
  onViewItinerary,
  onEdit,
  onPublish,
  onDeleted,
}: TripActionSheetProps) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!trip) setIsConfirmingDelete(false);
  }, [trip]);

  const run = async (action: () => Promise<void>, then?: () => void) => {
    try {
      await action();
      then?.();
    } catch (error) {
      feedback.error('Không thực hiện được', getFirestoreErrorMessage(error));
    }
  };

  const closeThen = (action: () => void) => () => {
    onClose();
    action();
  };

  const renderConfirm = (current: Trip) => (
    <Card style={{ padding: S.lg, gap: S.md, marginTop: S.sm }}>
      <T bold size={F.body} color={C.navy}>
        Xoá chuyến đi "{current.title}"?
      </T>
      <T size={F.small} color={C.muted}>
        Lịch trình và các điểm dừng sẽ bị xoá vĩnh viễn, không khôi phục được.
      </T>
      <X style={{ gap: S.sm }}>
        <PillButton label="Huỷ" onPress={() => setIsConfirmingDelete(false)} />
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onClose();
            run(() => deleteTrip(current.id), onDeleted);
          }}
          style={{
            flex: 1,
            minHeight: HIT,
            borderRadius: R.pill,
            backgroundColor: C.red,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <T bold size={F.small} color={C.white}>
            Xoá
          </T>
        </Pressable>
      </X>
    </Card>
  );

  const renderActions = (current: Trip) => {
    const province = getProvinceById(current.provinceId);
    const isPublic = current.visibility === 'public';
    return (
      <>
        {onViewItinerary ? (
          <MenuRow
            icon="list-outline"
            label="Xem lịch trình"
            onPress={closeThen(onViewItinerary)}
          />
        ) : null}
        {current.completed ? (
          <MenuRow
            icon="refresh-outline"
            label="Bỏ đánh dấu hoàn thành"
            onPress={() => {
              onClose();
              run(() => setTripCompleted(current.id, false));
            }}
          />
        ) : (
          <MenuRow
            icon="checkmark-circle-outline"
            label="Đánh dấu đã hoàn thành"
            note="Chuyến đi đã đi xong"
            onPress={() => {
              onClose();
              run(() => setTripCompleted(current.id, true));
            }}
          />
        )}
        <MenuRow
          icon="create-outline"
          label="Sửa thông tin chuyến đi"
          onPress={closeThen(onEdit)}
        />
        {isPublic ? (
          <MenuRow
            icon="eye-off-outline"
            label="Gỡ khỏi cộng đồng"
            note="Người khác sẽ không thấy lịch trình này nữa"
            onPress={() => {
              onClose();
              run(() => setTripVisibility(current.id, 'private'));
            }}
          />
        ) : (
          <MenuRow
            icon="globe-outline"
            label="Đăng lên cộng đồng"
            note={`Hiện trong "Lịch trình cộng đồng" của ${
              province?.name ?? ''
            }`}
            onPress={closeThen(onPublish)}
          />
        )}
        <MenuRow
          icon="trash-outline"
          label="Xoá chuyến đi"
          danger
          onPress={() => setIsConfirmingDelete(true)}
        />
      </>
    );
  };

  return (
    <AnimatedSheet modal visible={!!trip} height={height} onClose={onClose}>
      {trip ? (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: S.gutter,
            paddingBottom: S.xl,
          }}
        >
          <T bold size={F.h3} color={C.navy} lines={1}>
            {trip.title}
          </T>
          <T size={F.small} color={C.muted} style={{ marginBottom: S.sm }}>
            {formatTripRange(trip.startDate, trip.dayCount)} · {trip.people}{' '}
            người
          </T>
          {isConfirmingDelete ? renderConfirm(trip) : renderActions(trip)}
        </ScrollView>
      ) : null}
    </AnimatedSheet>
  );
}
