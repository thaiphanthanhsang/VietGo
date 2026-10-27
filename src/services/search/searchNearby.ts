import type { Coordinates } from '../../types/location';
import type { SearchHit } from '../../types/search';
import { createNameMatcher } from '../../utils/text';
import { placesPoolAround } from '../nearby/placesPool';
import { placeToSearchHit } from './toSearchHit';

/**
 * Lọc theo tên trong các địa điểm quanh người dùng.
 * Bắt được từ khoá chung như "phở", "bún", "karaoke" mà tìm theo tên trên máy chủ dễ sót.
 */
export async function searchNearby(
  text: string,
  near: Coordinates,
): Promise<SearchHit[]> {
  const matches = createNameMatcher(text);
  const pool = await placesPoolAround(near.lat, near.lng);
  return pool.filter(place => matches(place.name)).map(placeToSearchHit);
}

/** Danh sách địa điểm quanh người dùng, hiển thị khi chưa gõ gì. */
export async function listNearbyHits(near: Coordinates): Promise<SearchHit[]> {
  return (await placesPoolAround(near.lat, near.lng)).map(placeToSearchHit);
}
