// Tiện ích ảnh Wikimedia Commons (giấy phép tự do) và ảnh MINH HOẠ theo loại địa điểm. Thứ tự ưu tiên khi hiển thị:
// ảnh thật của chính địa điểm (OpenStreetMap, Wikidata, Google Maps) → ảnh minh hoạ theo loại (luôn gắn nhãn
// "Minh họa", tác giả và giấy phép) → khung màu kèm biểu tượng nếu ảnh minh hoạ không tải được.
import type { PlacePhoto } from '../types/place';
import {
  illustrationSetKey,
  type PlaceholderInput,
} from '../utils/placePlaceholder';
import { ILLUSTRATION_SETS } from './illustrationSets';

const fileKey = (file: string) =>
  encodeURIComponent(file.replace(/^File:/, '').replace(/ /g, '_'));
export const commonsThumb = (file: string, width = 480) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${fileKey(
    file,
  )}?width=${width}`;
export const commonsPage = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${fileKey(file)}`;

/** Số băm nhỏ để mỗi địa điểm luôn ra cùng một ảnh trong bộ. */
function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Ảnh minh hoạ cho một địa điểm chưa có ảnh thật, chọn theo loại (và theo mã địa điểm để mỗi nơi một ảnh khác nhau
 * trong bộ). Luôn có `illustrative: true`.
 */
export function illustrationForKind(input?: PlaceholderInput): PlacePhoto {
  const set =
    ILLUSTRATION_SETS[illustrationSetKey(input)] ?? ILLUSTRATION_SETS.sights;
  const item = set[hash(input?.seed ?? input?.name ?? '') % set.length];
  return {
    uri: commonsThumb(item.file),
    page: commonsPage(item.file),
    credit: item.credit,
    license: item.license,
    illustrative: true,
  };
}

/** Ảnh thật từ tên file Commons (thẻ wikimedia_commons hoặc P18 của Wikidata). */
export const realPhoto = (file: string): PlacePhoto => ({
  uri: commonsThumb(file),
  page: commonsPage(file),
  illustrative: false,
});

/** Dòng ghi nguồn ảnh hiển thị dưới ảnh. */
export const photoCredit = (p: PlacePhoto) =>
  (p.illustrative ? 'Ảnh minh họa · ' : 'Ảnh: ') +
  (p.credit ?? 'Wikimedia Commons') +
  (p.license ? ' · ' + p.license : '');
