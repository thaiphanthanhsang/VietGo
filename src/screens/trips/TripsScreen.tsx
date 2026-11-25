import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Logo } from '../../components';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useMyTrips } from '../../hooks/useMyTrips';
import type { TripsStackParamList } from '../../types/navigation';
import type { Trip } from '../../types/trip';
import { Empty } from '../../ui/Empty';
import { Btn } from '../../ui/Btn';
import { Ic } from '../../ui/Ic';
import { T } from '../../ui/T';
import { X } from '../../ui/X';
import { C, F, HIT, S, shadow } from '../../ui/tokens';
import { TripActionSheet } from './components/TripActionSheet';
import { TripCard } from './components/TripCard';
import { TripFilter, TripFilterBar } from './components/TripFilterBar';
import { ScrollTopButton } from '../../components/ScrollTopButton';
import { useScrollToTop } from '../../hooks/useScrollToTop';

const matchesFilter = (trip: Trip, filter: TripFilter) => {
  if (filter === 'planning') return !trip.completed;
  if (filter === 'done') return trip.completed;
  if (filter === 'public') return trip.visibility === 'public';
  return true;
};

/** Tab "Chuyến đi": danh sách chuyến đi của tôi, lọc theo trạng thái, tạo mới bằng nút "+". */
export function TripsScreen() {
  const scrollTop = useScrollToTop();
  const navigation =
    useNavigation<NativeStackNavigationProp<TripsStackParamList>>();
  const appNavigation = useAppNavigation();
  const state = useMyTrips();
  const [filter, setFilter] = useState<TripFilter>('all');
  const [menuTrip, setMenuTrip] = useState<Trip | null>(null);
  const [screenHeight, setScreenHeight] = useState(0);

  const openEditor = () => navigation.navigate('TripEditor');

  const renderList = () => {
    if (state.status === 'loading') {
      return <T color={C.muted}>Đang tải chuyến đi...</T>;
    }
    if (state.status === 'error') {
      return <Empty title="Không tải được chuyến đi" detail={state.message} />;
    }
    const trips = state.trips.filter(trip => matchesFilter(trip, filter));
    if (!trips.length) {
      return (
        <Empty
          title={
            filter === 'all'
              ? 'Chưa có chuyến đi'
              : 'Không có chuyến đi ở mục này'
          }
          detail="Tạo chuyến đi mới hoặc dùng lịch trình của người khác trong cộng đồng."
          cta="Tạo chuyến đi"
          onPress={openEditor}
        />
      );
    }
    return trips.map(trip => (
      <TripCard
        key={trip.id}
        trip={trip}
        onPress={() => navigation.navigate('Itinerary', { tripId: trip.id })}
        onMenuPress={() => setMenuTrip(trip)}
      />
    ));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <View
        style={{ flex: 1 }}
        onLayout={event => setScreenHeight(event.nativeEvent.layout.height)}
      >
        <ScrollView
          ref={scrollTop.ref}
          onScroll={scrollTop.onScroll}
          scrollEventThrottle={100}
          contentContainerStyle={{
            padding: S.gutter,
            paddingBottom: S.lg,
          }}
          showsVerticalScrollIndicator={false}
        >
          <X style={{ justifyContent: 'space-between' }}>
            <Logo size={F.logo} withPlane />
            <X style={{ gap: S.sm }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tìm kiếm"
                onPress={() => appNavigation.navigate('Search')}
                style={{
                  width: HIT,
                  height: HIT,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ic name="search" size={22} color={C.navy} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tạo chuyến đi mới"
                onPress={openEditor}
                style={{
                  width: HIT,
                  height: HIT,
                  borderRadius: HIT / 2,
                  backgroundColor: C.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  ...shadow,
                }}
              >
                <Ic name="add" size={26} color={C.white} />
              </Pressable>
            </X>
          </X>
          <T
            bold
            size={F.h1}
            color={C.navy}
            style={{ marginTop: S.md, marginBottom: S.md }}
          >
            Chuyến đi của tôi
          </T>
          <TripFilterBar value={filter} onChange={setFilter} />
          <Btn
            label="Tạo chuyến đi bằng AI"
            icon="sparkles"
            light
            style={{ marginTop: S.md }}
            onPress={() => navigation.navigate('AITripPlanner')}
          />
          <View style={{ marginTop: S.md }}>{renderList()}</View>
        </ScrollView>
        <ScrollTopButton
          visible={scrollTop.isVisible}
          onPress={scrollTop.scrollToTop}
        />

        <TripActionSheet
          trip={menuTrip}
          height={Math.round(screenHeight * 0.5)}
          onClose={() => setMenuTrip(null)}
          onViewItinerary={() =>
            menuTrip &&
            navigation.navigate('Itinerary', { tripId: menuTrip.id })
          }
          onEdit={() =>
            menuTrip &&
            navigation.navigate('TripEditor', { tripId: menuTrip.id })
          }
          onPublish={() =>
            menuTrip &&
            navigation.navigate('TripPublish', { tripId: menuTrip.id })
          }
        />
      </View>
    </SafeAreaView>
  );
}
