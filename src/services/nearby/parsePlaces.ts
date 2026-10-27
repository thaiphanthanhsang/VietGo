import { illustrationFor, realPhoto } from '../../data/illustrations';
import type { NearbyPlace, PlaceGroup, PlacePhoto } from '../../types/place';
import { distanceInMeters } from '../../utils/distance';
import { isExcludedCategory, isExcludedName } from './exclusions';
import type { GeoapifyFeature } from '../geoapify/placesApi';
import { PLACE_GROUPS, getKindLabel, getPlaceGroup } from './placeGroups';

/** Ảnh thật từ thẻ OpenStreetMap `wikimedia_commons` ("File:..."). */
function getPhotoFromTags(
  tags: { wikimedia_commons?: string } | undefined,
): PlacePhoto | undefined {
  const file = tags?.wikimedia_commons;
  return typeof file === 'string' && file.startsWith('File:')
    ? realPhoto(file)
    : undefined;
}

/**
 * Chuyển kết quả Geoapify thành địa điểm của app.
 * `group = 'auto'` nghĩa là tự xếp nhóm theo mã phân loại.
 * `seen` dùng để bỏ trùng giữa nhiều lần gọi; bỏ cả nội dung ngoài phạm vi sản phẩm.
 */
export function parsePlaces(
  features: GeoapifyFeature[],
  group: PlaceGroup | 'auto',
  originLat: number,
  originLng: number,
  seen: Set<string>,
): NearbyPlace[] {
  const places: NearbyPlace[] = [];

  for (const feature of features) {
    const props = feature.properties ?? {};
    const { name, lat, lon } = props;
    if (!name || lat == null || lon == null) continue;

    const dedupeKey = `${name.normalize('NFC')}|${Math.round(
      lat * 1e3,
    )}|${Math.round(lon * 1e3)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const categories = props.categories ?? [];
    if (isExcludedCategory(categories) || isExcludedName(name)) continue;

    const placeGroup = group === 'auto' ? getPlaceGroup(categories) : group;
    const id = String(props.place_id ?? dedupeKey);
    const tags = props.datasource?.raw;

    places.push({
      id,
      name,
      lat,
      lng: lon,
      group: placeGroup,
      kind: getKindLabel(categories, PLACE_GROUPS[placeGroup].label),
      distance:
        typeof props.distance === 'number'
          ? props.distance
          : distanceInMeters(originLat, originLng, lat, lon),
      address: props.address_line2 || props.formatted,
      openingHours: props.opening_hours,
      website: props.website,
      categories,
      photo:
        getPhotoFromTags(tags) ??
        illustrationFor(
          categories,
          id,
          name,
          PLACE_GROUPS[placeGroup].fallbackPhotoSet,
        ),
      wikidataId:
        typeof tags?.wikidata === 'string' ? tags.wikidata : undefined,
    });
  }
  return places;
}
