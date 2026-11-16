import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PlaceImage } from '../../../components';
import { provincePhoto } from '../../../data/provincePhotos';
import { getProvinceById } from '../../../data/provinces';
import type { PlacePhoto } from '../../../types/place';
import type { Trip, TripDay } from '../../../types/trip';
import { Circle } from '../../../ui/Circle';
import { T } from '../../../ui/T';
import { X } from '../../../ui/X';
import { C, F, R, S } from '../../../ui/tokens';
import { formatTripRange } from '../../../utils/tripDates';

const HERO_HEIGHT = 290;

type PlanHeroProps = {
  trip: Trip;
  days: TripDay[];
  onBack: () => void;
  onShare: () => void;
};

/** Ảnh lớn đầu trang chi tiết lịch trình: tên, thời gian, nút quay lại và chia sẻ; bấm ảnh để xem ảnh kế tiếp. */
export function PlanHero({ trip, days, onBack, onShare }: PlanHeroProps) {
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);

  // Ảnh tỉnh rồi ảnh các điểm dừng, bỏ trùng.
  const gallery: PlacePhoto[] = [];
  const province = getProvinceById(trip.provinceId);
  const candidates = [
    province ? provincePhoto(province.name) : undefined,
    ...days.flatMap(day => day.stops.map(stop => stop.photo)),
  ];
  candidates.forEach(photo => {
    if (photo && !gallery.some(g => g.uri === photo.uri)) gallery.push(photo);
  });
  const current = gallery[index % Math.max(1, gallery.length)];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Xem ảnh tiếp theo"
      disabled={gallery.length < 2}
      onPress={() => setIndex(i => (i + 1) % gallery.length)}
    >
      <PlaceImage
        photo={current}
        showIllustrativeBadge={false}
        style={{ height: HERO_HEIGHT + insets.top }}
      >
        <View
          style={{
            backgroundColor: 'rgba(22,46,58,0.38)',
            paddingHorizontal: S.gutter,
            paddingTop: insets.top + S.md,
            paddingBottom: S.lg,
          }}
        >
          <X style={{ gap: S.sm, alignItems: 'flex-start' }}>
            <Circle
              name="chevron-back"
              white
              small
              label="Quay lại"
              onPress={onBack}
            />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <T
                bold
                size={F.title}
                color={C.white}
                lines={2}
                style={{ textAlign: 'center' }}
              >
                {trip.title}
              </T>
              <T size={F.small} color={C.white}>
                {formatTripRange(trip.startDate, trip.dayCount)} · {trip.people}{' '}
                người
              </T>
            </View>
            <Circle
              name="share-outline"
              white
              small
              label="Chia sẻ"
              onPress={onShare}
            />
          </X>
        </View>
        {gallery.length > 1 ? (
          <View
            style={{
              position: 'absolute',
              right: S.lg,
              bottom: S.xl + S.sm,
              backgroundColor: 'rgba(10,40,48,0.45)',
              borderRadius: R.pill,
              paddingHorizontal: S.md,
              paddingVertical: 4,
            }}
          >
            <T size={F.small} bold color={C.white}>
              {(index % gallery.length) + 1}/{gallery.length}
            </T>
          </View>
        ) : null}
        {current?.illustrative ? (
          <View
            style={{
              position: 'absolute',
              left: S.lg,
              bottom: S.xl + S.sm,
              backgroundColor: 'rgba(10,40,48,0.45)',
              borderRadius: R.pill,
              paddingHorizontal: S.sm,
              paddingVertical: 3,
            }}
          >
            <T size={F.caption} color={C.white}>
              Ảnh minh họa
            </T>
          </View>
        ) : null}
      </PlaceImage>
    </Pressable>
  );
}
