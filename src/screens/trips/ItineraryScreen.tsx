import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTripDetail } from '../../hooks/useTripDetail';
import { saveDay } from '../../services/tripService';
import type { TripsStackParamList } from '../../types/navigation';
import type { Trip, TripDay, TripStop } from '../../types/trip';
import { Chip } from '../../ui/Chip';
import { ChipScroll } from '../../ui/ChipScroll';
import { Circle } from '../../ui/Circle';
import { Empty } from '../../ui/Empty';
import { PillButton } from '../../ui/PillButton';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { Steps } from '../../ui/Steps';
import { T } from '../../ui/T';
import { X } from '../../ui/X';
import { C, F, S } from '../../ui/tokens';
import { formatDistance } from '../../utils/distance';
import { getFirestoreErrorMessage } from '../../utils/firestoreErrors';
import { formatMoney } from '../../utils/money';
import { formatTripRange } from '../../utils/tripDates';
import {
  dayDistance,
  optimizeStops,
  retime,
  sortByTime,
} from '../../utils/tripStops';
import { DayThemeField } from './components/DayThemeField';
import { FlowButtons } from './components/FlowButtons';
import { StopEditSheet } from './components/StopEditSheet';
import { DraggableStopList } from './components/DraggableStopList';
import { TripActionSheet } from './components/TripActionSheet';
import { TripLoadMessage } from './components/TripLoadMessage';
import { feedback } from '../../feedback/feedback';

type Props = NativeStackScreenProps<TripsStackParamList, 'Itinerary'>;

/**
 * Lịch trình theo ngày: chọn ngày, đặt chủ đề, xem và sửa các điểm dừng theo giờ,
 * thêm địa điểm, tối ưu lộ trình. `flow`: đang là bước 2 của luồng tạo chuyến đi.
 */
