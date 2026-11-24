import {
  AI_COST_NOTE,
  AI_MAX_BUDGET,
  AI_MAX_DAYS,
  AI_MAX_STOPS,
} from '../constants/ai';
import { MAX_PEOPLE, TRIP_PURPOSES } from '../constants/trip';
import { getProvinceById } from '../data/provinces';
import type { AITripDraft, AITripRequest } from '../types/ai';
import type { TravelPlace } from '../types/place';
import type { TripDay } from '../types/trip';
import { parseIsoDate, toIsoDate } from './tripDates';

const invalid = (): never => {
  throw new Error('ai/invalid');
};
const record = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return invalid();
  return value as Record<string, unknown>;
};
const text = (value: unknown, max: number) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max)
    return invalid();
  return value.trim();
};
const integer = (value: unknown, min: number, max: number) => {
  if (
    typeof value !== 'number' ||
    !Number.isSafeInteger(value) ||
    value < min ||
    value > max
  )
    return invalid();
  return value;
};
const keys = (value: Record<string, unknown>, allowed: string[]) => {
  if (Object.keys(value).some(key => !allowed.includes(key))) invalid();
};

export function validateAITripRequest(input: AITripRequest) {
  if (
    !getProvinceById(input.provinceId) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(input.startDate) ||
    toIsoDate(parseIsoDate(input.startDate)) !== input.startDate ||
    input.startDate < toIsoDate(new Date()) ||
    input.startDate > '2100-12-31'
  )
    throw new Error('ai/input');
  try {
    integer(input.dayCount, 1, AI_MAX_DAYS);
    integer(input.people, 1, MAX_PEOPLE);
    integer(input.budgetPerPerson, 1, AI_MAX_BUDGET);
    if (
      !Array.isArray(input.purposes) ||
      input.purposes.length > TRIP_PURPOSES.length ||
      input.purposes.some(p => !TRIP_PURPOSES.some(option => option.key === p))
    )
      invalid();
  } catch {
    throw new Error('ai/input');
  }
}

/** Không tin tên/toạ độ/ảnh từ AI: chỉ cho phép ID nằm trong danh sách nguồn. */
export function parseAITrip(
  value: unknown,
  request: AITripRequest,
  places: TravelPlace[],
  source: string,
): AITripDraft {
  validateAITripRequest(request);
  const root = record(value);
  keys(root, ['title', 'days', 'extraCost']);
  const title = text(root.title, 100);
  const extraCost = integer(root.extraCost, 0, request.budgetPerPerson);
  if (!Array.isArray(root.days) || root.days.length !== request.dayCount)
    return invalid();
  const byId = new Map(places.map(place => [place.id, place]));
  const used = new Set<string>();
  const days: TripDay[] = root.days.map((raw, index) => {
    const day = record(raw);
    keys(day, ['dayNumber', 'theme', 'stops']);
    if (
      day.dayNumber !== index + 1 ||
      !Array.isArray(day.stops) ||
      !day.stops.length ||
      day.stops.length > AI_MAX_STOPS
    )
      return invalid();
    let previousEnd = 0;
    return {
      dayNumber: index + 1,
      theme: text(day.theme, 100),
      stops: day.stops.map(rawStop => {
        const stop = record(rawStop);
        keys(stop, ['placeId', 'time', 'durationMin', 'cost']);
        const place = byId.get(text(stop.placeId, 500));
        if (
          !place ||
          used.has(place.id) ||
          !Number.isFinite(place.lat) ||
          !Number.isFinite(place.lng) ||
          Math.abs(place.lat) > 90 ||
          Math.abs(place.lng) > 180
        )
          return invalid();
        used.add(place.id);
        const time = text(stop.time, 5);
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return invalid();
        const [hour, minute] = time.split(':').map(Number);
        const start = hour * 60 + minute;
        const durationMin = integer(stop.durationMin, 30, 600);
        if (start < previousEnd || start + durationMin > 1440) return invalid();
        previousEnd = start + durationMin + 15;
        return {
          id: place.id,
          name: place.name,
          lat: place.lat,
          lng: place.lng,
          kind: place.kind,
          photo: place.photo,
          time,
          durationMin,
          cost: integer(stop.cost, 0, request.budgetPerPerson),
          note: AI_COST_NOTE,
        };
      }),
    };
  });
  const total = days
    .flatMap(day => day.stops)
    .reduce((sum, stop) => sum + stop.cost, extraCost);
  if (total > request.budgetPerPerson) return invalid();
  return {
    input: { ...request, title, description: AI_COST_NOTE, tips: [] },
    days,
    places,
    extraCost,
    source,
  };
}

/** Kiểm tra lại bản chỉnh sửa ngay trước khi lưu, dựng lại địa điểm từ nguồn. */
export function validateAITripDraft(draft: AITripDraft): AITripDraft {
  return parseAITrip(
    {
      title: draft.input.title,
      extraCost: draft.extraCost,
      days: draft.days.map(day => ({
        dayNumber: day.dayNumber,
        theme: day.theme,
        stops: day.stops.map(stop => ({
          placeId: stop.id,
          time: stop.time,
          durationMin: stop.durationMin,
          cost: stop.cost,
        })),
      })),
    },
    draft.input,
    draft.places,
    draft.source,
  );
}
