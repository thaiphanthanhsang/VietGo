import React, { useEffect, useRef } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getProvinceById } from '../../data/provinces';
import { useMyTrips } from '../../hooks/useMyTrips';
import { useNotifications } from '../../hooks/useNotifications';
import type { AppStackParamList } from '../../types/navigation';
import { Empty } from '../../ui/Empty';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { T } from '../../ui/T';
import { C, S } from '../../ui/tokens';
import { formatTimeAgo } from '../../utils/timeAgo';
import { NotificationItem } from './components/NotificationItem';

type Props = NativeStackScreenProps<AppStackParamList, 'Notifications'>;

/**
 * Thông báo: ai đã thích lịch trình của bạn (hiện tên người thích, thời gian và chấm xanh nếu chưa đọc).
 * Mở màn này là đánh dấu tất cả đã đọc. Chưa có ai thích thì hiện tình trạng các bài bạn đã đăng.
 */
export function NotificationsScreen({ navigation }: Props) {
  const notifications = useNotifications();
  const trips = useMyTrips();
  const hasMarkedRead = useRef(false);

  // Đánh dấu đã đọc đúng một lần, sau khi danh sách đã tải (chấm xanh vẫn hiện trong lần mở này).
  useEffect(() => {
    if (
      notifications.state.status === 'ready' &&
      notifications.unreadCount > 0 &&
      !hasMarkedRead.current
    ) {
      hasMarkedRead.current = true;
      // Đợi một chút để người dùng kịp thấy chấm xanh của các thông báo mới.
      const timer = setTimeout(notifications.markAllRead, 1500);
      return () => clearTimeout(timer);
    }
  }, [notifications.state.status, notifications.unreadCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const openPlan = (tripId: string) =>
    navigation.navigate('MainTabs', {
      screen: 'Community',
      params: { screen: 'PlanDetail', initial: false, params: { tripId } },
    });

  const renderLikes = () =>
    notifications.items.map(item => (
      <NotificationItem
        key={item.id}
        icon="heart"
        tint={C.coral}
        title={`${item.actorName} đã thích lịch trình "${item.tripTitle}" của bạn`}
        detail={item.createdAt ? formatTimeAgo(item.createdAt) : 'Vừa xong'}
        isUnread={!item.read}
        onPress={() => openPlan(item.tripId)}
      />
    ));

  /** Khi chưa có ai thích: tình trạng các lịch trình bạn đã đăng (như trước đây). */
  const renderPublished = () => {
    if (trips.status !== 'ready') return null;
    const published = trips.trips
      .filter(trip => trip.visibility === 'public')
      .sort(
        (a, b) => (b.postedAt ?? b.createdAt) - (a.postedAt ?? a.createdAt),
      );
    if (!published.length) {
      return (
        <Empty
          title="Chưa có thông báo"
          detail="Khi bạn đăng lịch trình lên cộng đồng, mọi người thích sẽ hiện ở đây kèm tên họ."
        />
      );
    }
    return published.map(trip => (
      <NotificationItem
        key={trip.id}
        icon="globe-outline"
        tint={C.primary}
        title={`"${trip.title}" đang hiển thị ở Cộng đồng`}
        detail={`${
          getProvinceById(trip.provinceId)?.name ?? ''
        } · chưa có lượt thích mới`}
        onPress={() => openPlan(trip.id)}
      />
    ));
  };

  const renderBody = () => {
    if (notifications.state.status === 'loading') {
      return <T color={C.muted}>Đang tải thông báo...</T>;
    }
    if (notifications.state.status === 'error') {
      return (
        <Empty
          title="Không tải được thông báo"
          detail={notifications.state.message}
        />
      );
    }
    return notifications.items.length ? renderLikes() : renderPublished();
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
