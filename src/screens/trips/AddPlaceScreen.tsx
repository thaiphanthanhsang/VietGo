import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MAX_STOPS_PER_DAY } from '../../constants/trip';
import { getProvinceById } from '../../data/provinces';
import { useNearbyHits } from '../../hooks/useNearbyHits';
import { useProvinceAttractions } from '../../hooks/useProvinceAttractions';
import { useSearch } from '../../hooks/useSearch';
import { useTripDetail } from '../../hooks/useTripDetail';
import { travelPlaceToSearchHit } from '../../services/search';
import { saveDay } from '../../services/tripService';
import type { TripsStackParamList } from '../../types/navigation';
import type { SearchHit } from '../../types/search';
import type { TripStop } from '../../types/trip';
import { Btn } from '../../ui/Btn';
import { Card } from '../../ui/Card';
import { Empty } from '../../ui/Empty';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { Searchbar } from '../../ui/Searchbar';
import { T } from '../../ui/T';
import { C, F, S } from '../../ui/tokens';
import {
  AddPlaceFilter,
  matchesAddPlaceFilter,
} from '../../utils/addPlaceFilter';
import { distanceInMeters } from '../../utils/distance';
import { getFirestoreErrorMessage } from '../../utils/firestoreErrors';
import { removeAccents } from '../../utils/text';
import { searchHitToStop } from '../../utils/tripStops';
import { AddPlaceFilters } from './components/AddPlaceFilters';
import { AddPlaceRow } from './components/AddPlaceRow';
import { TripLoadMessage } from './components/TripLoadMessage';
import { feedback } from '../../feedback/feedback';
import { ScrollTopButton } from '../../components/ScrollTopButton';
import { useScrollToTop } from '../../hooks/useScrollToTop';

type Props = NativeStackScreenProps<TripsStackParamList, 'AddPlace'>;

const PAGE_SIZE = 10;
const SKELETON_ROWS = [0, 1, 2, 3];
/** Hai điểm cùng tên và cách nhau dưới ngần này (mét) coi là một. */
const SAME_PLACE_DISTANCE_M = 150;

