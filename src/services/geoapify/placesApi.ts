import { requestGeoapify } from './geoapifyClient';

/** Một địa điểm thô trong phản hồi Places API (GeoJSON feature). */
export type GeoapifyFeature = {
  properties?: {
    place_id?: string;
    name?: string;
    lat?: number;
    lon?: number;
    categories?: string[];
    distance?: number;
    address_line2?: string;
    formatted?: string;
    opening_hours?: string;
    website?: string;
    datasource?: { raw?: { wikimedia_commons?: string; wikidata?: string } };
  };
};

/** Địa điểm thuộc các `categories` trong bán kính `radius` mét quanh (lat, lng), gần nhất trước. */
export async function fetchPlaceFeatures(
  categories: string[],
  limit: number,
  lat: number,
  lng: number,
  radius: number,
): Promise<GeoapifyFeature[]> {
  const data = await requestGeoapify<{ features?: GeoapifyFeature[] }>(
    '/v2/places',
    {
      categories: categories.join(','),
      filter: `circle:${lng},${lat},${radius}`,
      bias: `proximity:${lng},${lat}`,
      limit,
      lang: 'vi',
    },
  );
  return data.features ?? [];
}
