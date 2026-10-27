  import type { Coordinates } from '../../types/location';
import { requestGeoapify } from './geoapifyClient';

/** Một kết quả thô của Geocoding Autocomplete (đã lọc trong Việt Nam). */
export type GeoapifyAutocompleteResult = {
  place_id?: string;
  name?: string;
  address_line1?: string;
  address_line2?: string;
  lat?: number;
  lon?: number;
  /** Loại kết quả: state, city, district, suburb, street, amenity, building... */
  result_type?: string;
  /** Mã phân loại địa điểm, ví dụ "catering.cafe". */
  category?: string;
};

/**
 * Gợi ý địa điểm theo từ khoá trong Việt Nam, ưu tiên gần `near`.
 * `placesOnly` = chỉ địa điểm kinh doanh (bắt tên quán tốt hơn); không bật thì gồm cả thành phố, đường, phường.
 */
export async function fetchAutocomplete(
  text: string,
  near: Coordinates | undefined,
  placesOnly: boolean,
  limit: number,
): Promise<GeoapifyAutocompleteResult[]> {
  const data = await requestGeoapify<{
    results?: GeoapifyAutocompleteResult[];
  }>('/v1/geocode/autocomplete', {
    text,
    lang: 'vi',
    filter: 'countrycode:vn',
    limit,
    format: 'json',
    ...(placesOnly ? { type: 'amenity' } : {}),
    ...(near ? { bias: `proximity:${near.lng},${near.lat}` } : {}),
  });
  return data.results ?? [];
}
