import type { NearbyPlace, PlaceGroup } from '../types/place';

const GROUP_ORDER: PlaceGroup[] = ['checkin', 'fun', 'food'];

/**
 * Xen kẽ các nhóm (check-in, vui chơi, ăn uống) để gợi ý không toàn quán ăn.
 * Mỗi nhóm giữ nguyên thứ tự gần → xa.
 */
export function mixPlaceGroups(places: NearbyPlace[], count: number) {
  const byGroup: Record<PlaceGroup, NearbyPlace[]> = {
    checkin: [],
    fun: [],
    food: [],
  };
  places.forEach(place => byGroup[place.group].push(place));

  const mixed: NearbyPlace[] = [];
  for (let round = 0; mixed.length < count && round < count; round++) {
    for (const group of GROUP_ORDER) {
      const place = byGroup[group][round];
      if (place && mixed.length < count) mixed.push(place);
    }
  }
  return mixed;
}
