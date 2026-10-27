import { WIKIMEDIA_USER_AGENT } from '../../constants/http';
import { realPhoto } from '../../data/illustrations';
import type { NearbyPlace } from '../../types/place';
import { withTimeout } from '../../utils/withTimeout';

const BATCH_SIZE = 50;
const REQUEST_TIMEOUT_MS = 8000;
const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';

async function fetchPhotoFiles(wikidataIds: string[]) {
  const response = await withTimeout(
    fetch(
      `${WIKIDATA_API}?action=wbgetentities&ids=${wikidataIds.join(
        '|',
      )}&props=claims&format=json&origin=*`,
      {
        headers: {
          'User-Agent': WIKIMEDIA_USER_AGENT,
          'Api-User-Agent': WIKIMEDIA_USER_AGENT,
        },
      },
    ),
    REQUEST_TIMEOUT_MS,
    'Hết thời gian chờ Wikidata',
  );
  return (await response.json()).entities ?? {};
}

/**
 * Thay ảnh minh hoạ bằng ảnh thật (thuộc tính P18 của Wikidata) cho địa điểm có mã Wikidata.
 * Việc này chỉ làm đẹp thêm nên lỗi hay quá hạn thì giữ ảnh minh hoạ, không báo lỗi.
 * Sửa trực tiếp trên các địa điểm truyền vào; trả về `true` nếu có ảnh nào được thay.
 */
export async function attachWikidataPhotos(places: NearbyPlace[]) {
  const needPhoto = places.filter(p => p.photo.illustrative && p.wikidataId);
  let changed = false;

  for (let i = 0; i < needPhoto.length; i += BATCH_SIZE) {
    const batch = needPhoto.slice(i, i + BATCH_SIZE);
    try {
      const ids = Array.from(new Set(batch.map(p => p.wikidataId!)));
      const entities = await fetchPhotoFiles(ids);
      for (const place of batch) {
        const file =
          entities[place.wikidataId!]?.claims?.P18?.[0]?.mainsnak?.datavalue
            ?.value;
        if (typeof file === 'string') {
          place.photo = realPhoto(`File:${file}`);
          changed = true;
        }
      }
    } catch {
      // giữ ảnh minh hoạ
    }
  }
  return changed;
}
