// Điểm du lịch nổi tiếng của một tỉnh lấy từ Google Maps (SerpApi). Google xếp theo độ nổi tiếng và mỗi kết quả có sẵn ảnh
// thật, nên một lượt tìm (~20 địa điểm) vừa cho danh sách các điểm đáng xem mà OpenStreetMap không xếp lên đầu, vừa cho
// luôn ảnh. Kết quả nằm trong danh sách tỉnh được lưu Firestore dùng chung, nên mỗi tỉnh chỉ tốn vài lượt một lần.
import type { TravelPlace } from '../../types/place';
import type { MapsPlace } from '../../utils/serpMaps';
import { devLog } from '../placePhotos/devLog';
import { reserveSerpSearch } from '../placePhotos/placePhotoStore';
import { canSearchWeb, searchMapsPlaces } from '../placePhotos/serpApiClient';
import { mapsPlacesToAttractions } from './mapsAttractionList';

/** Mỗi tỉnh tìm bằng các từ khoá này (mỗi từ khoá 1 lượt SerpApi). */
const QUERIES = (province: string) => [
  `điểm tham quan ${province}`,
  `công viên ${province}`,
];
/** Mức phóng to bản đồ cỡ một tỉnh (khoảng vài chục km). */
const PROVINCE_ZOOM = 12;
/**
 * Điểm du lịch nổi tiếng của tỉnh từ Google Maps. Không có khoá SerpApi thì trả mảng rỗng (không phải lỗi). Mỗi lần tìm
 * xin một lượt trong ngân sách tháng dùng chung; hết lượt thì dừng và dùng các kết quả đã có.
 */
export async function fetchMapsAttractions(
  provinceName: string,
  lat: number,
  lng: number,
): Promise<TravelPlace[]> {
  if (!canSearchWeb()) return [];
  const all: MapsPlace[] = [];
  for (const query of QUERIES(provinceName)) {
    if (!(await reserveSerpSearch())) {
      // Hết lượt ngay từ đầu: báo lỗi để danh sách tỉnh KHÔNG được lưu Firestore như bản đầy đủ (lần sau thử lại).
      if (!all.length) throw new Error('Hết lượt SerpApi tháng này');
      break;
    }
    all.push(...(await searchMapsPlaces(query, lat, lng, PROVINCE_ZOOM)));
  }
  const attractions = mapsPlacesToAttractions(all);
  devLog(
    `${provinceName}: ${all.length} kết quả Maps → ${attractions.length} điểm du lịch`,
  );
  return attractions;
}
