import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PlaceImage } from '../../../components';
import { provincePhoto } from '../../../data/provincePhotos';
import { useNearbyHits } from '../../../hooks/useNearbyHits';
import { usePageSlice } from '../../../hooks/usePageSlice';
import { useProvinceAttractions } from '../../../hooks/useProvinceAttractions';
import { usePagedPublicTrips } from '../../../hooks/usePagedPublicTrips';
import { useProvinceTripCount } from '../../../hooks/useProvinceTripCount';
import type { PlaceDetailData } from '../../../types/place';
import type { Province } from '../../../types/province';
import type { Trip } from '../../../types/trip';
import { Btn } from '../../../ui/Btn';
import { Chip } from '../../../ui/Chip';
import { ChipScroll } from '../../../ui/ChipScroll';
import { Circle } from '../../../ui/Circle';
import { Empty } from '../../../ui/Empty';
import { Sect } from '../../../ui/Sect';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S } from '../../../ui/tokens';
import { openUrl } from '../../../utils/links';
import { PlanCard } from '../../community/components/PlanCard';
import {
  ProvincePlace,
  attractionToProvincePlace,
  hitToProvincePlace,
} from '../provincePlace';
import { ProvincePlaceCard } from './ProvincePlaceCard';
import { ProvincePlaceRow } from './ProvincePlaceRow';
import { ProvinceStat } from './ProvinceStat';
import { ScrollTopButton } from '../../../components/ScrollTopButton';
import { useScrollToTop } from '../../../hooks/useScrollToTop';

const TABS = ['Tổng quan', 'Đi đâu', 'Ăn gì', 'Cà phê', 'Lịch trình'] as const;
type Tab = (typeof TABS)[number];

const HERO_HEIGHT = 220;
const SKELETON_COUNT = 3;
/** Số điểm nổi bật xếp ngang ở tab Tổng quan. */
const HIGHLIGHT_COUNT = 10;
const MAX_PREVIEW_PLANS = 2;

type ProvinceContentProps = {
  province: Province;
  onBack: () => void;
  onPlacePress: (place: PlaceDetailData) => void;
  onPlanPress: (trip: Trip) => void;
  onCreateTrip: () => void;
};

/**
 * Nội dung trang chi tiết tỉnh: ảnh lớn, tên, các tab (Tổng quan, Đi đâu, Ăn gì, Cà phê, Lịch trình)
 * và nút "Tạo chuyến đi ở đây".
 */
