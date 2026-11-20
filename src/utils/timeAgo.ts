import { formatDMY } from './tripDates';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Quá mức này thì hiện ngày cụ thể thay vì "N ngày trước". */
const MAX_RELATIVE_DAYS = 7;

/** Thời điểm đã qua, viết ngắn bằng tiếng Việt: "Vừa xong", "5 phút trước", "Hôm qua", "19/11/2026". */
export function formatTimeAgo(timestamp: number, now = Date.now()): string {
  const elapsed = Math.max(0, now - timestamp);
  if (elapsed < MINUTE) return 'Vừa xong';
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)} phút trước`;
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)} giờ trước`;
  const days = Math.floor(elapsed / DAY);
  if (days === 1) return 'Hôm qua';
  if (days <= MAX_RELATIVE_DAYS) return `${days} ngày trước`;
  return formatDMY(new Date(timestamp));
}
