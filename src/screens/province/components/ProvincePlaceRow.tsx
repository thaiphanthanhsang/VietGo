import React from 'react';
import { Pressable, View } from 'react-native';
import { PlaceImage } from '../../../components';
import { T } from '../../../ui/T';
import { C, F, S } from '../../../ui/tokens';
import { formatDistance } from '../../../utils/distance';
import type { ProvincePlace } from '../provincePlace';

/** Dòng địa điểm phẳng: ảnh bên trái, tên và loại, khoảng cách bên phải. */
export function ProvincePlaceRow({
  place,
  onPress,
}: {
  place: ProvincePlace;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={place.name}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: S.md,
        borderBottomWidth: 1,
        borderBottomColor: C.line,
      }}
    >
      <PlaceImage
        photo={place.photo}
        placeholder={{ kind: place.kind, seed: place.id, name: place.name }}
        style={{ width: 84, height: 84, borderRadius: 14 }}
      />
      <View style={{ flex: 1, gap: 3 }}>
        <T bold size={F.title} color={C.navy} lines={1}>
          {place.name}
        </T>
        <T size={F.small} color={C.muted} lines={1}>
          {place.kind}
        </T>
      </View>
      {place.distance != null ? (
        <T size={F.small} color={C.muted}>
          {formatDistance(place.distance)}
        </T>
      ) : null}
    </Pressable>
  );
}