export function ProvinceContent({
  province,
  onBack,
  onPlacePress,
  onPlanPress,
  onCreateTrip,
}: ProvinceContentProps) {
  const scrollTop = useScrollToTop();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('Tổng quan');

  const center = useMemo(
    () => ({ lat: province.lat, lng: province.lng }),
    [province],
  );
  const attractions = useProvinceAttractions(province);
  // Quán ăn và quán cà phê chỉ tải khi mở tab cần đến chúng.
  const needsPool = tab === 'Ăn gì' || tab === 'Cà phê';
  const pool = useNearbyHits(needsPool ? center : null);
  // Lịch trình của tỉnh tải từng trang (mới đăng trước) thay vì tải hết một lúc.
  const { state: plans, loadMore: loadMorePlans } = usePagedPublicTrips(
    province.id,
    'Mới nhất',
  );
  const planTotal = useProvinceTripCount(province.id);

  const photo = provincePhoto(province.name);
  const places: ProvincePlace[] =
    attractions.status === 'ready'
      ? attractions.places.map(p => attractionToProvincePlace(p, center))
      : [];
  const foodPlaces = (pool ?? [])
    .filter(hit => hit.group === 'food' && !hit.isCafe)
    .map(hitToProvincePlace);
  const cafePlaces = (pool ?? [])
    .filter(hit => hit.isCafe)
    .map(hitToProvincePlace);
  const planList = plans.status === 'ready' ? plans.trips : [];
  // Danh sách địa điểm hiện từng 10 mục, bấm "Tải thêm" để xem tiếp.
  const placePage = usePageSlice(places, province.id);
  const foodPage = usePageSlice(foodPlaces, province.id);
  const cafePage = usePageSlice(cafePlaces, province.id);

  const renderPlanList = (list: Trip[]) =>
    list.length ? (
      list.map(trip => (
        <PlanCard key={trip.id} trip={trip} onPress={() => onPlanPress(trip)} />
      ))
    ) : (
      <Empty
        title="Chưa có lịch trình"
        detail="Bạn có thể trở thành người đầu tiên chia sẻ kế hoạch ở đây."
        cta="Tạo chuyến đi"
        onPress={onCreateTrip}
      />
    );

  const renderRows = (
    page: ReturnType<typeof usePageSlice<ProvincePlace>>,
    emptyTitle: string,
  ) =>
    page.visible.length ? (
      <>
        {page.visible.map(place => (
          <ProvincePlaceRow
            key={place.id}
            place={place}
            onPress={() => onPlacePress(place.detail)}
          />
        ))}
        {page.hasMore ? (
          <Btn
            label={`Tải thêm địa điểm (${page.visible.length}/${page.total})`}
            outline
            onPress={page.loadMore}
            style={{ marginTop: S.sm }}
          />
        ) : null}
      </>
    ) : (
      <Empty
        title={emptyTitle}
        detail="Thử danh mục khác hoặc chọn một tỉnh khác."
      />
    );

  const renderSkeletons = () => (
    <View style={{ gap: S.md }}>
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <View
          key={i}
          style={{ height: 84, borderRadius: 14, backgroundColor: C.aqua }}
        />
      ))}
    </View>
  );

  const renderHighlights = () => {
    if (attractions.status === 'loading') {
      return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <View
              key={i}
              style={{
                width: 172,
                height: 180,
                marginRight: S.md,
                borderRadius: R.card,
                backgroundColor: C.aqua,
              }}
            />
          ))}
        </ScrollView>
      );
    }
    if (attractions.status === 'error') {
      return (
        <Empty
          title="Không tải được điểm du lịch"
          detail={attractions.message}
          cta="Thử lại"
          onPress={attractions.reload}
        />
      );
    }
    if (!places.length) {
      return (
        <Empty
          title="Nội dung đang cập nhật"
          detail="Nguồn dữ liệu mở chưa có điểm du lịch nào quanh khu vực này."
        />
      );
    }
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginRight: -S.gutter }}
        contentContainerStyle={{ paddingRight: S.gutter }}
      >
        {places.slice(0, HIGHLIGHT_COUNT).map(place => (
          <ProvincePlaceCard
            key={place.id}
            place={place}
            onPress={() => onPlacePress(place.detail)}
          />
        ))}
      </ScrollView>
    );
  };

  const renderOverview = () => (
    <>
      <X style={{ marginTop: S.lg, gap: S.sm }}>
        <ProvinceStat
          icon="location-outline"
          value={places.length}
          label="điểm du lịch"
        />
        <ProvinceStat
          icon="calendar-outline"
          value={planTotal ?? planList.length}
          label="lịch trình"
        />
      </X>
      <Sect title="Giới thiệu" />
      <T size={F.body} color={C.muted} style={{ lineHeight: F.body * 1.6 }}>
        {province.name} thuộc miền {province.region}. {province.tagline}.
      </T>
      <Sect
        title="Địa điểm nổi bật"
        link="Xem tất cả"
        onLink={() => setTab('Đi đâu')}
      />
      {renderHighlights()}
      <Sect
        title="Lịch trình cộng đồng"
        link="Xem tất cả"
        onLink={() => setTab('Lịch trình')}
      />
      {renderPlanList(planList.slice(0, MAX_PREVIEW_PLANS))}
    </>
  );

  const renderTab = () => {
    if (tab === 'Tổng quan') return renderOverview();
    if (tab === 'Lịch trình') {
      return (
        <>
          <Sect
            title={`Lịch trình từ cộng đồng (${planTotal ?? planList.length})`}
          />
          {renderPlanList(planList)}
          {plans.status === 'ready' && plans.hasMore ? (
            <Btn
              label={
                plans.isLoadingMore ? 'Đang tải...' : 'Tải thêm lịch trình'
              }
              outline
              disabled={plans.isLoadingMore}
              onPress={loadMorePlans}
              style={{ marginTop: S.sm }}
            />
          ) : null}
        </>
      );
    }
    if (tab === 'Đi đâu') {
      return (
        <>
          <Sect title="Địa điểm được gợi ý" />
          {attractions.status === 'loading'
            ? renderSkeletons()
            : renderRows(placePage, 'Chưa có địa điểm')}
          {attractions.status === 'ready' && attractions.isRefining ? (
            <T size={F.caption} color={C.muted} style={{ marginTop: S.sm }}>
              Đang bổ sung thêm ảnh và mô tả từ Wikidata...
            </T>
          ) : null}
        </>
      );
    }
    const isFood = tab === 'Ăn gì';
    return (
      <>
        <Sect title={isFood ? 'Ăn gì ngon?' : 'Góc cà phê đẹp'} />
        {pool === null
          ? renderSkeletons()
          : renderRows(
              isFood ? foodPage : cafePage,
              isFood ? 'Chưa có quán ăn' : 'Chưa có quán cà phê',
            )}
      </>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scrollTop.ref}
        onScroll={scrollTop.onScroll}
        scrollEventThrottle={100}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        style={{ flex: 1, backgroundColor: C.bg }}
      >
        <PlaceImage
          photo={photo}
          showIllustrativeBadge={false}
          style={{ height: HERO_HEIGHT + insets.top }}
        >
          <View
            style={{
              position: 'absolute',
              top: insets.top + S.sm,
              left: S.lg,
            }}
          >
            <Circle
              name="chevron-back"
              white
              label="Quay lại"
              onPress={onBack}
            />
          </View>
        </PlaceImage>
        <View
          style={{
            backgroundColor: C.bg,
            borderTopLeftRadius: R.sheet,
            borderTopRightRadius: R.sheet,
            marginTop: -S.xl,
            padding: S.gutter,
            minHeight: 520,
          }}
        >
          <View
            style={{
              alignSelf: 'center',
              width: 48,
              height: 5,
              borderRadius: 3,
              backgroundColor: C.line,
              marginBottom: S.lg,
            }}
          />
          <T size={F.small} color={C.primary} bold>
            Miền {province.region}
          </T>
          <T size={F.h1} bold color={C.navy}>
            {province.name}
          </T>
          <T size={F.small} color={C.muted}>
            {province.tagline}
          </T>
          {photo?.page ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => openUrl(photo.page!)}
              style={{ alignSelf: 'flex-start', paddingVertical: S.xs }}
            >
              <T size={F.caption} color={C.primary}>
                Ảnh: Wikimedia Commons · xem tác giả và giấy phép
              </T>
            </Pressable>
          ) : null}
          <View style={{ marginTop: S.lg }}>
            <ChipScroll>
              {TABS.map(name => (
                <Chip
                  key={name}
                  label={name}
                  active={name === tab}
                  onPress={() => setTab(name)}
                />
              ))}
            </ChipScroll>
          </View>

          {renderTab()}

          <T size={10} color={C.muted} style={{ marginTop: S.lg }}>
            Dữ liệu: Wikidata (CC0), © OpenStreetMap contributors · Powered by
            Geoapify · Ảnh: Wikimedia Commons
          </T>
          <Btn
            label="Tạo chuyến đi ở đây"
            icon="add"
            onPress={onCreateTrip}
            style={{ marginTop: S.lg }}
          />
        </View>
      </ScrollView>
      <ScrollTopButton
        visible={scrollTop.isVisible}
        onPress={scrollTop.scrollToTop}
      />
    </View>
  );
}
