import type { AITripRequest } from '../src/types/ai';
import type { TravelPlace } from '../src/types/place';
import { parseAITrip } from '../src/utils/aiTripValidation';
import { repairAITrip } from '../src/utils/aiTripRepair';

const photo = { uri: 'https://example.com/a.jpg', illustrative: true };
const place = (
  n: number,
  lat: number,
  lng: number,
  kind = 'Du lịch',
): TravelPlace => ({
  id: `place-${n}`,
  name: `Điểm ${n}`,
  lat,
  lng,
  kind,
  photo,
  sourceLabel: 'test',
  popularity: 1,
});

// Năm điểm trải nghiệm cách nhau khoảng 3 km (đủ để cần thời gian di chuyển).
const places = [1, 2, 3, 4, 5].map(n => place(n, 16 + n * 0.03, 108));
const ids = new Map(places.map((p, i) => [`p${i + 1}`, p.id]));
const request: AITripRequest = {
  provinceId: 'danang',
  startDate: '2099-01-01',
  dayCount: 1,
  people: 2,
  budgetPerPerson: 1_000_000,
  purposes: [],
};

const trip = (stops: object[], extraCost = 0) => ({
  status: 'ready',
  title: 'Đà Nẵng 1 ngày',
  extraCost,
  days: [{ dayNumber: 1, theme: 'Một ngày', stops }],
});

beforeEach(() => jest.spyOn(console, 'info').mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

describe('repairAITrip', () => {
  it('sửa giờ xếp sát nhau thành đủ thời gian di chuyển để qua bước kiểm tra', () => {
    // Mỗi điểm 60 phút và bắt đầu ngay khi điểm trước kết thúc: thiếu thời gian di chuyển.
    const raw = trip(
      ['p1', 'p2', 'p3', 'p4', 'p5'].map((placeId, i) => ({
        placeId,
        time: `${String(8 + i).padStart(2, '0')}:00`,
        durationMin: 60,
        cost: 50000,
      })),
    );
    expect(() =>
      parseAITrip(raw, request, places, 'test', ids, true),
    ).toThrow();
    const fixed = repairAITrip(raw, request, places, ids);
    expect(() =>
      parseAITrip(fixed, request, places, 'test', ids, true),
    ).not.toThrow();
  });

  it('không rút ngắn tham quan để nhồi thêm giờ nghỉ khi quá 22:00', () => {
    const raw = trip(
      ['p1', 'p2', 'p3', 'p4', 'p5'].map((placeId, i) => ({
        placeId,
        time: `${String(8 + i * 3).padStart(2, '0')}:00`,
        durationMin: 240,
        cost: 0,
      })),
    );
    const fixed = repairAITrip(raw, request, places, ids);
    const parsed = parseAITrip(fixed, request, places, 'test', ids, true);
    expect(parsed.days[0].stops.map(stop => stop.id)).toEqual([
      'place-1',
      'place-2',
    ]);
    expect(parsed.days[0].stops.every(stop => stop.durationMin === 240)).toBe(
      true,
    );
    expect(raw.days[0].stops).toHaveLength(5);
  });

  it('giảm đều chi phí khi tổng vượt ngân sách', () => {
    const raw = trip(
      ['p1', 'p2', 'p3', 'p4', 'p5'].map((placeId, i) => ({
        placeId,
        time: `${String(8 + i * 2).padStart(2, '0')}:00`,
        durationMin: 60,
        cost: 400000,
      })),
    );
    const fixed = repairAITrip(raw, request, places, ids);
    const parsed = parseAITrip(fixed, request, places, 'test', ids, true);
    const total = parsed.days
      .flatMap(d => d.stops)
      .reduce((s, x) => s + x.cost, parsed.extraCost);
    expect(total).toBeLessThanOrEqual(request.budgetPerPerson);
  });

  it('không đổi địa điểm và trả nguyên dữ liệu sai cấu trúc', () => {
    expect(repairAITrip('không phải đối tượng', request, places, ids)).toBe(
      'không phải đối tượng',
    );
    const raw = trip([
      { placeId: 'p-lạ', time: '08:00', durationMin: 60, cost: 0 },
    ]);
    const fixed = repairAITrip(raw, request, places, ids) as typeof raw;
    expect(fixed.days[0].stops[0]).toEqual(raw.days[0].stops[0]);
  });
});

test('does not shift a single long activity to create a separate afternoon start', () => {
  const raw = trip([
    { placeId: 'p1', time: '08:00', durationMin: 540, cost: 100000 },
  ]);
  const fixed = repairAITrip(raw, request, places, ids);
  expect(fixed).toEqual(raw);
  expect(() =>
    parseAITrip(fixed, request, places, 'test', ids, true),
  ).not.toThrow();
});

test('adds one hour rest plus source-based travel, preserving visit duration', () => {
  const nearby = places.map(p => ({ ...p, lat: 16, lng: 108 }));
  const raw = trip([
    { placeId: 'p1', time: '05:00', durationMin: 60, cost: 0 },
    { placeId: 'p2', time: '06:15', durationMin: 60, cost: 0 },
  ]);
  const fixed = repairAITrip(raw, request, nearby, ids) as typeof raw;
  expect(fixed.days[0].stops).toEqual([
    { placeId: 'p1', time: '05:00', durationMin: 60, cost: 0 },
    { placeId: 'p2', time: '07:15', durationMin: 60, cost: 0 },
  ]);
  expect(() =>
    parseAITrip(fixed, request, nearby, 'test', ids, true),
  ).not.toThrow();
});

test('keeps every stop when the day already fits', () => {
  const raw = trip([
    { placeId: 'p1', time: '05:00', durationMin: 60, cost: 10000 },
    { placeId: 'p2', time: '08:00', durationMin: 60, cost: 20000 },
  ]);
  expect(repairAITrip(raw, request, places, ids)).toEqual(raw);
});
test('removes only the overflowing tail and keeps the final one-hour rest', () => {
  const raw = trip([
    { placeId: 'p1', time: '17:00', durationMin: 60, cost: 10000 },
    { placeId: 'p2', time: '20:00', durationMin: 60, cost: 20000 },
    { placeId: 'p3', time: '21:00', durationMin: 60, cost: 30000 },
  ]);
  const fixed = repairAITrip(raw, request, places, ids);
  const draft = parseAITrip(fixed, request, places, 'test', ids, true);
  expect(draft.days[0].stops.map(stop => stop.time)).toEqual([
    '17:00',
    '20:00',
  ]);
  expect(draft.days[0].stops.map(stop => stop.cost)).toEqual([10000, 20000]);
});
test('never trims away the only experience just to retain a food-only day', () => {
  const source = places.map((p, i) => ({
    ...p,
    lat: 16,
    lng: 108,
    kind: i === 1 ? 'Du lịch' : 'Quán cà phê',
  }));
  const raw = trip([
    { placeId: 'p1', time: '19:00', durationMin: 60, cost: 10000 },
    { placeId: 'p2', time: '20:00', durationMin: 60, cost: 20000 },
  ]);
  const fixed = repairAITrip(raw, request, source, ids);
  const draft = parseAITrip(fixed, request, source, 'test', ids, true);
  expect(draft.days[0].stops.map(stop => stop.id)).toEqual(['place-2']);
  expect(draft.days[0].stops[0].time).toBe('20:00');
});
test('rejects an impossible single stop instead of returning an empty day', () => {
  const raw = trip([
    { placeId: 'p1', time: '21:00', durationMin: 120, cost: 0 },
  ]);
  expect(() => repairAITrip(raw, request, places, ids)).toThrow(
    'visit_and_rest_outside_05_to_22',
  );
});
