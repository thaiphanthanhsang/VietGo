// Gọi SerpApi (Google Maps). Mỗi lần gọi thành công tốn 1 lượt trong gói miễn phí (250 lượt/tháng); SerpApi tự cache
// cùng một truy vấn trong 1 giờ và không tính lượt cho truy vấn lỗi hoặc đã cache.
// Khoá API nằm trong đường dẫn gọi: KHÔNG được in đường dẫn hay lỗi chứa khoá ra log.
import { parseMapsPlaces } from '../../utils/serpMaps';
import { withTimeout } from '../../utils/withTimeout';
import { SERPAPI_API_KEY } from './serpApiKey';

const ENDPOINT = 'https://serpapi.com/search';
const TIMEOUT_MS = 20000;
/** Mức phóng to bản đồ khi tìm: 17z là cỡ vài trăm mét quanh toạ độ, để ưu tiên đúng địa điểm ở đó. */
const ZOOM = 17;

/** Có khoá thì mới tìm ảnh mới được. */
export const canSearchWeb = () => !!SERPAPI_API_KEY;

/**
 * Tìm địa điểm tên `name` quanh (lat, lng) trên Google Maps. Không có kết quả thì trả mảng rỗng; lỗi mạng hoặc hết
 * lượt thì ném lỗi (đã bỏ khoá khỏi thông báo).
 */
export async function searchMapsPlaces(
  name: string,
  lat: number,
  lng: number,
  zoom: number = ZOOM,
) {
  if (!SERPAPI_API_KEY) throw new Error('Chưa cấu hình SERPAPI_API_KEY');
  const url =
    ENDPOINT +
    '?' +
    new URLSearchParams({
      engine: 'google_maps',
      type: 'search',
      q: name,
      ll: `@${lat},${lng},${zoom}z`,
      hl: 'vi',
      api_key: SERPAPI_API_KEY,
    }).toString();

  const hideKey = (text: string) => text.split(SERPAPI_API_KEY!).join('***');
  let response: Response;
  try {
    response = await withTimeout(
      fetch(url),
      TIMEOUT_MS,
      'Hết thời gian chờ SerpApi',
    );
  } catch (error) {
    throw new Error(hideKey((error as Error).message));
  }
  if (response.status === 401) throw new Error('Khoá SerpApi không hợp lệ');
  if (response.status === 429) throw new Error('Hết lượt SerpApi (429)');
  const json = await response.json().catch(() => null);
  const apiError = (json as { error?: string } | null)?.error;
  // "Google Maps hasn't returned any results": không phải lỗi, chỉ là không có địa điểm.
  if (apiError && /hasn't returned any results/i.test(apiError)) return [];
  if (!response.ok || apiError) {
    throw new Error(
      `SerpApi lỗi: ${hideKey(String(apiError ?? response.status)).slice(
        0,
        120,
      )}`,
    );
  }
  return parseMapsPlaces(json);
}
