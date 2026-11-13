import React from 'react';
import { View } from 'react-native';
import { TRIP_STEPS } from '../constants/trip';
import { Ic } from './Ic';
import { T } from './T';
import { X } from './X';
import { C, F, S } from './tokens';

/** Thanh 3 bước của luồng tạo chuyến đi: Thông tin · Thêm địa điểm · Hoàn thành. */
export function Steps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <View style={{ paddingHorizontal: S.xl, marginBottom: S.lg }}>
      <X>
        {TRIP_STEPS.map((_, i) => (
          <React.Fragment key={i}>
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: i + 1 <= current ? C.primary : C.white,
                borderWidth: 1.5,
                borderColor: i + 1 <= current ? C.primary : C.line,
              }}
            >
              {i + 1 < current ? (
                <Ic name="checkmark" size={15} color={C.white} />
              ) : (
                <T
                  bold
                  size={F.small}
                  color={i + 1 <= current ? C.white : C.muted}
                >
                  {i + 1}
                </T>
              )}
            </View>
            {i < 2 ? (
              <View
                style={{
                  flex: 1,
                  height: 2,
                  backgroundColor: i + 1 < current ? C.primary : C.line,
                  marginHorizontal: 4,
                }}
              />
            ) : null}
          </React.Fragment>
        ))}
      </X>
      <X style={{ justifyContent: 'space-between', marginTop: 6 }}>
        {TRIP_STEPS.map((label, i) => (
          <T
            key={label}
            size={F.caption}
            bold={i + 1 === current}
            color={i + 1 === current ? C.primary : C.muted}
            style={{
              width: 90,
              textAlign: i === 0 ? 'left' : i === 2 ? 'right' : 'center',
              marginLeft: i === 0 ? -20 : 0,
              marginRight: i === 2 ? -20 : 0,
            }}
          >
            {label}
          </T>
        ))}
      </X>
    </View>
  );
}
