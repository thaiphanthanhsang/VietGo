import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import {
  AppText,
  BottomPanel,
  Button,
  Icon,
  ProvincePickerModal,
  TravelMap,
} from '../../components';
import { neighborRings } from '../../data/neighborMask';
import { getProvinceById, provinces } from '../../data/provinces';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useCurrentLocation } from '../../hooks/useCurrentLocation';
import { useProvinceAttractions } from '../../hooks/useProvinceAttractions';
import { MAP_BG } from '../../map/mapHtml';
import type { MapEvent, MapInit, TravelMapHandle } from '../../map/mapTypes';
import {
  MAJOR_PROVINCE_IDS,
  RegionKey,
  VIETNAM_MAP_LABELS,
  getRegionBounds,
} from '../../map/regions';
import { cardShadow, colors, fontSize, radius, spacing } from '../../theme';
import type { Coordinates } from '../../types/location';
import type { MainTabParamList } from '../../types/navigation';
import type { PlaceDetailData } from '../../types/place';
import type { Province } from '../../types/province';
import { MapActionBar } from './components/MapActionBar';
import { PinPanel } from './components/PinPanel';
import { ProvincePanel } from './components/ProvincePanel';
import { RegionTabs } from './components/RegionTabs';
import { feedback } from '../../feedback/feedback';

type Props = BottomTabScreenProps<MainTabParamList, 'Map'>;

/** Đang xem một tỉnh (từ chạm trên bản đồ) hoặc một địa điểm được ghim (từ màn chi tiết địa điểm). */
type Selection =
  | { kind: 'province'; province: Province }
  | { kind: 'pin'; place: PlaceDetailData };

const MAP_INIT: MapInit = {
  provinces: provinces.map(province => ({
    id: province.id,
    name: province.name,
    lat: province.lat,
    lng: province.lng,
    major: MAJOR_PROVINCE_IDS.includes(province.id),
  })),
  mask: neighborRings,
  labels: VIETNAM_MAP_LABELS,
};

/** Chiều cao vùng nút nổi ở đáy, để bản đồ chừa chỗ khi canh khung. */
const CONTROLS_HEIGHT = 150;
const PANEL_HEIGHT_RATIO = 0.55;
const PROVINCE_ZOOM = 9;
const PIN_ZOOM = 16;
const MY_LOCATION_ZOOM = 13;

