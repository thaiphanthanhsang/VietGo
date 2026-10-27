import { WIKIMEDIA_USER_AGENT } from '../../constants/http';
import { withTimeout } from '../../utils/withTimeout';

const REQUEST_TIMEOUT_MS = 20000;
const TIMEOUT_MESSAGE = 'Hết thời gian chờ máy chủ Wikimedia';

/**
 * Gọi API của Wikimedia (Wikidata, Commons) và trả về JSON.
 * Wikimedia chặn User-Agent chung chung nên luôn gửi User-Agent của VietGo.
 */
export async function fetchWikimediaJson(
  url: string,
  extraHeaders: Record<string, string> = {},
) {
  const response = await withTimeout(
    fetch(url, {
      headers: {
        'User-Agent': WIKIMEDIA_USER_AGENT,
        'Api-User-Agent': WIKIMEDIA_USER_AGENT,
        ...extraHeaders,
      },
    }),
    REQUEST_TIMEOUT_MS,
    TIMEOUT_MESSAGE,
  );
  if (!response.ok) throw new Error(`Wikimedia lỗi HTTP ${response.status}`);
  return response.json();
}
