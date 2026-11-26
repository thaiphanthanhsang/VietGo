import React from 'react';
import { Pressable, View } from 'react-native';
import { PlaceImage } from '../../../components';
import type { SearchHit } from '../../../types/search';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, S, shadow } from '../../../ui/tokens';
import { formatDistance } from '../../../utils/distance';

type AddPlaceRowProps = {
  hit: SearchHit;
  isAdded: boolean;
  onToggle: () => void;
};

/** Một kết quả khi thêm địa điểm: ảnh, tên, loại · khoảng cách, nút tròn "+" hoặc dấu ✓ nếu đã thêm. */
export function AddPlaceRow({ hit, isAdded, onToggle }: AddPlaceRowProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: S.md,
        paddingVertical: S.md,
        borderBottomWidth: 1,
        borderColor: C.line,
      }}
    >
      <PlaceImage
        photo={hit.photo}
        placeholder={{
          group: hit.group,
          kind: hit.label,
          seed: hit.id,
          name: hit.name,
        }}
        style={{ width: 76, height: 76, borderRadius: 14 }}
      />
      <View style={{ flex: 1, gap: 2 }}>
        <T bold size={F.body} color={C.navy} lines={2}>
          {hit.name}
        </T>
        <T size={F.small} color={C.muted} lines={1}>
          {hit.label}
          {hit.distance != null ? ` · ${formatDistance(hit.distance)}` : ''}
        </T>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isAdded ? `Bỏ ${hit.name}` : `Thêm ${hit.name}`}
        accessibilityState={{ selected: isAdded }}
        onPress={onToggle}
        hitSlop={6}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isAdded ? C.primary : C.white,
          borderWidth: 1.5,
          borderColor: isAdded ? C.primary : C.primarySoft,
          ...shadow,
        }}
      >
        <Ic
          name={isAdded ? 'checkmark' : 'add'}
          size={22}
          color={isAdded ? C.white : C.primary}
        />
      </Pressable>
    </View>
  );
}
