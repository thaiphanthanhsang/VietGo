// Gọi Geoapify (dữ liệu OpenStreetMap). Gói miễn phí cần key: GEOAPIFY_API_KEY trong file .env.
// Bắt buộc ghi nguồn trên giao diện: "Powered by Geoapify" và "© OpenStreetMap contributors".
import Config from 'react-native-config';
import { withTimeout } from '../../utils/withTimeout';

const API_KEY = Config.GEOAPIFY_API_KEY;
const API_BASE = 'https://api.geoapify.com';
const REQUEST_TIMEOUT_MS = 15000;
const TIMEOUT_MESSAGE = 'Hết thời gian chờ Geoapify';

export const hasGeoapifyKey = !!API_KEY;

type QueryParams = Record<string, string | number>;

/**
 * Gọi một endpoint Geoapify và trả về JSON. Mọi lỗi được đổi thành thông báo tiếng Việt
 * dễ hiểu (mạng, key sai, hết hạn mức). Key được thêm ở đây, không bao giờ ghi ra log.
 */
export async function requestGeoapify<T>(
  path: string,
  params: QueryParams,
): Promise<T> {
  if (!API_KEY)
    throw new Error('Chưa cấu hình GEOAPIFY_API_KEY trong file .env');

  const query = Object.entries({ ...params, apiKey: API_KEY })
    .map(([name, value]) => `${name}=${encodeURIComponent(String(value))}`)
    .join('&');

  let response: Response;
  try {
    response = await withTimeout(
      fetch(`${API_BASE}${path}?${query}`),
      REQUEST_TIMEOUT_MS,
      TIMEOUT_MESSAGE,
    );
  } catch (error) {
    throw new Error(
      (error as Error).message === TIMEOUT_MESSAGE
        ? TIMEOUT_MESSAGE
        : 'Không kết nối được Geoapify',
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new Error('Key Geoapify không hợp lệ hoặc bị từ chối');
  }
  if (response.status === 429) {
    throw new Error('Đã vượt hạn mức miễn phí của Geoapify, thử lại sau');
  }
  if (!response.ok) throw new Error(`Geoapify lỗi HTTP ${response.status}`);

  return response.json();
}
