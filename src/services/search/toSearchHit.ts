import { illustrationFor } from '../../data/illustrations';
import type { NearbyPlace, TravelPlace } from '../../types/place';
import type { SearchHit } from '../../types/search';
import type { Coordinates } from '../../types/location';
import { distanceInMeters } from '../../utils/distance';
import type { GeoapifyAutocompleteResult } from '../geoapify/autocompleteApi';
import {
  PLACE_GROUPS,
  getKindLabel,
  getPlaceGroup,
} from '../nearby/placeGroups';

const CAFE_KIND = 'Quán cà phê';

// Loại kết quả không phải địa điểm kinh doanh → nhãn tiếng Việt.
const RESULT_TYPE_LABELS: Record<string, string> = {
  state: 'Tỉnh/thành',
  city: 'Thành phố, phường, xã',
  county: 'Quận/huyện',
  district: 'Quận/huyện',
  suburb: 'Khu vực',
  street: 'Đường',
  postcode: 'Mã bưu chính',
  building: 'Tòa nhà',
  amenity: 'Địa điểm',
};
const AREA_TYPES = ['state', 'city', 'county', 'district', 'suburb'];

// Chỉ các loại này mới xếp vào nhóm Ăn uống / Vui chơi / Check-in;
// loại khác (trường học, văn phòng...) để nhãn chung.
const GROUPED_CATEGORIES = [
  'catering',
  'entertainment',
  'leisure',
  'adult.nightclub',
  'commercial.shopping_mall',
  'commercial.marketplace',
  'tourism',
  'natural',
  'beach',
];

const hasCategory = (categories: string[], prefix: string) =>
  categories.some(c => c === prefix || c.startsWith(`${prefix}.`));

/** Địa điểm trong kho "quanh bạn" → kết quả tìm kiếm. */
export function placeToSearchHit(place: NearbyPlace): SearchHit {
  return {
    id: `near:${place.id}`,
    name: place.name,
    address: place.address,
    lat: place.lat,
    lng: place.lng,
    distance: place.distance,
    group: place.group,
    isCafe: place.kind === CAFE_KIND,
    label: place.kind,
    isArea: false,
    photo: place.photo,
  };
}

/** Kết quả Autocomplete của Geoapify → kết quả tìm kiếm; thêm khoảng cách nếu biết vị trí người dùng. */
export function autocompleteToSearchHit(
  result: GeoapifyAutocompleteResult,
  near?: Coordinates,
): SearchHit | null {
  const { lat, lon } = result;
  const name = result.name || result.address_line1;
  if (!name || lat == null || lon == null) return null;

  const resultType = result.result_type ?? '';
  const categories =
    typeof result.category === 'string' && result.category.length > 1
      ? [result.category]
      : [];
  const id = String(result.place_id ?? `${lat},${lon}`);

  let label = RESULT_TYPE_LABELS[resultType] ?? 'Địa điểm';
  let group: SearchHit['group'];
  let isCafe = false;
  if (hasCategory(categories, 'accommodation')) {
    label = 'Khách sạn, nhà nghỉ';
  } else if (
    GROUPED_CATEGORIES.some(prefix => hasCategory(categories, prefix))
  ) {
    group = getPlaceGroup(categories);
    isCafe = categories.some(c => c.startsWith('catering.cafe'));
    label = getKindLabel(categories, PLACE_GROUPS[group].label);
  }

  return {
    id: `geo:${id}`,
    name,
    address: result.address_line2,
    lat,
    lng: lon,
    distance: near ? distanceInMeters(near.lat, near.lng, lat, lon) : undefined,
    group,
    isCafe,
    label,
    isArea: AREA_TYPES.includes(resultType),
    photo: illustrationFor(categories, id, name, 'sights'),
  };
}

/** Điểm du lịch của tỉnh → kết quả tìm kiếm (xếp vào nhóm Check-in), để dùng chung giao diện danh sách. */
export function travelPlaceToSearchHit(place: TravelPlace): SearchHit {
  return {
    id: `tp:${place.id}`,
    name: place.name,
    address: place.address,
    lat: place.lat,
    lng: place.lng,
    group: 'checkin',
    isCafe: false,
    label: place.kind,
    isArea: false,
    photo: place.photo,
  };
}
