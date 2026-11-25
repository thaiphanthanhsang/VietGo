import type { AITripRequest } from '../types/ai';
import type { TravelPlace } from '../types/place';
import { aiTravelMinutes } from './aiPlaces';

/** Khung giờ hoạt động mỗi ngày (phút từ 00:00): 07:00 đến 22:00. */
const DAY_START_MIN = 7 * 60;
const DAY_END_MIN = 22 * 60;
/** Giờ ưu tiên bắt đầu ngày khi phải xếp lại. */
const PREFERRED_START_MIN = 8 * 60;
const NOON_MIN = 12 * 60;
const AFTERNOON_MIN = 13 * 60;
const MIN_DURATION = 30;
const MAX_DURATION = 600;

type RawStop = {
  placeId?: unknown;
  time?: unknown;
  durationMin?: unknown;
  cost?: unknown;
  [key: string]: unknown;
};

type Slot = {
  stop: RawStop;
  place: TravelPlace;
  start: number;
  duration: number;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

const toMinutes = (time: unknown) => {
  const match =
    typeof time === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(
    minutes % 60,
  ).padStart(2, '0')}`;

const ceil5 = (minutes: number) => Math.ceil(minutes / 5) * 5;

/** Đoạn đường giữa hai điểm liền nhau (phút), cùng công thức với bước kiểm tra. */
const gapBefore = (slots: Slot[], index: number) =>
  index === 0 ? 0 : aiTravelMinutes(slots[index - 1].place, slots[index].place);

/** Xếp các điểm nối tiếp nhau từ `firstStart`, mỗi điểm cách điểm trước đủ thời gian di chuyển. */
function pack(slots: Slot[], firstStart: number) {
  let cursor = firstStart;
  slots.forEach((slot, index) => {
    const wanted =
      index === 0
        ? Math.max(slot.start, firstStart)
        : Math.max(slot.start, cursor + gapBefore(slots, index));
    // Làm tròn LÊN 5 phút ngay tại đây: làm tròn sau khi xếp có thể làm hẹp khoảng cách giữa hai điểm.
    slot.start = ceil5(wanted);
    cursor = slot.start + slot.duration;
  });
}

const endOf = (slots: Slot[]) => {
  const last = slots[slots.length - 1];
  return last.start + last.duration;
};

/**
 * Chỉnh phần giờ của một ngày cho đúng quy tắc mà không đổi địa điểm hay thứ tự: AI rất hay xếp giờ
 * sát nhau hoặc quá 22:00. Giữ giờ AI chọn khi đã hợp lệ, chỉ đẩy giờ khi chưa đủ thời gian di chuyển;
 * nếu cả ngày không vừa khung 07:00–22:00 thì rút ngắn thời lượng từng điểm theo tỉ lệ (tối thiểu 30 phút).
 * Trả `null` nếu ngày không chỉnh được (để bước kiểm tra báo lỗi như bình thường).
 */
function repairDay(
  day: Record<string, unknown>,
  byId: Map<string, TravelPlace>,
  ids: ReadonlyMap<string, string>,
) {
  if (!Array.isArray(day.stops) || !day.stops.length) return null;
  const slots: Slot[] = [];
  for (const raw of day.stops) {
    if (!isRecord(raw)) return null;
    const suppliedId = typeof raw.placeId === 'string' ? raw.placeId : '';
    const place = byId.get(ids.get(suppliedId) ?? suppliedId);
    const start = toMinutes(raw.time);
    const duration = raw.durationMin;
    if (!place || start === null || typeof duration !== 'number') return null;
    slots.push({
      stop: raw,
      place,
      start,
      duration: Math.min(
        MAX_DURATION,
        Math.max(MIN_DURATION, Math.round(duration)),
      ),
    });
  }
  // AI đôi khi liệt kê không theo thứ tự giờ.
  slots.sort((a, b) => a.start - b.start);

  const firstStart = Math.max(DAY_START_MIN, slots[0].start);
  pack(slots, firstStart);

  // Cả ngày vượt 22:00: rút ngắn thời lượng theo tỉ lệ rồi xếp lại từ giờ bắt đầu ưu tiên. Làm tròn giờ
  // lên 5 phút có thể đẩy quá giờ một chút nên thu nhỏ thêm dần cho tới khi vừa khung.
  if (endOf(slots) > DAY_END_MIN) {
    const original = slots.map(slot => slot.duration);
    const travel = slots.reduce(
      (sum, _slot, index) => sum + gapBefore(slots, index),
      0,
    );
    const available = DAY_END_MIN - PREFERRED_START_MIN - travel;
    if (available < slots.length * MIN_DURATION) return null;
    let scale = Math.min(1, available / original.reduce((a, b) => a + b, 0));
    for (let attempt = 0; attempt < 14; attempt++) {
      slots.forEach((slot, index) => {
        slot.duration = Math.max(
          MIN_DURATION,
          Math.floor((original[index] * scale) / 5) * 5,
        );
        slot.start = PREFERRED_START_MIN;
      });
      pack(slots, PREFERRED_START_MIN);
      if (endOf(slots) <= DAY_END_MIN) break;
      scale *= 0.92;
    }
    if (endOf(slots) > DAY_END_MIN) return null;
  }

  // Phải có điểm buổi sáng (trước 12:00) và buổi chiều (từ 13:00): dịch cả ngày nếu thiếu.
  if (!slots.some(slot => slot.start < NOON_MIN)) {
    const shift = Math.min(
      slots[0].start - DAY_START_MIN,
      slots[0].start - PREFERRED_START_MIN,
    );
    if (shift > 0) slots.forEach(slot => (slot.start -= shift));
  }
  if (!slots.some(slot => slot.start >= AFTERNOON_MIN)) {
    const last = slots[slots.length - 1];
    const needed = AFTERNOON_MIN - last.start;
    const room = DAY_END_MIN - endOf(slots);
    if (needed > 0 && needed <= room)
      slots.forEach(slot => (slot.start += needed));
  }

  return {
    ...day,
    stops: slots.map(slot => ({
      ...slot.stop,
      time: toTime(slot.start),
      durationMin: slot.duration,
    })),
  };
}

/**
 * Giữ tổng chi phí không vượt ngân sách bằng cách giảm đều chi phí các điểm (AI hay ước tính vượt một chút).
 * Chi phí là ước tính nên giảm theo tỉ lệ không làm sai bản chất.
 */
function fitBudget(
  root: Record<string, unknown>,
  days: unknown[],
  budget: number,
) {
  const stops = days.flatMap(day =>
    isRecord(day) && Array.isArray(day.stops) ? day.stops : [],
  );
  const costs = stops.map(stop =>
    isRecord(stop) && typeof stop.cost === 'number' ? stop.cost : 0,
  );
  const extra =
    typeof root.extraCost === 'number'
      ? Math.min(Math.max(0, root.extraCost), budget)
      : 0;
  const sum = costs.reduce((a, b) => a + b, 0);
  const room = budget - extra;
  if (sum <= room) return { extraCost: extra, days };
  const scale = room > 0 ? room / sum : 0;
  return {
    extraCost: extra,
    days: days.map(day => {
      if (!isRecord(day) || !Array.isArray(day.stops)) return day;
      return {
        ...day,
        stops: day.stops.map(stop => {
          if (!isRecord(stop) || typeof stop.cost !== 'number') return stop;
          return { ...stop, cost: Math.floor(stop.cost * scale) };
        }),
      };
    }),
  };
}

/**
 * Sửa những lỗi nhỏ mà AI thường mắc trước khi kiểm tra nghiêm ngặt: giờ chưa đủ thời gian di chuyển,
 * quá 22:00, thiếu buổi sáng/chiều, chi phí vượt ngân sách một chút. Không thêm, bớt hay đổi địa điểm,
 * nên mọi địa điểm vẫn là địa điểm thật trong danh sách nguồn. Dữ liệu sai cấu trúc được trả về nguyên
 * trạng để bước kiểm tra báo lỗi.
 */
export function repairAITrip(
  parsed: unknown,
  request: AITripRequest,
  places: TravelPlace[],
  sourceIds: ReadonlyMap<string, string>,
): unknown {
  if (!isRecord(parsed) || !Array.isArray(parsed.days)) return parsed;
  const byId = new Map(places.map(place => [place.id, place]));
  const repairedDays = parsed.days.map(day => {
    if (!isRecord(day)) return day;
    return repairDay(day, byId, sourceIds) ?? day;
  });
  const fitted = fitBudget(parsed, repairedDays, request.budgetPerPerson);
  return { ...parsed, days: fitted.days, extraCost: fitted.extraCost };
}