export function ItineraryScreen({ navigation, route }: Props) {
  const { tripId } = route.params;
  const isFlow = !!route.params.flow;
  const state = useTripDetail(tripId);
  const [selectedDay, setSelectedDay] = useState(1);
  const [editingStop, setEditingStop] = useState<TripStop | null>(null);
  const [menuTrip, setMenuTrip] = useState<Trip | null>(null);
  const [screenHeight, setScreenHeight] = useState(0);
  // Đang kéo một điểm dừng: tắt cuộn dọc để ngón tay không kéo cả trang.
  const [isDraggingStop, setIsDraggingStop] = useState(false);

  const trip = state.status === 'ready' ? state.trip : null;

  const persistDay = async (day: TripDay) => {
    try {
      await saveDay(tripId, day);
    } catch (error) {
      feedback.error('Không lưu được', getFirestoreErrorMessage(error));
    }
  };

  const goBackStep = () =>
    isFlow
      ? navigation.replace('TripEditor', { tripId, flow: true })
      : navigation.goBack();

  const renderDay = (currentTrip: Trip, days: TripDay[]) => {
    const day = days.find(d => d.dayNumber === selectedDay);
    const stops = day?.stops ?? [];
    const setStops = (next: TripStop[]) =>
      day && persistDay({ ...day, stops: next });

    const saveStop = (updated: TripStop) => {
      setStops(sortByTime(stops.map(s => (s.id === updated.id ? updated : s))));
      setEditingStop(null);
    };
    const moveStop = (direction: -1 | 1) => {
      if (!editingStop) return;
      const from = stops.findIndex(s => s.id === editingStop.id);
      const to = from + direction;
      if (to < 0 || to >= stops.length) return;
      const next = [...stops];
      [next[from], next[to]] = [next[to], next[from]];
      setStops(retime(next));
      setEditingStop(null);
    };
    const removeStop = () => {
      if (!editingStop) return;
      setStops(stops.filter(s => s.id !== editingStop.id));
      setEditingStop(null);
    };
    const optimize = () => {
      const next = optimizeStops(stops);
      if (!next) {
        feedback.warning(
          'Chưa đủ địa điểm',
          'Cần ít nhất 3 địa điểm trong ngày để tối ưu lộ trình.',
        );
        return;
      }
      const before = dayDistance(stops);
      const after = dayDistance(next);
      setStops(next);
      feedback.success(
        'Đã tối ưu lộ trình',
        after < before - 50
          ? `Đã sắp xếp theo đường đi gần nhất: ${formatDistance(
              before,
            )} → ${formatDistance(after)}`
          : 'Lộ trình đã gần tối ưu, chỉ xếp lại giờ',
      );
    };
    const addPlace = () =>
      navigation.navigate('AddPlace', { tripId, dayNumber: selectedDay });

    const totalCost = stops.reduce((sum, stop) => sum + stop.cost, 0);
    const distance = dayDistance(stops);

    return (
      <>
        <View style={{ paddingHorizontal: S.gutter }}>
          <ChipScroll>
            {Array.from({ length: currentTrip.dayCount }, (_, i) => i + 1).map(
              dayNumber => (
                <Chip
                  key={dayNumber}
                  label={`Ngày ${dayNumber}`}
                  active={dayNumber === selectedDay}
                  onPress={() => setSelectedDay(dayNumber)}
                />
              ),
            )}
          </ChipScroll>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          scrollEnabled={!isDraggingStop}
          contentContainerStyle={{
            paddingHorizontal: S.gutter,
            paddingTop: S.md,
            paddingBottom: S.lg,
          }}
        >
          {day ? (
            <DayThemeField
              key={day.dayNumber}
              dayNumber={day.dayNumber}
              initialTheme={day.theme}
              onSubmit={theme => persistDay({ ...day, theme })}
            />
          ) : null}
          {stops.length ? (
            <DraggableStopList
              stops={stops}
              onStopPress={setEditingStop}
              onReorder={next => setStops(retime(next))}
              onDraggingChange={setIsDraggingStop}
            />
          ) : (
            <Empty
              title={`Ngày ${selectedDay} chưa có địa điểm`}
              detail="Thêm quán ăn, quán cà phê, điểm check-in cho ngày này."
              cta="Thêm địa điểm"
              onPress={addPlace}
            />
          )}
          {stops.length ? (
            <T
              size={F.caption}
              color={C.muted}
              style={{ textAlign: 'center', marginBottom: S.md }}
            >
              {stops.length} điểm · tổng chi phí đã nhập ~
              {formatMoney(totalCost)}/người
              {distance > 0
                ? ` · ${formatDistance(distance)} đường chim bay`
                : ''}
            </T>
          ) : null}
          <X style={{ gap: S.sm, marginTop: S.md }}>
            <PillButton icon="add" label="Thêm địa điểm" onPress={addPlace} />
            <PillButton
              icon="git-network-outline"
              label="Tối ưu lộ trình"
              onPress={optimize}
            />
          </X>
          {isFlow ? (
            <FlowButtons
              onBack={goBackStep}
              onNext={() =>
                navigation.replace('TripPublish', { tripId, flow: true })
              }
            />
          ) : null}
        </ScrollView>

        <StopEditSheet
          stop={editingStop}
          height={Math.round(screenHeight * 0.66)}
          onClose={() => setEditingStop(null)}
          onSave={saveStop}
          onMove={moveStop}
          onRemove={removeStop}
        />
      </>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <View
        style={{ flex: 1 }}
        onLayout={event => setScreenHeight(event.nativeEvent.layout.height)}
      >
        <ScreenHeader
          title={trip ? trip.title : 'Lịch trình'}
          subtitle={
            trip
              ? `${formatTripRange(trip.startDate, trip.dayCount)} · ${
                  trip.people
                } người`
              : undefined
          }
          onBack={goBackStep}
          right={
            trip ? (
              <Circle
                name="ellipsis-horizontal"
                small
                label="Tuỳ chọn chuyến đi"
                onPress={() => setMenuTrip(trip)}
              />
            ) : null
          }
        />
        {isFlow ? <Steps current={2} /> : null}
        {state.status === 'ready' ? (
          renderDay(state.trip, state.days)
        ) : (
          <TripLoadMessage state={state} />
        )}

        <TripActionSheet
          trip={menuTrip}
          height={Math.round(screenHeight * 0.5)}
          onClose={() => setMenuTrip(null)}
          onEdit={() => navigation.navigate('TripEditor', { tripId })}
          onPublish={() => navigation.navigate('TripPublish', { tripId })}
          onDeleted={navigation.goBack}
        />
      </View>
    </SafeAreaView>
  );
}
