import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getProvinceById } from '../../data/provinces';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useAllPublicTrips } from '../../hooks/useAllPublicTrips';
import { useTripLikes } from '../../hooks/useTripLikes';
import type { CommunityStackParamList } from '../../types/navigation';
import { Chip } from '../../ui/Chip';
import { ChipScroll } from '../../ui/ChipScroll';
import { Empty } from '../../ui/Empty';
import { Ic } from '../../ui/Ic';
import { T } from '../../ui/T';
import { X } from '../../ui/X';
import { C, F, S } from '../../ui/tokens';
import {
  BUDGET_FILTERS,
  CommunitySort,
  DAY_FILTERS,
  SORTS,
  sortTrips,
  topTripId,
} from '../../utils/communityFilters';
import { createNameMatcher } from '../../utils/text';
import { CommunityCard } from './components/CommunityCard';
import { CommunityFilterSheet } from './components/CommunityFilterSheet';
import { CommunityHeader } from './components/CommunityHeader';
import {
  ALL_PROVINCES_LABEL,
  CommunityProvinceSheet,
} from './components/CommunityProvinceSheet';

type Props = NativeStackScreenProps<CommunityStackParamList, 'CommunityList'>;

/** Tab "Cộng đồng": lịch trình người khác đăng theo tỉnh, có sắp xếp, tìm kiếm và bộ lọc. */
export function CommunityScreen({ navigation, route }: Props) {
  const appNavigation = useAppNavigation();
  const state = useAllPublicTrips();
  const { isLiked, toggleLike } = useTripLikes();

  // `null` nghĩa là "Tất cả tỉnh" (mặc định): hiện lịch trình của mọi tỉnh.
  const [chosenId, setChosenId] = useState<string | null>(
    route.params?.provinceId ?? null,
  );
  const [sort, setSort] = useState<CommunitySort>('Phổ biến');
  const [isSearching, setIsSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [isProvinceOpen, setIsProvinceOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [dayFilter, setDayFilter] = useState(0);
  const [budgetFilter, setBudgetFilter] = useState(0);
  const [screenHeight, setScreenHeight] = useState(0);

  // Mở từ trang tỉnh/bản đồ khi tab đã sẵn: đổi sang tỉnh được yêu cầu.
  const requestedId = route.params?.provinceId;
  useEffect(() => {
    if (requestedId) setChosenId(requestedId);
  }, [requestedId]);

  const allTrips = state.status === 'ready' ? state.trips : [];
  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    allTrips.forEach(trip => {
      result[trip.provinceId] = (result[trip.provinceId] ?? 0) + 1;
    });
    return result;
  }, [allTrips]);

  const province = chosenId ? getProvinceById(chosenId) : undefined;
  const inScope = chosenId
    ? allTrips.filter(trip => trip.provinceId === chosenId)
    : allTrips;
  const matches = createNameMatcher(query);
  const budget = BUDGET_FILTERS[budgetFilter];
  const items = sortTrips(
    inScope
      .filter(
        trip => !query.trim() || matches(trip.title) || matches(trip.ownerName),
      )
      .filter(
        trip =>
          DAY_FILTERS[dayFilter].ok(trip.dayCount) &&
          trip.budgetPerPerson >= budget.min &&
          trip.budgetPerPerson < budget.max,
      ),
    sort,
  );
  const topId = topTripId(inScope);
  const isFiltered = dayFilter > 0 || budgetFilter > 0;

  const closeSearch = () => {
    Keyboard.dismiss();
    setIsSearching(false);
    setQuery('');
  };
  const resetFilters = () => {
    setQuery('');
    setDayFilter(0);
    setBudgetFilter(0);
  };
  const createTripHere = () =>
    appNavigation.navigate('MainTabs', {
      screen: 'Trips',
      params: {
        screen: 'TripEditor',
        initial: false,
        params: chosenId ? { provinceId: chosenId } : undefined,
      },
    });

  const renderBody = () => {
    if (state.status === 'loading') {
      return <T color={C.muted}>Đang tải lịch trình...</T>;
    }
    if (state.status === 'error') {
      return <Empty title="Không tải được lịch trình" detail={state.message} />;
    }
    if (items.length) {
      return items.map(trip => (
        <CommunityCard
          key={trip.id}
          trip={trip}
          isTop={trip.id === topId}
          showProvince={!chosenId}
          liked={isLiked(trip.id)}
          onPress={() => navigation.navigate('PlanDetail', { tripId: trip.id })}
          onToggleLike={() => toggleLike(trip.id)}
        />
      ));
    }
    if (inScope.length) {
      return (
        <Empty
          title="Không có lịch trình phù hợp"
          detail="Thử từ khoá khác hoặc bỏ bộ lọc."
          cta="Bỏ lọc"
          onPress={resetFilters}
        />
      );
    }
    return (
      <Empty
        title={
          province
            ? `Chưa có lịch trình ở ${province.name}`
            : 'Chưa có lịch trình nào'
        }
        detail="Hãy là người đầu tiên chia sẻ chuyến đi của bạn ở đây."
        cta="Tạo chuyến đi"
        onPress={createTripHere}
      />
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <View
        style={{ flex: 1 }}
        onLayout={event => setScreenHeight(event.nativeEvent.layout.height)}
      >
        <CommunityHeader
          provinceName={province?.name ?? ALL_PROVINCES_LABEL}
          isSearching={isSearching}
          query={query}
          onChangeQuery={setQuery}
          onOpenProvince={() => setIsProvinceOpen(true)}
          onStartSearch={() => setIsSearching(true)}
          onCloseSearch={closeSearch}
        />
        <X style={{ paddingHorizontal: S.gutter, gap: S.sm }}>
          <View style={{ flex: 1 }}>
            <ChipScroll>
              {SORTS.map(name => (
                <Chip
                  key={name}
                  label={name}
                  active={sort === name}
                  onPress={() => setSort(name)}
                />
              ))}
            </ChipScroll>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Bộ lọc"
            onPress={() => setIsFilterOpen(true)}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: isFiltered ? C.primary : C.white,
              borderWidth: 1,
              borderColor: isFiltered ? C.primary : C.line,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ic
              name="options-outline"
              size={19}
              color={isFiltered ? C.white : C.navy}
            />
          </Pressable>
        </X>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: S.gutter, paddingBottom: S.xl }}
          showsVerticalScrollIndicator={false}
        >
          {renderBody()}
          <T size={F.caption} color={C.muted} style={{ textAlign: 'center' }}>
            Lịch trình do người dùng VietGo chia sẻ. VietGo không hiển thị đánh
            giá giả.
          </T>
        </ScrollView>

        <CommunityProvinceSheet
          visible={isProvinceOpen}
          height={Math.round(screenHeight * 0.7)}
          counts={counts}
          selectedId={chosenId}
          onClose={() => setIsProvinceOpen(false)}
          onSelect={selected => {
            setChosenId(selected?.id ?? null);
            setIsProvinceOpen(false);
          }}
        />
        <CommunityFilterSheet
          visible={isFilterOpen}
          height={Math.round(screenHeight * 0.5)}
          dayFilter={dayFilter}
          budgetFilter={budgetFilter}
          resultCount={items.length}
          onChangeDay={setDayFilter}
          onChangeBudget={setBudgetFilter}
          onReset={() => {
            setDayFilter(0);
            setBudgetFilter(0);
          }}
          onClose={() => setIsFilterOpen(false)}
        />
      </View>
    </SafeAreaView>
  );
}
