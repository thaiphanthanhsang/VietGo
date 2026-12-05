import {
  parseAITrip,
  validateAITripDraft,
} from '../src/utils/aiTripValidation';
import { aiPlaceRole, aiTravelMinutes } from '../src/utils/aiPlaces';
import type { TravelPlace } from '../src/types/place';
import type { AITripRequest } from '../src/types/ai';

const request: AITripRequest = {
  provinceId: 'hanoi',
  startDate: '2099-01-01',
  dayCount: 7,
  people: 2,
  budgetPerPerson: 10000000,
  purposes: ['food'],
};
const places: TravelPlace[] = Array.from({ length: 70 }, (_, i) => ({
  id: `source-${i}`,
  name: `Source ${i}`,
  kind: i % 10 < 7 ? 'Bảo tàng' : 'Quán cà phê',
  lat: 21,
  lng: 105,
  photo: { uri: 'https://example.com/photo', illustrative: false },
  popularity: 0,
  sourceLabel: 'Test',
}));
const ids = new Map(places.map((p, i) => [`p${i}`, p.id]));
const response = () => ({
  status: 'ready',
  title: 'Trip',
  extraCost: 1000000,
  days: Array.from({ length: 7 }, (_, d) => ({
    dayNumber: d + 1,
    theme: 'Day',
    stops: [
      '05:00',
      '07:00',
      '09:00',
      '11:00',
      '13:00',
      '15:00',
      '17:00',
      '19:00',
    ].map((time, i) => ({
      placeId: `p${d * 10 + i}`,
      time,
      durationMin: 45,
      cost: 10000,
    })),
  })),
});

test('accepts 7 days with 7 experiences plus a cafe each, restoring real IDs', () => {
  const draft = parseAITrip(response(), request, places, 'network', ids, true);
  expect(draft.days).toHaveLength(7);
  expect(draft.days.flatMap(d => d.stops)).toHaveLength(56);
  expect(draft.days[6].stops[7].id).toBe('source-67');
});
test('meals and cafes cannot replace the minimum experiences', () => {
  const value = response();
  value.days[0].stops = value.days[0].stops.filter((_, i) => i >= 7);
  expect(() =>
    parseAITrip(value, request, places, 'network', ids, true),
  ).toThrow('min_1_experiences');
});
test('rejects source ID reuse across days', () => {
  const value = response();
  value.days[1].stops[0].placeId = 'p0';
  expect(() =>
    parseAITrip(value, request, places, 'network', ids, true),
  ).toThrow('duplicate_in_trip');
});
test('rejects unrealistic travel gaps using source coordinates', () => {
  const distant = places.map((p, i) => (i === 1 ? { ...p, lat: 21.3 } : p));
  expect(aiTravelMinutes(distant[0], distant[1])).toBeGreaterThan(30);
  expect(() =>
    parseAITrip(response(), request, distant, 'network', ids, true),
  ).toThrow('rest_and_travel_gap_min_');
});
test('preserves the total per-person budget check for dense itineraries', () => {
  expect(() =>
    parseAITrip(
      response(),
      { ...request, budgetPerPerson: 1000000 },
      places,
      'network',
      ids,
      true,
    ),
  ).toThrow('exceeds_budget_per_person');
});
test('reports infeasible explicitly, never accepts a sparse substitute', () => {
  expect(() =>
    parseAITrip(
      { status: 'infeasible', title: 'Trip', extraCost: 0, days: [] },
      request,
      places,
      'network',
      ids,
      true,
    ),
  ).toThrow('ai/plan-infeasible');
});
test.each(['Nhà hàng / quán ăn', 'Quán cà phê', 'Khách sạn', 'Homestay'])(
  'does not count %s as an experience',
  kind => {
    expect(aiPlaceRole({ ...places[0], kind })).not.toBe('experience');
  },
);

test.each([1, 3, 4, 6, 7, 8])(
  'accepts %i stops per day without a fixed five-stop target',
  count => {
    const value = response();
    value.days.forEach(day => {
      day.stops = day.stops.slice(0, count);
    });
    const draft = parseAITrip(value, request, places, 'network', ids, true);
    expect(draft.days.every(day => day.stops.length === count)).toBe(true);
  },
);
test('accepts one long experience spanning morning and afternoon', () => {
  const value = response();
  value.days.forEach(day => {
    day.stops = [{ ...day.stops[0], time: '08:00', durationMin: 540 }];
  });
  expect(() =>
    parseAITrip(value, request, places, 'network', ids, true),
  ).not.toThrow();
});
test('still rejects more than ten stops per day', () => {
  const value = response();
  value.days[0].stops.push(
    ...Array.from({ length: 3 }, () => ({ ...value.days[0].stops[0] })),
  );
  expect(() =>
    parseAITrip(value, request, places, 'network', ids, true),
  ).toThrow('one_to_10_stops');
});

test.each([
  ['05:00', true],
  ['04:59', false],
  ['20:00', true],
  ['20:01', false],
])(
  'includes the final one-hour rest in the 05:00–22:00 window: %s',
  (time, valid) => {
    const value = response();
    value.days.forEach(day => {
      day.stops = [{ ...day.stops[0], time, durationMin: 60 }];
    });
    const parse = () =>
      parseAITrip(value, request, places, 'network', ids, true);
    if (valid) expect(parse).not.toThrow();
    else expect(parse).toThrow('visit_and_rest_outside_05_to_22');
  },
);
test('rest does not replace travel and is rechecked after preview edits', () => {
  const value = response();
  value.days.forEach(day => {
    day.stops = [
      { ...day.stops[0], time: '05:00', durationMin: 60 },
      { ...day.stops[1], time: '07:15', durationMin: 60 },
    ];
  });
  const draft = parseAITrip(value, request, places, 'network', ids, true);
  expect(draft.restMinutes).toBe(60);
  expect(draft.days[0].stops[0].durationMin).toBe(60);
  expect(draft.days[0].stops[0].note).toContain('Nghỉ giải lao 60 phút');
  expect(() => validateAITripDraft(draft)).not.toThrow();
  draft.days[0].stops[1].time = '07:00';
  expect(() => validateAITripDraft(draft)).toThrow(
    'rest_and_travel_gap_min_75_minutes',
  );
});
