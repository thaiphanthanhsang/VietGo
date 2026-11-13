import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Button,
  IconButton,
  MessageCard,
  SearchFilterBar,
  SearchInput,
  TravelMap,
} from '../../components';
import { neighborRings } from '../../data/neighborMask';
import { useNearbyPlaces } from '../../hooks/useNearbyPlaces';
import { useSearch } from '../../hooks/useSearch';
import { MAP_BG } from '../../map/mapHtml';
import type { MapEvent, MapInit, TravelMapHandle } from '../../map/mapTypes';
import { placeToSearchHit } from '../../services/search/toSearchHit';
import { cardShadow, colors, fontSize, radius, spacing } from '../../theme';
import type { AppStackParamList } from '../../types/navigation';
import type { SearchFilter, SearchHit } from '../../types/search';
import { openDirections } from '../../utils/links';
import { hitToMapPoint } from '../../utils/mapMarkers';
import { matchesFilter } from '../../utils/searchFilter';
import {
  nearbyPlaceToDetail,
  searchHitToDetail,
} from '../../utils/toPlaceDetail';
import { PlaceStrip } from './components/PlaceStrip';
import { SelectedPlaceBar } from './components/SelectedPlaceBar';

type Props = NativeStackScreenProps<AppStackParamList, 'NearbyMap'>;

// Bản đồ chỉ cần nền đường phố và vùng phủ nước lân cận; không có chấm tỉnh hay nhãn biển.
const MAP_INIT: MapInit = { provinces: [], mask: neighborRings, labels: [] };

/** Chiều cao vùng thẻ ở đáy (thanh chọn + dải thẻ), để bản đồ chừa chỗ khi bay tới một điểm. */
const BOTTOM_AREA_HEIGHT = 250;
const MY_LOCATION_ZOOM = 15;
const PLACE_ZOOM = 16;
const MAX_MARKERS = 60;

