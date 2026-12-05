import type { AITripRequest } from '../types/ai';
import type { TravelPlace } from '../types/place';
import { aiDebug } from './aiDiagnostics';
import { aiPlaceRole, aiTravelMinutes } from './aiPlaces';

import {
  AI_DAY_START_MIN as DAY_START_MIN,
  AI_DAY_END_MIN as DAY_END_MIN,
  AI_REST_MINUTES,
} from '../constants/ai';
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
        : Math.max(
            slot.start,
            cursor + AI_REST_MINUTES + gapBefore(slots, index),
          );
    // Làm tròn LÊN 5 phút ngay tại đây: làm tròn sau khi xếp có thể làm hẹp khoảng cách giữa hai điểm.
    slot.start = ceil5(wanted);
    cursor = slot.start + slot.duration;
  });
}

const endOf = (slots: Slot[]) => {
  const last = slots[slots.length - 1];
  return last.start + last.duration + AI_REST_MINUTES;
};

/**
 * Chỉnh giờ và bỏ bớt điểm cuối nếu ngày quá tải, giữ thứ tự các điểm còn lại: AI rất hay xếp giờ
 * sát nhau hoặc quá 22:00. Giữ giờ AI chọn khi đã hợp lệ, chỉ đẩy giờ khi chưa đủ thời gian di chuyển;
 * dành đủ 60 phút nghỉ sau mỗi điểm, không rút ngắn thời lượng tham quan để ép vừa ngày.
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
    if (
      !place ||
      start === null ||
      typeof duration !== 'number' ||
      !Number.isSafeInteger(duration) ||
      duration < MIN_DURATION ||
      duration > MAX_DURATION
    )
      return null;
    slots.push({
      stop: raw,
      place,
      start,
      duration,
    });
  }
  // AI đôi khi liệt kê không theo thứ tự giờ.
  slots.sort((a, b) => a.start - b.start);

  const originalCount = slots.length;
  const arrange = () => {
    // Start again from the original requested times after removing a stop;
    // do not carry a delay from a stop that no longer exists.
    slots.forEach(slot => {
      slot.start = toMinutes(slot.stop.time)!;
    });
    pack(slots, Math.max(DAY_START_MIN, slots[0].start));
  };
  arrange();
  while (endOf(slots) > DAY_END_MIN && slots.length > 1) {
    const experienceCount = slots.filter(
      slot => aiPlaceRole(slot.place) === 'experience',
    ).length;
    let removable = -1;
    for (let i = slots.length - 1; i >= 0; i--) {
      if (aiPlaceRole(slots[i].place) !== 'experience' || experienceCount > 1) {
        removable = i;
        break;
      }
    }
    if (removable < 0) break;
    slots.splice(removable, 1);
    arrange();
  }
  if (endOf(slots) > DAY_END_MIN)
    throw new Error(
      'ai/invalid field=days.stops condition=visit_and_rest_outside_05_to_22',
    );
  if (slots.length < originalCount)
    aiDebug('planner.trim', {
      dayNumber: typeof day.dayNumber === 'number' ? day.dayNumber : 0,
      originalStops: originalCount,
      retainedStops: slots.length,
      removedStops: originalCount - slots.length,
      endMinutesIncludingRest: endOf(slots),
      reason: 'fit_visit_rest_and_travel_before_22',
    });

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
 * quá 22:00, chi phí vượt ngân sách một chút. Chỉ bớt điểm khi không đủ giờ, không tạo điểm mới,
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
