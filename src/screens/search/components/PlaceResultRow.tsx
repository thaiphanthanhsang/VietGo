import React from 'react';
import { PlaceListRow } from '../../../components';
import type { SearchHit } from '../../../types/search';
import { formatDistance } from '../../../utils/distance';

/** Một dòng kết quả tìm kiếm: ảnh nhỏ, tên, loại · địa chỉ và khoảng cách (nếu biết). */
export function PlaceResultRow({
  hit,
  onPress,
}: {
  hit: SearchHit;
  onPress: () => void;
}) {
  return (
    <PlaceListRow
      placeholder={{
        group: hit.group,
        kind: hit.label,
        seed: hit.id,
        name: hit.name,
      }}
      photo={hit.photo}
      title={hit.name}
      subtitle={hit.address ? `${hit.label} · ${hit.address}` : hit.label}
      trailing={hit.distance != null ? formatDistance(hit.distance) : undefined}
      onPress={onPress}
    />
  );
}