export function NearbyMapScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const map = useRef<TravelMapHandle>(null);
  // Địa điểm được bấm ở trang Khám phá: chọn sẵn khi dữ liệu và bản đồ đã sẵn sàng, rồi mới bỏ.
  const pendingPlaceId = useRef(route.params?.selectedPlaceId ?? null);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>(
    route.params?.initialFilter ?? 'all',
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const nearby = useNearbyPlaces();
  const coordinates = nearby.coordinates ?? null;
  const search = useSearch(query, coordinates);

  // Chưa gõ gì: địa điểm quanh bạn. Có từ khoá: kết quả tìm kiếm (quanh bạn trước, rồi khắp Việt Nam).
  const hits = useMemo(() => {
    const source = search.isSearching
      ? [...search.nearbyHits, ...search.everywhereHits]
      : nearby.places.map(placeToSearchHit);
    const visible = source
      .filter(hit => matchesFilter(hit, filter))
      .slice(0, MAX_MARKERS);
    // Điểm được chọn sẵn có thể nằm ngoài MAX_MARKERS: thêm vào để vẫn hiện trên bản đồ.
    const pinnedId = route.params?.selectedPlaceId;
    const pinned = pinnedId
      ? nearby.places.find(place => place.id === pinnedId)
      : undefined;
    if (
      pinned &&
      !search.isSearching &&
      !visible.some(h => h.id === `near:${pinned.id}`)
    ) {
      visible.unshift(placeToSearchHit(pinned));
    }
    return visible;
  }, [
    search.isSearching,
    search.nearbyHits,
    search.everywhereHits,
    nearby.places,
    filter,
    route.params?.selectedPlaceId,
  ]);

  const selectedHit = hits.find(hit => hit.id === selectedId) ?? null;

  // ---- Đồng bộ với bản đồ ------------------------------------------------

  // Có vị trí và bản đồ sẵn sàng: đặt chấm "bạn ở đây" và bay tới.
  useEffect(() => {
    if (!isMapReady || !coordinates) return;
    map.current?.send({
      type: 'me',
      lat: coordinates.lat,
      lng: coordinates.lng,
    });
    if (pendingPlaceId.current) return;
    map.current?.send({
      type: 'fly',
      lat: coordinates.lat,
      lng: coordinates.lng,
      zoom: MY_LOCATION_ZOOM,
      bottom: BOTTOM_AREA_HEIGHT,
    });
  }, [isMapReady, coordinates]);

  // Chọn sẵn địa điểm được bấm ở trang Khám phá và bay tới đó.
  useEffect(() => {
    const placeId = pendingPlaceId.current;
    if (!placeId || (!isMapReady && !loadFailed)) return;
    const place = nearby.places.find(p => p.id === placeId);
    if (!place) return;
    pendingPlaceId.current = null;
    selectHit(placeToSearchHit(place));
  }, [isMapReady, loadFailed, nearby.places]); // eslint-disable-line react-hooks/exhaustive-deps

  // Danh sách hoặc điểm đang chọn đổi: vẽ lại pin.
  useEffect(() => {
    if (!isMapReady) return;
    map.current?.send({
      type: 'places',
      items: hits.map(hitToMapPoint),
      selected: selectedId,
    });
  }, [isMapReady, hits, selectedId]);

  // ---- Thao tác ----------------------------------------------------------

  const selectHit = (hit: SearchHit) => {
    Keyboard.dismiss();
    setSelectedId(hit.id);
    map.current?.send({
      type: 'fly',
      lat: hit.lat,
      lng: hit.lng,
      zoom: PLACE_ZOOM,
      bottom: BOTTOM_AREA_HEIGHT,
    });
  };

  const handleMapEvent = (event: MapEvent) => {
    if (event.type === 'ready') setIsMapReady(true);
    else if (event.type === 'error') setLoadFailed(true);
    else if (event.type === 'place') setSelectedId(event.id);
  };

  const changeQuery = (text: string) => {
    setQuery(text);
    setSelectedId(null);
  };

  // Địa điểm quanh bạn có đủ thông tin (giờ mở cửa, trang web); kết quả tìm kiếm chỉ có thông tin cơ bản.
  const openDetail = (hit: SearchHit) => {
    const nearbyPlace = nearby.places.find(
      place => `near:${place.id}` === hit.id,
    );
    navigation.navigate('PlaceDetail', {
      place: nearbyPlace
        ? nearbyPlaceToDetail(nearbyPlace)
        : searchHitToDetail(hit),
    });
  };

  // ---- Hiển thị ---------------------------------------------------------

  const renderBottom = () => {
    if (nearby.status === 'needPermission') {
      return (
        <View style={styles.message}>
          <MessageCard>
            <AppText bold color={colors.navy}>
              Bật vị trí để xem địa điểm quanh bạn
            </AppText>
            <AppText size={fontSize.small} color={colors.muted}>
              VietGo chỉ dùng vị trí khi bạn đang mở app.
            </AppText>
            <Button label="Bật vị trí" onPress={nearby.enableLocation} />
          </MessageCard>
        </View>
      );
    }
    if (nearby.status === 'error') {
      return (
        <View style={styles.message}>
          <MessageCard>
            <AppText size={fontSize.small} color={colors.navy}>
              {nearby.message}
            </AppText>
            <Button label="Thử lại" variant="outline" onPress={nearby.retry} />
          </MessageCard>
        </View>
      );
    }
    if (nearby.status === 'checking' || nearby.status === 'loading') {
      return <Hint text="Đang tìm địa điểm quanh bạn…" />;
    }
    if (search.isSearching && search.status === 'loading' && !hits.length) {
      return <Hint text="Đang tìm…" />;
    }
    if (!hits.length) {
      return (
        <Hint
          text={
            search.isSearching
              ? 'Không tìm thấy kết quả phù hợp.'
              : 'Chưa có địa điểm phù hợp quanh bạn.'
          }
        />
      );
    }
    return (
      <>
        {selectedHit ? (
          <SelectedPlaceBar
            hit={selectedHit}
            onOpenDetail={() => openDetail(selectedHit)}
            onDirections={() =>
              openDirections(selectedHit.lat, selectedHit.lng)
            }
          />
        ) : null}
        <View style={styles.strip}>
          <PlaceStrip
            hits={hits}
            selectedId={selectedId}
            onSelect={selectHit}
          />
        </View>
      </>
    );
  };

  return (
    <View style={styles.screen}>
      <TravelMap ref={map} init={MAP_INIT} onEvent={handleMapEvent} />

      <View
        pointerEvents="box-none"
        style={[styles.top, { paddingTop: insets.top + spacing.sm }]}
      >
        <View style={styles.searchRow}>
          <IconButton
            icon="chevron-back"
            label="Quay lại"
            onPress={navigation.goBack}
          />
          <SearchInput
            value={query}
            onChangeText={changeQuery}
            placeholder="Tìm quán ăn, chỗ chơi, check-in..."
          />
        </View>
        <View style={styles.filters}>
          <SearchFilterBar selected={filter} onSelect={setFilter} />
        </View>
        {loadFailed ? (
          <View style={styles.error}>
            <AppText size={fontSize.small} color={colors.navy}>
              Không tải được bản đồ. Kiểm tra kết nối mạng rồi vào lại màn này.
            </AppText>
          </View>
        ) : null}
      </View>

      <View
        pointerEvents="box-none"
        style={[styles.bottom, { paddingBottom: insets.bottom + spacing.md }]}
      >
        {renderBottom()}
        <AppText size={10} color={colors.muted} style={styles.credit}>
          Powered by Geoapify · © OpenStreetMap contributors · © OpenFreeMap
        </AppText>
      </View>
    </View>
  );
}

function Hint({ text }: { text: string }) {
  return (
    <View style={styles.hint}>
      <AppText size={fontSize.small} color={colors.navy}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: MAP_BG },
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.gutter,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  filters: { marginTop: spacing.md },
  error: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: spacing.md,
  },
  message: { marginHorizontal: spacing.gutter },
  strip: { marginTop: spacing.xs },
  hint: {
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    ...cardShadow,
  },
  credit: { textAlign: 'center' },
});
