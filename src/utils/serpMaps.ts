// Xử lý kết quả tìm của SerpApi (engine=google_maps) để lấy ảnh đại diện của một địa điểm. Hàm thuần, không gọi mạng.
// Kết quả của Google Maps luôn gắn với một địa điểm cụ thể (tên, toạ độ), nên không cần AI xác minh: chỉ cần chọn
// đúng địa điểm bằng tên và khoảng cách tới toạ độ đã biết.
import type { PlacePhoto } from '../types/place';
import { distanceInMeters } from './distance';

export type MapsPlace = {
  title: string;
  lat: number;
  lng: number;
  /** Ảnh đại diện do Google Maps chọn (https). */
  thumbnail?: string;
  /** Ảnh thu nhỏ dự phòng do SerpApi lưu (https). */
  serpThumbnail?: string;
  placeId?: string;
  /** Loại địa điểm do Google đặt (tiếng Việt khi `hl=vi`), ví dụ "Công viên". */
  type?: string;
  address?: string;
  /** Số lượt đánh giá trên Google Maps: dùng làm thước đo độ nổi tiếng để xếp hạng, không hiển thị. */
  reviews?: number;
};

export type MapsSubject = { name: string; lat: number; lng: number };

const isHttps = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.startsWith('https://') &&
  value.length <= 1000;

// Từ chung chung (loại công trình) không dùng để quyết định "đúng địa điểm": chỉ tên riêng mới tính.
const GENERIC = new Set(
  (
    'cong vien khu tuong dai cau duong pho quang truong hoa san van dong huyen xa thanh phuong tp ' +
    'park bridge street square statue tower lookout area commune the of de la le quan nha hang cafe coffee ca phe'
  ).split(' '),
);

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Các từ đặc trưng của tên (bỏ từ chung); tên chỉ toàn từ chung thì giữ nguyên tất cả các từ. */
function distinctiveTokens(name: string) {
  const all = normalize(name)
    .split(' ')
    .filter(token => token.length > 1);
  const distinctive = all.filter(token => !GENERIC.has(token));
  return distinctive.length ? distinctive : all;
}

/** Tỉ lệ từ đặc trưng của `name` xuất hiện trong `title` (0 đến 1), không phân biệt dấu và chữ hoa. */
export function nameMatchScore(name: string, title: string) {
  const tokens = distinctiveTokens(name);
  if (!tokens.length) return 0;
  const haystack = new Set(normalize(title).split(' '));
  return tokens.filter(token => haystack.has(token)).length / tokens.length;
}

/**
 * Danh sách địa điểm từ phản hồi: `local_results` (nhiều kết quả) hoặc `place_results` (tên khớp đúng một địa điểm).
 * Bỏ kết quả không có toạ độ.
 */
export function parseMapsPlaces(json: unknown): MapsPlace[] {
  const data = json as {
    local_results?: unknown;
    place_results?: unknown;
  } | null;
  const raw: unknown[] = Array.isArray(data?.local_results)
    ? (data!.local_results as unknown[])
    : data?.place_results
    ? [data.place_results]
    : [];
  const places: MapsPlace[] = [];
  for (const item of raw as Record<string, unknown>[]) {
    const gps = item.gps_coordinates as
      | { latitude?: number; longitude?: number }
      | undefined;
    const lat = Number(gps?.latitude);
    const lng = Number(gps?.longitude);
    if (
      typeof item.title !== 'string' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng)
    )
      continue;
    places.push({
      title: item.title.slice(0, 200),
      lat,
      lng,
      thumbnail: isHttps(item.thumbnail) ? item.thumbnail : undefined,
      serpThumbnail: isHttps(item.serpapi_thumbnail)
        ? item.serpapi_thumbnail
        : undefined,
      placeId: typeof item.place_id === 'string' ? item.place_id : undefined,
      type: typeof item.type === 'string' ? item.type.slice(0, 80) : undefined,
      address:
        typeof item.address === 'string'
          ? item.address.slice(0, 200)
          : undefined,
      reviews: Number.isFinite(Number(item.reviews))
        ? Number(item.reviews)
        : undefined,
    });
  }
  return places;
}

