import React, { useState } from 'react';
import { View } from 'react-native';
import { photoCredit } from '../../../data/illustrations';
import type { TripDay } from '../../../types/trip';
import { Chip } from '../../../ui/Chip';
import { ChipScroll } from '../../../ui/ChipScroll';
import { Empty } from '../../../ui/Empty';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S } from '../../../ui/tokens';
import { PlanStopCard } from './PlanStopCard';

/** Tab "Lịch trình": chọn ngày, xem chủ đề và các điểm dừng theo giờ trên đường thời gian. */
export function PlanScheduleTab({
  days,
  isOwn,
}: {
  days: TripDay[];
  isOwn: boolean;
}) {
  const [dayIndex, setDayIndex] = useState(0);
  const index = Math.max(0, Math.min(dayIndex, days.length - 1));
  const selected = days[index];

  return (
    <View style={{ marginTop: S.md }}>
      {days.length > 1 ? (
        <ChipScroll>
          {days.map((day, i) => (
            <Chip
              key={day.dayNumber}
              label={`Ngày ${day.dayNumber}`}
              active={index === i}
              onPress={() => setDayIndex(i)}
            />
          ))}
        </ChipScroll>
      ) : null}
      <X style={{ gap: S.sm, marginTop: S.md, marginBottom: S.md }}>
        <View
          style={{
            backgroundColor: C.primary,
            borderRadius: R.pill,
            paddingHorizontal: S.lg,
            paddingVertical: 6,
          }}
        >
          <T bold size={F.small} color={C.white}>
            Ngày {selected?.dayNumber ?? index + 1}
          </T>
        </View>
        <T bold size={F.title} color={C.navy} lines={1} style={{ flex: 1 }}>
          {selected?.theme || `${selected?.stops.length ?? 0} điểm dừng`}
        </T>
      </X>
      {selected?.stops.length ? (
        selected.stops.map((stop, i) => (
          <View key={stop.id} style={{ flexDirection: 'row', gap: S.sm }}>
            <T
              bold
              size={F.small}
              color={C.navy}
              style={{ width: 44, marginTop: 30 }}
            >
              {stop.time}
            </T>
            <View style={{ width: 14, alignItems: 'center' }}>
              <View
                style={{
                  width: 2,
                  height: 30,
                  backgroundColor: i === 0 ? 'transparent' : C.aqua,
                }}
              />
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: C.primary,
                  borderWidth: 2,
                  borderColor: C.white,
                }}
              />
              <View
                style={{
                  width: 2,
                  flex: 1,
                  backgroundColor:
                    i === selected.stops.length - 1 ? 'transparent' : C.aqua,
                }}
              />
            </View>
            <PlanStopCard stop={stop} />
          </View>
        ))
      ) : (
        <Empty
          title="Ngày này chưa có điểm dừng"
          detail={
            isOwn
              ? 'Thêm địa điểm trong phần chỉnh sửa lịch trình.'
              : 'Tác giả chưa thêm chi tiết.'
          }
        />
      )}
      {selected?.stops[0] ? (
        <T size={F.caption} color={C.muted} style={{ textAlign: 'center' }}>
          Ảnh điểm dừng có thể là ảnh minh hoạ theo loại địa điểm (Wikimedia
          Commons). {photoCredit(selected.stops[0].photo)}
        </T>
      ) : null}
    </View>
  );
}
