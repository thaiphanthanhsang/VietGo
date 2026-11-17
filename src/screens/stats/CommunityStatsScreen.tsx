import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getProvinceById } from '../../data/provinces';
import { useAllPublicTrips } from '../../hooks/useAllPublicTrips';
import type { AppStackParamList } from '../../types/navigation';
import { Empty } from '../../ui/Empty';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { Sect } from '../../ui/Sect';
import { T } from '../../ui/T';
import { X } from '../../ui/X';
import { C, F, S } from '../../ui/tokens';
import { ProvinceBar, ProvinceBars } from './components/ProvinceBars';
import { StatTile } from './components/StatTile';
import { TripRankRow } from './components/TripRankRow';

type Props = NativeStackScreenProps<AppStackParamList, 'CommunityStats'>;

const TOP_PROVINCES = 5;
const TOP_TRIPS = 3;

/**
 * Thống kê cộng đồng: số liệu tổng hợp từ mọi lịch trình công khai, cập nhật trực tiếp
 * khi có người đăng hoặc thích. Chỉ dùng dữ liệu vốn đã công khai nên mọi người đều xem được.
 */
export function CommunityStatsScreen({ navigation }: Props) {
  const state = useAllPublicTrips();
  const trips = state.status === 'ready' ? state.trips : [];

  const stats = useMemo(() => {
    const byProvince: Record<string, number> = {};
    trips.forEach(trip => {
      byProvince[trip.provinceId] = (byProvince[trip.provinceId] ?? 0) + 1;
    });
    const bars: ProvinceBar[] = Object.keys(byProvince)
      .map(id => ({
        id,
        name: getProvinceById(id)?.name ?? id,
        count: byProvince[id],
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, TOP_PROVINCES);

    return {
      planCount: trips.length,
      likeCount: trips.reduce((sum, trip) => sum + trip.likeCount, 0),
      provinceCount: Object.keys(byProvince).length,
      authorCount: new Set(trips.map(trip => trip.ownerId)).size,
      bars,
      topLiked: [...trips]
        .filter(trip => trip.likeCount > 0)
        .sort((a, b) => b.likeCount - a.likeCount)
        .slice(0, TOP_TRIPS),
      // `trips` đã sắp mới đăng trước.
      recent: trips.slice(0, TOP_TRIPS),
    };
  }, [trips]);

  const openPlan = (tripId: string) =>
    navigation.navigate('MainTabs', {
      screen: 'Community',
      params: { screen: 'PlanDetail', initial: false, params: { tripId } },
    });

  const renderBody = () => {
    if (state.status === 'loading') {
      return <T color={C.muted}>Đang tải số liệu...</T>;
    }
    if (state.status === 'error') {
      return <Empty title="Không tải được số liệu" detail={state.message} />;
    }
    if (!stats.planCount) {
      return (
        <Empty
          title="Chưa có dữ liệu"
          detail="Khi có người đăng lịch trình công khai, số liệu sẽ hiện ở đây."
        />
      );
    }
    return (
      <>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            rowGap: S.sm,
            marginTop: S.md,
          }}
        >
          <StatTile
            icon="map"
            value={stats.planCount}
            label="Lịch trình công khai"
          />
          <StatTile icon="heart" value={stats.likeCount} label="Lượt thích" />
          <StatTile
            icon="location"
            value={stats.provinceCount}
            label="Tỉnh có lịch trình"
          />
          <StatTile icon="people" value={stats.authorCount} label="Tác giả" />
        </View>

        <Sect title="Tỉnh có nhiều lịch trình nhất" />
        <ProvinceBars bars={stats.bars} />

        <Sect title="Được yêu thích nhất" />
        {stats.topLiked.length ? (
          stats.topLiked.map((trip, index) => (
            <TripRankRow
              key={trip.id}
              rank={index + 1}
              trip={trip}
              onPress={() => openPlan(trip.id)}
            />
          ))
        ) : (
          <T size={F.small} color={C.muted}>
            Chưa có lịch trình nào được thích.
          </T>
        )}

        <Sect title="Mới đăng gần đây" />
        {stats.recent.map((trip, index) => (
          <TripRankRow
            key={trip.id}
            rank={index + 1}
            trip={trip}
            onPress={() => openPlan(trip.id)}
          />
        ))}
      </>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScreenHeader title="Thống kê cộng đồng" onBack={navigation.goBack} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: S.xl,
        }}
      >
        <X style={{ gap: 6 }}>
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: C.green,
            }}
          />
          <T size={F.small} color={C.muted}>
            Trực tiếp · tự cập nhật khi có thay đổi
          </T>
        </X>
        {renderBody()}
      </ScrollView>
    </SafeAreaView>
  );
}
