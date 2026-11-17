import React from 'react';
import { Pressable, View } from 'react-native';
import { IconName, PlaceImage } from '../../../components';
import { provincePhoto } from '../../../data/provincePhotos';
import { getProvinceById } from '../../../data/provinces';
import type { Trip } from '../../../types/trip';
import { Card } from '../../../ui/Card';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S, shadow } from '../../../ui/tokens';
import { formatMoney } from '../../../utils/money';
import { UserAvatar } from '../../../ui/UserAvatar';

function MetaItem({ icon, text }: { icon: IconName; text: string }) {
  return (
    <X style={{ gap: 4 }}>
      <Ic name={icon} size={14} color={C.muted} />
      <T size={F.small} color={C.muted}>
        {text}
      </T>
    </X>
  );
}

/** Thẻ một lịch trình cộng đồng: ảnh tỉnh, tên, số ngày/điểm/ngân sách, tác giả và lượt thích. */
export function PlanCard({
  trip,
  onPress,
}: {
  trip: Trip;
  onPress: () => void;
}) {
  const province = getProvinceById(trip.provinceId);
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
          style={{ height: 150 }}
        />
        <View style={{ padding: S.lg, gap: S.sm }}>
          <T bold size={F.title} color={C.navy} lines={2}>
            {trip.title}
          </T>
          <X style={{ gap: S.md, flexWrap: 'wrap' }}>
            <MetaItem icon="calendar-outline" text={`${trip.dayCount} ngày`} />
            <MetaItem icon="location-outline" text={`${trip.stopCount} điểm`} />
            <MetaItem
              icon="wallet-outline"
              text={`~${formatMoney(trip.budgetPerPerson)}`}
            />
          </X>
          <X style={{ justifyContent: 'space-between' }}>
            <X style={{ gap: S.sm, flex: 1 }}>
              <UserAvatar uid={trip.ownerId} name={trip.ownerName || 'B'} />
              <T size={F.small} color={C.muted} lines={1} style={{ flex: 1 }}>
                {trip.ownerName}
              </T>
            </X>
            <X style={{ gap: 4 }}>
              <Ic name="heart" size={13} color={C.coral} />
              <T size={F.small} bold color={C.navy}>
                {trip.likeCount}
              </T>
            </X>
          </X>
        </View>
      </Card>
    </Pressable>
  );
}