/** Ngưỡng chọn đúng địa điểm (mét, điểm khớp tên): gần thì cần tên giống vừa đủ, càng xa càng cần tên giống. */
const MATCH_RULES: { maxMeters: number; minScore: number }[] = [
  { maxMeters: 40, minScore: 0.5 },
  { maxMeters: 150, minScore: 0.75 },
];

/**
 * Chọn kết quả Maps đúng là địa điểm `subject` (và có ảnh): gần toạ độ và tên khớp. Nhiều kết quả cùng đạt thì lấy
 * kết quả tên giống nhất, rồi gần nhất. Không có kết quả đạt thì trả `null` (không đoán).
 */
export function pickMapsPlace(places: MapsPlace[], subject: MapsSubject) {
  let best: { place: MapsPlace; score: number; meters: number } | null = null;
  for (const place of places) {
    if (!place.thumbnail && !place.serpThumbnail) continue;
    const meters = distanceInMeters(
      subject.lat,
      subject.lng,
      place.lat,
      place.lng,
    );
    const score = nameMatchScore(subject.name, place.title);
    if (
      !MATCH_RULES.some(
        rule => meters <= rule.maxMeters && score >= rule.minScore,
      )
    )
      continue;
    if (
      !best ||
      score > best.score ||
      (score === best.score && meters < best.meters)
    )
      best = { place, score, meters };
  }
  return best?.place ?? null;
}

/** Các kết quả gần toạ độ nhất kèm khoảng cách (mét), điểm khớp tên và có ảnh hay không: để xem vì sao địa điểm bị loại. */
export function describeNearest(
  places: MapsPlace[],
  subject: MapsSubject,
  limit = 3,
) {
  return places
    .map(place => ({
      title: place.title,
      meters: Math.round(
        distanceInMeters(subject.lat, subject.lng, place.lat, place.lng),
      ),
      score: Math.round(nameMatchScore(subject.name, place.title) * 100) / 100,
      photo: !!(place.thumbnail || place.serpThumbnail),
    }))
    .sort((a, b) => a.meters - b.meters)
    .slice(0, limit);
}

/**
 * Ảnh Google Maps có đuôi kích thước (`=w1000-h1000-c-n`); đổi sang cỡ vừa phải để tải nhanh. URL không có đuôi
 * này (ví dụ ảnh Street View) thì giữ nguyên.
 */
export function sizeGoogleThumb(url: string, width = 640, height = 480) {
  return /=w\d+-h\d+[^/?=]*$/.test(url)
    ? url.replace(/=w\d+-h\d+[^/?=]*$/, `=w${width}-h${height}-c`)
    : url;
}

/** Trang Google Maps của địa điểm (để người dùng xem nguồn ảnh). */
export const mapsPlaceUrl = (placeId?: string) =>
  placeId
    ? `https://www.google.com/maps/place/?q=place_id:${placeId}`
    : undefined;

/** Ảnh hiển thị cho một địa điểm Google Maps đã chọn: bản cỡ vừa, dự phòng là bản gốc của Google rồi bản của SerpApi. */
export function mapsPlaceToPhoto(place: MapsPlace): PlacePhoto {
  const original = place.thumbnail ?? place.serpThumbnail!;
  const sized = sizeGoogleThumb(original);
  return {
    uri: sized,
    fallbackUri: sized !== original ? original : place.serpThumbnail,
    page: mapsPlaceUrl(place.placeId),
    credit: 'Google Maps',
    illustrative: false,
  };
}

/** Mã tháng "YYYYMM" cho bộ đếm lượt tìm dùng chung. */
export const usageMonthKey = (date: Date) =>
  `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