export function MapScreen({ navigation, route }: Props) {
  const appNavigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const map = useRef<TravelMapHandle>(null);

  const [region, setRegion] = useState<RegionKey>('all');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  // Đổi `mapAttempt` để dựng lại WebView khi người dùng bấm "Thử lại".
  const [mapAttempt, setMapAttempt] = useState(0);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [screenHeight, setScreenHeight] = useState(0);
  const [locateRequested, setLocateRequested] = useState(false);

  const panelHeight = Math.round(screenHeight * PANEL_HEIGHT_RATIO);
  const selectedProvince =
    selection?.kind === 'province' ? selection.province : null;
  const attractions = useProvinceAttractions(selectedProvince);
  const attractionPlaces =
    attractions.status === 'ready' ? attractions.places : null;
  const {
    coordinates,
    message: locationMessage,
    requestLocation,
  } = useCurrentLocation();

  // Giữ nội dung bảng cuối cùng để bảng vẫn hiển thị đúng trong lúc trượt xuống.
  const lastSelection = useRef<Selection | null>(null);
  if (selection) lastSelection.current = selection;

  // ---- Điều khiển bản đồ -------------------------------------------------

  const clearPlaces = () =>
    map.current?.send({ type: 'places', items: [], selected: null });
  const showRegion = (key: RegionKey) =>
    map.current?.send({
      type: 'fit',
      bounds: getRegionBounds(key),
      bottom: CONTROLS_HEIGHT,
    });

  const selectProvince = (province: Province) => {
    clearPlaces();
    setSelection({ kind: 'province', province });
    map.current?.send({
      type: 'fly',
      lat: province.lat,
      lng: province.lng,
      zoom: PROVINCE_ZOOM,
      bottom: panelHeight,
    });
  };

  const selectPin = (place: PlaceDetailData) => {
    setSelection({ kind: 'pin', place });
    map.current?.send({
      type: 'places',
      items: [
        {
          id: 'pin',
          name: place.name,
          lat: place.lat,
          lng: place.lng,
          image: place.photo.uri,
          color: colors.coral,
        },
      ],
      selected: 'pin',
    });
    map.current?.send({
      type: 'fly',
      lat: place.lat,
      lng: place.lng,
      zoom: PIN_ZOOM,
      bottom: panelHeight,
    });
  };

  const closePanel = () => {
    setSelection(null);
    clearPlaces();
    showRegion(region);
  };

  const changeRegion = (key: RegionKey) => {
    setRegion(key);
    setSelection(null);
    clearPlaces();
    showRegion(key);
  };

  /** Chọn ngẫu nhiên một tỉnh trong miền đang xem, để khám phá. */
  const selectRandomProvince = () => {
    const pool = provinces.filter(p => region === 'all' || p.region === region);
    selectProvince(pool[Math.floor(Math.random() * pool.length)]);
  };

  const openPlaceDetail = (place: PlaceDetailData) =>
    appNavigation.navigate('PlaceDetail', { place });

  // Chạm vào pin trên bản đồ: mở màn chi tiết của địa điểm tương ứng.
  const handlePlaceTap = (placeId: string) => {
    if (selection?.kind === 'pin') return openPlaceDetail(selection.place);
    if (attractions.status !== 'ready') return;
    const place = attractions.places.find(p => p.id === placeId);
    if (place) openPlaceDetail(place);
  };

  const handleMapEvent = (event: MapEvent) => {
    switch (event.type) {
      case 'ready': {
        setIsMapReady(true);
        setLoadFailed(false);
        showRegion(region);
        break;
      }
      case 'province': {
        const province = getProvinceById(event.id);
        if (province) selectProvince(province);
        break;
      }
      case 'place':
        handlePlaceTap(event.id);
        break;
      case 'error':
        setLoadFailed(true);
        break;
    }
  };

  const retryMap = () => {
    setIsMapReady(false);
    setLoadFailed(false);
    setMapAttempt(attempt => attempt + 1);
  };

  // ---- Vị trí của bạn ----------------------------------------------------

  const showMyLocation = (position: Coordinates) => {
    map.current?.send({ type: 'me', lat: position.lat, lng: position.lng });
    map.current?.send({
      type: 'fly',
      lat: position.lat,
      lng: position.lng,
      zoom: MY_LOCATION_ZOOM,
    });
  };

  const locateMe = async () => {
    if (coordinates) return showMyLocation(coordinates);
    setLocateRequested(true);
    await requestLocation();
  };

  useEffect(() => {
    if (!locateRequested) return;
    if (coordinates) {
      showMyLocation(coordinates);
      setLocateRequested(false);
    } else if (locationMessage) {
      feedback.error('Không lấy được vị trí', locationMessage);
      setLocateRequested(false);
    }
  }, [locateRequested, coordinates, locationMessage]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Đồng bộ với React state ------------------------------------------

  // Điểm du lịch của tỉnh đang chọn tải xong thì đặt pin ảnh lên bản đồ.
  useEffect(() => {
    if (!attractionPlaces || !selectedProvince) return;
    map.current?.send({
      type: 'places',
      items: attractionPlaces.map(place => ({
        id: place.id,
        name: place.name,
        lat: place.lat,
        lng: place.lng,
        image: place.photo.uri,
      })),
      selected: null,
    });
    // Danh sách đổi (OpenStreetMap trước, bản đầy đủ sau) thì đặt lại pin.
  }, [attractionPlaces, selectedProvince]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tham số từ màn khác (mở một tỉnh hoặc ghim một địa điểm); xử lý xong thì xoá để không lặp lại.
  useEffect(() => {
    if (!isMapReady) return;
    const { provinceId, pin } = route.params ?? {};
    if (!provinceId && !pin) return;
    const province = provinceId ? getProvinceById(provinceId) : undefined;
    if (province) selectProvince(province);
    else if (pin) selectPin(pin);
    navigation.setParams({ provinceId: undefined, pin: undefined });
  }, [route.params, isMapReady]); // eslint-disable-line react-hooks/exhaustive-deps

  const panel = lastSelection.current;

  return (
    <View
      style={styles.screen}
      onLayout={event => setScreenHeight(event.nativeEvent.layout.height)}
    >
      <TravelMap
        key={mapAttempt}
        ref={map}
        init={MAP_INIT}
        onEvent={handleMapEvent}
      />

      {loadFailed ? (
        <View style={[styles.errorBanner, { top: insets.top + spacing.md }]}>
          <AppText size={fontSize.small} color={colors.navy}>
            Không tải được bản đồ. Kiểm tra kết nối mạng.
          </AppText>
          <Button label="Thử lại" variant="outline" onPress={retryMap} />
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => appNavigation.navigate('NearbyMap')}
        style={[styles.nearbyButton, { top: insets.top + spacing.md }]}
      >
        <Icon name="navigate" size={18} color={colors.white} />
        <AppText bold size={fontSize.small} color={colors.white}>
          Gần bạn
        </AppText>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Vị trí của bạn"
        onPress={locateMe}
        style={[styles.locateButton, { top: insets.top + spacing.md }]}
      >
        <Icon name="locate" size={24} color={colors.white} />
      </Pressable>

      {selection ? null : (
        <View pointerEvents="box-none" style={styles.controls}>
          <View style={styles.regionTabs}>
            <RegionTabs selected={region} onSelect={changeRegion} />
          </View>
          <AppText
            size={fontSize.small}
            color={colors.muted}
            style={styles.hint}
          >
            Chọn miền để phóng to · chạm tỉnh để xem điểm du lịch
          </AppText>
          <MapActionBar
            onCommunityPress={() =>
              appNavigation.navigate('MainTabs', { screen: 'Community' })
            }
            onRandomPress={selectRandomProvince}
            onSearchPress={() => setIsPickerOpen(true)}
          />
        </View>
      )}

      <BottomPanel visible={!!selection} height={panelHeight}>
        {panel?.kind === 'province' ? (
          <ProvincePanel
            province={panel.province}
            attractions={attractions}
            onClose={closePanel}
            onOpenProvince={() =>
              appNavigation.navigate('ProvinceDetail', {
                provinceId: panel.province.id,
              })
            }
            onPlacePress={openPlaceDetail}
          />
        ) : null}
        {panel?.kind === 'pin' ? (
          <PinPanel
            place={panel.place}
            onClose={closePanel}
            onOpenDetail={() => openPlaceDetail(panel.place)}
          />
        ) : null}
      </BottomPanel>

      <ProvincePickerModal
        visible={isPickerOpen}
        extendsUnderStatusBar
        onClose={() => setIsPickerOpen(false)}
        onSelect={selectProvince}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: MAP_BG },
  controls: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    alignItems: 'center',
  },
  regionTabs: { width: '88%', maxWidth: 360 },
  hint: { marginVertical: spacing.sm, textAlign: 'center' },
  nearbyButton: {
    position: 'absolute',
    left: spacing.gutter,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 26,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
    ...cardShadow,
  },
  locateButton: {
    position: 'absolute',
    right: spacing.gutter,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coral,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
    ...cardShadow,
  },
  errorBanner: {
    position: 'absolute',
    left: spacing.gutter,
    right: spacing.gutter + 64,
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
});
