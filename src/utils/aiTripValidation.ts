import {
  AI_DAY_START_MIN,
  AI_DAY_END_MIN,
  AI_REST_MINUTES,
  AI_COST_NOTE,
  AI_MAX_BUDGET,
  AI_MAX_DAYS,
  AI_MAX_STOPS,
  AI_MIN_EXPERIENCES,
} from '../constants/ai';
import { MAX_PEOPLE, TRIP_PURPOSES } from '../constants/trip';
import { getProvinceById } from '../data/provinces';
import type { AITripDraft, AITripRequest } from '../types/ai';
import type { TravelPlace } from '../types/place';
import type { TripDay } from '../types/trip';
import { parseIsoDate, toIsoDate } from './tripDates';
import { aiPlaceRole, aiTravelMinutes } from './aiPlaces';

const invalid = (path = 'request', condition = 'invalid_value'): never => {
  throw new Error(`ai/invalid field=${path} condition=${condition}`);
};
const record = (value: unknown, path = 'request'): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return invalid(path, 'expected_object');
  return value as Record<string, unknown>;
};
const text = (value: unknown, max: number, path = 'request') => {
  if (typeof value !== 'string' || !value.trim() || value.length > max)
    return invalid(path, `nonempty_string_max_${max}`);
  return value.trim();
};
const integer = (
  value: unknown,
  min: number,
  max: number,
  path = 'request',
) => {
  if (
    typeof value !== 'number' ||
    !Number.isSafeInteger(value) ||
    value < min ||
    value > max
  )
    return invalid(path, `safe_integer_${min}_to_${max}`);
  return value;
};
const keys = (
  value: Record<string, unknown>,
  allowed: string[],
  path = 'request',
) => {
  if (Object.keys(value).some(key => !allowed.includes(key)))
    invalid(path, 'unexpected_fields');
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
  sourceIds?: ReadonlyMap<string, string>,
  requireFullDays = false,
  restMinutes = requireFullDays ? AI_REST_MINUTES : 0,
): AITripDraft {
  validateAITripRequest(request);
  integer(restMinutes, 0, AI_REST_MINUTES, 'restMinutes');
  const checkTiming = requireFullDays || restMinutes > 0;
  const root = record(value, 'root');
  keys(root, ['title', 'days', 'extraCost', 'status'], 'root');
  if (requireFullDays) {
    if (root.status === 'infeasible') throw new Error('ai/plan-infeasible');
    if (root.status !== 'ready')
      return invalid('status', 'ready_or_infeasible');
  }
  const title = text(root.title, 100, 'title');
  const extraCost = integer(
    root.extraCost,
    0,
    request.budgetPerPerson,
    'extraCost',
  );
  if (!Array.isArray(root.days) || root.days.length !== request.dayCount)
    return invalid('days', 'exact_day_count');
  const byId = new Map(places.map(place => [place.id, place]));
  const used = new Set<string>();
  const days: TripDay[] = root.days.map((raw, index) => {
    const dayPath = `days[${index}]`;
    const day = record(raw, dayPath);
    keys(day, ['dayNumber', 'theme', 'stops'], dayPath);
    if (day.dayNumber !== index + 1)
      return invalid(`${dayPath}.dayNumber`, 'sequential_day_number');
    if (
      !Array.isArray(day.stops) ||
      !day.stops.length ||
      day.stops.length > AI_MAX_STOPS
    )
      return invalid(`${dayPath}.stops`, `one_to_${AI_MAX_STOPS}_stops`);
    let previousEnd = 0;
    let previousPlace: TravelPlace | undefined;
    return {
      dayNumber: index + 1,
      theme: text(day.theme, 100, `${dayPath}.theme`),
      stops: day.stops.map((rawStop, stopIndex) => {
        const path = `${dayPath}.stops[${stopIndex}]`;
        const stop = record(rawStop, path);
        keys(stop, ['placeId', 'time', 'durationMin', 'cost'], path);
        const suppliedId = text(stop.placeId, 500, `${path}.placeId`);
        const sourceId = sourceIds ? sourceIds.get(suppliedId) : suppliedId;
        const place = sourceId ? byId.get(sourceId) : undefined;
        if (!place) return invalid(`${path}.placeId`, 'not_in_supplied_places');
        if (used.has(place.id))
          return invalid(`${path}.placeId`, 'duplicate_in_trip');
        if (
          !Number.isFinite(place.lat) ||
          !Number.isFinite(place.lng) ||
          Math.abs(place.lat) > 90 ||
          Math.abs(place.lng) > 180
        )
          return invalid(`${path}.placeId`, 'invalid_source_coordinates');
        used.add(place.id);
        const time = text(stop.time, 5, `${path}.time`);
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
          return invalid(`${path}.time`, 'HH_MM_24h');
        const [hour, minute] = time.split(':').map(Number);
        const start = hour * 60 + minute;
        const durationMin = integer(
          stop.durationMin,
          30,
          600,
          `${path}.durationMin`,
        );
        const travel =
          checkTiming && previousPlace
            ? aiTravelMinutes(previousPlace, place)
            : 15;
        if (start < previousEnd + (previousPlace ? restMinutes + travel : 0))
          return invalid(
            `${path}.time`,
            checkTiming
              ? `rest_and_travel_gap_min_${restMinutes + travel}_minutes`
              : 'overlap_or_less_than_15_min_gap',
          );
        if (start + durationMin > 1440)
          return invalid(`${path}.durationMin`, 'ends_after_midnight');
        if (
          checkTiming &&
          (start < AI_DAY_START_MIN ||
            start + durationMin + restMinutes > AI_DAY_END_MIN)
        )
          return invalid(`${path}.time`, 'visit_and_rest_outside_05_to_22');
        previousEnd = start + durationMin;
        previousPlace = place;
        return {
          id: place.id,
          name: place.name,
          lat: place.lat,
          lng: place.lng,
          kind: place.kind,
          photo: place.photo,
          time,
          durationMin,
          cost: integer(stop.cost, 0, request.budgetPerPerson, `${path}.cost`),
          note: restMinutes
            ? `${AI_COST_NOTE} Nghỉ giải lao ${restMinutes} phút sau địa điểm này, chưa bao gồm di chuyển.`
            : AI_COST_NOTE,
        };
      }),
    };
  });
  if (requireFullDays) {
    days.forEach((day, index) => {
      const count = day.stops.filter(
        stop => aiPlaceRole(byId.get(stop.id)!) === 'experience',
      ).length;
      if (count < AI_MIN_EXPERIENCES)
        throw new Error(
          `ai/insufficient-plan field=days[${index}].stops condition=min_${AI_MIN_EXPERIENCES}_experiences actual=${count}`,
        );
    });
  }
  const total = days
    .flatMap(day => day.stops)
    .reduce((sum, stop) => sum + stop.cost, extraCost);
  if (total > request.budgetPerPerson)
    return invalid('totalCost', 'exceeds_budget_per_person');
  return {
    input: { ...request, title, description: AI_COST_NOTE, tips: [] },
    days,
    places,
    extraCost,
    source,
    ...(restMinutes ? { restMinutes } : {}),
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
    undefined,
    false,
    draft.restMinutes ?? 0,
  );
}
