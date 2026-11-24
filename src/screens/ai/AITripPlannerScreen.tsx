import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAITripPlanner } from '../../hooks/useAITripPlanner';
import type { TripsStackParamList } from '../../types/navigation';
import { Btn } from '../../ui/Btn';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { T } from '../../ui/T';
import { C, S } from '../../ui/tokens';
import { AITripForm } from './components/AITripForm';
import { AITripPreview } from './components/AITripPreview';

type Props = NativeStackScreenProps<TripsStackParamList, 'AITripPlanner'>;
export function AITripPlannerScreen({ navigation }: Props) {
  const planner = useAITripPlanner();
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader
        title={planner.draft ? 'Xem trước lịch trình AI' : 'AI Trip Planner'}
        onBack={navigation.goBack}
      />
      {planner.busy ? <ActivityIndicator color={C.primary} /> : null}
      {planner.draft ? (
        <>
          <AITripPreview
            draft={planner.draft}
            disabled={planner.busy || planner.savePending}
            onChange={planner.edit}
          />
          <View style={styles.actions}>
            {planner.error ? <T color={C.red}>{planner.error}</T> : null}
            {planner.savePending ? (
              <T>
                Đang chờ xác nhận ghi. Thử lưu lại cùng bản này để tránh tạo
                chuyến đi trùng.
              </T>
            ) : null}
            <Btn
              label={
                planner.savePending
                  ? 'Thử lưu lại'
                  : 'Xác nhận lưu chuyến đi riêng tư'
              }
              disabled={planner.busy}
              onPress={async () => {
                const tripId = await planner.save();
                if (tripId) navigation.replace('Itinerary', { tripId });
              }}
            />
            <Btn
              label="Sửa yêu cầu / tạo lại"
              light
              disabled={planner.busy || planner.savePending}
              onPress={planner.backToForm}
            />
          </View>
        </>
      ) : (
        <AITripForm
          initialRequest={planner.request}
          busy={planner.busy}
          error={planner.error}
          onSubmit={planner.generate}
        />
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  actions: {
    padding: S.gutter,
    gap: S.sm,
    borderTopWidth: 1,
    borderColor: C.line,
  },
});
