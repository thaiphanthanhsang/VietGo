import { commonsPage, commonsThumb } from '../../data/illustrations';
import type { PlacePhoto } from '../../types/place';
import { fetchWikimediaJson } from './wikimediaClient';

const MAX_FILES_PER_REQUEST = 50;
const PHOTO_WIDTH = 500;
/** Tra tác giả/giấy phép chỉ là phần bổ sung: chậm thì dùng ảnh cơ bản, không chờ lâu. */
const INFO_TIMEOUT_MS = 8000;

const stripHtml = (text?: string) =>
  text
    ?.replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim() || undefined;

/** Ảnh cơ bản dựng trực tiếp từ tên file Commons (chưa có tác giả/giấy phép). */
export const basicCommonsPhoto = (file: string): PlacePhoto => ({
  uri: commonsThumb(file, PHOTO_WIDTH),
  page: commonsPage(file),
  illustrative: false,
});

/**
 * Bổ sung tác giả và giấy phép cho các file Commons. Trả về bảng `tên file → ảnh đầy đủ`;
 * file nào không tra được thì không có trong bảng (khi đó dùng ảnh cơ bản). Lỗi mạng trả về bảng rỗng.
 */
export async function fetchCommonsPhotoInfo(files: string[]) {
  const photos = new Map<string, PlacePhoto>();
  const unique = Array.from(new Set(files)).slice(0, MAX_FILES_PER_REQUEST);
  if (!unique.length) return photos;

  try {
    const data = await fetchWikimediaJson(
      `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
        unique.join('|'),
      )}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=${PHOTO_WIDTH}&format=json&origin=*`,
      {},
      INFO_TIMEOUT_MS,
    );
    // Commons chuẩn hoá tên file (đổi "_" thành khoảng trắng...), cần ánh xạ lại về tên gốc.
    const normalized = new Map<string, string>(
      (data.query?.normalized ?? []).map((n: { from: string; to: string }) => [
        n.to,
        n.from,
      ]),
    );
    for (const page of Object.values<any>(data.query?.pages ?? {})) {
      const info = page.imageinfo?.[0];
      if (!info?.thumburl) continue;
      photos.set(normalized.get(page.title) ?? page.title, {
        uri: info.thumburl,
        page: info.descriptionurl,
        credit: stripHtml(info.extmetadata?.Artist?.value),
        license: stripHtml(info.extmetadata?.LicenseShortName?.value),
        illustrative: false,
      });
    }
  } catch {
    // giữ ảnh cơ bản
  }
  return photos;
}
