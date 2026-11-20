import React from 'react';
import { Pressable, View } from 'react-native';
import { PlaceImage } from '../../../components';
import { getBudgetLabel } from '../../../constants/trip';
import { provincePhoto } from '../../../data/provincePhotos';
import { getProvinceById } from '../../../data/provinces';
import type { Trip } from '../../../types/trip';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { UserAvatar } from '../../../ui/UserAvatar';
import { X } from '../../../ui/X';
import { C, F, S, shadow } from '../../../ui/tokens';
import { formatMoney } from '../../../utils/money';
import { shareTrip } from '../../../utils/shareTrip';
import { formatTimeAgo } from '../../../utils/timeAgo';
import { formatDaysLabel } from '../../../utils/tripDates';
import { MetaPill } from './MetaPill';

const MAX_THUMBS = 3;
const CARD_PADDING = 14;
const PHOTO_HEIGHT = 190;

type CommunityCardProps = {
  trip: Trip;
  isTop: boolean;
  /** Hiện tên tỉnh ở góc ảnh (khi đang xem lịch trình của mọi tỉnh). */
  showProvince: boolean;
  liked: boolean;
  onPress: () => void;
  onToggleLike: () => void;
};

/**
 * Thẻ lịch trình cộng đồng: ảnh tỉnh lớn, tên, tác giả cùng thời gian đăng và lượt thích,
 * số ngày/địa điểm/ngân sách, ảnh vài điểm dừng, rồi nút chia sẻ và xem chi tiết.
 */
export function CommunityCard({
  trip,
  isTop,
  showProvince,
  liked,
  onPress,
  onToggleLike,
}: CommunityCardProps) {
  const province = getProvinceById(trip.provinceId);
  const thumbs = trip.previewPhotos.slice(0, MAX_THUMBS);
  const budget =
    getBudgetLabel(trip.budgetPerPerson) ??
    `~${formatMoney(trip.budgetPerPerson)}`;

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={trip.title}
      onPress={onPress}
      style={{ marginBottom: S.lg }}
    >
      <View
        style={[
          {
            backgroundColor: C.white,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: C.line,
            padding: CARD_PADDING,
          },
          shadow,
        ]}
      >
        <PlaceImage
          photo={province ? provincePhoto(province.name) : undefined}
          showIllustrativeBadge={false}
          style={{ height: PHOTO_HEIGHT, borderRadius: 18 }}
        >
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: 'rgba(22,46,58,0.12)',
            }}
          />
          {isTop ? (
            <X
              style={{
                position: 'absolute',
                top: S.md,
                left: S.md,
                gap: 4,
                backgroundColor: '#FFFFFFEE',
                borderRadius: 999,
                paddingHorizontal: S.sm,
                paddingVertical: 4,
              }}
            >
              <Ic name="flame" size={12} color={C.coral} />
              <T size={F.caption} bold color={C.coral}>
                Top yêu thích
              </T>
            </X>
          ) : null}
          {showProvince && province ? (
            <X
              style={{
                position: 'absolute',
                left: S.md,
                bottom: S.md,
                gap: 6,
                backgroundColor: 'rgba(22,46,58,0.55)',
                borderRadius: 999,
                paddingHorizontal: S.md,
                paddingVertical: 6,
              }}
            >
              <Ic name="location" size={13} color={C.white} />
              <T size={F.small} bold color={C.white}>
                {province.city ?? province.name}
              </T>
            </X>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              liked ? `Bỏ thích ${trip.title}` : `Thích ${trip.title}`
            }
            accessibilityState={{ selected: liked }}
            hitSlop={6}
            onPress={onToggleLike}
            style={{
              position: 'absolute',
              top: S.md,
              right: S.md,
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: '#FFFFFFD9',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ic
              name={liked ? 'heart' : 'heart-outline'}
              size={20}
              color={C.coral}
            />
          </Pressable>
        </PlaceImage>

        <View style={{ paddingTop: S.md, paddingHorizontal: 2, gap: S.sm }}>
          <T bold size={F.h3} color={C.navy} lines={2}>
            {trip.title}
          </T>

          <X style={{ gap: S.sm }}>
            <UserAvatar
              uid={trip.ownerId}
              name={trip.ownerName || 'B'}
              size={34}
            />
            <View style={{ flex: 1 }}>
              <T bold size={F.small} color={C.navy} lines={1}>
                {trip.ownerName}
              </T>
              <X style={{ gap: 5 }}>
                <T size={F.caption} color={C.muted}>
                  {formatTimeAgo(trip.postedAt ?? trip.createdAt)}
                </T>
                <T size={F.caption} color={C.subtle}>
                  •
                </T>
                <Ic name="heart" size={11} color={C.coral} />
                <T size={F.caption} bold color={C.coral}>
                  {trip.likeCount} thích
                </T>
              </X>
            </View>
          </X>

          <X style={{ gap: S.sm, marginTop: S.xs }}>
            <MetaPill
              icon="calendar-outline"
              text={formatDaysLabel(trip.dayCount)}
            />
            <MetaPill
              icon="location-outline"
              text={`${trip.stopCount} địa điểm`}
            />
            <MetaPill icon="wallet-outline" text={budget} />
          </X>

          {thumbs.length ? (
            <View style={{ gap: 6 }}>
              <T
                size={F.caption}
                bold
                color={C.subtle}
                style={{ letterSpacing: 0.6 }}
              >
                ĐIỂM ĐẾN TIÊU BIỂU
              </T>
              <X style={{ gap: S.sm }}>
                {thumbs.map((photo, index) => (
                  <PlaceImage
                    key={`${photo.uri}-${index}`}
                    photo={photo}
                    showIllustrativeBadge={false}
                    style={{ flex: 1, aspectRatio: 4 / 3, borderRadius: 12 }}
                  >
                    {index === thumbs.length - 1 &&
                    trip.stopCount > thumbs.length ? (
                      <View
                        style={{
                          flex: 1,
                          backgroundColor: 'rgba(22,46,58,0.55)',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <T bold size={F.title} color={C.white}>
                          +{trip.stopCount - thumbs.length}
                        </T>
                      </View>
                    ) : null}
                  </PlaceImage>
                ))}
                {Array.from({ length: MAX_THUMBS - thumbs.length }, (_, i) => (
                  <View key={`empty-${i}`} style={{ flex: 1 }} />
                ))}
              </X>
            </View>
          ) : null}

          <X style={{ justifyContent: 'space-between', marginTop: S.xs }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Chia sẻ ${trip.title}`}
              onPress={() => shareTrip(trip)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                minHeight: 40,
                paddingHorizontal: S.md,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: C.line,
                backgroundColor: C.white,
              }}
            >
              <Ic name="share-outline" size={16} color={C.navy} />
              <T bold size={F.small} color={C.navy}>
                Chia sẻ
              </T>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Xem chi tiết ${trip.title}`}
              onPress={onPress}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                minHeight: 40,
                paddingHorizontal: S.lg,
                borderRadius: 14,
                backgroundColor: C.primarySoft,
              }}
            >
              <T bold size={F.small} color={C.primary}>
                Xem chi tiết
              </T>
              <Ic name="chevron-forward" size={14} color={C.primary} />
            </Pressable>
          </X>
        </View>
      </View>
    </Pressable>
  );
}
