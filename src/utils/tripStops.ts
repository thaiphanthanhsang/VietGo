import type { SearchHit } from '../types/search';
import type { TripStop } from '../types/trip';
import { distanceInMeters } from './distance';

const FIRST_STOP_TIME = '08:00';
const FIRST_STOP_MIN = 8 * 60;
/** Thời gian di chuyển giả định giữa hai điểm khi tự xếp giờ (phút). */
const TRAVEL_MIN = 30;
const LATEST_NEXT_START_MIN = 23 * 60;
const LATEST_START_MIN = 23 * 60 + 30;
const MIN_STOPS_TO_OPTIMIZE = 3;

const pad = (value: number) => String(value).padStart(2, '0');
const round5 = (minutes: number) => Math.round(minutes / 5) * 5;

/** "08:30" → 510; chữ không đúng dạng giờ trả `NaN`. */
const toMinutes = (time: string) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
};

const toTimeText = (totalMinutes: number) =>
  `${pad(Math.floor(totalMinutes / 60) % 24)}:${pad(totalMinutes % 60)}`;

/** Giờ hợp lệ dạng "8:30" hoặc "08:30", trong khoảng 00:00–23:59. */
export const isValidTime = (time: string) => {
  const minutes = toMinutes(time);
  return !Number.isNaN(minutes) && minutes >= 0 && minutes < 24 * 60;
};

/** "8:30" → "08:30". Chỉ dùng sau khi đã kiểm tra `isValidTime`. */
export const normalizeTime = (time: string) => toTimeText(toMinutes(time));

/** Giờ gợi ý cho điểm dừng kế tiếp: giờ điểm cuối + thời lượng + thời gian di chuyển; ngày trống bắt đầu 08:00. */
function nextStopTime(stops: TripStop[]): string {
  const last = stops[stops.length - 1];
  if (!last) return FIRST_STOP_TIME;
  const base = toMinutes(last.time);
  const next = (Number.isNaN(base) ? FIRST_STOP_MIN : base) + last.durationMin;
  return toTimeText(Math.min(round5(next + TRAVEL_MIN), LATEST_NEXT_START_MIN));
}

/** Xếp lại giờ lần lượt, bắt đầu từ giờ của điểm đầu tiên. */
export function retime(stops: TripStop[]): TripStop[] {
  let current = toMinutes(stops[0]?.time ?? FIRST_STOP_TIME);
  if (Number.isNaN(current)) current = FIRST_STOP_MIN;
  return stops.map(stop => {
    const retimed = {
      ...stop,
      time: toTimeText(Math.min(current, LATEST_START_MIN)),
    };
    current = round5(current + stop.durationMin + TRAVEL_MIN);
    return retimed;
  });
}

/** Sắp theo giờ đến tăng dần (giờ viết "HH:MM" nên so chữ là đủ). */
export const sortByTime = (stops: TripStop[]) =>
  [...stops].sort((a, b) => a.time.localeCompare(b.time));

/** Tổng quãng đường chim bay đi qua các điểm trong ngày (mét). */
export function dayDistance(stops: TripStop[]) {
  let total = 0;
  for (let i = 1; i < stops.length; i++) {
    total += distanceInMeters(
      stops[i - 1].lat,
      stops[i - 1].lng,
      stops[i].lat,
      stops[i].lng,
    );
  }
  return total;
}

/**
 * Tối ưu lộ trình trong ngày: giữ điểm đầu, mỗi bước đi tới điểm gần nhất chưa ghé
 * (khoảng cách đường chim bay), rồi xếp lại giờ. Trả `null` nếu có dưới 3 điểm.
 */
export function optimizeStops(stops: TripStop[]): TripStop[] | null {
  if (stops.length < MIN_STOPS_TO_OPTIMIZE) return null;
  const remaining = stops.slice(1);
  const order = [stops[0]];
  while (remaining.length) {
    const current = order[order.length - 1];
    let nearest = 0;
    let nearestDistance = Infinity;
    remaining.forEach((stop, index) => {
      const distance = distanceInMeters(
        current.lat,
        current.lng,
        stop.lat,
        stop.lng,
      );
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = index;
      }
    });
    order.push(remaining.splice(nearest, 1)[0]);
  }
  return retime(order);
}

/** Thời lượng gợi ý (phút): cà phê/ăn uống 60, tham quan 90, thiên nhiên/biển 120. */
function defaultDuration(hit: SearchHit): number {
  if (hit.isCafe || hit.group === 'food') return 60;
  const text = `${hit.label} ${hit.name}`;
  return /biển|bãi|beach|núi|hồ|thác|vườn quốc gia|đồi|rừng|suối/i.test(text)
    ? 120
    : 90;
}

/** Kết quả tìm kiếm → điểm dừng mới của ngày, xếp sau các điểm đã có. */
export function searchHitToStop(
  hit: SearchHit,
  existingStops: TripStop[],
): TripStop {
  return {
    id: hit.id,
    name: hit.name,
    time: nextStopTime(existingStops),
    durationMin: defaultDuration(hit),
    cost: 0,
    note: '',
    lat: hit.lat,
    lng: hit.lng,
    kind: hit.label,
    photo: hit.photo,
  };
}

/** 55 → "55 phút"; 355 → "5 giờ 55 phút"; 360 → "6 giờ". */
export const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes
    ? `${hours} giờ ${remainingMinutes} phút`
    : `${hours} giờ`;
};
