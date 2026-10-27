import type { NearbyPlace, PlaceDetailData } from '../types/place';
import type { SearchHit } from '../types/search';

const OSM_SOURCE = 'OpenStreetMap qua Geoapify';

/** Địa điểm "gần bạn" → dữ liệu màn chi tiết. */
export const nearbyPlaceToDetail = (place: NearbyPlace): PlaceDetailData => ({
  id: place.id,
  name: place.name,
  lat: place.lat,
  lng: place.lng,
  kind: place.kind,
  photo: place.photo,
  distance: place.distance,
  address: place.address,
  openingHours: place.openingHours,
  website: place.website,
  wikidataId: place.wikidataId,
  sourceLabel: OSM_SOURCE,
});

/** Kết quả tìm kiếm → dữ liệu màn chi tiết. */
export const searchHitToDetail = (hit: SearchHit): PlaceDetailData => ({
  id: hit.id,
  name: hit.name,
  lat: hit.lat,
  lng: hit.lng,
  kind: hit.label,
  photo: hit.photo,
  distance: hit.distance,
  address: hit.address,
  sourceLabel: OSM_SOURCE,
});
