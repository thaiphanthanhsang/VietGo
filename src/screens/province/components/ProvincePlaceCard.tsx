import React from 'react';
import { Pressable, View } from 'react-native';
import { PlaceImage } from '../../../components';
import { Card } from '../../../ui/Card';
import { T } from '../../../ui/T';
import { C, F, R, S, shadow } from '../../../ui/tokens';
import type { ProvincePlace } from '../provincePlace';

const PROVINCE_PLACE_CARD_WIDTH = 172;

/** Thẻ địa điểm dọc trong danh sách cuộn ngang: ảnh, tên và loại. */
export function ProvincePlaceCard({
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
        width: PROVINCE_PLACE_CARD_WIDTH,
        marginRight: S.md,
        marginBottom: S.sm,
      }}
    >
      <Card style={{ borderRadius: R.card, ...shadow }}>
        <PlaceImage
          photo={place.photo}
          placeholder={{ kind: place.kind, seed: place.id, name: place.name }}
          style={{ height: 116 }}
        />
        <View style={{ padding: S.md, gap: 2 }}>
          <T bold size={F.title} color={C.navy} lines={1}>
            {place.name}
          </T>
          <T size={F.small} color={C.muted} lines={1}>
            {place.kind}
          </T>
        </View>
      </Card>
    </Pressable>
  );
}