/** Thêm địa điểm vào một ngày: tìm kiếm như màn Khám phá, gợi ý quanh điểm đến của chuyến đi. */
export function AddPlaceScreen({ navigation, route }: Props) {
  const scrollTop = useScrollToTop();
  const { tripId, dayNumber } = route.params;
  const state = useTripDetail(tripId);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<AddPlaceFilter>('all');
  // Số dòng đang hiện: 10 mỗi lần, đổi từ khoá hoặc bộ lọc thì về lại 10.
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  useEffect(() => {
    setShownCount(PAGE_SIZE);
  }, [query, filter]);

  const province =
    state.status === 'ready' ? getProvinceById(state.trip.provinceId) : null;
  // Gom toạ độ vào một đối tượng ổn định để hook không gọi lại mạng mỗi lần vẽ lại.
  const center = useMemo(
    () => (province ? { lat: province.lat, lng: province.lng } : null),
    [province],
  );

  const attractions = useProvinceAttractions(province ?? null);
  const nearbyHits = useNearbyHits(center);
  const search = useSearch(query, center);

  // Gợi ý mặc định: điểm du lịch nổi bật của tỉnh trước, rồi quán xá quanh trung tâm.
  const suggestions = useMemo<SearchHit[]>(() => {
    if (!center) return [];
    const hits: SearchHit[] = [];
    if (attractions.status === 'ready') {
      attractions.places.forEach(place =>
        hits.push({
          ...travelPlaceToSearchHit(place),
          distance: distanceInMeters(
            center.lat,
            center.lng,
            place.lat,
            place.lng,
          ),
        }),
      );
    }
    (nearbyHits ?? []).forEach(hit => {
      const name = removeAccents(hit.name);
      if (!hits.some(other => removeAccents(other.name) === name)) {
        hits.push(hit);
      }
    });
    return hits;
  }, [center, attractions, nearbyHits]);

  const isLoadingSuggestions =
    attractions.status === 'loading' || nearbyHits === null;

  const day =
    state.status === 'ready'
      ? state.days.find(d => d.dayNumber === dayNumber)
      : undefined;
  const stops = day?.stops ?? [];

  const findAdded = (hit: SearchHit): TripStop | undefined =>
    stops.find(
      stop =>
        stop.id === hit.id ||
        (removeAccents(stop.name) === removeAccents(hit.name) &&
          distanceInMeters(stop.lat, stop.lng, hit.lat, hit.lng) <
            SAME_PLACE_DISTANCE_M),
    );

  const toggle = async (hit: SearchHit) => {
    if (!day) return;
    const existing = findAdded(hit);
    if (!existing && stops.length >= MAX_STOPS_PER_DAY) {
      feedback.warning(
        'Đã đủ địa điểm',
        `Mỗi ngày tối đa ${MAX_STOPS_PER_DAY} địa điểm.`,
      );
      return;
    }
    try {
      await saveDay(tripId, {
        ...day,
        stops: existing
          ? stops.filter(stop => stop.id !== existing.id)
          : [...stops, searchHitToStop(hit, stops)],
      });
    } catch (error) {
      feedback.error('Không lưu được', getFirestoreErrorMessage(error));
    }
  };

  const renderResults = () => {
    const isSearching = search.isSearching;
    const hits = isSearching
      ? [...search.nearbyHits, ...search.everywhereHits]
      : suggestions;
    const visible = hits.filter(hit => matchesAddPlaceFilter(hit, filter));
    const isLoading = isSearching
      ? search.status === 'loading' && !hits.length
      : isLoadingSuggestions;
    const error = isSearching && search.status === 'error' ? search.error : '';

    if (isLoading) {
      return SKELETON_ROWS.map(i => (
        <View
          key={i}
          style={{ flexDirection: 'row', gap: S.md, paddingVertical: S.md }}
        >
          <View
            style={{
              width: 76,
              height: 76,
              borderRadius: 14,
              backgroundColor: C.aqua,
            }}
          />
          <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
            <View
              style={{
                height: 12,
                width: '70%',
                borderRadius: 6,
                backgroundColor: C.line,
              }}
            />
            <View
              style={{
                height: 10,
                width: '45%',
                borderRadius: 5,
                backgroundColor: C.line,
              }}
            />
          </View>
        </View>
      ));
    }
    if (error) {
      return (
        <Card style={{ padding: S.lg, marginTop: S.md }}>
          <T size={F.small} color={C.navy}>
            Không tải được địa điểm: {error}
          </T>
        </Card>
      );
    }
    if (!visible.length && !isSearching && attractions.status === 'error') {
      return (
        <Empty
          title="Không tải được địa điểm"
          detail={attractions.message}
          cta="Thử lại"
          onPress={attractions.reload}
        />
      );
    }
    if (!visible.length) {
      return (
        <View style={{ marginTop: S.lg }}>
          <Empty
            title="Không có địa điểm phù hợp"
            detail={
              query.trim()
                ? 'Thử từ khoá khác hoặc chọn "Tất cả".'
                : 'Thử chọn danh mục khác.'
            }
          />
        </View>
      );
    }
    return (
      <>
        {visible.slice(0, shownCount).map(hit => (
          <AddPlaceRow
            key={hit.id}
            hit={hit}
            isAdded={!!findAdded(hit)}
            onToggle={() => toggle(hit)}
          />
        ))}
        {visible.length > shownCount ? (
          <Btn
            label={`Tải thêm (${shownCount}/${visible.length})`}
            outline
            onPress={() => setShownCount(count => count + PAGE_SIZE)}
            style={{ marginTop: S.md }}
          />
        ) : null}
      </>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScreenHeader
        title="Thêm địa điểm"
        subtitle={province ? `Ngày ${dayNumber} · ${province.name}` : undefined}
        onBack={navigation.goBack}
      />
      <View style={{ paddingHorizontal: S.gutter }}>
        <Searchbar
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          placeholder={`Tìm quán cà phê, địa điểm, món ăn ở ${
            province?.name ?? ''
          }...`}
        />
        <AddPlaceFilters selected={filter} onSelect={setFilter} />
      </View>
      <View style={{ flex: 1 }}>
        <ScrollView
          ref={scrollTop.ref}
          onScroll={scrollTop.onScroll}
          scrollEventThrottle={100}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{
            paddingHorizontal: S.gutter,
            paddingBottom: S.lg,
          }}
        >
          {state.status === 'ready' ? (
            renderResults()
          ) : (
            <TripLoadMessage state={state} />
          )}
          <T
            size={10}
            color={C.muted}
            style={{ marginTop: S.lg, textAlign: 'center' }}
          >
            Khoảng cách tính từ trung tâm {province?.name ?? 'tỉnh'} · Dữ liệu ©
            OpenStreetMap contributors, Wikidata · Powered by Geoapify
          </T>
        </ScrollView>
        <ScrollTopButton
          visible={scrollTop.isVisible}
          onPress={scrollTop.scrollToTop}
        />
      </View>
      <View
        style={{
          paddingHorizontal: S.gutter,
          paddingVertical: S.sm,
          borderTopWidth: 1,
          borderColor: C.line,
          backgroundColor: C.white,
          marginBottom: S.md,
        }}
      >
        <Btn
          label={`Xong · Ngày ${dayNumber} có ${stops.length} điểm`}
          icon="checkmark"
          onPress={navigation.goBack}
        />
      </View>
    </SafeAreaView>
  );
}
