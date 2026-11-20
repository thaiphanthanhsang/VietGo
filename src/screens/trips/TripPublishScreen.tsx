import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTripDetail } from '../../hooks/useTripDetail';
import type { TripsStackParamList } from '../../types/navigation';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { Steps } from '../../ui/Steps';
import { C, S } from '../../ui/tokens';
import { useTabBarSpace } from '../../navigation/tabBarLayout';
import { PublishForm } from './components/PublishForm';
import { TripLoadMessage } from './components/TripLoadMessage';

type Props = NativeStackScreenProps<TripsStackParamList, 'TripPublish'>;

/** Bước 3 "Hoàn thành": chọn riêng tư hoặc công khai chuyến đi lên cộng đồng. */
export function TripPublishScreen({ navigation, route }: Props) {
  const { tripId } = route.params;
  const isFlow = !!route.params.flow;
  const state = useTripDetail(tripId);
  const tabBarSpace = useTabBarSpace();

  const goBack = () =>
    isFlow
      ? navigation.replace('Itinerary', { tripId, flow: true })
      : navigation.goBack();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScreenHeader
        title={isFlow ? 'Hoàn thành' : 'Chia sẻ chuyến đi'}
        onBack={goBack}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: tabBarSpace + S.lg,
        }}
      >
        {isFlow ? <Steps current={3} /> : null}
        {state.status === 'ready' ? (
          <PublishForm
            trip={state.trip}
            days={state.days}
            defaultVisibility={isFlow ? state.trip.visibility : 'public'}
            onBack={goBack}
            onDone={() => navigation.navigate('TripList')}
          />
        ) : (
          <TripLoadMessage state={state} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
