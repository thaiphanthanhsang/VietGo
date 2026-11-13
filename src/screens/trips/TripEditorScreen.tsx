import React, { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../hooks/useAuth';
import { useTripDetail } from '../../hooks/useTripDetail';
import {
  createTrip,
  resizeTripDays,
  updateTrip,
} from '../../services/tripService';
import type { TripsStackParamList } from '../../types/navigation';
import type { TripInput } from '../../types/trip';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { C } from '../../ui/tokens';
import { getFirestoreErrorMessage } from '../../utils/firestoreErrors';
import { TripForm } from './components/TripForm';
import { TripLoadMessage } from './components/TripLoadMessage';

type Props = NativeStackScreenProps<TripsStackParamList, 'TripEditor'>;

/**
 * Bước 1 của luồng tạo chuyến đi (nhập thông tin chung), hoặc sửa thông tin của chuyến đã có
 * khi có `tripId`. `flow`: đang giữa luồng tạo, sửa xong thì đi tiếp bước 2.
 */
export function TripEditorScreen({ navigation, route }: Props) {
  const { user } = useAuth();
  const tripId = route.params?.tripId;
  const isFlow = !!route.params?.flow;
  const state = useTripDetail(tripId);
  const [screenHeight, setScreenHeight] = useState(0);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!tripId;
  const showSteps = !isEditing || isFlow;

  const handleSubmit = async (input: TripInput) => {
    if (!user) return;
    setSubmitError('');
    setIsSubmitting(true);
    try {
      if (tripId && state.status === 'ready') {
        if (input.dayCount !== state.trip.dayCount) {
          await resizeTripDays(tripId, state.trip.dayCount, input.dayCount);
        }
        await updateTrip(tripId, input);
        if (isFlow) navigation.replace('Itinerary', { tripId, flow: true });
        else navigation.goBack();
      } else {
        const newId = await createTrip(
          { uid: user.uid, displayName: user.displayName ?? 'Bạn' },
          input,
        );
        // Sang bước 2: thay form bằng màn lịch trình để "Quay lại" không về form cũ.
        navigation.replace('Itinerary', { tripId: newId, flow: true });
      }
    } catch (error) {
      setSubmitError(getFirestoreErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const lastStopDayNumber =
    state.status === 'ready'
      ? state.days.reduce(
          (last, day) =>
            day.stops.length ? Math.max(last, day.dayNumber) : last,
          0,
        )
      : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <View
        style={{ flex: 1 }}
        onLayout={event => setScreenHeight(event.nativeEvent.layout.height)}
      >
        <ScreenHeader
          title={isEditing ? 'Sửa chuyến đi' : 'Tạo chuyến đi'}
          onBack={navigation.goBack}
        />
        {isEditing && state.status !== 'ready' ? (
          <TripLoadMessage state={state} />
        ) : (
          <TripForm
            initialTrip={state.status === 'ready' ? state.trip : undefined}
            defaultProvinceId={route.params?.provinceId}
            showSteps={showSteps}
            submitLabel={showSteps ? 'Tiếp tục' : 'Lưu thay đổi'}
            screenHeight={screenHeight}
            lastStopDayNumber={lastStopDayNumber}
            isSubmitting={isSubmitting}
            submitError={submitError}
            onSubmit={handleSubmit}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
