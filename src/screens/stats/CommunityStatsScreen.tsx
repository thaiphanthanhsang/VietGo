import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCommunityStats } from '../../hooks/useCommunityStats';
import type { AppStackParamList } from '../../types/navigation';
import { Empty } from '../../ui/Empty';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { Sect } from '../../ui/Sect';
import { T } from '../../ui/T';
import { X } from '../../ui/X';
import { C, F, S } from '../../ui/tokens';
import { ProvinceBars } from './components/ProvinceBars';
import { StatTile } from './components/StatTile';
import { TripRankRow } from './components/TripRankRow';

type Props = NativeStackScreenProps<AppStackParamList, 'CommunityStats'>;

/**
 * Thống kê cộng đồng: số liệu tổng hợp từ mọi lịch trình công khai. Các con số lấy bằng phép
 * đếm/cộng gộp của Firestore (không tải chuyến đi về máy); hai bảng xếp hạng nghe thời gian thực
 * và mỗi khi có thay đổi thì số liệu tổng hợp được đếm lại. Chỉ dùng dữ liệu vốn đã công khai.
 */
export function CommunityStatsScreen({ navigation }: Props) {
  const state = useCommunityStats();
  const stats = state.status === 'ready' ? state.stats : null;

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
    if (!stats || !stats.planCount) {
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
          <StatTile
            icon="heart-circle"
            value={stats.likedPlanCount}
            label="Lịch trình được thích"
          />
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
