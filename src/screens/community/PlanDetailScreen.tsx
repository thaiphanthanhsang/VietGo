import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { IconName } from '../../components';
import { getBudgetLabel } from '../../constants/trip';
import { getProvinceById } from '../../data/provinces';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useAuth } from '../../hooks/useAuth';
import { useTripDetail } from '../../hooks/useTripDetail';
import { useTripLikes } from '../../hooks/useTripLikes';
import { copyTrip } from '../../services/tripService';
import type { CommunityStackParamList } from '../../types/navigation';
import type { Trip } from '../../types/trip';
import { Empty } from '../../ui/Empty';
import { Ic } from '../../ui/Ic';
import { T } from '../../ui/T';
import { X } from '../../ui/X';
import { C, F, R, S } from '../../ui/tokens';
import { getFirestoreErrorMessage } from '../../utils/firestoreErrors';
import { formatMoney } from '../../utils/money';
import { shareTrip } from '../../utils/shareTrip';
import {
  addDays,
  formatDMY,
  formatDaysLabel,
  toIsoDate,
} from '../../utils/tripDates';
import { UserAvatar } from '../../ui/UserAvatar';
import { PlanActionBar } from './components/PlanActionBar';
import { PlanCostTab } from './components/PlanCostTab';
import { PlanHero } from './components/PlanHero';
import { PlanScheduleTab } from './components/PlanScheduleTab';
import { PlanTabBar, PlanTab } from './components/PlanTabBar';
import { PlanTipsTab } from './components/PlanTipsTab';
import { feedback } from '../../feedback/feedback';
import { ScrollTopButton } from '../../components/ScrollTopButton';
import { useScrollToTop } from '../../hooks/useScrollToTop';

type Props = NativeStackScreenProps<CommunityStackParamList, 'PlanDetail'>;

/** Ngày đi gợi ý cho bản sao: sau hôm nay bấy nhiêu ngày. */
const COPY_LEAD_DAYS = 14;

