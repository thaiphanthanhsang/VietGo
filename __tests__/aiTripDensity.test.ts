import { parseAITrip } from '../src/utils/aiTripValidation';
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
      '07:00',
      '08:15',
      '09:30',
      '10:45',
      '13:00',
      '14:15',
      '15:30',
      '17:00',
      '18:15',
      '19:30',
    ].map((time, i) => ({
      placeId: `p${d * 10 + i}`,
      time,
      durationMin: 45,
      cost: 10000,
    })),
  })),
});

test('accepts 7 days with 7 experiences plus 3 cafes each, restoring real IDs', () => {
  const draft = parseAITrip(response(), request, places, 'network', ids, true);
  expect(draft.days).toHaveLength(7);
  expect(draft.days.flatMap(d => d.stops)).toHaveLength(70);
  expect(draft.days[6].stops[9].id).toBe('source-69');
});
test('meals and cafes cannot replace the minimum experiences', () => {
  const value = response();
  value.days[0].stops = value.days[0].stops.filter((_, i) => i < 4 || i >= 7);
  expect(() =>
    parseAITrip(value, request, places, 'network', ids, true),
  ).toThrow('min_5_experiences');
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
  ).toThrow('travel_gap_min_');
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
