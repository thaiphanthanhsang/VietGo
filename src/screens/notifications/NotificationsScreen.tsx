import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getProvinceById } from '../../data/provinces';
import { useMyTrips } from '../../hooks/useMyTrips';
import type { AppStackParamList } from '../../types/navigation';
import { Empty } from '../../ui/Empty';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { T } from '../../ui/T';
import { C, S } from '../../ui/tokens';
import { NotificationItem } from './components/NotificationItem';

type Props = NativeStackScreenProps<AppStackParamList, 'Notifications'>;

/**
 * Thông báo: hoạt động trên các lịch trình bạn đã đăng công khai (lượt thích, đang hiển thị ở cộng đồng).
 * Lấy trực tiếp từ dữ liệu chuyến đi của bạn nên cập nhật theo thời gian thực.
 */
export function NotificationsScreen({ navigation }: Props) {
  const state = useMyTrips();

  const openPlan = (tripId: string) =>
    navigation.navigate('MainTabs', {
      screen: 'Community',
      params: { screen: 'PlanDetail', initial: false, params: { tripId } },
    });

  const renderBody = () => {
    if (state.status === 'loading') {
      return <T color={C.muted}>Đang tải thông báo...</T>;
    }
    if (state.status === 'error') {
      return <Empty title="Không tải được thông báo" detail={state.message} />;
    }
    const published = state.trips
      .filter(trip => trip.visibility === 'public')
      // Có lượt thích xếp trước, rồi tới bài đăng mới nhất.
      .sort(
        (a, b) =>
          b.likeCount - a.likeCount ||
          (b.postedAt ?? b.createdAt) - (a.postedAt ?? a.createdAt),
      );

    if (!published.length) {
      return (
        <Empty
          title="Chưa có thông báo"
          detail="Khi bạn đăng lịch trình lên cộng đồng, lượt thích của mọi người sẽ hiện ở đây."
        />
      );
    }
    return published.map(trip => {
      const provinceName = getProvinceById(trip.provinceId)?.name ?? '';
      return trip.likeCount > 0 ? (
        <NotificationItem
          key={trip.id}
          icon="heart"
          tint={C.coral}
          title={`${trip.likeCount} người đã thích "${trip.title}"`}
          detail={`Lịch trình của bạn ở ${provinceName}`}
          onPress={() => openPlan(trip.id)}
        />
      ) : (
        <NotificationItem
          key={trip.id}
          icon="globe-outline"
          tint={C.primary}
          title={`"${trip.title}" đang hiển thị ở Cộng đồng`}
          detail={`${provinceName} · chưa có lượt thích`}
          onPress={() => openPlan(trip.id)}
        />
      );
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScreenHeader title="Thông báo" onBack={navigation.goBack} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: S.xl,
        }}
      >
        {renderBody()}
      </ScrollView>
    </SafeAreaView>
  );
}
