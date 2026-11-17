import React from 'react';
import { Pressable, View } from 'react-native';
import { IconName, PlaceImage } from '../../../components';
import { getBudgetLabel } from '../../../constants/trip';
import { provincePhoto } from '../../../data/provincePhotos';
import { getProvinceById } from '../../../data/provinces';
import type { Trip } from '../../../types/trip';
import { Card } from '../../../ui/Card';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S, shadow } from '../../../ui/tokens';
import { formatMoney } from '../../../utils/money';
import { formatDaysLabel } from '../../../utils/tripDates';
import { UserAvatar } from '../../../ui/UserAvatar';

const MAX_THUMBS = 4;

function Meta({ icon, text }: { icon: IconName; text: string }) {
  return (
    <X style={{ gap: 4 }}>
      <Ic name={icon} size={15} color={C.muted} />
      <T size={F.small} color={C.muted}>
        {text}
      </T>
    </X>
  );
}

type CommunityCardProps = {
  trip: Trip;
  isTop: boolean;
  /** Hiện tên tỉnh ở góc ảnh (khi đang xem lịch trình của mọi tỉnh). */
  showProvince: boolean;
  liked: boolean;
  onPress: () => void;
  onToggleLike: () => void;
};

/** Thẻ lịch trình cộng đồng: ảnh tỉnh, tên, tác giả, lượt thích, số ngày/địa điểm/ngân sách và ảnh các điểm dừng. */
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
      <Card style={{ borderRadius: R.card, ...shadow }}>
        <PlaceImage
          photo={province ? provincePhoto(province.name) : undefined}
          showIllustrativeBadge={false}
          style={{ height: 130 }}
        >
          {isTop ? (
            <X
              style={{
                position: 'absolute',
                top: S.md,
                left: S.md,
                gap: 4,
                backgroundColor: '#FFFFFFEE',
                borderRadius: R.pill,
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
                gap: 4,
                backgroundColor: 'rgba(22,46,58,0.65)',
                borderRadius: R.pill,
                paddingHorizontal: S.sm,
                paddingVertical: 3,
              }}
            >
              <Ic name="location" size={11} color={C.white} />
              <T size={F.caption} bold color={C.white}>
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
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: '#FFFFFFEE',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ic
              name={liked ? 'heart' : 'heart-outline'}
              size={19}
              color={C.coral}
            />
          </Pressable>
        </PlaceImage>
        <View style={{ padding: S.md, gap: S.sm }}>
          <T bold size={F.title} color={C.navy} lines={2}>
            {trip.title}
          </T>
          <X style={{ gap: S.sm }}>
            <UserAvatar
              uid={trip.ownerId}
              name={trip.ownerName || 'B'}
              size={26}
            />
            <T
              bold
              size={F.small}
              color={C.navy}
              lines={1}
              style={{ flexShrink: 1 }}
            >
              {trip.ownerName}
            </T>
            <X style={{ gap: 3 }}>
              <Ic name="heart" size={13} color={C.coral} />
              <T size={F.small} bold color={C.navy}>
                {trip.likeCount}
              </T>
              <T size={F.caption} color={C.muted}>
                thích
              </T>
            </X>
          </X>
          <X style={{ justifyContent: 'space-between' }}>
            <Meta
              icon="calendar-outline"
              text={formatDaysLabel(trip.dayCount)}
            />
            <Meta icon="location-outline" text={`${trip.stopCount} địa điểm`} />
            <Meta icon="wallet-outline" text={budget} />
          </X>
          {thumbs.length ? (
            <X style={{ gap: 6 }}>
              {thumbs.map((photo, index) => (
                <PlaceImage
                  key={`${photo.uri}-${index}`}
                  photo={photo}
                  showIllustrativeBadge={false}
                  style={{ flex: 1, height: 52, borderRadius: 10 }}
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
                      <T bold size={F.body} color={C.white}>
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
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}