/** Chi tiết một lịch trình cộng đồng: lịch từng ngày, chi phí, kinh nghiệm và nút "Dùng lịch trình này". */
export function PlanDetailScreen({ navigation, route }: Props) {
  const scrollTop = useScrollToTop();
  const { tripId } = route.params;
  const state = useTripDetail(tripId);
  const { user } = useAuth();
  const appNavigation = useAppNavigation();
  const { isLiked, toggleLike } = useTripLikes();
  const [tab, setTab] = useState<PlanTab>('Lịch trình');
  const [isCopying, setIsCopying] = useState(false);

  if (state.status !== 'ready') {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: S.gutter,
          backgroundColor: C.bg,
        }}
      >
        <Empty
          title={
            state.status === 'missing'
              ? 'Không tìm thấy lịch trình'
              : state.status === 'error'
              ? 'Không tải được lịch trình'
              : 'Đang tải lịch trình...'
          }
          detail={
            state.status === 'missing'
              ? 'Lịch trình có thể đã bị gỡ.'
              : state.status === 'error'
              ? state.message
              : undefined
          }
          cta={state.status === 'loading' ? undefined : 'Quay lại'}
          onPress={navigation.goBack}
        />
      </View>
    );
  }

  const { trip, days } = state;
  const isOwn = trip.ownerId === user?.uid;
  const liked = isLiked(trip.id);
  const province = getProvinceById(trip.provinceId);
  const budget =
    getBudgetLabel(trip.budgetPerPerson) ??
    `~${formatMoney(trip.budgetPerPerson)}`;

  const openInTrips = (id: string) =>
    appNavigation.navigate('MainTabs', {
      screen: 'Trips',
      params: { screen: 'Itinerary', initial: false, params: { tripId: id } },
    });

  const share = () => shareTrip(trip);

  const useThisPlan = async () => {
    if (!user) return;
    setIsCopying(true);
    try {
      const newId = await copyTrip(
        { uid: user.uid, displayName: user.displayName ?? 'Bạn' },
        trip.id,
        toIsoDate(addDays(new Date(), COPY_LEAD_DAYS)),
      );
      feedback.success(
        'Đã thêm vào Chuyến đi của bạn',
        'Bản sao riêng tư, bạn sửa thoải mái mà không ảnh hưởng bản gốc.',
      );
      openInTrips(newId);
    } catch (error) {
      feedback.error('Không sao chép được', getFirestoreErrorMessage(error));
    } finally {
      setIsCopying(false);
    }
  };

  const infoChips: { icon: IconName; text: string }[] = [
    { icon: 'calendar-outline', text: formatDaysLabel(trip.dayCount) },
    { icon: 'people-outline', text: `${trip.people} người` },
    { icon: 'wallet-outline', text: `${budget}/người` },
  ];

  const renderTab = (current: Trip) => {
    if (tab === 'Lịch trình') {
      return <PlanScheduleTab days={days} isOwn={isOwn} />;
    }
    if (tab === 'Chi phí') return <PlanCostTab trip={current} days={days} />;
    if (tab === 'Kinh nghiệm') return <PlanTipsTab tips={current.tips} />;
    return (
      <View style={{ marginTop: S.md }}>
        <Empty
          title="Chưa có đánh giá"
          detail="Phần đánh giá chưa có. VietGo không hiển thị đánh giá giả."
        />
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        ref={scrollTop.ref}
        onScroll={scrollTop.onScroll}
        scrollEventThrottle={100}
        contentContainerStyle={{ paddingBottom: S.xl }}
        showsVerticalScrollIndicator={false}
      >
        <PlanHero
          trip={trip}
          days={days}
          onBack={navigation.goBack}
          onShare={share}
        />
        <View
          style={{
            marginTop: -S.xl,
            backgroundColor: C.bg,
            borderTopLeftRadius: R.sheet,
            borderTopRightRadius: R.sheet,
            paddingHorizontal: S.gutter,
            paddingTop: S.lg,
          }}
        >
          <X style={{ gap: S.md }}>
            <X style={{ gap: 3 }}>
              <Ic name="heart" size={13} color={C.coral} />
              <T size={F.small} bold color={C.navy}>
                {trip.likeCount}
              </T>
              <T size={F.caption} color={C.muted}>
                thích
              </T>
            </X>
            <View style={{ flex: 1 }} />
          </X>

          <X style={{ marginTop: S.lg, gap: S.md }}>
            <UserAvatar
              uid={trip.ownerId}
              name={trip.ownerName || 'B'}
              size={44}
            />
            <View style={{ flex: 1 }}>
              <T bold size={F.body} color={C.navy} lines={1}>
                {trip.ownerName}
              </T>
              <T size={F.caption} color={C.muted}>
                {trip.postedAt
                  ? `Đăng ${formatDMY(new Date(trip.postedAt))}`
                  : isOwn
                  ? 'Chưa đăng công khai'
                  : province?.name}
              </T>
            </View>
          </X>

          {trip.description ? (
            <T
              size={F.body}
              color={C.muted}
              style={{ marginTop: S.md, lineHeight: F.body * 1.6 }}
            >
              {trip.description}
            </T>
          ) : null}

          <X style={{ gap: S.sm, marginTop: S.md, flexWrap: 'wrap' }}>
            {infoChips.map(chip => (
              <X
                key={chip.text}
                style={{
                  gap: 6,
                  backgroundColor: C.white,
                  borderRadius: R.m,
                  borderWidth: 1,
                  borderColor: C.line,
                  paddingHorizontal: S.md,
                  paddingVertical: S.sm,
                }}
              >
                <Ic
                  name={chip.icon}
                  size={16}
                  color={chip.icon === 'wallet-outline' ? '#F2B705' : C.primary}
                />
                <T size={F.small} color={C.navy}>
                  {chip.text}
                </T>
              </X>
            ))}
          </X>

          <PlanTabBar selected={tab} onSelect={setTab} />
          {renderTab(trip)}
        </View>
      </ScrollView>
      <ScrollTopButton
        visible={scrollTop.isVisible}
        onPress={scrollTop.scrollToTop}
        bottom={100}
      />

      <PlanActionBar
        isOwn={isOwn}
        liked={liked}
        isCopying={isCopying}
        onEdit={() => openInTrips(trip.id)}
        onToggleLike={() => toggleLike(trip.id)}
        onUse={useThisPlan}
      />
    </View>
  );
}
