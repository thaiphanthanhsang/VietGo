import React from 'react';
import { View } from 'react-native';
import type { Trip, TripDay } from '../../../types/trip';
import { Card } from '../../../ui/Card';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, S } from '../../../ui/tokens';
import { formatMoney } from '../../../utils/money';

const dayCost = (day: TripDay) =>
  day.stops.reduce((sum, stop) => sum + stop.cost, 0);

/** Tab "Chi phí": chi phí từng ngày theo các điểm dừng đã nhập, tổng và ngân sách tác giả ước tính. */
export function PlanCostTab({ trip, days }: { trip: Trip; days: TripDay[] }) {
  const totalCost = days.reduce((sum, day) => sum + dayCost(day), 0);
  return (
    <View style={{ marginTop: S.md, gap: S.sm }}>
      {days.map(day => (
        <Card key={day.dayNumber} style={{ padding: S.md }}>
          <X
            style={{
              justifyContent: 'space-between',
              marginBottom: day.stops.some(s => s.cost) ? S.sm : 0,
            }}
          >
            <T bold size={F.body} color={C.navy}>
              Ngày {day.dayNumber}
              {day.theme ? ` · ${day.theme}` : ''}
            </T>
            <T bold size={F.body} color={C.coral}>
              {formatMoney(dayCost(day))}
            </T>
          </X>
          {day.stops
            .filter(stop => stop.cost)
            .map(stop => (
              <X
                key={stop.id}
                style={{ justifyContent: 'space-between', paddingVertical: 3 }}
              >
                <T size={F.small} color={C.muted} lines={1} style={{ flex: 1 }}>
                  {stop.time} · {stop.name}
                </T>
                <T size={F.small} color={C.text}>
                  {formatMoney(stop.cost)}
                </T>
              </X>
            ))}
        </Card>
      ))}
      <Card style={{ padding: S.md, backgroundColor: C.primarySoft }}>
        <X style={{ justifyContent: 'space-between' }}>
          <T bold size={F.body} color={C.navy}>
            Tổng các điểm dừng
          </T>
          <T bold size={F.title} color={C.primary}>
            {formatMoney(totalCost)}/người
          </T>
        </X>
        <T size={F.small} color={C.muted} style={{ marginTop: 4 }}>
          Tác giả ước tính cả chuyến ~{formatMoney(trip.budgetPerPerson)}/người
          (gồm cả di chuyển, lưu trú). Giá do tác giả tự nhập, hãy kiểm tra lại
          trước khi đi.
        </T>
      </Card>
    </View>
  );
}
